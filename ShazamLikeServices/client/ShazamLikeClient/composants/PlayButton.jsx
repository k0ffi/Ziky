import React, { useRef, useState, useEffect } from 'react';
import { View, Button, Platform, Alert } from 'react-native';
import { Audio } from 'expo-av';

const PlayButton = ({ uri }) => {
  const soundRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlayPress = async () => {
    if (!uri) {
      Alert.alert("Aucun enregistrement à lire !");
      return;
    }

    //PWA
    if (Platform.OS === 'web') {
      const audio = new Audio(uri);
      audio.play();
      setIsPlaying(true);
      audio.onended = () => setIsPlaying(false);
      return;
    }

    // MOBILE EXPO
    try {
      await Audio.setAudioModeAsync({ // config output
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false, // force le haut-parleur
      });

      const { sound } = await Audio.Sound.createAsync({ uri });
      soundRef.current = sound;
      setIsPlaying(true);

      await sound.playAsync();

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          sound.unloadAsync();
        }
      });
    } catch (err) {
      console.error('Erreur lecture audio :', err);
      Alert.alert('Erreur lecture audio', 'Impossible de lire le fichier.');
    }
  };

  //Clean
  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  return (
    <View style={{ marginVertical: 10 }}>
      <Button
        title={isPlaying ? 'Pause / Lecture en cours...' : 'Lire l’enregistrement'}
        color={isPlaying ? 'orange' : 'blue'}
        onPress={handlePlayPress}
      />
    </View>
  );
};

export default PlayButton;
