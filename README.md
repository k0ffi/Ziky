# Ripostify / Ziky

Application musicale réunissant lecture audio, bibliothèque, playlists, recherche YouTube, téléchargement et reconnaissance musicale. Le dossier local porte le nom Ripostify ; le dépôt GitHub est `k0ffi/Ziky`.

## Documentation

- [Cartographie du projet](docs/CARTOGRAPHIE.md) : composants, services, flux, données et écarts constatés dans le code.
- [Architecture Kubernetes](docs/K8S-ARCHITECTURE.md) : documentation historique, à lire avec les corrections de la cartographie.
- [Spécifications des services](docs/specs/)
- [Historique des changements](docs/CHANGELOG.md)

## Interface locale

Installer les dépendances avec `npm install`, définir `VITE_GATEWAY_URL` dans un fichier `.env.local`, puis lancer `npm run dev` (port 3000). Cette variable désigne la passerelle backend ; sa valeur dépend de votre environnement.

`npm run build` produit le site et les fichiers PWA dans `build/`. `npm run preview` permet de prévisualiser cette compilation.

Le backend nécessite ses propres services et bases de données. Voir la cartographie avant d'utiliser `startall.sh` : ce script ne démarre pas toute l'infrastructure et modifie potentiellement les modules Go.
