import time
import threading
from concurrent import futures
import socket
import tempfile
import asyncio
from shazamio import Shazam



import redis
import grpc
from flask import Flask, request, jsonify

import shazam_pb2
import shazam_pb2_grpc

# -----------------------------
# Redis setup
# -----------------------------
app = Flask(__name__)
cache = redis.Redis(host='redis', port=6379)

def get_hit_count():
    retries = 5
    while True:
        try:
            return cache.incr('hits')
        except redis.exceptions.ConnectionError as exc:
            if retries == 0:
                raise exc
            retries -= 1
            time.sleep(0.5)

@app.route('/')
def hello():
    count = get_hit_count()
    return f'Hello World! I have been seen {count} times.\n'


# -----------------------------
# Ping HTTP pour tester le serveur
# -----------------------------
@app.route('/ping', methods=['POST', 'GET'])
def ping():
    # GET : juste pong
    if request.method == 'GET':
        return jsonify({'success': True, 'reply': 'pong'})

    # POST : message custom
    data = request.json or {}
    msg = data.get('message', 'hello')
    return jsonify({'success': True, 'reply': msg})


@app.route('/shazam', methods=['POST'])
def shazam_post():
    data = request.json
    audio_path = data.get('audio_path')
    audio_content_b64 = data.get('audio_content')  # base64 string

    if not audio_path or not audio_content_b64:
        return jsonify({'success': False, 'message': 'audio_path et audio_content requis'}), 400

    # Décoder Base64 en bytes
    import base64
    audio_content = base64.b64decode(audio_content_b64)

    # Envoyer au serveur gRPC
    with grpc.insecure_channel('localhost:5051') as channel:
        stub = shazam_pb2_grpc.ShazamServiceStub(channel)
        request_grpc = shazam_pb2.SendAudioRequest(
            audio_path=audio_path,
            audio_content=audio_content
        )
        response = stub.SendAudio(request_grpc)

    return jsonify({'success': response.success, 'resultat': response.message})


# -----------------------------
# gRPC Service
# -----------------------------
class ShazamServiceServicer(shazam_pb2_grpc.ShazamServiceServicer):
    def SendAudio(self, request, context):
        audio_path = request.audio_path
        audio_content = request.audio_content  # le blob reçu
        print(f"Received audio path: {audio_path}, {len(audio_content)} bytes")

        # Créer un fichier temporaire pour Shazam
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=True) as tmp_file:
            tmp_file.write(audio_content)
            tmp_file.flush()  # s'assurer que tout est écrit
            shazam = Shazam()
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            out = loop.run_until_complete(shazam.recognize(tmp_file.name))  # fichier temporaire
            loop.close()

            urlsong = out["track"]["hub"]["actions"][1]["uri"]
            image = out["track"]["images"]["background"]

            out = out["track"]
            out.pop("layout", None)
            out.pop("type", None)
            out.pop("key", None)
            out.pop("images", None)
            out.pop("subject", None)
            out.pop("href", None)
            out.pop("matches", None)
            out.pop("location", None)
            out.pop("timestamp", None)
            out.pop("timezone", None)
            out.pop("hub", None)
            out.pop("share", None)
            out.pop("sections", None)

            out.pop("url", None)
            out.pop("artists", None)
            out.pop("urlparams", None)
            out.pop("myshazam", None)
            out.pop("highlightsurls", None)
            out.pop("relatedtracksurl", None)
            out.pop("albumadamid", None)
            out.pop("trackadamid", None)
            out["genres"]= out["genres"]["primary"]

            out["songlink"]=urlsong
            out["cover"] = image

            # out["images"].pop("joecolor", None)


        return shazam_pb2.SendAudioResponse(
            success=True,
            message=f"{out}"
        )
        
def serve_grpc():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    shazam_pb2_grpc.add_ShazamServiceServicer_to_server(ShazamServiceServicer(), server)
    server.add_insecure_port('0.0.0.0:5051')
    print("gRPC server started on port 5051")
    server.start()
    server.wait_for_termination()  # Bloque correctement le thread principal

# -----------------------------
# Helper : attendre que gRPC soit prêt
# -----------------------------
def wait_for_grpc(host='localhost', port=5051, timeout=10):
    start = time.time()
    while time.time() - start < timeout:
        try:
            with socket.create_connection((host, port), timeout=1):
                print("gRPC server ready")
                return
        except (ConnectionRefusedError, OSError):
            time.sleep(0.5)
    raise RuntimeError("gRPC server not ready after timeout")

# -----------------------------
# Fonction pour appeler gRPC depuis Flask
# -----------------------------
def send_audio_to_grpc(audio_path):
    with grpc.insecure_channel('localhost:5051') as channel:
        stub = shazam_pb2_grpc.ShazamServiceStub(channel)
        request = shazam_pb2.SendAudioRequest(audio_path=audio_path)
        response = stub.SendAudio(request)
        return response

# -----------------------------
# Flask endpoint
# -----------------------------
@app.route('/shazam', methods=['POST'])
def shazam():
    data = request.json
    audio_path = data.get('audio_path')
    if not audio_path:
        return jsonify({'success': False, 'message': 'audio_path is required'}), 400

    response = send_audio_to_grpc(audio_path)
    return jsonify({'success': response.success, 'message': response.message})

# -----------------------------
# Démarrage du serveur
# -----------------------------
if __name__ == '__main__':
    # Lance gRPC dans un thread non daemon pour éviter qu'il soit tué par Flask reloader
    grpc_thread = threading.Thread(target=serve_grpc)
    grpc_thread.start()

    # Attend que gRPC soit prêt avant de lancer Flask
    wait_for_grpc()

    # Lance Flask avec le reloader désactivé pour éviter conflits avec le thread gRPC
    app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False)
