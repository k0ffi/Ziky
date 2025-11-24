// src/components/ShazamPage.tsx
import { useState, useRef, useEffect } from "react";
import { Box, Button, Typography, CircularProgress } from "@mui/material";
import { getShazamConnection, startShazamSignalR } from "../api/shazamSignalRClient";

export function ShazamPage() {
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [detectedTitle, setDetectedTitle] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<BlobPart[]>([]);

    useEffect(() => {
        startShazamSignalR();
    }, []);

    const startRecording = async () => {
        setDetectedTitle(null);
        setError(null);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            chunksRef.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            recorder.onstop = () => handleAudioReady();

            recorder.start();
            setIsRecording(true);

        } catch (err: any) {
            setError(err.message);
        }
    };

    const stopRecording = () => {
        if (!mediaRecorderRef.current) return;
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
        setIsRecording(false);
    };

    const handleAudioReady = async () => {
        setIsProcessing(true);

        try {
            const blob = new Blob(chunksRef.current, { type: "audio/webm" });
            const base64 = await blobToBase64(blob);

            const conn = getShazamConnection();
            if (!conn) throw new Error("SignalR non connecté à ShazamHub");

            const requestId = crypto.randomUUID();

            const handler = (title: string) => {
                setDetectedTitle(title);
                setIsProcessing(false);
                conn.off("ReceiveResult", handler);
            };

            conn.on("ReceiveResult", handler);

            await conn.invoke(
                "SendAudioGetNameOnly",
                requestId,
                "",         // audioPath => vide (on utilise le base64)
                base64      // audioBase64
            );

        } catch (err: any) {
            setError(err.message);
            setIsProcessing(false);
        }
    };

    const blobToBase64 = (blob: Blob): Promise<string> =>
        new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result?.toString().split(",")[1] || "");
            reader.readAsDataURL(blob);
        });

    return (
        <Box
            sx={{
                p: 4,
                maxWidth: 420,
                borderRadius: "20px",
                background: "rgba(0,0,0,0.5)",
                backdropFilter: "blur(12px)",
                display: "flex",
                flexDirection: "column",
                gap: 2,
            }}
        >
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
                🎵 Reconnaissance musicale
            </Typography>

            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Appuie sur Start, laisse la musique jouer, puis Stop.
            </Typography>

            <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={isRecording || isProcessing}
                    onClick={startRecording}
                >
                    Start
                </Button>

                <Button
                    variant="outlined"
                    color="error"
                    disabled={!isRecording}
                    onClick={stopRecording}
                >
                    Stop
                </Button>
            </Box>

            {isProcessing && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CircularProgress size={22} />
                    <Typography>Analyse en cours…</Typography>
                </Box>
            )}

            {detectedTitle && (
                <Typography sx={{ mt: 2 }}>
                    🎧 Titre détecté : <b>{detectedTitle}</b>
                </Typography>
            )}

            {error && (
                <Typography sx={{ color: "red", mt: 2 }}>
                    {error}
                </Typography>
            )}
        </Box>
    );
}
