#!/bin/bash
set -e
clear

# Dossier du script
BASE_DIR="$(cd "$(dirname "$0")" && pwd)/server/"
echo "Base dir: $BASE_DIR"

# Conteneurs Docker
docker stop redis || true
docker rm -f redis || true
docker rmi redis || true
docker stop flask_app || true
docker rm flask_app || true
docker stop shazam_hub || true
docker rm -f shazam_hub || true
docker rmi shazam_hub || true

# Docker Compose
docker-compose -f "$BASE_DIR/compose.yml" down --volumes --remove-orphans
docker-compose -f "$BASE_DIR/compose.yml" build
docker-compose -f "$BASE_DIR/compose.yml" up -d
docker-compose -f "$BASE_DIR/compose.yml" logs -f
