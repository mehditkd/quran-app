# Sources des données

Toute donnée ajoutée à l'app (texte, traduction, tafsir, audio, mise en page, métadonnées) doit figurer ici avec : origine, version, licence ou conditions d'usage, date d'import, empreinte SHA-256 du fichier source.

## Texte coranique — Hafs
- Origine : Complexe du Roi Fahd pour l'impression du Noble Coran (KFGQPC), https://qurancomplex.gov.sa/en/techquran/dev/
- Copie utilisée : dépôt GitHub `thetruetruth/quran-data-kfgqpc`, commit `281dbbe8eed1370daa5a023b6cd81655cbfd6473`, dossier `hafs/`
- Version : Uthmanic Hafs data v18 (2021-10-25), police Uthmanic Hafs v18 (`assets/fonts/UthmanicHafs18.ttf`)
- Conditions : données mises à disposition par le KFGQPC pour les développeurs. **À faire confirmer par Mehdi avant publication** (conditions exactes sur le site du Complexe).
- Fichier source : `data/source/kfgqpc-hafs-v18/hafsData_v18.json`, SHA-256 `5d8bb91726e482839d0057633cb1973031e4d706fa9604eea5e08892f20ba140`
- Importé le 2026-12-12 par `scripts/import-quran.mjs`.

## Audio
- everyayah.com, fichiers par verset (`https://everyayah.com/data/<dossier>/SSSAAA.mp3`). Conditions d'usage à vérifier avant publication.

## À trouver
- Mise en page mushaf 15 lignes (T12) : aucune source à licence claire au niveau du mot, voir `docs/research/T12-mushaf-layout.md`.
- hizb/quarts (T05), traduction française (T16), tafsir (V1 si licence claire).
