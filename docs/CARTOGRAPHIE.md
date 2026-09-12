# Cartographie de Ripostify / Ziky

Établie le 12 septembre 2026 à partir du code local, initialement sur `dev`, commit `621bff5`. Cette cartographie décrit les fichiers et connexions présents ; elle ne certifie pas un déploiement en fonctionnement.

## 1. Vue fonctionnelle

L'application regroupe un lecteur audio, une bibliothèque, des playlists/albums, la recherche YouTube, l'import de morceaux et la reconnaissance musicale. Des écrans de connexion, inscription et récupération de mot de passe existent également. La connexion utilisateur reste une interface de démonstration : `LoginPage.tsx` navigue vers `/` sans appeler l'API d'authentification.

## 2. Organisation du dépôt

| Emplacement | Responsabilité |
| --- | --- |
| `src/main.tsx`, `src/router/AppRouter.tsx` | Entrée React et routes `/login`, `/register`, `/forgot`, `/*` |
| `src/App.tsx` | État central : lecture, morceau courant, bibliothèque, téléchargements, albums et onglets |
| `src/components/` | Écrans Player, Downloads, Library, Playlist, Shazam et composants de lecture |
| `src/components/ui/` | Composants UI réutilisables, avec de nombreux doublons nommés `… 2.tsx` |
| `src/api/` | Configuration de passerelle, clients HTTP et SignalR |
| `src/proto/` | Contrats et clients générés pour gRPC-Web YouTube |
| `src/styles/`, `src/theme/` | Styles globaux et thème |
| `public/`, `maquette/` | Icônes, vidéos et maquettes visuelles |
| `Services/` | Services applicatifs et infrastructure Kubernetes |
| `docs/specs/` | Spécifications par service |
| `build/` | Sortie Vite/PWA présente dans le dépôt |
| `startall.sh` | Lanceur local partiel pour les services .NET et Go |

Le frontend utilise React 18, TypeScript, Vite, Material UI, Radix UI, Framer Motion, SignalR, gRPC-Web et FFmpeg WASM. Vite configure une PWA et écrit dans `build/`.

## 3. Services et données

Les ports ci-dessous proviennent du code ou des configurations du dépôt, et non d'une observation réseau.

| Domaine / dossier sous `Services/` | Technologie | Interface / rôle | Dépendances |
| --- | --- | --- | --- |
| `UserService` | ASP.NET Core 8, Identity | Contrôleurs utilisateurs et authentification JWT | PostgreSQL, infrastructure RabbitMQ |
| `MusiqueService` | ASP.NET Core 8 | REST, `/musiqueHub` (9866), gRPC (50051), catalogue musical | SQL Server, RabbitMQ |
| `AlbumService` | ASP.NET Core 8 | REST, `/albumHub` (9867), gRPC (50052), albums | MongoDB, RabbitMQ |
| `SEARCHSERVICE` | Go | GET `/api/search`, port 8090 | API YouTube, `YOUTUBE_API_KEY` |
| `YTBDLSERVICE` | Go, yt-dlp | POST `/sendLink`, port 45678 ; téléchargement et publication de métadonnées | Stockage HTTP, RabbitMQ, YouTube |
| `STORAGESERVICE` | Go | `/upload`, `/music/`, `/cover/`, port 9000 | Fichiers locaux sous `storage/` |
| `STREAMINGSERVICE` | Go | `/audio/:uuid`, port 8092 ; proxy HTTP avec transmission de Range | StorageService |
| `ShazamService` | Hub ASP.NET Core 7 + Python Flask/gRPC | `/shazamHub` sur 9870 ; Flask sur 5000 ; gRPC sur 5051 | shazamio, Redis 6379 |

Shazam comporte plusieurs processus : le hub .NET transmet l'audio au serveur Python via gRPC (`web:5051`). Python utilise shazamio et Redis. Son `server/compose.yml` décrit le hub, Python et Redis ; `clientReact/` contient un client distinct du frontend principal.

Les fichiers audio et pochettes sont présents dans `YTBDLSERVICE` et `STORAGESERVICE/storage`. Les données structurées sont réparties entre PostgreSQL (identités), SQL Server (musiques), MongoDB (albums) et Redis (cache de reconnaissance).

## 4. Flux principaux

### Recherche et import

1. L'interface appelle `${VITE_GATEWAY_URL}/api/search` via `src/api/youtubeSearch.ts`.
2. SearchService interroge YouTube et retourne les résultats.
3. `src/api/youtubeClient.ts` envoie le lien choisi à `/sendLink`.
4. YTBDLSERVICE télécharge le média, transmet les fichiers au stockage et publie sur l'exchange RabbitMQ `trigger`.
5. MusiqueService traite `Musique_Published`, puis publie notamment `Musique_Published_To_Album`, traité par AlbumService.
6. Les clients SignalR synchronisent les listes de musiques et d'albums avec l'interface.

