# Architecture Kubernetes — Ziky (état au 17 mai 2026)

---

## Vue d'ensemble

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          EXTERIOR (Client)                                  │
│                                                                             │
│   Browser / Mobile                                                          │
│   React 18 + TypeScript + Vite                                              │
│   PWA | SignalR | gRPC-Web | FFmpeg WASM                                    │
│   VITE_GATEWAY_URL = http://localhost:80                                    │
└───────────────────────────────────┬─────────────────────────────────────────┘
                                    │ HTTP :80
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│            ENVOY GATEWAY  (envoyproxy/gateway:v1.6.0)                       │
│            LoadBalancer → localhost:80                                      │
│            GatewayClass: eg  |  Gateway: api-gateway                       │
│                                                                             │
│  ┌──────────────────────── HTTPRoutes ─────────────────────────────────┐    │
│  │  /musiqueHub     → musiqueservice-clusterip-srv:9866                │    │
│  │  /GrpcMusique    → musiqueservice-clusterip-srv:50051  [h2c ✓]      │    │
│  │  /albumHub       → albumservice-clusterip-srv:9867                  │    │
│  │  /GrpcAlbum      → albumservice-clusterip-srv:50052   [h2c ✓]      │    │
│  │  /sendLink       → youtubeservice-clusterip-srv:45678               │    │
│  │  /search         → searchservice-clusterip-srv:8090                 │    │
│  │  /shazamHub      → shazamservice-clusterip-srv:9870                 │    │
│  │  /storage        → storageservice-clusterip-srv:9000                │    │
│  │  /streaming      → streamingservice-clusterip-srv:8082              │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  BackendTrafficPolicy:                                                      │
│    musique-h2c → grpc-musique-route (HTTP/2)                                │
│    album-h2c   → grpc-album-route   (HTTP/2)                                │
└──────────┬───────────┬──────────┬──────────┬───────────┬────────────────────┘
           │           │          │          │           │
           ▼           ▼          ▼          ▼           ▼
