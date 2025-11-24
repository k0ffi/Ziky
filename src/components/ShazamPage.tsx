import { useEffect, useState } from "react";
import { Box, Button, Typography, CircularProgress } from "@mui/material";
import { startShazamSignalR, getShazamConnection } from "../api/shazamSignalRClient";

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile } from "@ffmpeg/util";

export function ShazamPage() {
    const [listening, setListening] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // ======== INIT SIGNALR LISTENER ========
    useEffect(() => {
        startShazamSignalR((title) => {
            setLoading(false);
            setListening(false);
            setResult(title || "Titre inconnu");
        });
    }, []);

    // ======== CONVERT WEBM → WAV (compatible Shazamio) ========
    async function convertBlobToWavBase64(blob: Blob): Promise<string> {
        console.log("🎧 CONVERSION WebM → WAV…");

        const ffmpeg = new FFmpeg();
        await ffmpeg.load();

        const arrayBuffer = await blob.arrayBuffer();
        const webmData = new Uint8Array(arrayBuffer);

        await ffmpeg.writeFile("input.webm", webmData);

        // Convertir en WAV PCM 16-bit
        await ffmpeg.exec(["-i", "input.webm", "-ar", "44100", "-ac", "2", "output.wav"]);

        const wav = await ffmpeg.readFile("output.wav");

        // Convert WAV en base64
        let binary = "";
        wav.forEach((b) => (binary += String.fromCharCode(b)));

        return btoa(binary);
    }

    // ======== ENREGISTREMENT + ENVOI ========
    async function recordAndSend() {
        setListening(true);
        setLoading(true);
        setResult(null);

        console.log("🎙 Capture audio démarrée…");

        let stream: MediaStream;

        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                }
            });
        } catch (err) {
            alert("Micro non autorisé.");
            setListening(false);
            setLoading(false);
            return;
        }

        const mediaRecorder = new MediaRecorder(stream);
        const chunks: BlobPart[] = [];

        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

        mediaRecorder.onstop = async () => {
            console.log("🎧 Enregistrement stoppé");

            const blob = new Blob(chunks, { type: "audio/webm" });

            console.log("FORMAT ENREGISTRÉ:", blob.type, "taille:", blob.size);

            // Convertir en WAV → compatible backend
            const base64Wav = await convertBlobToWavBase64(blob);

            console.log("📨 Envoi au SignalR… WAV:", base64Wav.length, "chars");

            const conn = getShazamConnection();
            if (!conn) {
                alert("SignalR pas connecté");
                setLoading(false);
                setListening(false);
                return;
            }

            const requestId = crypto.randomUUID();

            try {
                await conn.invoke(
                    "SendAudioGetNameOnly",
                    requestId,
                    "mic.wav",
                    base64Wav
                );
            } catch (err) {
                console.error("❌ Erreur SignalR:", err);
                alert("Erreur d’envoi SignalR");
                setLoading(false);
                setListening(false);
            }
        };

        // Lancer 3 secondes d'écoute
        mediaRecorder.start();
        console.log("🎧 Enregistrement (3s)…");

        setTimeout(() => mediaRecorder.stop(), 3000);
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
                    <Typography sx={{ mt: 2 }}>Écoute en cours…</Typography>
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
