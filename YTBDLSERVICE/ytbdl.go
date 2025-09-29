package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"time"
)

type MusicInfo struct {
	Id         int       `json:"Id"`
	Titre      string    `json:"Titre"`
	Artiste    string    `json:"Artiste"`
	Album      string    `json:"Album,omitempty"`
	Genre      string    `json:"Genre"`
	Duree      float64   `json:"Duree"`      // minutes
	DateSortie time.Time `json:"DateSortie"` // date sortie
	CoverURL   string    `json:"CoverURL"`   // URL cover
}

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

func ytbtomp3(link string, id int) error {
	app := getYtDlpPath()

	// Étape 1 : télécharger et convertir en MP3
	downloadArgs := []string{"-x", "--audio-format", "mp3", "--audio-quality", "0", link}
	cmd := exec.Command(app, downloadArgs...)
	if output, err := cmd.CombinedOutput(); err != nil {
		fmt.Println("Conversion MP3 échouée, tentative avec m4a...")
		fallbackArgs := []string{"-f", "140", link}
		cmdFallback := exec.Command(app, fallbackArgs...)
		if fbOutput, fbErr := cmdFallback.CombinedOutput(); fbErr != nil {
			return fmt.Errorf("download failed: %v\noutput: %s\nfallback error: %v\nfallback output: %s",
				err, string(output), fbErr, string(fbOutput))
		}
	}

	// Étape 2 : récupérer les métadonnées avec fallback clients
	var outputMeta []byte
	var err error
	clients := []string{"default", "android", "ios"}
	for _, client := range clients {
		args := []string{"--print-json", "-f", "bestaudio", link}
		if client != "default" {
			args = append(args, "--extractor-args", "youtube:player_client="+client)
		}
		cmdMeta := exec.Command(app, args...)
		outputMeta, err = cmdMeta.CombinedOutput()
		if err == nil {
			break
		}
		fmt.Printf("Échec avec client=%s, erreur: %v\n", client, err)
	}

	if err != nil {
		return fmt.Errorf("metadata fetch failed after all clients tried: %v, last output: %s", err, string(outputMeta))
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
			fmt.Println("Cover téléchargée ->", coverPath)
		} else {
			fmt.Println("Impossible de télécharger la cover:", err)
		}
	}

	file, err := os.OpenFile("musique.json", os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		return fmt.Errorf("cannot open json file: %v", err)
	}
	defer file.Close()

	encoder := json.NewEncoder(file)
	encoder.SetIndent("", " ")
	if err := encoder.Encode(info); err != nil {
		return fmt.Errorf("error writing json: %v", err)
	}

	fmt.Println("Enregistré dans musique.json")
	return nil
}
