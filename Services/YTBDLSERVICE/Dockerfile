# ========== Stage 1: Build ==========
FROM golang:1.24-alpine AS build

RUN apk add --no-cache git

WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN go build -o ytbservice .

# ========== Stage 2: Runtime ==========
FROM python:3.11-slim

# Installer ffmpeg + yt-dlp
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/* \
    && pip install --no-cache-dir yt-dlp

WORKDIR /app
COPY --from=build /app/ytbservice .

# Ports : 45678 (HTTP REST) + 8080 (gRPC)
EXPOSE 45678 8080

ENV STORAGE_SERVICE_URL=http://storageservice-clusterip-srv:9000
# RABBITMQ_URL est injectée au déploiement (K8S Secret rabbitmq-secret), jamais en dur dans l'image.

CMD ["./ytbservice"]