```

---

## Services Backend

```
┌─────────────────────┐   ┌─────────────────────┐   ┌──────────────────────┐
│   MusiqueService    │   │    AlbumService      │   │   YouTubeService     │
│   .NET 8 (C#)       │   │   .NET 8 (C#)        │   │   Go                 │
│                     │   │                      │   │                      │
│  Pod: musiques-depl │   │  Pod: albums-depl    │   │  Pod: ytb-depl       │
│                     │   │                      │   │                      │
│  :9866  SignalR/H1  │   │  :9867  SignalR/H1   │   │  :45678  REST        │
│  :50051 gRPC/H2  ✅ │   │  :50052 gRPC/H2  ✅  │   │                      │
│                     │   │                      │   │                      │
│  ClusterIP:         │   │  ClusterIP:          │   │  ClusterIP:          │
│  musiqueservice-    │   │  albumservice-       │   │  youtubeservice-     │
│  clusterip-srv      │   │  clusterip-srv       │   │  clusterip-srv       │
│                     │   │                      │   │                      │
│  DB: SQL Server     │   │  DB: MongoDB         │   │                      │
│  mssql-clusterip-   │   │  mongo-album-srv     │   │                      │
│  srv:1433           │   │  :27017              │   │                      │
└──────────┬──────────┘   └──────────┬───────────┘   └──────────────────────┘
           │                         │
           └──────────┬──────────────┘
                      │ RabbitMQ (AMQP)
                      ▼
         ┌────────────────────────┐
         │       RabbitMQ         │
         │   rabbitmq-cluster-    │
         │   ip-srv:5672          │
         │   Management: :15672   │
         └────────────────────────┘

┌─────────────────────┐   ┌─────────────────────┐   ┌──────────────────────┐
│   SearchService     │   │   ShazamService      │   │   StorageService     │
│   Go                │   │   Python / Flask     │   │   Go                 │
│                     │   │                      │   │                      │
│  Pod: search-depl   │   │  Pod: shazam-depl    │   │  Pod: str-depl       │
│  :8090  REST        │   │  :9870  REST+SignalR  │   │  :9000  REST         │
│                     │   │                      │   │                      │
│  ClusterIP:         │   │  ClusterIP:          │   │  ClusterIP:          │
│  searchservice-     │   │  shazamservice-      │   │  storageservice-     │
│  clusterip-srv      │   │  clusterip-srv       │   │  clusterip-srv       │
└─────────────────────┘   └─────────────────────┘   └──────────────────────┘

┌─────────────────────┐   ┌──────────────────────────────────────────────────┐
│  StreamingService   │   │                UserService                       │
│   Go                │   │   .NET 8 (C#)                                    │
│                     │   │                                                  │
│  Pod: stream-depl   │   │  Pod: user-delp                                  │
│  :8082  REST        │   │  DB: PostgreSQL (Npsql-user-depl)                │
│                     │   │                                                  │
│  ClusterIP:         │   │  ClusterIP: userservice-clusterip-srv            │
│  streamingservice-  │   └──────────────────────────────────────────────────┘
│  clusterip-srv      │
└─────────────────────┘
```

---

## Flux de données complets

### SignalR (temps réel)
```
Browser
  └─→ GET  http://localhost:80/musiqueHub   (WebSocket upgrade)
        └─→ [Envoy Gateway]  musique-route  HTTP/1.1
              └─→ musiqueservice-clusterip-srv:9866
                    └─→ MusiqueService Pod (Kestrel HTTP1)
```

### gRPC-Web (proto binaire)
```
Browser (grpc-web client)
  └─→ POST http://localhost:80/GrpcMusique/...
        └─→ [Envoy Gateway]  grpc-musique-route + BackendTrafficPolicy h2c
              └─→ musiqueservice-clusterip-srv:50051
                    └─→ MusiqueService Pod (Kestrel HTTP2 / gRPC)
```

### Messaging async (RabbitMQ)
```
MusiqueService ──publish──→ RabbitMQ Exchange
                                    └──subscribe──→ AlbumService
AlbumService   ──publish──→ RabbitMQ Exchange
                                    └──subscribe──→ MusiqueService
```

---

## Ressources K8S par namespace (default)

| Ressource                        | Type             | Port(s)         |
|----------------------------------|------------------|-----------------|
| `api-gateway`                    | Gateway          | :80             |
| `envoy-default-api-gateway-*`    | Service LB       | :80             |
| `musiques-depl`                  | Deployment       | —               |
| `musiqueservice-clusterip-srv`   | Service ClusterIP| 9866, 50051     |
| `albums-depl`                    | Deployment       | —               |
| `albumservice-clusterip-srv`     | Service ClusterIP| 9867, 50052     |
| `ytb-depl`                       | Deployment       | —               |
| `youtubeservice-clusterip-srv`   | Service ClusterIP| 45678           |
| `search-depl`                    | Deployment       | —               |
| `searchservice-clusterip-srv`    | Service ClusterIP| 8090            |
| `shazam-depl`                    | Deployment       | —               |
| `shazamservice-clusterip-srv`    | Service ClusterIP| 9870            |
| `str-depl`                       | Deployment       | —               |
| `storageservice-clusterip-srv`   | Service ClusterIP| 9000            |
| `stream-depl`                    | Deployment       | —               |
| `streamingservice-clusterip-srv` | Service ClusterIP| 8082            |
| `user-delp`                      | Deployment       | —               |
| `rabbitmq-cluster-ip-srv`        | Service ClusterIP| 5672, 15672     |
| `mssql-clusterip-srv`            | Service ClusterIP| 1433            |
| `mongo-album-srv`                | Service ClusterIP| 27017           |
| `grpc-musique-route`             | HTTPRoute        | → 50051         |
| `musique-route`                  | HTTPRoute        | → 9866          |
| `grpc-album-route`               | HTTPRoute        | → 50052         |
| `album-route`                    | HTTPRoute        | → 9867          |
| `youtube-signalr-route`          | HTTPRoute        | → 45678         |
| `search-signalr-route`           | HTTPRoute        | → 8090          |
| `shazam-route`                   | HTTPRoute        | → 9870          |
| `storage-signalr-route`          | HTTPRoute        | → 9000          |
| `streaming-signalr-route`        | HTTPRoute        | → 8082          |
| `musique-h2c`                    | BackendTrafficPolicy | HTTP/2     |
| `album-h2c`                      | BackendTrafficPolicy | HTTP/2     |

---

## Fichiers K8S par service

```
Services/K8S/
├── gateway/
│   ├── gatewayclass.yaml            # EnvoyProxy GatewayClass
│   ├── gateway.yaml                 # Gateway api-gateway (:80)
│   ├── envoy-service.yaml           # LoadBalancer Service
│   ├── cors-policy.yaml             # SecurityPolicy CORS globale
│   ├── install.yaml                 # Install Envoy Gateway
│   ├── grpc-musique-route.yaml      # HTTPRoute gRPC + SignalR Musique + BTP h2c
│   ├── grpc-album-route.yaml        # HTTPRoute gRPC + SignalR Album + BTP h2c
│   ├── signalR-youtube-route.yaml   # HTTPRoute YouTube
│   ├── signalR-search-route.yaml    # HTTPRoute Search
│   ├── signalR-shazam-route.yaml    # HTTPRoute Shazam
│   ├── signalR-storage-route.yaml   # HTTPRoute Storage
│   └── signalR-streaming-route.yaml # HTTPRoute Streaming
├── Musique/
│   ├── musiques-depl.yaml           # Deployment + Service ClusterIP
│   ├── mssql-mus-delp.yaml          # SQL Server Deployment
│   ├── mssql-secret.yaml            # Secret credentials SQL
│   ├── musique-np-srv.yaml          # NodePort (dev local)
│   └── local-pvc.yaml               # PersistentVolumeClaim
├── Album/
│   ├── albums-depl.yaml             # Deployment + Service ClusterIP
│   ├── mongo-alb-depl.yaml          # MongoDB Deployment
│   ├── mongo-secret.yaml            # Secret credentials Mongo
│   ├── mssql-alb-depl.yaml          # SQL Server Deployment (legacy)
│   └── local-pvc.yaml
├── Youtube/ytb-delp.yaml
├── searchService/search-depl.yaml
├── shazam/shazam-delp.yaml
├── Storage/str-delp.yaml
├── streaming/stream-depl.yaml
├── UserService/
│   ├── user-delp.yaml
│   ├── Npsql-user-depl.yaml
│   ├── Npsql-secret.yaml
│   └── local-pvc.yaml
├── rabbitmq/rabbitmq-depl.yaml
├── envoy/
│   ├── envoy-deployment.yaml        # (ancien setup, remplacé par Envoy Gateway)
│   └── envoy-configMap.yaml
└── ingress/ingress-srv.yaml         # (ancien ingress, inactif)
```
