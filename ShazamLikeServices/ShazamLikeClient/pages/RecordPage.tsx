import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Platform, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import RecordButton from '../composants/RecordButton';
import PlayButton from '../composants/PlayButton';
import RecordSystem  from "../composants/RecordSystem"
import Controller from '../api/Controller';
import { useNavigation } from '@react-navigation/native';

export default function RecordPages() {
  const navigation = useNavigation();
  const [server, setServer] = useState('http://192.168.37.129:5000');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastRecording, setLastRecording] = useState(null);
  const [hasPermission, setHasPermission] = useState(false);
  const recordSystemRef = useRef(null);
  const controllerRef = useRef(new Controller('192.168.1.101', 5000));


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


  useEffect(() => {
    recordSystemRef.current = new (require('../composants/RecordSystem').default)();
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
    //navigate(`/Musicprofil/${response}`);
  };

  // Observer lastRecording et envoyer automatiquement un audio
  useEffect(() => {
    if (lastRecording) {
      sendAudio();
      //navigation.navigate('MusicProfile', { json_response: response })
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


        <RecordButton
          recordSystem={recordSystemRef.current}
          hasPermission={hasPermission}
          sliceDuration={5}
          onRecorded={handleNewSlice}
          controller={controllerRef.current}
        />

<Button
  title={'GoTo Music Profil'}
  onPress={() => {
    // const response = {
    //     "message": "Audio recognized: {'matches': [{'id': '834825549', 'offset': 143.87109375, 'timeskew': -0.003973484, 'frequencyskew': -0.00016111135}, {'id': '838881452', 'offset': 116.02085156199999, 'timeskew': 0.00752604, 'frequencyskew': 0.0}, {'id': '660207881', 'offset': 114.811078125, 'timeskew': 0.0030997992, 'frequencyskew': -4.029274e-05}, {'id': '692706720', 'offset': 260.96878125, 'timeskew': -0.0039228797, 'frequencyskew': 0.0}, {'id': '839917163', 'offset': 128.60796875, 'timeskew': 0.0033402443, 'frequencyskew': -0.00016111135}, {'id': '700880020', 'offset': 161.064078125, 'timeskew': 0.0061597824, 'frequencyskew': -0.00025773048}], 'location': {'accuracy': 0.01}, 'timestamp': 1230240649, 'timezone': 'Europe/Moscow', 'track': {'layout': '5', 'type': 'MUSIC', 'key': '834825549', 'title': 'Effects 2', 'subtitle': 'VMAK NATION', 'images': {'background': 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/90/52/55/9052555e-9eb2-dbaf-add3-357dcf045af6/artwork.jpg/400x400cc.jpg', 'coverart': 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/90/52/55/9052555e-9eb2-dbaf-add3-357dcf045af6/artwork.jpg/400x400cc.jpg', 'coverarthq': 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/90/52/55/9052555e-9eb2-dbaf-add3-357dcf045af6/artwork.jpg/400x400cc.jpg', 'joecolor': 'b:ffebecp:0f0f0fs:2e2b2bt:3f3b3bq:585151'}, 'share': {'subject': 'Effects 2 - VMAK NATION', 'text': 'Effects 2 by VMAK NATION', 'href': 'https://www.shazam.com/track/834825549/effects-2', 'image': 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/90/52/55/9052555e-9eb2-dbaf-add3-357dcf045af6/artwork.jpg/400x400cc.jpg', 'twitter': 'I used @Shazam to discover Effects 2 by VMAK NATION.', 'html': 'https://www.shazam.com/snippets/email-share/834825549?lang=en-US&country=GB', 'snapchat': 'https://www.shazam.com/partner/sc/track/834825549'}, 'hub': {'type': 'APPLEMUSIC', 'image': 'https://images.shazam.com/static/icons/hub/android/v5/applemusic_{scalefactor}.png', 'actions': [{'name': 'apple', 'type': 'applemusicplay', 'id': '1831902124'}, {'name': 'apple', 'type': 'uri', 'uri': 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3c/fb/f4/3cfbf44b-2c68-9956-2280-59f0c137d8b8/mzaf_17456862035466769622.plus.aac.ep.m4a'}], 'providers': [{'caption': 'Open in Spotify', 'images': {'overflow': 'https://images.shazam.com/static/icons/hub/android/v5/spotify-overflow_{scalefactor}.png', 'default': 'https://images.shazam.com/static/icons/hub/android/v5/spotify_{scalefactor}.png'}, 'actions': [{'name': 'hub:spotify:searchdeeplink', 'type': 'uri', 'uri': 'spotify:search:Effects%202%20VMAK%20NATION'}], 'type': 'SPOTIFY'}, {'caption': 'Open in YouTube Music', 'images': {'overflow': 'https://images.shazam.com/static/icons/hub/android/v5/youtubemusic-overflow_{scalefactor}.png', 'default': 'https://images.shazam.com/static/icons/hub/android/v5/youtubemusic_{scalefactor}.png'}, 'actions': [{'name': 'hub:youtubemusic:androiddeeplink', 'type': 'uri', 'uri': 'https://music.youtube.com/search?q=Effects+2+VMAK+NATION&feature=shazam'}], 'type': 'YOUTUBEMUSIC'}, {'caption': 'Open in Deezer', 'images': {'overflow': 'https://images.shazam.com/static/icons/hub/android/v5/deezer-overflow_{scalefactor}.png', 'default': 'https://images.shazam.com/static/icons/hub/android/v5/deezer_{scalefactor}.png'}, 'actions': [{'name': 'hub:deezer:searchdeeplink', 'type': 'uri', 'uri': 'deezer-query://www.deezer.com/play?query=%7Btrack%3A%27Effects+2%27%20artist%3A%27VMAK+NATION%27%7D'}], 'type': 'DEEZER'}], 'explicit': False, 'displayname': 'APPLE MUSIC', 'options': [{'caption': 'OPEN IN', 'actions': [{'name': 'hub:applemusic:deeplink', 'type': 'intent', 'uri': 'intent://music.apple.com/gb/album/effects-2/1831901604?i=1831902124&mttnagencyid=s2n&mttnsiteid=125115&mttn3pid=Apple-Shazam&mttnsub1=Shazam_android_am&mttnsub2=5348615A-616D-3235-3830-44754D6D5973&itscg=30201&app=music&itsct=Shazam_android_am#Intent;scheme=http;package=com.apple.android.music;action=android.intent.action.VIEW;end'}, {'name': 'hub:applemusic:connect', 'type': 'applemusicconnect', 'id': '1831902124', 'uri': 'https://unsupported.shazam.com'}, {'name': 'hub:applemusic:androidstore', 'type': 'uri', 'uri': 'https://play.google.com/store/apps/details?id=com.apple.android.music&referrer=utm_source=https%3A%2F%2Fmusic.apple.com%2Fsubscribe%3Fmttnagencyid%3Ds2n%26mttnsiteid%3D125115%26mttn3pid%3DApple-Shazam%26mttnsub1%3DShazam_android_am%26mttnsub2%3D5348615A-616D-3235-3830-44754D6D5973%26itscg%3D30201%26app%3Dmusic%26itsct%3DShazam_android_am'}], 'beacondata': {'type': 'open', 'providername': 'applemusic'}, 'image': 'https://images.shazam.com/static/icons/hub/android/v5/overflow-open-option_{scalefactor}.png', 'type': 'open', 'listcaption': 'Open in Apple Music', 'overflowimage': 'https://images.shazam.com/static/icons/hub/android/v5/applemusic-overflow_{scalefactor}.png', 'colouroverflowimage': False, 'providername': 'applemusic'}]}, 'sections': [{'type': 'SONG', 'metapages': [{'image': 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/90/52/55/9052555e-9eb2-dbaf-add3-357dcf045af6/artwork.jpg/400x400cc.jpg', 'caption': 'Effects 2'}], 'tabname': 'Song', 'metadata': [{'title': 'Album', 'text': 'Effects 2 - Single'}, {'title': 'Label', 'text': '8378580 Records DK'}, {'title': 'Released', 'text': '2025'}]}, {'type': 'RELATED', 'url': 'https://cdn.shazam.com/shazam/v3/en-US/GB/android/-/tracks/track-similarities-id-834825549?startFrom=0&pageSize=20&connected=', 'tabname': 'Related'}], 'url': 'https://www.shazam.com/track/834825549/effects-2', 'artists': [{'id': '42', 'adamid': '1819393780'}], 'genres': {'primary': 'Alternative'}, 'urlparams': {'{tracktitle}': 'Effects+2', '{trackartist}': 'VMAK+NATION'}, 'highlightsurls': {}, 'relatedtracksurl': 'https://cdn.shazam.com/shazam/v3/en-US/GB/android/-/tracks/track-similarities-id-834825549?startFrom=0&pageSize=20&connected=', 'albumadamid': '1831901604', 'isrc': 'QZWFU2504443'}, 'tagid': 'C256C8FF-4582-4673-BBAF-4C89D37CCEE4'}",
    //     "success": true
    //   };

    navigation.navigate('MusicProfile', { json_response: {response} });
  }}
/>

        <PlayButton uri={lastRecording} />

        <ResponseDisplay response={response} />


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
