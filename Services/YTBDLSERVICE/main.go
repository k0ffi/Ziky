package main

import (
	"context"
	"fmt"
	"log"
	"net/http"

	pb "YTBDLSERVICE/proto" // ton module gRPC généré

	"google.golang.org/grpc"
	"google.golang.org/grpc/reflection"

	grpcweb "github.com/improbable-eng/grpc-web/go/grpcweb"
)

// Implémentation du service gRPC
type youtubeServer struct {
	pb.UnimplementedYoutubeServiceServer
}

// Appel de ytbtomp3 (défini dans ytbdl.go)
func (s *youtubeServer) SendLink(ctx context.Context, req *pb.YoutubeRequest) (*pb.Ack, error) {
	url := req.GetUrl()
	id := int(req.GetId())

	log.Printf("🎬 Reçu: url=%s id=%d", url, id)

	if err := ytbtomp3(url, id); err != nil {
		log.Printf("❌ Erreur traitement: %v", err)
		return &pb.Ack{Status: fmt.Sprintf("❌ Erreur: %v", err)}, nil
	}

	return &pb.Ack{Status: "✅ Téléchargement lancé"}, nil
}

func main() {
	// gRPC server
	grpcServer := grpc.NewServer()
	pb.RegisterYoutubeServiceServer(grpcServer, &youtubeServer{})
	reflection.Register(grpcServer)

	// gRPC-Web wrapper
	wrappedGrpc := grpcweb.WrapServer(grpcServer,
		grpcweb.WithOriginFunc(func(origin string) bool {
			return true // ⚠️ à restreindre en prod
		}),
	)

	handler := func(resp http.ResponseWriter, req *http.Request) {
		// CORS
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

	httpServer := &http.Server{
		Addr:    ":8080",
		Handler: http.HandlerFunc(handler),
	}

	log.Println("🚀 Serveur gRPC + gRPC-Web lancé sur http://localhost:8080")
	log.Fatal(httpServer.ListenAndServe())
}
