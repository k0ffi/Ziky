# Spec — StorageService

> Version actuelle : **1.0.0**
> Stack : Go
> Image Docker : `k0ffi/storageservice:latest`
> Dernière mise à jour spec : 17 mai 2026

---

## Responsabilité

Stockage et récupération des fichiers audio et images (covers). Interface entre les services et le système de fichiers persistant.

---

## Ports exposés

| Port | Protocole | Usage    |
|------|-----------|----------|
| 9000 | HTTP/1.1  | REST API |

---

## Endpoints

### REST (port 9000)
| Méthode | Route           | Description              |
|---------|-----------------|--------------------------|
| POST    | `/storage`      | Upload d'un fichier      |
| GET     | `/storage/{id}` | Télécharger un fichier   |
| DELETE  | `/storage/{id}` | Supprimer un fichier     |

---

## Gateway Route

| Route K8S               | Path       | Port |
|-------------------------|------------|------|
| `storage-signalr-route` | `/storage` | 9000 |

---

## Historique des versions

| Version | Date | Changements         |
|---------|------|---------------------|
| 1.0.0   | 2024 | Version initiale    |

---

## Roadmap / Futures fonctionnalités

- [ ] Support MinIO / S3
- [ ] Compression audio automatique
- [ ] Gestion des quotas par utilisateur
- [ ] Auth JWT
