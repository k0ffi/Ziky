import React, { useState } from 'react';
import { View, Text, TextInput, Button, SafeAreaView } from 'react-native';

export default function App() {
  const [server, setServer] = useState('http://192.168.1.101:5000'); // IP de ton host
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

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

  return (
    <SafeAreaView>
      <Text>Server IP:</Text>
      <TextInput value={server} onChangeText={setServer} autoCapitalize="none" />

      <Button title={loading ? 'Sending...' : 'Ping'} onPress={sendPing} disabled={loading} />

      <Text>Response:</Text>
      <Text>{response ? JSON.stringify(response, null, 2) : 'No response yet.'}</Text>
    </SafeAreaView>
  );
}
