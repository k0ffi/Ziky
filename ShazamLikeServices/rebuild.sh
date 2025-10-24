# #!/bin/bash
# clear 

# set -e

# docker rm -f redis || true
# docker rm -f flask_app || true

# rm -rf ../client/protos || true
# rm -f ../client/shazam_pb2_grpc.py ../client/shazam_pb2.py || true

# # Chemin de l'env virtuel
# VENV_DIR="./server/venv"

# if [ ! -d "$VENV_DIR" ]; then
#     python3 -m venv "$VENV_DIR"
#     echo "Virtualenv créé."
# fi

# source "$VENV_DIR/bin/activate"
# pip install -r ./server/requirements.txt
# python3 -m grpc_tools.protoc -I./server/protos --python_out=. --grpc_python_out=. ./server/protos/shazam.proto
# deactivate "$VENV_DIR"


# rm -rf "$VENV_DIR" || true

# mkdir -p ./client/protos
# cp ./shazam_pb2_grpc.py ./client/
# cp ./server/shazam_pb2.py ./client/
# cp ./server/protos/shazam.proto ./client/protos/shazam.proto

# docker-compose down --volumes --remove-orphans
# docker-compose build
# docker-compose up
# docker-compose logs -f