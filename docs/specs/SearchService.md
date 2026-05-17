# Spec — SearchService

> Version actuelle : **1.0.0**
> Stack : Go
> Image Docker : `k0ffi/searchservice:latest`
> Dernière mise à jour spec : 17 mai 2026

---

## Responsabilité

Recherche full-text sur le catalogue (musiques, albums, artistes). Agrège les résultats des autres services.

---

## Ports exposés

| Port | Protocole | Usage    |
|------|-----------|----------|
| 8090 | HTTP/1.1  | REST API |

---

## Endpoints

### REST (port 8090)
| Méthode | Route     | Description                    |
|---------|-----------|--------------------------------|
| GET     | `/search` | Recherche par terme (query param `q`) |

---

## Gateway Route

| Route K8S             | Path      | Port |
|-----------------------|-----------|------|
| `search-signalr-route`| `/search` | 8090 |

---

## Historique des versions

| Version | Date | Changements         |
|---------|------|---------------------|
| 1.0.0   | 2024 | Version initiale    |

---

## Roadmap / Futures fonctionnalités

- [ ] Indexation Elasticsearch
- [ ] Recherche par genre, artiste, durée
- [ ] Suggestions auto-complétion
- [ ] Auth JWT
