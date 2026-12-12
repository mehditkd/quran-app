# Sources des données

Toute donnée ajoutée à l'app (texte, traduction, tafsir, audio, mise en page, métadonnées) doit figurer ici avec : origine, version, licence ou conditions d'usage, date d'import, empreinte SHA-256 du fichier source.

## Texte coranique — Hafs
- Origine : Complexe du Roi Fahd pour l'impression du Noble Coran (KFGQPC), https://qurancomplex.gov.sa/en/techquran/dev/
- Copie utilisée : dépôt GitHub `thetruetruth/quran-data-kfgqpc`, commit `281dbbe8eed1370daa5a023b6cd81655cbfd6473`, dossier `hafs/`
- Version : Uthmanic Hafs data v18 (2021-10-25), police Uthmanic Hafs v18 (`assets/fonts/UthmanicHafs18.ttf`)
- Conditions : données mises à disposition par le KFGQPC pour les développeurs. **À faire confirmer par Mehdi avant publication** (conditions exactes sur le site du Complexe).
- Fichier source : `data/source/kfgqpc-hafs-v18/hafsData_v18.json`, SHA-256 `5d8bb91726e482839d0057633cb1973031e4d706fa9604eea5e08892f20ba140`
- Importé le 2026-12-12 par `scripts/import-quran.mjs`.

## Hizb, quarts de hizb, sajdas (T05)
- Origine : métadonnées du projet Tanzil.info, via le dépôt GitHub `elsagradocoran/qurandata` (fichier `quran-data.js`, « Based on project Tanzil.info »), commit `ebb441fcf2d57272adcb5cb1d5b6897fbfb1eca6`.
- Licence : **Creative Commons Attribution 4.0** (fichier `LICENSE.md` du dépôt, copié dans `data/metadata/elsagradocoran-qurandata/LICENSE.md`). Attribution à afficher dans l'écran « À propos / crédits » : « Métadonnées : Tanzil.info, via elsagradocoran.org (CC BY 4.0), modifiées ». La page de licence d'origine de Tanzil (tanzil.net/docs/quran_metadata) n'a pas pu être lue depuis le cloud : **à faire confirmer par Mehdi avant publication**.
- Fichier source : `quran-data.js`, SHA-256 `745c3bb0bad23418990fe2eb0906f74cc00ee86b6cd6cd1fe7c489bf042d6bce`. Il contient aussi une traduction espagnole et des noms de sourates : il n'est **pas** copié dans le dépôt. Seules les positions numériques (juz, 240 quarts, 15 sajdas) en sont extraites par `scripts/extract-tanzil-divisions.mjs` vers `data/metadata/tanzil-divisions.json`.
- Alignement sur le texte officiel : `scripts/import-divisions.mjs` (`npm run import:divisions`) produit `assets/quran/divisions.json` (identifiants de versets). Les signes ۞ (début de quart) et ۩ (sajda) imprimés dans le texte KFGQPC font foi :
  - 1 correction : quart 106 déplacé de 15:50 (Tanzil) à 15:49 (signe ۞ officiel) ;
  - les 15 sajdas sont identiques dans les deux sources ;
  - le type de sajda (obligatoire / recommandée) de Tanzil n'est **pas** importé (question de fiqh, à trancher par Mehdi).
- Écart signalé dans les données officielles : le champ `jozz` place le début du juz 4 à 3:92 et du juz 11 à 9:94, alors que le signe ۞ imprimé est à 3:93 et 9:93. Les quarts suivent le signe imprimé ; le champ `juz` des versets reste celui du KFGQPC.
- Importé le 2026-12-12.

## Audio
- everyayah.com, fichiers par verset (`https://everyayah.com/data/<dossier>/SSSAAA.mp3`). Conditions d'usage à vérifier avant publication.

## À trouver
- Mise en page mushaf 15 lignes (T12), traduction française (T16), tafsir (V1 si licence claire).
