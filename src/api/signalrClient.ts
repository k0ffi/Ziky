import { HubConnectionBuilder, HubConnection } from "@microsoft/signalr";
import type { Track } from "../components/Playlist";
import { GATEWAY_URL } from "./config";

let connection: HubConnection | null = null;

export function startSignalR(onTracksReceived: (tracks: Track[]) => void) {
    if (connection) return;

    connection = new HubConnectionBuilder()
        .withUrl(`${GATEWAY_URL}/musiqueHub`)
        .withAutomaticReconnect()
        .build();

    connection.start()
        .then(async () => {
            console.log("SignalR connecté");

            // 1. Ecoute des mises à jour live
            connection!.on("UpdateMusiqueList", (tracks: Track[]) => {
                console.log("🎵 Update via SignalR:", tracks);
                onTracksReceived(tracks);
            });

            // 2. Appel de la méthode backend pour tout récupérer au départ
            try {
                const initialTracks = await connection!.invoke<Track[]>("GetAllMusiquesSignalR");
                console.log("Playlist initiale via SignalR:", initialTracks);
                onTracksReceived(initialTracks);
            } catch (err) {
                console.error("Erreur GetAllMusiquesSignalR:", err);
            }
        })
        .catch(err => console.error("Erreur SignalR:", err));
}


export function stopSignalR() {
    if (connection) {
        connection.stop();
        connection = null;
        console.log("SignalR déconnecté");
    }
}
