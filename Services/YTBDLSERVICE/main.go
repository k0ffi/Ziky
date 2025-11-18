package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net"
	"net/http"

	pb "YTBDLSERVICE/proto"

	"google.golang.org/grpc"
	"google.golang.org/grpc/reflection"

	grpcweb "github.com/improbable-eng/grpc-web/go/grpcweb"
)

// ========== Service gRPC ==========
type youtubeServer struct {
	pb.UnimplementedYoutubeServiceServer
}

func (s *youtubeServer) SendLink(ctx context.Context, req *pb.YoutubeRequest) (*pb.Ack, error) {
	url := req.GetUrl()
	id := int(req.GetId())

	log.Printf("🎬 [gRPC] Reçu: url=%s id=%d", url, id)

	_, err := ytbtomp3(url, id)
	if err != nil {
		return &pb.Ack{Status: fmt.Sprintf("❌ Erreur: %v", err)}, nil
	}

	return &pb.Ack{Status: "OK (utilise HTTP /sendLink pour musicId)"}, nil
}

func main() {
	// ========== gRPC SERVER ==========
	grpcServer := grpc.NewServer()
	pb.RegisterYoutubeServiceServer(grpcServer, &youtubeServer{})
	reflection.Register(grpcServer)

	wrappedGrpc := grpcweb.WrapServer(grpcServer, grpcweb.WithOriginFunc(func(origin string) bool {
		return true
	}))

	grpcHandler := func(resp http.ResponseWriter, req *http.Request) {
		resp.Header().Set("Access-Control-Allow-Origin", "*")
		resp.Header().Set("Access-Control-Allow-Headers", "content-type, x-grpc-web, x-user-agent")
		resp.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")

		if req.Method == "OPTIONS" {
			resp.WriteHeader(http.StatusOK)
			return
		}

		if wrappedGrpc.IsGrpcWebRequest(req) ||
			wrappedGrpc.IsAcceptableGrpcCorsRequest(req) ||
			wrappedGrpc.IsGrpcWebSocketRequest(req) {
			wrappedGrpc.ServeHTTP(resp, req)
			return
		}

		http.NotFound(resp, req)
	}

	// ========== HTTP REST SUR PORT FIXE 45678 ==========
	const httpPort = 45678

	mux := http.NewServeMux()

	// gRPC Web
	mux.Handle("/", http.HandlerFunc(grpcHandler))

	// ========== ENDPOINT HTTP /sendLink ==========
	mux.HandleFunc("/sendLink", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")

		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}

		if r.Method != "POST" {
			http.Error(w, "Méthode non autorisée", http.StatusMethodNotAllowed)
			return
		}

		var body struct {
			Url string `json:"url"`
			Id  int    `json:"id"`
		}

		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			http.Error(w, "JSON invalide", http.StatusBadRequest)
			return
		}

		fmt.Printf("🎬 [HTTP] Reçu: url=%s id=%d\n", body.Url, body.Id)

		// Appeler ytbtomp3 et récupérer l’id réel
		musicID, err := ytbtomp3(body.Url, body.Id)
		if err != nil {
			json.NewEncoder(w).Encode(map[string]any{
				"success": false,
				"error":   err.Error(),
			})
			return
		}

		json.NewEncoder(w).Encode(map[string]any{
			"success": true,
			"musicId": musicID,
		})
	})

	httpServer := &http.Server{
		Addr:    fmt.Sprintf(":%d", httpPort),
		Handler: mux,
	}

	// ========== Démarrer gRPC CLASSIQUE sur 8080 ==========
	fmt.Println("🚀 Serveur gRPC Web : http://localhost:8080")
	go func() {
		lis, err := net.Listen("tcp", ":8080")
		if err != nil {
			log.Fatalf("Erreur écoute gRPC: %v", err)
		}
		grpcServer.Serve(lis)
	}()

	// ========== Démarrer HTTP /sendLink sur 45678 ==========
	fmt.Printf("🌐 Endpoint HTTP (sendLink) : http://localhost:%d/sendLink\n", httpPort)
	log.Fatal(httpServer.ListenAndServe())
}
