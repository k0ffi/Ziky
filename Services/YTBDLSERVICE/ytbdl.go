package main

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

// Structure pour les infos musique
type MusicInfo struct {
	Id         int       `json:"Id"`
	Titre      string    `json:"Titre"`
	Artiste    string    `json:"Artiste"`
	Album      string    `json:"Album,omitempty"`
	Genre      string    `json:"Genre"`
	Duree      float64   `json:"Duree"`      // minutes
	DateSortie time.Time `json:"DateSortie"` // date sortie
	CoverURL   string    `json:"CoverURL"`
	// URL cover
}

// Détermine le binaire yt-dlp selon l'OS
func getYtDlpPath() string {
	switch runtime.GOOS {
	case "windows":
		return "Depend/yt-dlp.exe"
	case "darwin":
		return "./Depend/yt-dlp_macos"
	default:
		return "yt-dlp"
	}
}

// Téléchargement de fichiers (cover notamment)
func downloadFile(url, filename string) error {
	resp, err := http.Get(url)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	out, err := os.Create(filename)
	if err != nil {
		return err
	}
	defer out.Close()

	_, err = io.Copy(out, resp.Body)
	return err
}

// Envoi du JSON à RabbitMQ
func publishToRabbit(info MusicInfo) error {
	conn, err := amqp.Dial("amqp://guest:guest@localhost:5672/")
	if err != nil {
		return fmt.Errorf("cannot connect to RabbitMQ: %v", err)
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		return fmt.Errorf("cannot open channel: %v", err)
	}
	defer ch.Close()

	q, err := ch.QueueDeclare(
		"Musique_Published",
		true,  // durable
		false, // auto-delete
		false, // exclusive
		false, // no-wait
		nil,
	)
	if err != nil {
		return fmt.Errorf("queue declare error: %v", err)
	}

	body, err := json.Marshal(info)
	if err != nil {
		return fmt.Errorf("json marshal error: %v", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	err = ch.PublishWithContext(ctx,
		"",     // default exchange
		q.Name, // routing key
		false,
		false,
		amqp.Publishing{
			ContentType: "application/json",
			Body:        body,
		})
	if err != nil {
		return fmt.Errorf("publish error: %v", err)
	}

	fmt.Println("📤 Message envoyé à RabbitMQ !")
	return nil
}

// Fonction principale pour télécharger + envoyer les infos
func ytbtomp3(link string, id int) error {
	app := getYtDlpPath()

	// Étape 1 : téléchargement audio (si dispo)
	downloadArgs := []string{"-x", "--audio-format", "mp3", "--audio-quality", "0", link}
	cmd := exec.Command(app, downloadArgs...)
	if _, err := cmd.CombinedOutput(); err != nil {
		fmt.Printf("⚠️ Audio MP3 indisponible, tentative fallback M4A...\n")
		fallbackArgs := []string{"-f", "140", link}
		cmdFallback := exec.Command(app, fallbackArgs...)
		if fbOutput, fbErr := cmdFallback.CombinedOutput(); fbErr != nil {
			fmt.Printf("❌ Échec du téléchargement audio : %v\nSortie: %s\n", fbErr, string(fbOutput))
		}
		fmt.Println("➡️ Continuation avec métadonnées uniquement")
	}

	// Étape 2 : métadonnées (toujours disponibles avec --skip-download)
	args := []string{"--print-json", "--skip-download", link}
	cmdMeta := exec.Command(app, args...)
	outputMeta, err := cmdMeta.CombinedOutput()
	if err != nil {
		return fmt.Errorf("metadata fetch failed: %v\noutput: %s", err, string(outputMeta))
	}

	var meta map[string]interface{}
	if err := json.Unmarshal(outputMeta, &meta); err != nil {
		return fmt.Errorf("json parse error: %v", err)
	}

	info := MusicInfo{
		Id:      id,
		Titre:   fmt.Sprintf("%v", meta["title"]),
		Artiste: fmt.Sprintf("%v", meta["uploader"]),
		Album:   fmt.Sprintf("%v", meta["album"]),
		Genre:   fmt.Sprintf("%v", meta["genre"]),
	}

	if dur, ok := meta["duration"].(float64); ok {
		info.Duree = dur / 60.0
	}
	if dateStr, ok := meta["upload_date"].(string); ok {
		if len(dateStr) == 8 {
			if t, parseErr := time.Parse("20060102", dateStr); parseErr == nil {
				info.DateSortie = t
			}
		}
	}
	if thumb, ok := meta["thumbnail"].(string); ok {
		info.CoverURL = thumb
		os.MkdirAll("covers", 0755)
		coverPath := filepath.Join("covers", fmt.Sprintf("%d.jpg", id))
		if err := downloadFile(thumb, coverPath); err == nil {
			fmt.Println("🖼️ Cover téléchargée ->", coverPath)
		} else {
			fmt.Println("⚠️ Impossible de télécharger la cover:", err)
		}
	}

	// 🔥 Envoi à RabbitMQ
	if err := publishToRabbit(info); err != nil {
		return fmt.Errorf("RabbitMQ publish failed: %v", err)
	}

	return nil
}
