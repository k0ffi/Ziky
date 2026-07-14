import { HubConnectionBuilder, HubConnection } from "@microsoft/signalr";
import type { Playlist } from "../components/Playlist";
import { GATEWAY_URL } from "./config";

let albumConnection: HubConnection | null = null;

export function startAlbumSignalR(onAlbumsReceived: (albums: Playlist[]) => void) {
    if (albumConnection) return;

    albumConnection = new HubConnectionBuilder()
        .withUrl(`${GATEWAY_URL}/albumHub`)
        .withAutomaticReconnect()
        .build();

    albumConnection.start()
        .then(async () => {
            console.log("✔ AlbumHub connecté");

            // 1. Listen
            albumConnection!.on("AlbumUpdated", async () => {
                const albums = await albumConnection!.invoke<Playlist[]>("GetAllAlbumsSignalR");
                onAlbumsReceived(albums);
            });

            // 2. Initial load
            const initial = await albumConnection!.invoke<Playlist[]>("GetAllAlbumsSignalR");
            onAlbumsReceived(initial);
        })
        .catch(err => console.error("❌ AlbumHub error:", err));
}

export function stopAlbumSignalR() {
    if (albumConnection) {
        albumConnection.stop();
        albumConnection = null;
        console.log("AlbumHub déconnecté");
    }
}

export function getAlbumConnection() {
    return albumConnection;
}
