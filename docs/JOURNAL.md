# Journal de l'équipe

Entrées les plus récentes en haut.

## 2026-12-12 01:55 — développeur — T01
- Fait : système de traduction de l'interface. Moteur pur `src/core/i18n.ts` (variables, pluriels fr/en/ar, repli sur le français), un fichier par langue dans `src/i18n/locales/` (fr de référence, ar, en ; le typecheck exige les mêmes clés), langue persistée (zustand + AsyncStorage, fr par défaut), hook `useT()`. Tous les textes des écrans existants y passent. Test garde-fou contre le texte codé en dur dans `src/app/` et `src/components/`.
- PR : https://github.com/mehditkd/quran-app/pull/1
- Décisions : pas de bibliothèque externe (i18next…) pour rester léger et compatible Expo Go ; pas de détection de la langue du téléphone, le français reste par défaut comme le demande le cahier des charges.
- Reste / problèmes : sélecteur de langue et bascule droite-à-gauche pour l'arabe (`I18nManager`, redémarrage nécessaire) à faire avec l'écran Réglages (T02). Textes arabes de l'interface à faire relire par un arabophone.

## 2026-12-12 04:45 — mise en place — T00
- Fait : projet Expo SDK 58 + TypeScript + Expo Router ; texte officiel KFGQPC Hafs v18 importé (6236 versets, 604 pages) avec police Uthmanic Hafs v18 ; test d'intégrité épinglé par empreintes SHA-256 ; logique de base testée (`srs.ts`, `khatma.ts`, `playlist.ts`, recherche arabe) ; écran liste des sourates + lecteur verset par verset.
- Reste : tout le backlog V1.
- Note : depuis le cloud, seuls GitHub et les registres npm/pip sont joignables par le terminal. Pour récupérer des données, passer par des dépôts GitHub (git clone) ; pour lire de la doc, utiliser WebFetch.
