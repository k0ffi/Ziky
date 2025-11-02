package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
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

type FileInfo struct {
	FileID   string `json:"fileId"`
	Type     string `json:"type"`
	Path     string `json:"path"`
	Filename string `json:"filename"`
}

type MusicInfo struct {
	MusicID    string    `json:"musicId"`
	Titre      string    `json:"titre"`
	Artiste    string    `json:"artiste"`
	Album      string    `json:"album,omitempty"`
	Genre      string    `json:"genre"`
	Duree      float64   `json:"duree"`
	DateSortie time.Time `json:"dateSortie"`

	Audio FileInfo `json:"audio"`
	Cover FileInfo `json:"cover"`
	Event string   `json:"Event"`
}

// ================= Utils =================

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

// Téléchargement cover locale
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

// Upload vers service stockage
func uploadFileToStorage(filePath, fileID, fileType string) (string, error) {
	storageURL := "http://localhost:9000/upload"

	file, err := os.Open(filePath)
	if err != nil {
		return "", err
	}
	defer file.Close()

	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)

	part, err := writer.CreateFormFile("file", filepath.Base(filePath))
	if err != nil {
		return "", err
	}
	if _, err := io.Copy(part, file); err != nil {
		return "", err
	}

	// métadonnées
	writer.WriteField("file_id", fileID)
	writer.WriteField("type", fileType)
	writer.Close()

	req, err := http.NewRequest("POST", storageURL, body)
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", writer.FormDataContentType())

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("upload failed: %s", resp.Status)
	}

	var res map[string]string
	if err := json.NewDecoder(resp.Body).Decode(&res); err != nil {
		return "", err
	}

	return res["path"], nil
}

// Publier dans RabbitMQ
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

	exchangeName := "trigger"
	if err := ch.ExchangeDeclare(
		exchangeName,
		"fanout",
		false,
		false,
		false,
		false,
		nil,
	); err != nil {
		return fmt.Errorf("exchange declare error: %v", err)
	}

	body, err := json.Marshal(info)
	if err != nil {
		return fmt.Errorf("json marshal error: %v", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	err = ch.PublishWithContext(ctx,
		exchangeName, // publish to the exchange
		"",           // routing key ignored in fanout
		false,
		false,
		amqp.Publishing{
			ContentType: "application/json",
			Body:        body,
		},
	)
	if err != nil {
		return fmt.Errorf("publish error: %v", err)
	}

	fmt.Println("📤 Message envoyé à RabbitMQ !")
	return nil
}

// Sauvegarde locale dans musique.json
func saveToJSON(info MusicInfo, filename string) error {
	var musiques []MusicInfo
	if _, err := os.Stat(filename); err == nil {
		data, err := os.ReadFile(filename)
		if err == nil && len(data) > 0 {
			_ = json.Unmarshal(data, &musiques)
		}
	}
	musiques = append(musiques, info)
	data, err := json.MarshalIndent(musiques, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(filename, data, 0644)
}

// ================= Main Logic =================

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
	outputMeta, _ := cmdMeta.CombinedOutput()

	// Extraire la dernière ligne JSON valide
	lines := bytes.Split(outputMeta, []byte("\n"))
	var jsonLine []byte
	for i := len(lines) - 1; i >= 0; i-- {
		if bytes.HasPrefix(bytes.TrimSpace(lines[i]), []byte("{")) {
			jsonLine = lines[i]
			break
		}
	}

	if jsonLine == nil {
		return fmt.Errorf("yt-dlp did not return JSON metadata:\n%s", string(outputMeta))
	}

	var meta map[string]interface{}
	if err := json.Unmarshal(jsonLine, &meta); err != nil {
		return fmt.Errorf("json parse error: %v\nraw: %s", err, string(jsonLine))
	}

	// --- Extraction infos ---
	info := MusicInfo{
		MusicID: musicID,
		Titre:   fmt.Sprintf("%v", meta["title"]),
		Artiste: fmt.Sprintf("%v", meta["uploader"]),
		Album:   fmt.Sprintf("%v", meta["album"]),
		Genre:   fmt.Sprintf("%v", meta["genre"]),
		Event:   fmt.Sprintf("%v", meta["event"]),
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
	audioPath, err := uploadFileToStorage(audioFilename, audioID, "audio/mpeg")
	if err != nil {
		fmt.Println("⚠️ Erreur upload audio:", err)
		audioPath = audioFilename // fallback local
	}
	info.Audio = FileInfo{
		FileID:   audioID,
		Type:     "audio/mpeg",
		Path:     audioPath,
		Filename: filepath.Base(audioFilename),
	}

	// --- Cover ---
	coverID := uuid.New().String()
	os.MkdirAll("covers", 0755)
	coverPath := filepath.Join("covers", fmt.Sprintf("%s.jpg", coverID))
	if thumb, ok := meta["thumbnail"].(string); ok {
		if err := downloadFile(thumb, coverPath); err == nil {
			fmt.Println("🖼️ Cover téléchargée ->", coverPath)
			uploadedCoverPath, err := uploadFileToStorage(coverPath, coverID, "image/jpeg")
			if err != nil {
				fmt.Println("⚠️ Erreur upload cover:", err)
				uploadedCoverPath = coverPath // fallback
			}
			info.Cover = FileInfo{
				FileID:   coverID,
				Type:     "image/jpeg",
				Path:     uploadedCoverPath,
				Filename: filepath.Base(coverPath),
			}
		} else {
			fmt.Println("⚠️ Impossible de télécharger la cover:", err)
		}
	}

	info.Event = "Musique_Published"
	// 🔥 Envoi à RabbitMQ
	if err := publishToRabbit(info); err != nil {
		return fmt.Errorf("RabbitMQ publish failed: %v", err)
	}

	// 💾 Sauvegarde locale
	if err := saveToJSON(info, "musique.json"); err != nil {
		fmt.Println("⚠️ Erreur sauvegarde musique.json:", err)
	} else {
		fmt.Println("💾 Données sauvegardées dans musique.json")
	}

	return nil
}
