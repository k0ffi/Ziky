# Build stage
FROM golang:1.24 AS build
WORKDIR /app

# Copier les fichiers de modules
COPY go.mod go.sum ./
RUN go mod download

# Copier tout le code source
COPY . .

# Construire le binaire
RUN CGO_ENABLED=0 GOOS=linux go build -o /app/service

# Final stage
FROM alpine:latest
RUN apk --no-cache add ca-certificates
WORKDIR /app
COPY --from=build /app/service .

EXPOSE 8080
CMD ["/app/service"]
