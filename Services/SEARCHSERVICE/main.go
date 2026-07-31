package main

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"

	"github.com/rs/cors"
)

// youTubeAPIKey est chargée depuis la variable d'environnement YOUTUBE_API_KEY au démarrage.
var youTubeAPIKey string

// ✅ Structure envoyée au front
type YTVideo struct {
	VideoID   string `json:"videoId"`
	Title     string `json:"title"`
	Artist    string `json:"artist"`
	Thumbnail string `json:"thumbnail"`
}

// ✅ Structure pour parser la réponse brute de l'API YouTube
type ytSearchResponse struct {
	Items []struct {
		ID struct {
			VideoID string `json:"videoId"`
		} `json:"id"`
		Snippet struct {
			Title        string `json:"title"`
			ChannelTitle string `json:"channelTitle"`
			Thumbnails   struct {
				Default struct {
					URL string `json:"url"`
				} `json:"default"`
			} `json:"thumbnails"`
		} `json:"snippet"`
	} `json:"items"`
}

// 🎯 Handler de recherche
func searchHandler(w http.ResponseWriter, r *http.Request) {
	// 🧭 CORS minimal pour toutes origines autorisées dans cors.Options
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	query := r.URL.Query().Get("q")
	if query == "" {
		http.Error(w, "missing query", http.StatusBadRequest)
		return
	}

	log.Printf("🔍 New search: %s", query)

	// 🧼 Encode la recherche
	q := url.QueryEscape(query)
	youtubeURL := fmt.Sprintf(
		"https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=10&q=%s&key=%s",
		q,
		youTubeAPIKey,
	)

	// 📡 Appel API YouTube
	resp, err := http.Get(youtubeURL)
	if err != nil {
		log.Printf("❌ YouTube API call error: %v", err)
		http.Error(w, "failed to call youtube api", http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	// 🚨 Si l'API répond avec une erreur
	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		log.Printf("❌ YouTube error: %d - %s", resp.StatusCode, string(body))
		http.Error(w, string(body), resp.StatusCode)
		return
	}

	// 📦 Parse JSON
	var ytResp ytSearchResponse
	if err := json.NewDecoder(resp.Body).Decode(&ytResp); err != nil {
		log.Printf("❌ Error parsing YouTube response: %v", err)
		http.Error(w, "failed to parse youtube response", http.StatusInternalServerError)
		return
	}

	log.Printf("📦 YouTube API returned %d items", len(ytResp.Items))

	// 🧾 Formate la réponse pour le front
	results := make([]YTVideo, 0, len(ytResp.Items))
	for _, item := range ytResp.Items {
		results = append(results, YTVideo{
			VideoID:   item.ID.VideoID,
			Title:     item.Snippet.Title,
			Artist:    item.Snippet.ChannelTitle,
			Thumbnail: item.Snippet.Thumbnails.Default.URL,
		})
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(results); err != nil {
		log.Printf("❌ Error writing response: %v", err)
	}
}

func main() {
	// 📌 La clé API est obligatoire et provient uniquement de l'environnement
	youTubeAPIKey = os.Getenv("YOUTUBE_API_KEY")
	if youTubeAPIKey == "" {
		log.Fatal("❌ YOUTUBE_API_KEY manquante : définissez la variable d'environnement avant de démarrer le service")
	}
	log.Println("✅ Clé API chargée depuis l'environnement")

	mux := http.NewServeMux()
	mux.HandleFunc("/api/search", searchHandler)

	// 🌍 CORS : autorise localhost et 127.0.0.1
	c := cors.New(cors.Options{
		AllowedOrigins: []string{
			"http://localhost:5173",
			"http://127.0.0.1:5173",
		},
		AllowedMethods:   []string{"GET", "POST", "OPTIONS"},
		AllowedHeaders:   []string{"Content-Type", "Authorization"},
		AllowCredentials: true,
	})

	handler := c.Handler(mux)

	log.Println("🚀 YouTube Search API running at http://localhost:8090")
	if err := http.ListenAndServe(":8090", handler); err != nil {
		log.Fatal(err)
	}
}
