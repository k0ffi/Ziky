import { Audio } from 'expo-av';

export default class RecordSystem {
  constructor(sliceDuration = -1) {
    this.sliceDuration = sliceDuration;
    this.slices = [];
    this.recorder = null;
    this.stream = null;
    this.chunks = [];
    this.sliceTimer = null;
    this.hasPermission = false;
  }

  async requestPermission() {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        // Web : on ne peut garantir la permission au lancement
        console.log('Web PWA détecté : permission micro requiert une interaction utilisateur');
        this.hasPermission = false;
        return false;
      } else {
        // Mobile Expo
        const { granted } = await Audio.requestPermissionsAsync();
        if (!granted) {
          console.warn('Permission micro refusée');
          this.hasPermission = false;
          return false;
        }

        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });

        this.hasPermission = true;
        console.log('Permission micro Mobile accordée');
        return true;
      }
    } catch (err) {
      console.error('Erreur requestPermission :', err);
      this.hasPermission = false;
      return false;
    }
  }
}
