import grpc
import shazam_pb2
import shazam_pb2_grpc



def run():
    # On se connecte au serveur gRPC local sur le port 50051
    with grpc.insecure_channel("web:5051") as channel:
        stub = shazam_pb2_grpc.ShazamServiceStub(channel)
        # Exemple d'appel
        response = stub.SendAudio(
            shazam_pb2.SendAudioRequest(audio_path="song.mp3")
        )
    print(f"Success: {response.success}")
    print(f"Message: {response.message}")

if __name__ == "__main__":
    run()
