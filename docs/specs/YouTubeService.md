# Spec — YouTubeService

> Version actuelle : **1.0.0**
> Stack : Go
> Image Docker : `k0ffi/youtubeservice:latest`
> Dernière mise à jour spec : 17 mai 2026

---

## Responsabilité

Réception d'un lien YouTube, téléchargement de l'audio, et mise à disposition du fichier pour les autres services (Storage, Streaming).

---

## Ports exposés

| Port  | Protocole | Usage         |
|-------|-----------|---------------|
| 45678 | HTTP/1.1  | REST API      |

---

## Endpoints

### REST (port 45678)
| Méthode | Route        | Description                              |
|---------|--------------|------------------------------------------|
| POST    | `/sendLink`  | Envoyer un lien YouTube à télécharger    |

---

## Gateway Route

| Route K8S              | Path        | Port  |
|------------------------|-------------|-------|
| `youtube-signalr-route`| `/sendLink` | 45678 |

---

## Historique des versions

| Version | Date | Changements         |
|---------|------|---------------------|
| 1.0.0   | 2024 | Version initiale    |

---

## Roadmap / Futures fonctionnalités

- [ ] Callback SignalR une fois le téléchargement terminé
- [ ] Support des playlists YouTube
- [ ] Progression du téléchargement en temps réel
- [ ] Auth JWT
