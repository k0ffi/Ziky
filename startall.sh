#!/usr/bin/env bash

set -e

ROOT_DIR="$(pwd)"

########################################
### Configuration propre pour Go     ###
########################################
export GOPATH="$HOME/go"
export GOMODCACHE="$HOME/go/pkg/mod"
export PATH="$PATH:$GOPATH/bin"

# Fonction générique d'ouverture de terminal
launch_service() {
  SERVICE_PATH="$1"
  CMD="$2"
  NAME="$3"

  echo "Lancement du service: $NAME"

  # macOS Terminal
  if command -v osascript &> /dev/null; then
    osascript <<EOF
tell application "Terminal"
  do script "cd $SERVICE_PATH && $CMD"
end tell
EOF

  # Linux GNOME Terminal
  elif command -v gnome-terminal &> /dev/null; then
    gnome-terminal -- bash -c "cd $SERVICE_PATH && $CMD; exec bash"

  # fallback
  else
    (cd "$SERVICE_PATH" && $CMD &)
  fi
}

###################################
### Services .NET               ###
###################################
launch_service "$ROOT_DIR/Services/AlbumService" "dotnet run" "AlbumService"
launch_service "$ROOT_DIR/Services/MusiqueService" "dotnet run" "MusiqueService"
launch_service "$ROOT_DIR/Services/UserService" "dotnet run" "UserService"

###################################
### Services Go                 ###
###################################

GO_SERVICES=("SEARCHSERVICE" "STORAGESERVICE" "STREAMINGSERVICE" "YTBDLSERVICE")

for SERVICE in "${GO_SERVICES[@]}"; do
  SERVICE_PATH="$ROOT_DIR/Services/$SERVICE"

  if [ -d "$SERVICE_PATH" ]; then
    echo "Préparation Go modules pour $SERVICE ..."
    (
      cd "$SERVICE_PATH"
      # Fix version Go si nécessaire
      sed -i '' 's/go 1.24/go 1.21/' go.mod 2>/dev/null || true
      go mod tidy
    )
    launch_service "$SERVICE_PATH" "go run ." "$SERVICE"
  else
    echo "⚠️ Service introuvable: $SERVICE_PATH"
  fi
done

echo "✅ Tous les services ont été lancés."
