import { HubConnectionBuilder, HubConnection } from "@microsoft/signalr";
import { GATEWAY_URL } from "./config";

let shazamConnection: HubConnection | null = null;

export function startShazamSignalR(onResult: (title: string) => void) {
    if (shazamConnection) return;

    shazamConnection = new HubConnectionBuilder()
        .withUrl(`${GATEWAY_URL}/shazamHub`, {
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
