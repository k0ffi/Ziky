import { HubConnectionBuilder, HubConnection } from "@microsoft/signalr";
import type { Track } from "../components/Playlist";

let connection: HubConnection | null = null;

export function startSignalR(onTracksReceived: (tracks: Track[]) => void) {
    if (connection) return;

    connection = new HubConnectionBuilder()
        .withUrl("http://localhost:9866/musiqueHub")
        .withAutomaticReconnect()
        .build();

    connection.start()
        .then(() => {
            console.log("SignalR connecté");

            connection!.on("UpdateMusiqueList", (tracks: Track[]) => {
                console.log("Playlist reçue via SignalR:", tracks);
                onTracksReceived(tracks);
            });
        })
        .catch(err => console.error(" Erreur SignalR:", err));
}

export function stopSignalR() {
    if (connection) {
        connection.stop();
        connection = null;
        console.log("SignalR déconnecté");
    }
}
