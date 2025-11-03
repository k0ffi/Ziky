import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Platform, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import RecordButton from './composants/RecordButton';
import PlayButton from './composants/PlayButton';
import Controller from './api/Controller';

// --- Composant pour afficher la réponse ---
const ResponseDisplay = ({ response }) => (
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

export default function App() {
  const [server, setServer] = useState('http://192.168.1.101:5000');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastRecording, setLastRecording] = useState(null);
  const [hasPermission, setHasPermission] = useState(false);
  const recordSystemRef = useRef(null);
  const controllerRef = useRef(new Controller('192.168.1.101', 5000));

  useEffect(() => {
    recordSystemRef.current = new (require('./composants/RecordSystem').default)();
    const init = async () => {
      const granted = await recordSystemRef.current.requestPermission();
      setHasPermission(granted);
      if (!granted) Alert.alert('Permission micro refusée', 'Vous devez autoriser le micro pour enregistrer.');
    };
    init();
  }, []);

  // ----- Ping -----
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

  // ----- Envoyer audio -----
  const sendAudio = async () => {
    if (!lastRecording) {
      setResponse({ error: 'Aucun enregistrement disponible à envoyer' });
      return;
    }

    setLoading(true);
    setResponse(null);
    try {
      const fileUri = lastRecording;
      const fileBlob = await fetch(fileUri).then(res => res.arrayBuffer());
      const uint8Array = new Uint8Array(fileBlob);

      let binaryBase64 = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binaryBase64 += String.fromCharCode(uint8Array[i]);
      }
      const audioContentB64 = btoa(binaryBase64);

      const payload = {
        audio_path: fileUri.split('/').pop(),
        audio_content: audioContentB64
      };

      const res = await fetch(`${server}/shazam`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setResponse({ error: String(err) });
    } finally {
      setLoading(false);
    }
  };

  // Callback pour récupérer le dernier slice
  const handleNewSlice = (uri) => {
    setLastRecording(uri);
  };

  // Observer lastRecording et envoyer automatiquement un audio
  useEffect(() => {
    if (lastRecording) {
      sendAudio();
    }
  }, [lastRecording]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <Text style={styles.label}>Server IP:</Text>
        <TextInput style={styles.input} value={server} onChangeText={setServer} autoCapitalize="none" />

        <Button title={loading ? 'Sending...' : 'Ping'} onPress={sendPing} disabled={loading} />
        <View style={{ marginVertical: 10 }} />
        <Button title={loading ? 'Envoi en cours...' : 'Envoyer dernier enregistrement'} onPress={sendAudio} disabled={loading} />

        <ResponseDisplay response={response} />

        <RecordButton
          recordSystem={recordSystemRef.current}
          hasPermission={hasPermission}
          sliceDuration={5}
          onRecorded={handleNewSlice}
          controller={controllerRef.current}
        />

        <PlayButton uri={lastRecording} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: Platform.OS === 'web' ? 40 : 20 },
  label: { marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#aaa', padding: 8, borderRadius: 8, marginBottom: 12 },
  result: { marginTop: 20, borderTopWidth: 1, borderColor: '#eee', paddingTop: 10 },
  subtitle: { fontWeight: '600', marginBottom: 6 },
  error: { color: 'red' }
});
