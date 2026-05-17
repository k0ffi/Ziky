# Spec — AlbumService

> Version actuelle : **2.0.0**
> Stack : .NET 8 (C#) | Kestrel | SignalR | gRPC | EF Core | RabbitMQ | MongoDB
> Image Docker : `k0ffi/albumservice:latest`
> Dernière mise à jour spec : 17 mai 2026

---

## Responsabilité

Gestion du catalogue d'albums (CRUD), diffusion temps-réel via SignalR, et exposition d'un endpoint gRPC pour la communication inter-services. Utilise MongoDB comme base principale.

---

## Ports exposés

| Port  | Protocole | Endpoint Kestrel | Usage              |
|-------|-----------|------------------|--------------------|
| 9867  | HTTP/1.1  | `Http`           | REST API + SignalR |
| 50052 | HTTP/2    | `Grpc`           | gRPC server        |

---

## Endpoints

### REST (port 9867)
| Méthode | Route              | Description                 |
|---------|--------------------|-----------------------------|
| GET     | `/api/Album`       | Récupérer tous les albums   |
| GET     | `/api/Album/{id}`  | Récupérer un album          |
| POST    | `/api/Album`       | Créer un album              |
| PUT     | `/api/Album/{id}`  | Modifier un album           |
| DELETE  | `/api/Album/{id}`  | Supprimer un album          |

### SignalR Hub (port 9867)
| Hub          | Route       | Événements émis                         |
|--------------|-------------|------------------------------------------|
| `AlbumHub`   | `/albumHub` | `AlbumAdded`, `AlbumUpdated`, `AlbumDeleted` |

### gRPC (port 50052)
| Service         | Proto                 | Méthodes            |
|-----------------|-----------------------|---------------------|
| `GrpcAlbumService` | `Protos/Album.proto` | `GetAllAlbums`     |
| gRPC Reflection | — | Activée (dev/debug)                 |

---

## Base de données

| Paramètre    | Valeur                          |
|--------------|---------------------------------|
| Type         | MongoDB                         |
| Service K8S  | `mongo-album-srv:27017`         |
| Database     | `albumdb`                       |
| Auth         | Secret `mongo-secret`           |

---

## Messaging (RabbitMQ)

| Direction | Exchange / Queue       | Payload              | Déclencheur              |
|-----------|------------------------|----------------------|--------------------------|
| Publish   | `album-exchange`       | `AlbumPublishedDto`  | POST/PUT/DELETE album    |
| Subscribe | `musique-album-queue`  | `MusiquePublishedDto`| MusiqueService publie    |

---

## Variables d'environnement K8S

| Variable                              | Valeur                  |
|---------------------------------------|-------------------------|
| `ASPNETCORE_ENVIRONMENT`              | `Production`            |
| `ASPNETCORE_HTTP_PORTS`               | `""` (désactivé)        |
| `ASPNETCORE_HTTPS_PORTS`              | `""` (désactivé)        |
| `Kestrel__Endpoints__Http__Url`       | `http://0.0.0.0:9867`   |
| `Kestrel__Endpoints__Http__Protocols` | `Http1`                 |
| `Kestrel__Endpoints__Grpc__Url`       | `http://0.0.0.0:50052`  |
| `Kestrel__Endpoints__Grpc__Protocols` | `Http2`                 |

---

## CORS

Origines autorisées :
- `http://localhost:3000`
- `http://localhost:80`
- `http://localhost`

---

## Dépendances

| Service        | Usage                             | Mode        |
|----------------|-----------------------------------|-------------|
| MusiqueService | Via RabbitMQ                      | Async AMQP  |
| RabbitMQ       | `rabbitmq-cluster-ip-srv:5672`   | Async AMQP  |
| MongoDB        | `mongo-album-srv:27017`           | Persistance |

---

## Gateway Routes

| Route K8S            | Path         | Port  | Protocole |
|----------------------|--------------|-------|-----------|
| `album-route`        | `/albumHub`  | 9867  | HTTP/1.1  |
| `grpc-album-route`   | `/GrpcAlbum` | 50052 | HTTP/2 h2c|

---

## Historique des versions

| Version | Date         | Changements                                             |
|---------|--------------|---------------------------------------------------------|
| 2.0.0   | 17 mai 2026  | Activation gRPC, dual-port Kestrel, CORS étendu, Dockerfile nettoyé, ajout `using` manquant |
| 1.0.0   | 2024         | Version initiale (SignalR only, port 9867)              |

---

## Roadmap / Futures fonctionnalités

- [ ] Association Album ↔ Musiques (liste des musiques dans l'album)
- [ ] Upload cover image via StorageService
- [ ] Pagination sur `GET /api/Album`
- [ ] Recherche par artiste / genre (intégration SearchService)
- [ ] Auth JWT (intégration UserService)
- [ ] Tests d'intégration gRPC avec `grpcurl`
