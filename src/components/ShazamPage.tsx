import { useEffect, useState } from "react";
import { Box, Button, Typography, CircularProgress } from "@mui/material";
import { startShazamSignalR, getShazamConnection } from "../api/shazamSignalRClient";

export function ShazamPage() {
    const [listening, setListening] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        startShazamSignalR((title) => {
            setLoading(false);
            setListening(false);
            setResult(title || "Titre inconnu");
        });
    }, []);

    async function recordAndSend() {
        setListening(true);
        setLoading(true);
        setResult(null);

        // 🎙 Capture audio du PC
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                echoCancellation: false,
                noiseSuppression: false,
                autoGainControl: false
            }
        });

        const mediaRecorder = new MediaRecorder(stream);
        const chunks: BlobPart[] = [];

        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

        return new Promise<void>((resolve) => {
            mediaRecorder.onstop = async () => {
                const blob = new Blob(chunks, { type: "audio/webm" });
                const arrayBuffer = await blob.arrayBuffer();
                const base64Audio = btoa(
                    new Uint8Array(arrayBuffer)
                        .reduce((data, byte) => data + String.fromCharCode(byte), "")
                );

                const conn = getShazamConnection();
                if (!conn) {
                    alert("SignalR pas connecté");
                    setLoading(false);
                    return;
                }

                const requestId = crypto.randomUUID();

                await conn.invoke("SendAudioGetNameOnly", requestId, "mic-record.webm", base64Audio);

                resolve();
            };

            mediaRecorder.start();
            setTimeout(() => mediaRecorder.stop(), 3000); // 🎧 3 sec
        });
    }

    return (
        <Box sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="h3" sx={{ mb: 4 }}>
                🎵 Shazam
            </Typography>

            {!listening && (
                <Button
                    variant="contained"
                    size="large"
                    onClick={recordAndSend}
                >
                    🎤 Écouter 3 secondes
                </Button>
            )}

            {listening && (
                <Box sx={{ my: 4 }}>
                    <CircularProgress />
                    <Typography sx={{ mt: 2 }}>Écoute en cours...</Typography>
                </Box>
            )}

            {result && (
                <Typography variant="h5" sx={{ mt: 4 }}>
                    🎶 Résultat : <b>{result}</b>
                </Typography>
            )}
        </Box>
    );
}