Points d'entrée : `YTBDLSERVICE/ytbdl.go`, `MusiqueService/EventProcessing/EventProcessor.cs`, `AlbumService/EventProcessing/EventProcessor.cs`, `src/api/signalrClient.ts`, `src/api/albumSignalRClient.ts`.

### Lecture

`App.tsx` gère la sélection et l'état de lecture. Côté services, StreamingService expose `/audio/:uuid` et relaie le fichier depuis StorageService `/music/:uuid`, en transmettant l'en-tête HTTP Range. Son consommateur RabbitMQ est défini mais son lancement est commenté dans `main()` ; le chemin actif de ce service est HTTP.

### Reconnaissance

L'écran Shazam utilise le client SignalR `/shazamHub`. Le hub appelle Python en gRPC ; le résultat de reconnaissance revient au client. Le serveur Python expose également POST `/shazam` via Flask.

## 5. Infrastructure et lancement

`Services/K8S/` contient les déploiements/services applicatifs, les bases, RabbitMQ, les volumes et la passerelle Envoy Gateway. `gateway/` contient les routes HTTP, SignalR et gRPC. Un ancien ensemble Envoy est également présent dans `envoy/`.

Le frontend lit `VITE_GATEWAY_URL` sans valeur de repli. Les services Go utilisent notamment `YOUTUBE_API_KEY`, `STORAGE_SERVICE_URL` et `RABBITMQ_URL`. Les services .NET lisent leurs configurations et les paramètres d'environnement ; les manifestes Kubernetes référencent des Secrets. Le modèle `Services/K8S/secrets/app-secrets.secret.yaml.example` fournit un point de départ.

Pour l'interface : `npm install`, configuration de `.env.local`, puis `npm run dev`. La compilation est `npm run build`. Les services .NET se lancent individuellement avec `dotnet run`, ceux en Go avec `go run .`, après configuration de leurs dépendances. La pile Shazam possède son propre Docker Compose.

`startall.sh` lance trois services .NET et quatre Go. Il ne lance ni le frontend, ni Shazam, ni les bases, ni RabbitMQ, ni la passerelle. Il exécute `go mod tidy` et tente de modifier la version Go : ce n'est pas un orchestrateur reproductible de toute la plateforme.

## 6. Écarts et travaux à prévoir

| Constat vérifié | Conséquence / travail à prévoir |
| --- | --- |
| La documentation Kubernetes historique indique streaming 8082 et recherche `/search` | Le code et les manifestes consultés utilisent 8092 et `/api/search` ; privilégier ces valeurs lors du diagnostic |
| Le bouton de connexion navigue directement vers `/` | Relier les écrans à UserService et gérer le jeton avant de considérer l'authentification frontend terminée |
| Les clients SignalR musique/album n'ont pas de `accessTokenFactory` | Vérifier leur intégration avec les endpoints protégés et la validation JWT |
| Le hub Shazam cible .NET 7, les trois autres projets .NET ciblent .NET 8 | Harmoniser les prérequis et vérifier les images de construction |
| Nombreux doublons UI `… 2.tsx` | Identifier les imports utilisés avant tout nettoyage |
| `build/`, médias et exécutables yt-dlp présents | Distinguer sources, sorties de compilation et données pour simplifier les futures publications |
| Aucun script de test dans le `package.json` racine, aucune suite de tests dédiée trouvée dans les fichiers suivis consultés | Ajouter en priorité des vérifications des flux d'import, authentification et lecture |
| Contrats gRPC présents, mais clients principaux surtout HTTP/SignalR | La présence de code généré ne prouve pas que tous les chemins gRPC sont utilisés ni opérationnels |

## 7. Situation Git lors de l'analyse

Dépôt distant : `https://github.com/k0ffi/Ziky.git`. Arbre de travail initial propre sur `dev`. Après récupération des références, `dev` locale et `origin/dev` ont chacune 65 commits propres ; ancêtre commun `2dfa87f`.

La publication demandée sur `dev` est préparée à partir de `origin/dev` : la cartographie et les quatre lignes de configuration masquées de la copie locale y sont reportées. Les sommets des anciens historiques ne diffèrent autrement pas dans le code applicatif. Cette méthode permet un push normal, sans fusionner les historiques réécrits ni utiliser de push forcé. L’ancienne branche locale est conservée sous `sauvegarde/dev-avant-publication-2026-09-12` ; le premier commit de documentation reste sur `republication/cartographie-2026-09-12`.

## 8. Limites de validation

Cartographie établie par lecture des sources, configurations, manifestes et état Git. Aucun service, cluster ou base de données n'a été démarré pour cette documentation. Les connexions décrites correspondent au code ; la disponibilité des services et les parcours complets restent à tester dans un environnement configuré.
