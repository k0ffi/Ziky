package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
)

func uploadHandler(w http.ResponseWriter, r *http.Request) {
	r.ParseMultipartForm(50 << 20) // 50MB max

	file, handler, err := r.FormFile("file")
	if err != nil {
		http.Error(w, "invalid file", http.StatusBadRequest)
		return
	}
	defer file.Close()

	fileID := r.FormValue("file_id")
	fileType := r.FormValue("type") // "audio/mpeg" ou "image/jpeg"

	// Détermine dossier en fonction du type
	baseDir := "storage"
	var subDir string
	if fileType == "audio/mpeg" {
		subDir = "music"
	} else if fileType == "image/jpeg" {
		subDir = "cover"
	} else {
		subDir = "other"
	}

	dir := filepath.Join(baseDir, subDir)
	os.MkdirAll(dir, 0755)

	// Construit chemin final
	savePath := filepath.Join(dir, fmt.Sprintf("%s-%s", fileID, handler.Filename))
	out, _ := os.Create(savePath)
	defer out.Close()
	io.Copy(out, file)

	resp := map[string]string{
		"path": savePath, // ex: storage/music/uuid.mp3
		"type": fileType,
	}
	json.NewEncoder(w).Encode(resp)
}

func main() {
	http.HandleFunc("/upload", uploadHandler)
	fmt.Println("🚀 Service stockage démarré sur :9000")
	http.ListenAndServe(":9000", nil)
}
