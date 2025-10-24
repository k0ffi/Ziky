import grpc
import shazam_pb2
import shazam_pb2_grpc
from pydub import AudioSegment
import io
import os

def run():
    file_path = "song.mp3"

    if not os.path.isfile(file_path):
        raise FileNotFoundError(f"Le fichier {file_path} n'existe pas")

    # Charge le MP3
    audio = AudioSegment.from_file(file_path)

    audio_15s = audio[:15 * 1000]  # pydub = millisecondes

    buf = io.BytesIO()
    audio_15s.export(buf, format="mp3")
    audio_data = buf.getvalue()

    # Envoie au serveur gRPC
    with grpc.insecure_channel("web:5051") as channel:
        stub = shazam_pb2_grpc.ShazamServiceStub(channel)
        response = stub.SendAudio(
            shazam_pb2.SendAudioRequest(
                audio_path=file_path,
                audio_content=audio_data
            )
        )

    print(f"Success: {response.success}")
    print(f"Message: {response.message}")

if __name__ == "__main__":
    run()
