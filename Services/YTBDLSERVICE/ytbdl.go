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

	"github.com/google/uuid"
	amqp "github.com/rabbitmq/amqp091-go"
)

// ================= Structures =================

// Info sur un fichier (audio ou image)
type FileInfo struct {
	FileID   string `json:"file_id"`
	Type     string `json:"type"`
	Path     string `json:"path"`
	Filename string `json:"filename"`
}

// Info sur une musique + références fichiers
type MusicInfo struct {
	MusicID    string    `json:"music_id"`
	Titre      string    `json:"titre"`
	Artiste    string    `json:"artiste"`
	Album      string    `json:"album,omitempty"`
	Genre      string    `json:"genre"`
	Duree      float64   `json:"duree"`
	DateSortie time.Time `json:"date_sortie"`

	Audio FileInfo `json:"audio"`
	Cover FileInfo `json:"cover"`
}

// ================= Utils =================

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

// Téléchargement d’un fichier (ex: cover image)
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

// Sauvegarde dans musique.json (logs locaux)
func saveToJSON(info MusicInfo, filename string) error {
	var musiques []MusicInfo

	// Charger l’existant si le fichier existe
	if _, err := os.Stat(filename); err == nil {
		data, err := os.ReadFile(filename)
		if err == nil && len(data) > 0 {
			_ = json.Unmarshal(data, &musiques)
		}
	}

	// Ajouter la nouvelle musique
	musiques = append(musiques, info)

	// Réécrire tout le fichier
	data, err := json.MarshalIndent(musiques, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(filename, data, 0644)
}

// ================= Fonction Principale =================

func ytbtomp3(link string, id int) error {
	app := getYtDlpPath()
	musicID := uuid.New().String()

	// --- Audio ---
	audioID := uuid.New().String()
	audioFilename := fmt.Sprintf("%s.mp3", audioID)

	downloadArgs := []string{"-x", "--audio-format", "mp3", "--audio-quality", "0", "-o", audioFilename, link}
	cmd := exec.Command(app, downloadArgs...)
	if output, err := cmd.CombinedOutput(); err != nil {
		fmt.Printf("⚠️ Audio MP3 indisponible, tentative fallback M4A...\n")
		fmt.Println(string(output))
		fallbackArgs := []string{"-f", "140", "-o", audioFilename, link}
		cmdFallback := exec.Command(app, fallbackArgs...)
		if fbOutput, fbErr := cmdFallback.CombinedOutput(); fbErr != nil {
			fmt.Printf("❌ Échec du téléchargement audio : %v\nSortie: %s\n", fbErr, string(fbOutput))
		}
	}

	// --- Métadonnées ---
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

	// --- Extraction infos ---
	info := MusicInfo{
		MusicID: musicID,
		Titre:   fmt.Sprintf("%v", meta["title"]),
		Artiste: fmt.Sprintf("%v", meta["uploader"]),
		Album:   fmt.Sprintf("%v", meta["album"]),
		Genre:   fmt.Sprintf("%v", meta["genre"]),
	}

	if dur, ok := meta["duration"].(float64); ok {
		info.Duree = dur / 60.0
	}
	if dateStr, ok := meta["upload_date"].(string); ok && len(dateStr) == 8 {
		if t, parseErr := time.Parse("20060102", dateStr); parseErr == nil {
			info.DateSortie = t
		}
	}

	// --- Associer fichier audio ---
	info.Audio = FileInfo{
		FileID:   audioID,
		Type:     "audio/mpeg",
		Path:     audioFilename,
		Filename: audioFilename,
	}

	// --- Cover ---
	coverID := uuid.New().String()
	os.MkdirAll("covers", 0755)
	coverPath := filepath.Join("covers", fmt.Sprintf("%s.jpg", coverID))
	if thumb, ok := meta["thumbnail"].(string); ok {
		if err := downloadFile(thumb, coverPath); err == nil {
			fmt.Println("🖼️ Cover téléchargée ->", coverPath)
			info.Cover = FileInfo{
				FileID:   coverID,
				Type:     "image/jpeg",
				Path:     coverPath,
				Filename: filepath.Base(coverPath),
			}
		} else {
			fmt.Println("⚠️ Impossible de télécharger la cover:", err)
		}
	}

	// 🔥 Envoi à RabbitMQ
	if err := publishToRabbit(info); err != nil {
		return fmt.Errorf("RabbitMQ publish failed: %v", err)
	}

	// 💾 Sauvegarde dans musique.json
	if err := saveToJSON(info, "musique.json"); err != nil {
		fmt.Println("⚠️ Erreur sauvegarde musique.json:", err)
	} else {
		fmt.Println("💾 Données sauvegardées dans musique.json")
	}

	return nil
}
