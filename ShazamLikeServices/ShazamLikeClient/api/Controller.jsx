// Controller.jsx
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

export default class Controller {
  constructor(ip = '192.168.1.100', port = 5000) {
    this.ip = ip;
    this.port = port;
  }

  // Mettre à jour le serveur
  setServer(ip, port) {
    this.ip = ip;
    this.port = port;
  }

  // Envoie un ping GET à l'endpoint /ping
  async sendPing() {
    const url = `http://${this.ip}:${this.port}/ping`;
    try {
      const res = await fetch(url, { method: 'GET' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return { success: true, data };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }

  // Envoie un fichier audio au serveur via /shazam
  async sendAudio({ audio_path, audio_content }) {
    try {
      let audioContentBase64;

      if (Platform.OS === 'web') {
        if (!audio_content) throw new Error("Blob manquant pour l'envoi Web");
        const buffer = await audio_content.arrayBuffer();
        const uint8Array = new Uint8Array(buffer);
        audioContentBase64 = btoa(
          String.fromCharCode(...uint8Array)
        );
      } else {
        // Mobile : lire le fichier local en Base64
        audioContentBase64 = await FileSystem.readAsStringAsync(audio_path, {
          encoding: FileSystem.EncodingType.Base64,
        });
      }

      const url = `http://${this.ip}:${this.port}/shazam`;
      const body = {
        audio_path: audio_path.split('/').pop(),
        audio_content: audioContentBase64,
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return { success: true, data };
    } catch (err) {
      console.error('Erreur sendAudio:', err);
      return { success: false, error: String(err) };
    }
  }
}
