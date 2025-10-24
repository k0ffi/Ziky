import grpc
import shazam_pb2
import shazam_pb2_grpc
import os

def run():
    file_path = "song.mp3"

    # Vérifie que le fichier existe
    if not os.path.isfile(file_path):
        raise FileNotFoundError(f"Le fichier {file_path} n'existe pas")

    # Lit le fichier en binaire (blob)
    with open(file_path, "rb") as f:
        audio_data = f.read()

    # On se connecte au serveur gRPC
    with grpc.insecure_channel("web:5051") as channel:
        stub = shazam_pb2_grpc.ShazamServiceStub(channel)
        # Envoie du fichier en tant que blob
        response = stub.SendAudio(
            shazam_pb2.SendAudioRequest(
                audio_path=file_path,
                audio_content=audio_data  # le blob ici
            )
        )

    print(f"Success: {response.success}")
    print(f"Message: {response.message}")

if __name__ == "__main__":
    run()
