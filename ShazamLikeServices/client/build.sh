#!/bin/bash
clear 

set -e
# Chemin de l'env virtuel
VENV_DIR="./venv"

if [ ! -d "$VENV_DIR" ]; then
    python3 -m venv "$VENV_DIR"
    echo "Virtualenv créé."
fi

source "$VENV_DIR/bin/activate"
pip install -r requirements.txt

python3 app.py