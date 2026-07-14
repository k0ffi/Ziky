# Spec — ShazamService

> Version actuelle : **1.0.0**
> Stack : Python / Flask
> Image Docker : `k0ffi/shazamservice:latest`
> Dernière mise à jour spec : 17 mai 2026

---

## Responsabilité

Reconnaissance audio (type Shazam) : reçoit un fragment audio, identifie la musique, et retourne le résultat en temps réel via SignalR.

---

## Ports exposés

| Port | Protocole | Usage                |
|------|-----------|----------------------|
| 9870 | HTTP/1.1  | REST API + SignalR   |

---

## Endpoints

### SignalR Hub (port 9870)
| Hub          | Route        | Événements émis     |
|--------------|--------------|---------------------|
| `ShazamHub`  | `/shazamHub` | `ShazamResult`      |

---

## Gateway Route

| Route K8S      | Path         | Port |
|----------------|--------------|------|
| `shazam-route` | `/shazamHub` | 9870 |

---

## Historique des versions

| Version | Date | Changements         |
|---------|------|---------------------|
| 1.0.0   | 2024 | Version initiale    |

---

## Roadmap / Futures fonctionnalités

- [ ] Support multiformat audio (MP3, WAV, OGG)
- [ ] Amélioration de la précision de reconnaissance
- [ ] Cache des résultats (Redis)
- [ ] Auth JWT
