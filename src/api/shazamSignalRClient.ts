// src/api/shazamSignalRClient.ts
import { HubConnectionBuilder, HubConnection } from "@microsoft/signalr";

let shazamConnection: HubConnection | null = null;

export function startShazamSignalR() {
    if (shazamConnection) return;

    shazamConnection = new HubConnectionBuilder()
        .withUrl("http://localhost:9870/shazamHub") // adapte l'URL
        .withAutomaticReconnect()
        .build();

    shazamConnection.start()
        .then(() => console.log("✔ ShazamHub connecté"))
        .catch(err => console.error("❌ ShazamHub erreur:", err));
}

export function getShazamConnection() {
    return shazamConnection;
}
