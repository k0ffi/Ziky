package main

import (
	"context"
	"fmt"
	"log"
	"net/http"

	pb "YTBDLSERVICE/proto" // correspond au module YTBDLSERVICE + dossier proto

	"google.golang.org/grpc"
	"google.golang.org/grpc/reflection"

	grpcweb "github.com/improbable-eng/grpc-web/go/grpcweb"
)

// Implémentation du service gRPC
type youtubeServer struct {
	pb.UnimplementedYoutubeServiceServer
}

// Appel de ta fonction ytbtomp3 (définie dans ytbdl.go)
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
	// Crée un serveur gRPC
	grpcServer := grpc.NewServer()
	pb.RegisterYoutubeServiceServer(grpcServer, &youtubeServer{})
	reflection.Register(grpcServer)

	// gRPC-Web wrapper
	wrappedGrpc := grpcweb.WrapServer(grpcServer,
		grpcweb.WithOriginFunc(func(origin string) bool {
			// Dev: autorise tout. En prod: restreins à ton domaine frontend
			return true
		}),
	)

	handler := func(resp http.ResponseWriter, req *http.Request) {
		if wrappedGrpc.IsGrpcWebRequest(req) ||
			wrappedGrpc.IsAcceptableGrpcCorsRequest(req) ||
			wrappedGrpc.IsGrpcWebSocketRequest(req) {
			wrappedGrpc.ServeHTTP(resp, req)
		} else {
			http.NotFound(resp, req)
		}
	}

	httpServer := &http.Server{
		Addr:    ":8080",
		Handler: http.HandlerFunc(handler),
	}

	log.Println("🚀 Serveur gRPC + gRPC-Web lancé sur http://localhost:8080")
	log.Fatal(httpServer.ListenAndServe())
}
