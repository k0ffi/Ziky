# syntax=docker/dockerfile:1
FROM python:3.10-alpine

WORKDIR /code

# Dépendances système
RUN apk add --no-cache \
    gcc musl-dev linux-headers \
    rust cargo build-base \
    pkgconfig alsa-lib-dev python3-dev \
    ffmpeg

# VENV
RUN python -m venv /code/venv
ENV PATH="/code/venv/bin:$PATH"

# Installer requirements
COPY requirements.txt .
RUN pip install --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

# Copier tout le code
COPY . .

# Générer gRPC
RUN python -m grpc_tools.protoc \
    -I ./protos \
    --python_out=. \
    --grpc_python_out=. \
    ./protos/shazam.proto

# Copier vers le client (optionnel)
RUN mkdir -p /client/protos && \
    cp ./shazam_pb2.py /client && \
    cp ./shazam_pb2_grpc.py /client && \
    cp ./protos/shazam.proto /client/protos/

# Flask
ENV FLASK_APP=app.py
ENV FLASK_RUN_HOST=0.0.0.0

EXPOSE 5000 5051

CMD ["python", "app.py"]
