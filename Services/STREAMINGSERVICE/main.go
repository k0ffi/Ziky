package main

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"

	amqp "github.com/rabbitmq/amqp091-go"
)

// ===== structure du message Rabbit =====
type SongMessage struct {
	UUID string `json:"uuid"`
}

// écoute RabbitMQ et pousse les UUIDs dans un canal
func listenRabbitMQ(ch chan<- string) {
	rabbitmqURL := os.Getenv("RABBITMQ_URL")
	if rabbitmqURL == "" {
		rabbitmqURL = "amqp://***REDACTED***@localhost:5672/"
	}
	conn, err := amqp.Dial(rabbitmqURL)
	if err != nil {
		log.Fatalf("❌ Connexion RabbitMQ: %v", err)
	}
	defer conn.Close()

	channel, _ := conn.Channel()
	defer channel.Close()

	q, _ := channel.QueueDeclare("songs", true, false, false, false, nil)
	msgs, _ := channel.Consume(q.Name, "", true, false, false, false, nil)

	log.Println("🎧 En attente de messages RabbitMQ...")
	for msg := range msgs {
		var m SongMessage
		if err := json.Unmarshal(msg.Body, &m); err != nil {
			log.Println("⚠️ Message invalide:", err)
			continue
		}
		log.Println("🎶 UUID reçu:", m.UUID)
		ch <- m.UUID
	}
}

// proxy le flux audio depuis storage-service
func proxyFromStorage(storageURL string, w http.ResponseWriter, r *http.Request) error {
	req, _ := http.NewRequest("GET", storageURL, nil)
	if rng := r.Header.Get("Range"); rng != "" {
		req.Header.Set("Range", rng)
	}
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	for k, v := range resp.Header {
		w.Header()[k] = v
	}
	w.WriteHeader(resp.StatusCode)
	io.Copy(w, resp.Body)
	return nil
}

// endpoint /audio/:uuid
func audioHandler(w http.ResponseWriter, r *http.Request) {
	uuid := r.URL.Path[len("/audio/"):]
	if uuid == "" {
		http.Error(w, "missing uuid", http.StatusBadRequest)
		return
	}

	storageHost := os.Getenv("STORAGE_SERVICE_URL")
	if storageHost == "" {
		storageHost = "http://localhost:9000"
	}
	storageURL := fmt.Sprintf("%s/music/%s", storageHost, uuid)
	log.Printf("➡️ Streaming depuis storage-service : %s", storageURL)

	if err := proxyFromStorage(storageURL, w, r); err != nil {
		log.Printf("❌ Erreur streaming: %v", err)
		http.Error(w, "Erreur proxy", http.StatusBadGateway)
	}
}

func main() {
	//uuidChan := make(chan string, 10)
	//go listenRabbitMQ(uuidChan)

	http.HandleFunc("/audio/", audioHandler)
	log.Println("🚀 Streaming-service sur :8092")
	log.Fatal(http.ListenAndServe(":8092", nil))
}
