// src/components/ShazamPage.tsx
import { useEffect, useState } from "react";
import {
    Box,
    Button,
    Typography,
    CircularProgress,
} from "@mui/material";
import { startShazamSignalR, getShazamConnection } from "../api/shazamSignalRClient";

export function ShazamPage() {
    const [listening, setListening] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Connexion SignalR + handler ReceiveResult
    useEffect(() => {
        startShazamSignalR((text) => {
            console.log("[ShazamPage] Résultat reçu:", text);
            setLoading(false);
            setListening(false);
            setError(null);
            setResult(text || "Titre inconnu");
        });
    }, []);

    async function recordAndSend() {
        setListening(true);
        setLoading(true);
        setResult(null);
        setError(null);

        try {
            // 🎙 Capture micro
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                },
            });

            const mediaRecorder = new MediaRecorder(stream);
            const chunks: BlobPart[] = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                }
            };

            mediaRecorder.onerror = (e) => {
                console.error("MediaRecorder error:", e.error);
                setError("Erreur d'enregistrement audio");
                setLoading(false);
                setListening(false);
            };

            mediaRecorder.onstop = async () => {
                try {
                    // Stopper toutes les tracks du stream
                    stream.getTracks().forEach(t => t.stop());

                    const blob = new Blob(chunks, { type: "audio/webm" });
                    const arrayBuffer = await blob.arrayBuffer();
                    const uint8 = new Uint8Array(arrayBuffer);

                    // Base64
                    let binary = "";
                    for (let i = 0; i < uint8.length; i++) {
                        binary += String.fromCharCode(uint8[i]);
                    }
                    const base64Audio = btoa(binary);

                    const conn = getShazamConnection();
                    if (!conn) {
                        setError("SignalR n'est pas connecté");
                        setLoading(false);
                        setListening(false);
                        return;
                    }

                    const requestId = crypto.randomUUID();

                    // 🔥 Appel SendAudioGetNameOnly côté Hub
                    await conn.invoke(
                        "SendAudioGetNameOnly",
                        requestId,
                        "mic-record.webm",
                        base64Audio
                    );
                } catch (err: any) {
                    console.error("Erreur post-enregistrement:", err);
                    setError("Erreur lors de l'envoi audio");
                    setLoading(false);
                    setListening(false);
                }
            };

            mediaRecorder.start();
            console.log("🎧 Enregistrement démarré...");
            // 3 secondes puis stop
            setTimeout(() => {
                if (mediaRecorder.state !== "inactive") {
                    mediaRecorder.stop();
                    console.log("🎧 Enregistrement stoppé (3s)");
                }
            }, 3000);
        } catch (err: any) {
            console.error("Erreur getUserMedia:", err);
            setError("Impossible d'accéder au micro");
            setLoading(false);
            setListening(false);
        }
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
                    disabled={loading}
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

            {loading && !listening && (
                <Box sx={{ my: 2 }}>
                    <CircularProgress size={20} />
                    <Typography sx={{ mt: 1, fontSize: 14 }}>
                        Analyse en cours...
                    </Typography>
                </Box>
            )}

            {error && (
                <Typography color="error" sx={{ mt: 3 }}>
                    {error}
                </Typography>
            )}

            {result && (
                <Typography variant="h5" sx={{ mt: 4 }}>
                    🎶 Résultat : <b>{result}</b>
                </Typography>
            )}
        </Box>
    );
}
