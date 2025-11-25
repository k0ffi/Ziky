# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```





Parfait, j’ai vu l’architecture sur ton screenshot. On peut rédiger un README détaillé pour ton projet en local, intégrant tous les services et leurs instructions de lancement. Voici un exemple complet en Markdown :

````markdown
# Projet Music Microservices

## Description

Ce projet est une application musicale composée de plusieurs microservices, chacun gérant un aspect spécifique de l'application. Pour l'instant, tous les services sont exécutés en local.

### Architecture générale

- **API Gateway** : Envoy Gateway (gère toutes les requêtes HTTP entrantes vers les services appropriés)
- **Microservices Go** : YouTube, Search, Streaming, Storage
- **Microservice Python** : Shazam (gRPC)
- **Microservices .NET** : Album, Musique, User
- **Front-end** : PWA (Progressive Web App)

Tous les services communiquent entre eux via des HTTP REST, gRPC ou des routes SignalR selon le besoin.

---

## Prérequis

- Docker & Docker Compose
- .NET SDK (pour les services .NET)
- Node.js & npm (pour le front-end PWA)
- Go (pour les services Go)
- Python 3.10+ (pour Shazam)

---

## Lancement des services

### Microservices Go

Ces services s’exécutent via `go run` :

```bash
cd Services/YoutubeService
go run main.go

cd Services/SearchService
go run main.go

cd Services/StreamingService
go run main.go

cd Services/StorageService
go run main.go
````

### Microservice Python (Shazam)

Ce service s’exécute via Docker Compose :

```bash
cd Services/ShazamService
docker compose up --build
```

Ports exposés : 9870, 9871

### Microservices .NET

Ces services s’exécutent via `dotnet run` :

```bash
cd Services/AlbumService
dotnet run

cd Services/MusiqueService
dotnet run

cd Services/UserService
dotnet run
```

### Front-end PWA

```bash
cd src
npm install
npm run dev
```

---

## Services exposés et ports

| Service          | Type      | IP/Port local |
| ---------------- | --------- | ------------- |
| Envoy Gateway    | NodePort  | 80:32605      |
| MusiqueService   | ClusterIP | 50051 / 9866  |
| SearchService    | ClusterIP | 8090          |
| ShazamService    | ClusterIP | 9870 / 9871   |
| StreamingService | ClusterIP | 8092          |
| StorageService   | ClusterIP | 9000          |
| YouTubeService   | ClusterIP | 45678         |
| AlbumService     | ClusterIP | 50052 / 9867  |
| UserService      | ClusterIP | 50053         |

> Tous ces services sont accessibles via l'API Gateway sur le port NodePort (80 sur la machine locale).

---

## Routes HTTP / SignalR

Exemples de routes configurées via Envoy Gateway :

* `/musiqueHub` → Musique Service (SignalR)
* `/shazam` → Shazam Service
* `/searchHub` → Search Service
* `/streamingHub` → Streaming Service
* `/youtubeHub` → YouTube Service
* `/storageHub` → Storage Service

---

## Notes techniques

* Tous les microservices Go utilisent gRPC et REST.
* Shazam est conteneurisé dans Docker.
* Les microservices .NET exposent des endpoints REST.
* Front-end PWA interagit avec tous les services via Envoy Gateway.
* Le projet est prévu pour une future migration Kubernetes et CI/CD.

---

## ToDo / Limitations actuelles

* Tous les services sont en local, pas encore en Kubernetes.
* Pas encore de logs centralisés, dashboard Grafana/Kibana.
* Sécurité minimale, pas de JWT/Auth0 pour l'instant.
* Stockage des fichiers audio encore local, pas de CDN/S3.
* Mode offline PWA non totalement implémenté.
* CI/CD et tests automatisés à configurer.




