# Quran App

Application Coran (Expo / React Native) construite par une équipe d'agents Claude pour Mehdi.

- Cahier des charges : [docs/SPEC.md](docs/SPEC.md)
- Avancement : [docs/BACKLOG.md](docs/BACKLOG.md) · [docs/DAILY.md](docs/DAILY.md) · [docs/JOURNAL.md](docs/JOURNAL.md)
- Règles des agents : [CLAUDE.md](CLAUDE.md) et [docs/agents/](docs/agents/)
- Sources des données : [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md)

## Tester l'app sur ton téléphone

1. Installe **Expo Go** sur ton téléphone.
2. Sur un ordinateur avec Node.js : `git clone` ce dépôt, puis `npm install` et `npx expo start --tunnel`.
3. Scanne le QR code avec l'appareil photo (iPhone) ou Expo Go (Android).

## Commandes

```bash
npm test          # tests (dont l'intégrité du texte coranique)
npm run check     # typecheck + tests
npx expo start    # serveur de développement
```

Le texte du Coran provient des données officielles du Complexe du Roi Fahd (Hafs v18) et ne doit jamais être modifié à la main.
