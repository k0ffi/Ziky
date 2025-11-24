// src/api/shazamSignalRClient.ts
import { HubConnectionBuilder, HubConnection, LogLevel } from "@microsoft/signalr";

let shazamConnection: HubConnection | null = null;

/**
 * Démarre la connexion SignalR vers ShazamHub
 * onResult reçoit toujours une string (titre ou message brut).
 */
export function startShazamSignalR(onResult: (text: string) => void) {
    if (shazamConnection) return;

    shazamConnection = new HubConnectionBuilder()
        .withUrl("http://192.168.1.101:9870/shazamHub")
        .withAutomaticReconnect()
        .configureLogging(LogLevel.Information)
        .build();

    // Handler unique pour tous les cas
    shazamConnection.on(
        "ReceiveResult",
        (arg1: any, arg2?: any, arg3?: any) => {
            // Cas 3 paramètres: (requestId, success, message)
            if (typeof arg2 === "boolean") {
                const message = String(arg3 ?? "");
                console.log("[Shazam] ReceiveResult (3 args):", { requestId: arg1, success: arg2, message });
                onResult(message);
            } else {
                // Cas 1 paramètre: (titleOnly)
                const title = String(arg1 ?? "");
                console.log("[Shazam] ReceiveResult (titleOnly):", title);
                onResult(title);
            }
        }
    );

    // Optionnel: si tu utilises Ping côté backend
    shazamConnection.on("ReceivePingResult", (ok: boolean, reply: string) => {
        console.log("[Shazam] PingResult:", ok, reply);
    });

    shazamConnection
        .start()
        .then(() => {
            console.log("✔ ShazamHub connecté");
        })
        .catch(err => {
            console.error("❌ ShazamHub erreur:", err);
        });
}

export function getShazamConnection() {
    return shazamConnection;
}
