import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Button, Alert, StyleSheet } from 'react-native';
import RecordAPIButton from './composants/RecordAPIButton';
import PlayButton from './composants/PlayButton';
import RecordSystem from './composants/RecordSystem';
import Controller from './api/Controller';

export default function App() {
  const [hasPermission, setHasPermission] = useState(false);
  const [lastRecording, setLastRecording] = useState(null);
  const [allSlices, setAllSlices] = useState([]);
  const [pingResult, setPingResult] = useState(''); // <-- résultat du ping

  const recordSystemRef = useRef(null);
  const controllerRef = useRef(new Controller('192.168.1.101', 5000));

  // PERMISSION
  useEffect(() => {
    recordSystemRef.current = new RecordSystem();

    const init = async () => {
      const granted = await recordSystemRef.current.requestPermission();
      setHasPermission(granted);

      if (!granted) {
        Alert.alert(
          'Permission micro refusée',
          'Vous devez autoriser le micro pour enregistrer.'
        );
      }
    };

    init();
  }, []);

  // Callback pour récupérer les slices depuis RecordAPIButton
  const handleNewSlice = (uri) => {
    setLastRecording(uri);
    setAllSlices((prev) => [...prev, uri]);
  };

  // Fonction pour envoyer le ping
  const handlePing = async () => {
    try {
      const result = await controllerRef.current.sendPing();
      setPingResult(result.success ? result.data.reply : `Erreur : ${result.error}`);
    } catch (err) {
      setPingResult(`Erreur ping : ${err.message}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {hasPermission
          ? 'Micro autorisé, vous pouvez enregistrer'
          : 'Permission micro non accordée'}
      </Text>

      {/* Bouton pour faire le ping */}
      <Button title="Ping serveur" onPress={handlePing} />

      {/* Affichage du résultat */}
      <Text style={styles.pingText}>{pingResult}</Text>

      <RecordAPIButton
        recordSystem={recordSystemRef.current}
        hasPermission={hasPermission}
        sliceDuration={5}          // durée d’un slice en secondes
        onRecorded={handleNewSlice} 
        controller={controllerRef.current} 
      />
      
      <PlayButton uri={lastRecording} />

      {allSlices.length > 0 && (
        <Text style={{ marginTop: 20, fontSize: 12, color: 'gray' }}>
          Total slices enregistrés : {allSlices.length}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  pingText: {
    fontSize: 16,
    color: 'blue',
    marginVertical: 10,
  },
});
