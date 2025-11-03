// Controller.jsx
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
  }  