# CHANGELOG — Session du 17 mai 2026

> Branche : `dev` | Dernier commit de référence : `417102b`
> Auteur : k0ffi

---

## Résumé de la session

Cette session avait 3 objectifs :
1. **Centraliser** toutes les communications frontend via le Gateway Envoy
2. **Activer gRPC** dans MusiqueService et AlbumService
3. **Corriger et compléter** les routes K8S Gateway

---

## 1. Frontend — Centralisation via Gateway

### Problème avant
Chaque fichier API pointait directement vers le service backend en dur :
```
src/api/signalrClient.ts        → http://localhost:9866/musiqueHub
src/api/albumSignalRClient.ts   → http://localhost:9867/albumHub
src/api/shazamSignalRClient.ts  → http://192.168.1.101:9870/shazamHub
src/api/youtubeClient.ts        → http://localhost:45678/sendLink
```

### Correction apportée
- Création de `.env` et `.env.production` :
  ```env
  VITE_GATEWAY_URL=http://localhost:80
  ```
- Création de `src/api/config.ts` (point central) :
  ```ts
  export const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL as string;
  ```
- Mise à jour des 4 fichiers API pour utiliser `GATEWAY_URL` :
  ```
  src/api/signalrClient.ts        → `${GATEWAY_URL}/musiqueHub`
  src/api/albumSignalRClient.ts   → `${GATEWAY_URL}/albumHub`
  src/api/shazamSignalRClient.ts  → `${GATEWAY_URL}/shazamHub`
  src/api/youtubeClient.ts        → `${GATEWAY_URL}/sendLink`
  ```

---

## 2. MusiqueService — Activation gRPC

### Problème avant
`Program.cs` avait le code gRPC en commentaire :
```csharp
//builder.Services.AddGrpc();
//builder.Services.AddGrpcReflection();
//app.MapGrpcService<GrpcMusiqueService>();
//app.MapGrpcReflectionService();
```
Le service n'écoutait que sur `http://0.0.0.0:9866` (imposé par `ENV ASPNETCORE_URLS` dans le Dockerfile).
CORS ne couvrait que `http://localhost:3000`.

### Corrections apportées

#### `Services/MusiqueService/Program.cs`
- Décommentage du code gRPC (`AddGrpc`, `AddGrpcReflection`, `MapGrpcService`, `MapGrpcReflectionService`)
- Extension du CORS :
  ```csharp
  policy.WithOrigins(
      "http://localhost:3000",
      "http://localhost:80",
      "http://localhost"
  )
  ```

#### `Services/MusiqueService/Dockerfile`
- **Suppression** de la ligne `ENV ASPNETCORE_URLS=http://0.0.0.0:9866`
  > Cette variable écrasait toute la config Kestrel et empêchait l'écoute sur le port gRPC 50051

#### `Services/MusiqueService/appsettings.Production.json`
- Ajout de la section Kestrel dual-endpoint :
  ```json
  "Kestrel": {
    "Endpoints": {
      "SignalR": { "Url": "http://0.0.0.0:9866", "Protocols": "Http1" },
      "Grpc":    { "Url": "http://0.0.0.0:50051", "Protocols": "Http2" }
    }
  }
  ```

#### `Services/K8S/Musique/musiques-depl.yaml`
- Remplacement de `ASPNETCORE_URLS=http://*:9866` par des env vars Kestrel granulaires :
  ```yaml
  - name: ASPNETCORE_ENVIRONMENT    value: "Production"
  - name: ASPNETCORE_HTTP_PORTS     value: ""
  - name: ASPNETCORE_HTTPS_PORTS    value: ""
  - name: Kestrel__Endpoints__Http__Url        value: "http://0.0.0.0:9866"
  - name: Kestrel__Endpoints__Http__Protocols  value: "Http1"
  - name: Kestrel__Endpoints__Grpc__Url        value: "http://0.0.0.0:50051"
  - name: Kestrel__Endpoints__Grpc__Protocols  value: "Http2"
  ```
  > Note : le nom d'endpoint `Http` est utilisé pour écraser la clé existante dans `appsettings.json`
  > (utiliser un nom différent créait un double-bind sur le port 9866 → CrashLoopBackOff)

---

## 3. AlbumService — Activation gRPC

### Problème avant
Même situation que MusiqueService. De plus, `Program.cs` n'avait pas l'`using` nécessaire pour `GrpcAlbumService`.

