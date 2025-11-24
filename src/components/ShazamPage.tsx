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

    // ------------------------------------------------------------
    // 🔊 Convert WEBM → WAV (compatible avec ton backend Python)
    // ------------------------------------------------------------

    function audioBufferToWav(buffer: AudioBuffer) {
        const numOfChan = buffer.numberOfChannels;
        const btw = 16;
        const length = buffer.length * (btw / 8) * numOfChan + 44;
        const out = new ArrayBuffer(length);
        const view = new DataView(out);

        function writeUTFBytes(view: DataView, offset: number, string: string) {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        }

        let offset = 0;

        writeUTFBytes(view, offset, 'RIFF'); offset += 4;
        view.setUint32(offset, length - 8, true); offset += 4;
        writeUTFBytes(view, offset, 'WAVE'); offset += 4;
        writeUTFBytes(view, offset, 'fmt '); offset += 4;
        view.setUint32(offset, 16, true); offset += 4;
        view.setUint16(offset, 1, true); offset += 2;
        view.setUint16(offset, numOfChan, true); offset += 2;
        view.setUint32(offset, buffer.sampleRate, true); offset += 4;
        view.setUint32(offset, buffer.sampleRate * numOfChan * (btw / 8), true); offset += 4;
        view.setUint16(offset, numOfChan * (btw / 8), true); offset += 2;
        view.setUint16(offset, btw, true); offset += 2;
        writeUTFBytes(view, offset, 'data'); offset += 4;
        view.setUint32(offset, length - offset - 4, true); offset += 4;

        for (let c = 0; c < numOfChan; c++) {
            const channelData = buffer.getChannelData(c);
            let pos = 44 + c * 2;

            for (let i = 0; i < channelData.length; i++, pos += numOfChan * 2) {
                let sample = Math.max(-1, Math.min(1, channelData[i]));
                view.setInt16(pos, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
            }
        }

        return out;
    }

    async function convertWebmToWav(webmBlob: Blob): Promise<Blob> {
        const arrayBuffer = await webmBlob.arrayBuffer();
        const audioCtx = new AudioContext();
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

        const wavArrayBuffer = audioBufferToWav(audioBuffer);
        return new Blob([wavArrayBuffer], { type: "audio/wav" });
    }

    // ------------------------------------------------------------
    // 🎙 ENREGISTREMENT + ENVOI AU SIGNALR
    // ------------------------------------------------------------

    async function recordAndSend() {
        setListening(true);
        setLoading(true);
        setResult(null);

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
                const webmBlob = new Blob(chunks, { type: "audio/webm" });

                // 🔥 Convertir WEBM en WAV compatible Shazam
                const wavBlob = await convertWebmToWav(webmBlob);

                const arrayBuffer = await wavBlob.arrayBuffer();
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

                await conn.invoke(
                    "SendAudioGetNameOnly",
                    requestId,
                    "mic-record.wav",
                    base64Audio
                );

                resolve();
            };

            mediaRecorder.start();
            setTimeout(() => mediaRecorder.stop(), 3000);
        });
    }

    // ------------------------------------------------------------
    // UI
    // ------------------------------------------------------------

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
