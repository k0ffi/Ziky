import React, { useRef, useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native';
import { Audio } from 'expo-av';

export default function App() {
  const [server, setServer] = useState('http://192.168.1.101:5000');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [lastRecording, setLastRecording] = useState<string | null>(null);
  const [recordingStatus, setRecordingStatus] = useState<string | null>(null);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const sliceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const sendPing = async () => {
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch(`${server}/ping`);
      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setResponse({ error: String(err) });
    } finally {
      setLoading(false);
    }
  };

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
      setRecordingStatus('Enregistrement en cours (5s)...');

      sliceTimerRef.current = setTimeout(async () => {
        await stopRecordingSlice();
      }, 5000);
    } catch (err) {
      console.error('Recording error:', err);
      setRecordingStatus(`Erreur enregistrement: ${err}`);
    }
  };

  const stopRecordingSlice = async () => {
    if (!recordingRef.current) return;
    try {
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI()!;
      recordingRef.current = null;
      if (sliceTimerRef.current) clearTimeout(sliceTimerRef.current);
      sliceTimerRef.current = null;

      setLastRecording(uri);
      setRecordingStatus('Enregistrement terminé, envoi en cours...');
      await convertAndSendAudio(uri);
    } catch (err) {
      console.error('Stop recording error:', err);
      setRecordingStatus(`Erreur stop: ${err}`);
    }
  };

  const convertAndSendAudio = async (fileUri: string) => {
    try {
      const fileArrayBuffer = await fetch(fileUri).then(res => res.arrayBuffer());
      const uint8Array = new Uint8Array(fileArrayBuffer);

      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      const audioContentB64 = btoa(binary);
      const fileName = fileUri.split('/').pop();

      await sendAudio({ audio_path: fileName, audio_content: audioContentB64 });
    } catch (err) {
      console.error('Conversion audio error:', err);
      setRecordingStatus(`Impossible de convertir l’audio: ${err}`);
    }
  };

  const sendAudio = async (payload: { audio_path: string | undefined; audio_content: string }) => {
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch(`${server}/shazam`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setResponse(data);
      setRecordingStatus('Envoi terminé'); // met à jour le status dès que le serveur répond
    } catch (err) {
      setResponse({ error: String(err) });
      setRecordingStatus(`Erreur envoi: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  const ResponseDisplay = ({ response }: { response: any }) => (
    <View style={styles.result}>
      <Text style={styles.subtitle}>Response:</Text>
      {response ? (
        response.error ? (
          <Text style={styles.error}>{response.error}</Text>
        ) : (
          <Text selectable>{JSON.stringify(response, null, 2)}</Text>
        )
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

      <Button title={loading ? 'Ping en cours...' : 'Ping'} onPress={sendPing} disabled={loading} />
      <View style={{ marginVertical: 10 }} />

      <Button title="Enregistrer 5s" onPress={startRecordingSlice} />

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
