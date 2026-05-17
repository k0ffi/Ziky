# Spec — UserService

> Version actuelle : **1.0.0**
> Stack : .NET 8 (C#) | EF Core | PostgreSQL
> Image Docker : `k0ffi/userservice:latest`
> Dernière mise à jour spec : 17 mai 2026

---

## Responsabilité

Gestion des utilisateurs : inscription, authentification, profils. Fournira les tokens JWT consommés par tous les autres services.

---

## Ports exposés

| Port | Protocole | Usage    |
|------|-----------|----------|
| TBD  | HTTP/1.1  | REST API |

---

## Base de données

| Paramètre   | Valeur                    |
|-------------|---------------------------|
| Type        | PostgreSQL                |
| Service K8S | `npsql-user-srv:5432`     |
| Secret      | `Npsql-secret`            |

---

## Historique des versions

| Version | Date | Changements         |
|---------|------|---------------------|
| 1.0.0   | 2024 | Version initiale    |

---

## Roadmap / Futures fonctionnalités

- [ ] Endpoint POST `/api/users/register`
- [ ] Endpoint POST `/api/users/login` → JWT
- [ ] Endpoint GET `/api/users/{id}`
- [ ] Propagation JWT vers MusiqueService, AlbumService, etc.
- [ ] Refresh token
- [ ] Profil utilisateur (avatar, playlists)
