# Spec — MusiqueService

> Version actuelle : **2.0.0**
> Stack : .NET 8 (C#) | Kestrel | SignalR | gRPC | EF Core | RabbitMQ | SQL Server
> Image Docker : `k0ffi/musiqueservice:latest`
> Dernière mise à jour spec : 17 mai 2026

---

## Responsabilité

Gestion du catalogue de musiques (CRUD), diffusion temps-réel via SignalR, et exposition d'un endpoint gRPC pour la communication inter-services.

---

## Ports exposés

| Port  | Protocole | Endpoint Kestrel | Usage              |
|-------|-----------|------------------|--------------------|
| 9866  | HTTP/1.1  | `Http`           | REST API + SignalR |
| 50051 | HTTP/2    | `Grpc`           | gRPC server        |

---

## Endpoints

### REST (port 9866)
| Méthode | Route              | Description                  |
|---------|--------------------|------------------------------|
| GET     | `/api/Musiques`    | Récupérer toutes les musiques |
| GET     | `/api/Musiques/{id}` | Récupérer une musique       |
| POST    | `/api/Musiques`    | Créer une musique            |
| PUT     | `/api/Musiques/{id}` | Modifier une musique        |
| DELETE  | `/api/Musiques/{id}` | Supprimer une musique       |

### SignalR Hub (port 9866)
| Hub           | Route         | Événements émis         |
|---------------|---------------|-------------------------|
| `MusiqueHub`  | `/musiqueHub` | `MusiqueAdded`, `MusiqueUpdated`, `MusiqueDeleted` |

### gRPC (port 50051)
| Service       | Proto                  | Méthodes               |
|---------------|------------------------|------------------------|
| `GrpcMusiqueService` | `Protos/Musique.proto` | `GetAllMusiques`  |
| `GrpcFrontService`   | `Protos/front.proto`   | Client vers Frontend |
| gRPC Reflection | — | Activée (dev/debug) |

---

## Base de données

| Paramètre    | Valeur                                    |
|--------------|-------------------------------------------|
| Type         | SQL Server 2022                           |
| Service K8S  | `mssql-clusterip-srv:1433`               |
| Database     | `musiquedb`                               |
| User         | `sa`                                      |
| Migrations   | EF Core (`dotnet ef migrations`)          |

---

## Messaging (RabbitMQ)

| Direction | Exchange / Queue       | Payload           | Déclencheur              |
|-----------|------------------------|-------------------|--------------------------|
| Publish   | `musique-exchange`     | `MusiquePublishedDto` | POST/PUT/DELETE musique |
| Subscribe | `album-musique-queue`  | `AlbumPublishedDto`  | AlbumService publie      |

---

## Variables d'environnement K8S

| Variable                              | Valeur                  |
|---------------------------------------|-------------------------|
| `ASPNETCORE_ENVIRONMENT`              | `Production`            |
| `ASPNETCORE_HTTP_PORTS`               | `""` (désactivé)        |
| `ASPNETCORE_HTTPS_PORTS`              | `""` (désactivé)        |
| `Kestrel__Endpoints__Http__Url`       | `http://0.0.0.0:9866`   |
| `Kestrel__Endpoints__Http__Protocols` | `Http1`                 |
| `Kestrel__Endpoints__Grpc__Url`       | `http://0.0.0.0:50051`  |
| `Kestrel__Endpoints__Grpc__Protocols` | `Http2`                 |

---

## CORS

Origines autorisées :
- `http://localhost:3000`
- `http://localhost:80`
- `http://localhost`

---

## Dépendances

| Service        | Usage                              | Mode        |
|----------------|------------------------------------|-------------|
| AlbumService   | `albumservice-clusterip-srv:80`   | REST sync   |
| RabbitMQ       | `rabbitmq-cluster-ip-srv:5672`    | Async AMQP  |
| SQL Server     | `mssql-clusterip-srv:1433`        | Persistance |

---

## Gateway Routes

| Route K8S             | Path          | Port  | Protocole |
|-----------------------|---------------|-------|-----------|
| `musique-route`       | `/musiqueHub` | 9866  | HTTP/1.1  |
| `grpc-musique-route`  | `/GrpcMusique`| 50051 | HTTP/2 h2c|

---

## Historique des versions

| Version | Date         | Changements                                             |
|---------|--------------|---------------------------------------------------------|
| 2.0.0   | 17 mai 2026  | Activation gRPC, dual-port Kestrel, CORS étendu, Dockerfile nettoyé |
| 1.0.0   | 2024         | Version initiale (SignalR only, port 9866)              |

---

## Roadmap / Futures fonctionnalités

- [ ] Pagination sur `GET /api/Musiques`
- [ ] Recherche full-text (intégration SearchService)
- [ ] Upload fichier audio via StorageService
- [ ] Streaming audio via StreamingService
- [ ] Auth JWT (intégration UserService)
- [ ] Tests d'intégration gRPC avec `grpcurl`
