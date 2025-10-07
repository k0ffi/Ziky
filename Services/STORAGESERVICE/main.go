package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

// 🟢 Upload handler (MP3, image, etc.)
func uploadHandler(w http.ResponseWriter, r *http.Request) {
	r.ParseMultipartForm(50 << 20) // 50 MB max

	file, handler, err := r.FormFile("file")
	if err != nil {
		http.Error(w, "invalid file", http.StatusBadRequest)
		return
	}
	defer file.Close()

	fileID := r.FormValue("file_id") // ex: uuid
	fileType := r.FormValue("type")  // "audio/mpeg" ou "image/jpeg"

	baseDir := "storage"
	var subDir string

	switch fileType {
	case "audio/mpeg":
		subDir = "music"
	case "image/jpeg", "image/png":
		subDir = "cover"
	default:
		subDir = "other"
	}

	dir := filepath.Join(baseDir, subDir)
	os.MkdirAll(dir, 0755)

	// construit le nom final
	filename := fmt.Sprintf("%s-%s", fileID, handler.Filename)
	savePath := filepath.Join(dir, filename)

	out, err := os.Create(savePath)
	if err != nil {
		http.Error(w, "error creating file", http.StatusInternalServerError)
		return
	}
	defer out.Close()

	_, err = io.Copy(out, file)
	if err != nil {
		http.Error(w, "error saving file", http.StatusInternalServerError)
		return
	}

	resp := map[string]string{
		"path": savePath,
		"type": fileType,
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	json.NewEncoder(w).Encode(resp)
}

// 🎧 GET /music/{uuid}
func getMusicHandler(w http.ResponseWriter, r *http.Request) {
	uuid := strings.TrimPrefix(r.URL.Path, "/music/")
	if uuid == "" {
		http.Error(w, "missing uuid", http.StatusBadRequest)
		return
	}

	musicDir := filepath.Join("storage", "music")
	files, err := os.ReadDir(musicDir)
	if err != nil {
		http.Error(w, "music directory not found", http.StatusInternalServerError)
		return
	}

	var target string
	for _, f := range files {
		if strings.HasPrefix(f.Name(), uuid) {
			target = filepath.Join(musicDir, f.Name())
			break
		}
	}

	if target == "" {
		http.Error(w, "music not found", http.StatusNotFound)
		return
	}

	f, err := os.Open(target)
	if err != nil {
		http.Error(w, "error opening file", http.StatusInternalServerError)
		return
	}
	defer f.Close()

	stat, _ := f.Stat()
	w.Header().Set("Content-Type", "audio/mpeg")
	w.Header().Set("Accept-Ranges", "bytes")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	http.ServeContent(w, r, stat.Name(), stat.ModTime(), f)
}

// 🖼️ GET /cover/{uuid}
func getCoverHandler(w http.ResponseWriter, r *http.Request) {
	uuid := strings.TrimPrefix(r.URL.Path, "/cover/")
	if uuid == "" {
		http.Error(w, "missing uuid", http.StatusBadRequest)
		return
	}

	coverDir := filepath.Join("storage", "cover")
	files, err := os.ReadDir(coverDir)
	if err != nil {
		http.Error(w, "cover directory not found", http.StatusInternalServerError)
		return
	}

	var target string
	for _, f := range files {
		if strings.HasPrefix(f.Name(), uuid) {
			target = filepath.Join(coverDir, f.Name())
			break
		}
	}

	if target == "" {
		http.Error(w, "cover not found", http.StatusNotFound)
		return
	}

	f, err := os.Open(target)
	if err != nil {
		http.Error(w, "error opening cover", http.StatusInternalServerError)
		return
	}
	defer f.Close()

	stat, _ := f.Stat()
	w.Header().Set("Content-Type", "image/jpeg")
	w.Header().Set("Cache-Control", "public, max-age=3600")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	http.ServeContent(w, r, stat.Name(), stat.ModTime(), f)
}

func main() {
	http.HandleFunc("/upload", uploadHandler)
	http.HandleFunc("/music/", getMusicHandler)
	http.HandleFunc("/cover/", getCoverHandler)

	fmt.Println("🚀 Storage service running on :9000")
	http.ListenAndServe(":9000", nil)
}
