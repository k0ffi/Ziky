import React, { useRef, useState } from 'react';
import { View, Button, Platform, Alert } from 'react-native';
import { Audio } from 'expo-av';

const RecordButton = ({ hasPermission, onRecorded, sliceDuration = -1, minDuration = 1 }) => {
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const sliceTimerRef = useRef(null);
  const recordingStartRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = async () => {
    recordingStartRef.current = Date.now();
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

    // --- MOBILE ---
    if (Platform.OS !== 'web') {
      if (!hasPermission) {
        const { granted } = await Audio.requestPermissionsAsync();
        if (!granted) {
          Alert.alert('Permission micro refusée');
          return;
        }
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
      }

      if (recorderRef.current) return;

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recorderRef.current = recording;
      setIsRecording(true);

      // slice automatique
      if (sliceDuration > 0) {
        clearInterval(sliceTimerRef.current);
        sliceTimerRef.current = setInterval(() => {
          if (recorderRef.current && recorderRef.current.state === 'recording') {
            recorderRef.current.stop();
            setTimeout(() => startRecording(), 300);
          }
        }, sliceDuration * 1000);
      }
      return;
    }

    // --- WEB / PWA ---
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstart = () => setIsRecording(true);

      recorder.onstop = () => {
        const duration = (Date.now() - recordingStartRef.current) / 1000;
        if (duration >= minDuration) {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          if (onRecorded) onRecorded(url);
        } else {
          console.log(`Enregistrement ignoré (${duration.toFixed(2)}s < ${minDuration}s)`);
        }
        setIsRecording(false);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();

      // slice automatique pour web
      if (sliceDuration > 0) {
        clearInterval(sliceTimerRef.current);
        sliceTimerRef.current = setInterval(() => {
          if (recorderRef.current && recorderRef.current.state === 'recording') {
            recorderRef.current.stop();
            startRecording();
          }
        }, sliceDuration * 1000);
      }

    } catch (err) {
      console.error('Erreur accès micro :', err);
      Alert.alert('Impossible d’accéder au micro', 'HTTPS requis ou permission refusée.');
    }
  };

  const stopRecording = async (manualStop = true) => {
    clearInterval(sliceTimerRef.current);
    sliceTimerRef.current = null;

    // MOBILE
    if (Platform.OS !== 'web' && recorderRef.current) {
      const duration = (Date.now() - recordingStartRef.current) / 1000;
      await recorderRef.current.stopAndUnloadAsync();
      const uri = recorderRef.current.getURI();
      recorderRef.current = null;
      setIsRecording(false);

      if (duration >= minDuration && onRecorded) {
        onRecorded(uri);
      } else {
        console.log(`Enregistrement mobile ignoré (${duration.toFixed(2)}s < ${minDuration}s)`);
      }
    }

    // WEB
    if (Platform.OS === 'web' && recorderRef.current) {
      recorderRef.current.stop();
    }
  };

  const handleRecordPress = async () => {
    if (isRecording) {
      await stopRecording(true);
    } else {
      await startRecording();
    }
  };

  return (
    <View style={{ marginVertical: 10 }}>
      <Button
        title={isRecording ? 'Arrêter' : 'Enregistrer'}
        color={isRecording ? 'red' : 'green'}
        onPress={handleRecordPress}
      />
    </View>
  );
};

export default RecordButton;
