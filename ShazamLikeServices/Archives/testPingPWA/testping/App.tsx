import React, { useState } from 'react';
import { View, Text, TextInput, Button, SafeAreaView, StyleSheet, Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';

export default function App() {
  const [server, setServer] = useState('http://192.168.37.129:5000'); // IP de ton host
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  // ----- Ping -----
  async function sendPing() {
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch(`${server}/ping`, { method: 'GET' });
      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setResponse({ error: String(err) });
    } finally {
      setLoading(false);
    }
  }

  // ----- Envoyer audio -----
  async function sendAudio() {
    setLoading(true);
    setResponse(null);

    try {
      const asset = Asset.fromModule(require('./assets/buzzer-or-wrong-answer-20582.mp3'));
      await asset.downloadAsync();
      const fileUri = asset.localUri || asset.uri;

      const fileBlob = await fetch(fileUri).then(res => res.arrayBuffer());
      const uint8Array = new Uint8Array(fileBlob);

      let binaryBase64 = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binaryBase64 += String.fromCharCode(uint8Array[i]);
      }
      const audioContentB64 = btoa(binaryBase64);

      const payload = {
        audio_path: 'buzzer-or-wrong-answer-20582.mp3',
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
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.label}>Server IP:</Text>
      <TextInput style={styles.input} value={server} onChangeText={setServer} autoCapitalize="none" />

      <Button title={loading ? 'Sending...' : 'Ping'} onPress={sendPing} disabled={loading} />
      <View style={{ marginVertical: 10 }} />
      <Button title={loading ? 'Envoi en cours...' : 'Envoyer buzzer-or-wrong-answer-20582.mp3'} onPress={sendAudio} disabled={loading} />

      <View style={styles.result}>
        <Text style={styles.subtitle}>Response:</Text>
        {response ? (
          response.error ? <Text style={styles.error}>{response.error}</Text> : <Text selectable>{JSON.stringify(response, null, 2)}</Text>
        ) : (
          <Text style={{ opacity: 0.6 }}>Aucune réponse pour l'instant.</Text>
        )}
      </View>
    </SafeAreaView>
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
