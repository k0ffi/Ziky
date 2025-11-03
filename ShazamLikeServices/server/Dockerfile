# syntax=docker/dockerfile:1
FROM python:3.10-alpine

# Définir le répertoire de travail
WORKDIR /code

# Installer les dépendances système nécessaires
RUN apk add --no-cache \
    gcc musl-dev linux-headers \
    rust cargo build-base \
    pkgconfig alsa-lib-dev python3-dev \
    ffmpeg


# Créer un environnement virtuel Python dans /code/venv
RUN python -m venv /code/venv

# Activer le venv pour tout ce qui suit
ENV PATH="/code/venv/bin:$PATH"

# Copier et installer les dépendances Python

COPY requirements.txt .
RUN pip install --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

# Variables d'environnement Flask
ENV FLASK_APP=app.py
ENV FLASK_RUN_HOST=0.0.0.0

# Copier le code source
COPY . .

# Exposer le port 5000
EXPOSE 5000 5051

# Lancer Flask depuis le venv
ENV FLASK_APP=app.py
#CMD ["flask", "run"]
CMD ["python", "app.py"]
