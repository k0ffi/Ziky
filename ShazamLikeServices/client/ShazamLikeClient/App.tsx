import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import RecordButton from './composants/RecordButton';
import PlayButton from './composants/PlayButton';
import RecordSystem from './composants/RecordSystem';

export default function App() {
  const [hasPermission, setHasPermission] = useState(false);
  const [lastRecording, setLastRecording] = useState(null);
  const [allSlices, setAllSlices] = useState([]);
  const recordSystemRef = useRef(null);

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

  // Callback pour récupérer les slices depuis RecordButton
  const handleNewSlice = (uri) => {
    setLastRecording(uri); // dernier slice pour lecture
    setAllSlices((prev) => [...prev, uri]); // ajout dans le tableau de tous les slices
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {hasPermission
          ? 'Micro autorisé, vous pouvez enregistrer'
          : 'Permission micro non accordée'}
      </Text>

      <RecordButton
        recordSystem={recordSystemRef.current}
        hasPermission={hasPermission}
        sliceDuration={5}         // <--- durée du slice en secondes
        onRecorded={handleNewSlice} 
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
    marginBottom: 30,
  },
});
