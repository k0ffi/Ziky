import { HubConnectionBuilder, HubConnection } from "@microsoft/signalr";

let shazamConnection: HubConnection | null = null;

export function startShazamSignalR(onResult: (title: string) => void) {
    if (shazamConnection) return;

    shazamConnection = new HubConnectionBuilder()
        .withUrl("http://192.168.1.101:9870/shazamHub", {
            transport: 1 // WebSockets only
        })
        .withAutomaticReconnect()
        .build();

    shazamConnection.on("ReceiveResult", (title) => {
        onResult(title);
    });

    shazamConnection.start()
        .then(() => console.log("✔ ShazamHub connecté"))
        .catch(err => console.error("❌ ShazamHub erreur:", err));
}

export function getShazamConnection() {
    return shazamConnection;
}
