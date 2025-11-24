import React, { useRef, useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native';
import { Audio } from 'expo-av';
import * as SignalR from '@microsoft/signalr';

export default function App() {
  const [server, setServer] = useState('http://192.168.1.101:8080');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [lastRecording, setLastRecording] = useState<string | null>(null);
  const [recordingStatus, setRecordingStatus] = useState<string | null>(null);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const sliceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // SignalR connection
  const connectionRef = useRef<SignalR.HubConnection | null>(null);

  // Connexion au hub
  useEffect(() => {
    const connection = new SignalR.HubConnectionBuilder()
      .withUrl(`${server}/shazamHub`)
      .withAutomaticReconnect()
      .build();

    connection.on("ReceiveResult", (requestId, success, message) => {
      setResponse({ requestId, success, message });
      setRecordingStatus("Réponse reçue du serveur.");
    });

    //TITRE only
    // connection.on("ReceiveResult", (message) => {
    //   setResponse({message });
    //   setRecordingStatus("Réponse reçue du serveur.");
    // });

    connection.on("ReceiveAudioTitle", (title) => {
      setResponse({ title });
      setRecordingStatus(`Titre reçu: ${title}`);
    });

    connection.start()
      .then(() => console.log("SignalR connecté"))
      .catch(err => console.error("SignalR ERROR:", err));

    connectionRef.current = connection;

    return () => {
      connection.stop();
    };
  }, [server]);

  // Ping via SignalR — conforme au proto gRPC
  const sendPing = async () => {
    if (!connectionRef.current) return;
    setLoading(true);
    try {
      await connectionRef.current.invoke("Ping", "Hello from client");
      setResponse({ message: "Ping envoyé via SignalR" });
    } catch (err) {
      setResponse({ error: String(err) });
    } finally {
      setLoading(false);
    }
  };

  // ---------------- Enregistrement 5s ----------------
  const startRecordingSlice = async () => {
    try {
      if (recordingRef.current) return;

      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        setRecordingStatus('Microphone non autorisé');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY);
      await recording.startAsync();
      recordingRef.current = recording;
      setRecordingStatus('Enregistrement (5s)...');

      sliceTimerRef.current = setTimeout(async () => {
        await stopRecordingSlice();
      }, 5000);
    } catch (err) {
      console.error(err);
      setRecordingStatus(`Erreur: ${err}`);
    }
  };

  const stopRecordingSlice = async () => {
    if (!recordingRef.current) return;
    try {
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI()!;
      recordingRef.current = null;
      if (sliceTimerRef.current) clearTimeout(sliceTimerRef.current);

      setLastRecording(uri);
      setRecordingStatus('Conversion audio...');
      await convertAndSendAudio(uri);
    } catch (err) {
      console.error(err);
      setRecordingStatus(`Erreur: ${err}`);
    }
  };

  const convertAndSendAudio = async (fileUri: string) => {
    try {
      const arrayBuffer = await fetch(fileUri).then(res => res.arrayBuffer());
      const uint8Array = new Uint8Array(arrayBuffer);

      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }

      const audioB64 = btoa(binary);
      const fileName = fileUri.split('/').pop();

      await sendAudio("req-audio-1", fileName, audioB64);
    } catch (err) {
      console.error(err);
      setRecordingStatus(`Erreur conversion: ${err}`);
    }
  };

  const sendAudio = async (requestId: string, audioPath: string | undefined, audioBase64: string) => {
    if (!connectionRef.current) return;
    setRecordingStatus('Envoi audio...');
    try {
      await connectionRef.current.invoke(
        "SendAudio",
        requestId,
        audioPath,
        audioBase64
      );
      setRecordingStatus('Audio envoyé (SignalR)');
    } catch (err) {
      setRecordingStatus(`Erreur SignalR: ${err}`);
    }
  };

  // ---------------- Enregistrement  5s et obtenir uniquemnet le titre ----------------
  const startRecordingTitleSlice = async () => {
    try {
      if (recordingRef.current) return;

      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        setRecordingStatus('Microphone non autorisé');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY);
      await recording.startAsync();
      recordingRef.current = recording;
      setRecordingStatus('Enregistrement pour titre (5s)...');

      sliceTimerRef.current = setTimeout(async () => {
        if (!recordingRef.current) return;
        await recordingRef.current.stopAndUnloadAsync();
        const uri = recordingRef.current.getURI()!;
        recordingRef.current = null;
        if (sliceTimerRef.current) clearTimeout(sliceTimerRef.current);

        setLastRecording(uri);
        setRecordingStatus('Conversion audio pour titre...');
        await convertAndSendAudioTitleOnly(uri);
      }, 5000);
    } catch (err) {
      console.error(err);
      setRecordingStatus(`Erreur: ${err}`);
    }
  };

  const convertAndSendAudioTitleOnly = async (fileUri: string) => {
    try {
      const arrayBuffer = await fetch(fileUri).then(res => res.arrayBuffer());
      const uint8Array = new Uint8Array(arrayBuffer);

      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }

      const audioB64 = btoa(binary);
      const fileName = fileUri.split('/').pop();

      await sendAudioGetNameOnly("req-audio-title", fileName, audioB64);
    } catch (err) {
      console.error(err);
      setRecordingStatus(`Erreur conversion: ${err}`);
    }
  };

  const sendAudioGetNameOnly = async (requestId: string, audioPath: string | undefined, audioBase64: string) => {
    if (!connectionRef.current) return;
    setRecordingStatus('Envoi audio (titre seulement)...');
    try {
      await connectionRef.current.invoke(
        "SendAudioGetNameOnly",
        requestId,
        audioPath,
        audioBase64
      );
    } catch (err) {
      setRecordingStatus(`Erreur SignalR: ${err}`);
    }
  };

  // ---------------- JSX ----------------
  const ResponseDisplay = ({ response }: { response: any }) => (
    <View style={styles.result}>
      <Text style={styles.subtitle}>Response:</Text>
      {response ? (
        response.error
          ? <Text style={styles.error}>{response.error}</Text>
          : <Text selectable>{JSON.stringify(response, null, 2)}</Text>
      ) : (
        <Text style={{ opacity: 0.6 }}>Aucune réponse pour l'instant.</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.label}>Server IP:</Text>
      <TextInput
        style={styles.input}
        value={server}
        onChangeText={setServer}
        autoCapitalize="none"
      />

      <Button title="Ping (SignalR)" onPress={sendPing} disabled={loading} />
      <View style={{ marginVertical: 10 }} />

      <Button title="Enregistrer 5s" onPress={startRecordingSlice} />
      <View style={{ marginVertical: 10 }} />

      <Button title="Enregistrer 5s get title only" onPress={startRecordingTitleSlice} />
      <View style={{ marginVertical: 10 }} />

      {recordingStatus && <Text style={{ marginVertical: 10 }}>{recordingStatus}</Text>}

      <ResponseDisplay response={response} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: Platform.OS === 'web' ? 40 : 20 },
  label: { marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#aaa', padding: 8, borderRadius: 8, marginBottom: 12 },
  result: { marginTop: 20, borderTopWidth: 1, borderColor: '#eee', paddingTop: 10 },
  subtitle: { fontWeight: '600', marginBottom: 6 },
  error: { color: 'red' },
});
