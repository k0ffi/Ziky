
# Lancement du service

Depuis le dossier **root**, exécuter :

```bash
./rebuild.sh
```

Cela affichera dans la console :

```
flask_app  | WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
flask_app  |  * Running on all addresses (0.0.0.0)
flask_app  |  * Running on http://127.0.0.1:5000
flask_app  |  * Running on http://172.20.0.3:5000
```

Adresse IP de la machine

Pour récupérer l’adresse IP locale :

```bash
hostname -i
```

Exemple de résultat :

```
192.168.1.101 172.17.0.1 172.18.0.1 172.19.0.1 172.20.0.1
```

Ici, l’adresse utilisée sera : 192.168.1.101


Connexion depuis l'application mobile

1. Scanner le QR code avec **Expo Go** installé sur le téléphone.
2. Dans la combobox de l’application, entrer :

```
192.168.1.101:5000
```

3. Tester la connexion avec un **ping**.
4. Ensuite, enregistrer une musique.
5. Après environ **5 secondes d’écoute**, la réponse suivante sera affichée :

```json
{
  "resultat": "{'title': 'Barbie Girl', 'subtitle': 'Aqua', 'genres': 'Pop', 'isrc': 'DKBKA9700403', 'songlink': 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/37/f6/b8/37f6b851-36d4-c70d-fab1-76d008cd86fb/mzaf_11870240177202334698.plus.aac.ep.m4a', 'cover': 'https://is1-ssl.mzstatic.com/image/thumb/Features115/v4/a1/30/69/a1306924-acbe-28e1-e882-78ca453f78eb/mzl.rrrfyefy.jpg/800x800cc.jpg'}",
  "success": true
}
```

## **success**
Type : boolean
Valeur : true
Signification : le serveur a réussi à reconnaître la musique. Aucun problème dans la réception de l’audio, le traitement ou la réponse.


## **resultat**
Type : string
Contenu : une chaîne représentant un dictionnaire Python, pas un vrai JSON.
Signification :
| Champ      | Type   | Description                                                |
| ---------- | ------ | ---------------------------------------------------------- |
| `title`    | string | Le nom du morceau, ici "Barbie Girl".                      |
| `subtitle` | string | Le nom de l’artiste ou info complémentaire, ici "Aqua".    |
| `genres`   | string | Genre principal de la chanson, ici "Pop".                  |
| `isrc`     | string | Code unique international du morceau, ici "DKBKA9700403".  |
| `songlink` | string | Lien vers un extrait audio (preview), ici URL Apple Music. |
| `cover`    | string | URL de la pochette de l’album ou du single.                |







# Utilisation




Le serveur attend **un JSON** contenant **deux champs obligatoires** :

```json
{
  "audio_path": "string",
  "audio_content": "string (base64)"
}
```

audio_path peut être vide il n'et utilisé que pour le debug



Dans l'app mobile dans App.tsx, on utilise une requête HTTP (POST) vers le endpoint /shazam

```ts
 const convertAndSendAudio = async (fileUri: string) => {
    try {
      const fileArrayBuffer = await fetch(fileUri).then(res => res.arrayBuffer());
      const uint8Array = new Uint8Array(fileArrayBuffer);

      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      const audioContentB64 = btoa(binary);
      const fileName = fileUri.split('/').pop();

      await sendAudio({ audio_path: fileName, audio_content: audioContentB64 });
    } catch (err) {
      console.error('Conversion audio error:', err);
      setRecordingStatus(`Impossible de convertir l’audio: ${err}`);
    }
  };

  const sendAudio = async (payload: { audio_path: string | undefined; audio_content: string }) => {
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch(`${server}/shazam`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setResponse(data);
      setRecordingStatus('Envoi terminé'); // met à jour le status dès que le serveur répond
    } catch (err) {
      setResponse({ error: String(err) });
      setRecordingStatus(`Erreur envoi: ${err}`);
    } finally {
      setLoading(false);
    }
  };
```

le type de audio_content est donc : 
buffer  → tableau d'octets → binary string → binary encodé Base64 



Le serveur renvoie :

```json
{
  "success": true,
  "resultat": "{...}"
}
```