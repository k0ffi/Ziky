#!/bin/bash
# rebuild.sh
# Script pour recompiler le proto et lancer le serveur

set -e  # stop en cas d'erreur

# 1. Nettoyer l'écran
clear

# 2. Recompiler le proto
python3 -m grpc_tools.protoc -I./protos --python_out=. --grpc_python_out=. ./protos/users.proto

# 4. Nettoyer les anciens fichiers dans le client
rm -rf ../client/protos
rm -f ../client/users_pb2_grpc.py
rm -f ../client/users_pb2.py

# 5. Copier les nouveaux fichiers compilés vers le client
cp users_pb2_grpc.py ../client/
cp users_pb2.py ../client/
mkdir ../client/protos
cp protos/users.proto ../client/protos/users.proto

echo "Proto recompilé et fichiers copiés dans ../client/"
