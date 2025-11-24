import { HubConnectionBuilder, HubConnection } from "@microsoft/signalr";

let shazamConnection: HubConnection | null = null;

export function startShazamSignalR(onResult: (title: string) => void) {
    if (shazamConnection) return;

    shazamConnection = new HubConnectionBuilder()
        .withUrl("http://localhost:9870/shazamHub")
        .withAutomaticReconnect()
        .build();

    shazamConnection.start()
        .then(() => {
            console.log("✔ ShazamHub connecté");

            shazamConnection!.on("ReceiveResult", (result) => {
                console.log("🎵 Résultat reçu :", result);
                onResult(result);
            });
        })
        .catch(err => console.error("❌ ShazamHub erreur:", err));
}

export function stopShazamSignalR() {
    shazamConnection?.stop();
    shazamConnection = null;
}

export function getShazamConnection() {
    return shazamConnection;
}
