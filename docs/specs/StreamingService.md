# Spec — StreamingService

> Version actuelle : **1.0.0**
> Stack : Go
> Image Docker : `k0ffi/streamingservice:latest`
> Dernière mise à jour spec : 17 mai 2026

---

## Responsabilité

Streaming audio en temps réel vers le client. Gère les flux par morceaux (chunked transfer) pour la lecture continue.

---

## Ports exposés

| Port | Protocole | Usage               |
|------|-----------|---------------------|
| 8082 | HTTP/1.1  | REST API / Streaming|

---

## Endpoints

### REST (port 8082)
| Méthode | Route              | Description                     |
|---------|--------------------|---------------------------------|
| GET     | `/streaming/{id}`  | Streamer un fichier audio       |

---

## Gateway Route

| Route K8S                  | Path         | Port |
|----------------------------|--------------|------|
| `streaming-signalr-route`  | `/streaming` | 8082 |

---

## Historique des versions

| Version | Date | Changements         |
|---------|------|---------------------|
| 1.0.0   | 2024 | Version initiale    |

---

## Roadmap / Futures fonctionnalités

- [ ] Support HLS (HTTP Live Streaming)
- [ ] Contrôle de débit adaptatif (ABR)
- [ ] Mémorisation de la position de lecture (UserService)
- [ ] Auth JWT
