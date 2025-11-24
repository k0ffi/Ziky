# Étape 1 : Build
FROM golang:1.21-alpine AS builder

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers go mod et sum
COPY go.mod go.sum ./

# Télécharger les dépendances
RUN go mod download

# Copier le reste du code source
COPY . .

# Compiler l'application en mode statique
RUN CGO_ENABLED=0 GOOS=linux go build -o searchservice .

# Étape 2 : Image finale minimale
FROM alpine:latest

# Installer les certificats SSL si besoin (ex. HTTPS)
RUN apk --no-cache add ca-certificates

# Définir le répertoire de travail
WORKDIR /root/

# Copier le binaire depuis le builder
COPY --from=builder /app/searchservice .

# Exposer le port de votre service (à adapter si nécessaire)
EXPOSE 8090

# Commande par défaut
CMD ["./searchservice"]