### Corrections apportées

#### `Services/AlbumService/Program.cs`
- Ajout de `using AlbumService.SyncDataServices.Grpc;`
- Ajout du code gRPC (`AddGrpc`, `AddGrpcReflection`, `MapGrpcService<GrpcAlbumService>`, `MapGrpcReflectionService`)
- Extension du CORS (identique à MusiqueService)

#### `Services/AlbumService/Dockerfile`
- **Suppression** de la ligne `ENV ASPNETCORE_URLS=http://0.0.0.0:9867` (même raison que MusiqueService)

#### `Services/AlbumService/appsettings.Production.json`
- Ajout Kestrel dual-endpoint :
  ```json
  "Kestrel": {
    "Endpoints": {
      "SignalR": { "Url": "http://0.0.0.0:9867", "Protocols": "Http1" },
      "Grpc":    { "Url": "http://0.0.0.0:50052", "Protocols": "Http2" }
    }
  }
  ```

#### `Services/K8S/Album/albums-depl.yaml`
- Même modification que `musiques-depl.yaml` avec ports 9867/50052

---

## 4. Gateway K8S — Routes gRPC

### Problème avant
- `grpc-musique-route.yaml` ne contenait qu'une seule ressource HTTPRoute mal nommée (`musique-route`)
- `grpc-album-route.yaml` contenait les routes de MusiqueService par erreur (copié-collé)
- Pas de `BackendTrafficPolicy` pour forcer HTTP/2 (h2c) → le gateway envoyait en HTTP/1.1 vers les backends gRPC → `RST_STREAM` errors
- La `BackendTrafficPolicy` ciblait initialement `kind: Service` (invalide pour Envoy Gateway) → remplacé par `kind: HTTPRoute`

### Corrections apportées

#### `Services/K8S/gateway/grpc-musique-route.yaml`
Refactorisé avec 3 ressources distinctes :
1. `HTTPRoute/grpc-musique-route` → port 50051 (gRPC-Web, `/GrpcMusique`)
2. `HTTPRoute/musique-route` → port 9866 (SignalR, `/musiqueHub`)
3. `BackendTrafficPolicy/musique-h2c` → force HTTP/2 sur `grpc-musique-route`

#### `Services/K8S/gateway/grpc-album-route.yaml`
Refactorisé avec 3 ressources distinctes :
1. `HTTPRoute/grpc-album-route` → port 50052 (gRPC-Web, `/GrpcAlbum`)
2. `HTTPRoute/album-route` → port 9867 (SignalR, `/albumHub`)
3. `BackendTrafficPolicy/album-h2c` → force HTTP/2 sur `grpc-album-route`

---

## 5. Résultat final vérifié

| Service        | Port SignalR | Port gRPC | État |
|----------------|-------------|-----------|------|
| MusiqueService | 9866 (HTTP1) | 50051 (HTTP2) | ✅ Running |
| AlbumService   | 9867 (HTTP1) | 50052 (HTTP2) | ✅ Running |

Routes Gateway actives après la session :
- `grpc-musique-route` → `/GrpcMusique` → 50051
- `musique-route` → `/musiqueHub` → 9866
- `grpc-album-route` → `/GrpcAlbum` → 50052
- `album-route` → `/albumHub` → 9867
- `youtube-signalr-route` → `/sendLink` → 45678
- `search-signalr-route` → `/search` → 8090
- `shazam-route` → `/shazamHub` → 9870
- `storage-signalr-route` → `/storage` → 9000
- `streaming-signalr-route` → `/streaming` → 8082

---

## Fichiers modifiés (non committés)

```
Services/MusiqueService/Dockerfile
Services/MusiqueService/Program.cs
Services/MusiqueService/appsettings.Production.json
Services/MusiqueService/appsettings.json
Services/AlbumService/Dockerfile
Services/AlbumService/Program.cs
Services/AlbumService/appsettings.Production.json
Services/AlbumService/appsettings.json
Services/K8S/Musique/musiques-depl.yaml
Services/K8S/Album/albums-depl.yaml
Services/K8S/gateway/grpc-musique-route.yaml
Services/K8S/gateway/grpc-album-route.yaml
src/api/config.ts              (nouveau)
src/api/signalrClient.ts
src/api/albumSignalRClient.ts
src/api/shazamSignalRClient.ts
src/api/youtubeClient.ts
.env                           (nouveau)
.env.production                (nouveau)
```
