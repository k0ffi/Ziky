FROM python:3.12-slim

WORKDIR /code
COPY . /code

# Installer ffmpeg et ffprobe système
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

# Installer les dépendances Python
RUN pip install --no-cache-dir -r requirements.txt

CMD ["python", "app.py"]
