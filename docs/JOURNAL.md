# Journal de l'équipe

Entrées les plus récentes en haut.

## 2026-12-12 06:35 — Mehdi (via Claude) — consigne
- Mehdi suit le manhaj salafi : c'est un critère obligatoire pour tout le contenu (tafsir, traduction, récitateurs, invocations, interface). Voir la nouvelle section « Référence religieuse » de `docs/SPEC.md`. Relecteur : vérifier ce point sur chaque PR qui ajoute du contenu.

## 2026-12-12 02:55 — développeur — T50
- Fait : icône (emblème géométrique original : étoile à huit branches + livre ouvert, vert et or, sans texte ni lettre arabe), icône adaptative Android (avec version monochrome), favicon, écran de démarrage clair/sombre via `expo-splash-screen`, maintenu jusqu'au chargement de la police coranique. Tout est régénérable : `node scripts/generate-app-icons.mjs` depuis `assets/brand/emblem.svg`. Tests sur les fichiers référencés par `app.json`. Corrigé au passage : l'app restait bloquée sur le chargement si la police échouait.
- PR : https://github.com/mehditkd/quran-app/pull/5
- Décisions : T50 était la seule tâche disponible (T01 et T03 en relecture bloquent le reste). Nom d'app laissé à « Quran App » en attendant le choix de Mehdi. Doc Expo en ligne inaccessible : options vérifiées dans les types du plugin installé (58.0.15).
- Reste / problèmes : icône et écran de démarrage visibles seulement dans une build (T52), pas dans Expo Go. Conflit mineur possible avec la PR #1 (T01) dans `src/app/_layout.tsx` (imports).
- Question pour Mehdi : quel nom pour l'app ? Propositions (disponibilité sur les stores non vérifiée) :
  1. **Tartîl** — la récitation posée et soignée ; met l'accent sur l'écoute et la lecture.
  2. **Wird** — la portion lue chaque jour ; colle à la khatma et aux séries.
  3. **Hâfiz** — met en avant la mémorisation, l'axe fort face aux autres apps.
  L'emblème (vert et or) te convient-il, ou préfères-tu une autre direction ?

## 2026-12-12 02:30 — développeur — T12
- Fait : recherche de données de mise en page mot → ligne → page. Les données KFGQPC v18 du dépôt donnent page et lignes de début/fin par verset, mais pas la ligne de chaque mot. Seul jeu mot par mot trouvé : `zonetecde/mushaf-layout` (issu de l'API Quran.com), sans licence pour les données, et différent du KFGQPC sur 462 versets (QPC2). Détail : `docs/research/T12-mushaf-layout.md`.
- PR : https://github.com/mehditkd/quran-app/pull/4 (documentation seulement)
- Statut : T12 → BLOCKED, donc T13 aussi.
- Décisions : le lancement manuel demandait T01, mais T01 était déjà livrée par un autre agent (PR #1, en relecture). T02/T04 attendent T01, T05 était réservée, T11/T14/T33 attendent la fusion de T03 (PR #2) : T12 était la seule tâche disponible.
- Question pour Mehdi : pour le mode mushaf (T13), accepter en V1 un mode « fidèle à la page » construit sur les données officielles (mêmes pages et versets que le papier, coupure des lignes dans un verset approximative) ? Ou chercher une autorisation écrite (KFGQPC, ou Quran Foundation/QUL) pour une mise en page exacte au mot ? Si oui pour la première option, le chef de projet peut remplacer la dépendance T13 → T12 en conséquence.

## 2026-12-12 02:05 — développeur — T05
- Fait : métadonnées hizb / quarts / sajdas. Positions Tanzil (via `elsagradocoran/qurandata`, CC BY 4.0, extrait numérique seulement) alignées sur les signes ۞ et ۩ du texte officiel KFGQPC ; `src/core/divisions.ts` + tests (60 hizb, 240 quarts, 15 sajdas). Source documentée dans `docs/DATA-SOURCES.md`.
- PR : https://github.com/mehditkd/quran-app/pull/3
- Décision : le lancement manuel demandait T03, mais T03 était déjà réservée (`DOING`) par un autre agent quelques minutes plus tôt ; pour éviter un double travail, j'ai pris la tâche libre suivante (T05), comme le prévoit `docs/agents/developer.md`.
- Reste / problèmes : 1 correction appliquée (quart 106 : 15:50 → 15:49, signe officiel). Attribution CC BY à afficher dans un écran « crédits » (à prévoir, T50/T53).
- Questions pour Mehdi :
  1. La page de licence de Tanzil (tanzil.net/docs/quran_metadata) n'a pas pu être lue depuis le cloud : peux-tu confirmer que ses métadonnées sont libres (CC BY) ?
  2. Dans les données officielles, le champ `jozz` fait commencer le juz 4 à 3:92 et le juz 11 à 9:94, alors que le signe ۞ imprimé est à 3:93 et 9:93. Les quarts suivent le signe imprimé. Quelle référence veux-tu pour « Aller au juz » (T10) ?
  3. Type de sajda (obligatoire / recommandée selon les écoles) : non importé. Faut-il l'afficher, et selon quelle école ?

## 2026-12-12 02:00 — développeur — T03
- Fait : base locale expo-sqlite. `src/core/db/` (interface `SqlDatabase`, migrations versionnées par `PRAGMA user_version` en transaction, accès testé : positions, marque-pages multiples, notes par verset, cartes srs, historique de lecture par jour, réglages JSON), `src/db/database.ts` (`getDatabase()` partagé, migré à l'ouverture), `metro.config.js` (wasm + en-têtes web). 20 nouveaux tests via `node:sqlite`. Interface inchangée.
- PR : https://github.com/mehditkd/quran-app/pull/2
- Décisions : T01 était déjà réservée par un autre agent, j'ai pris T03 (première tâche disponible). Jours de pause des séries laissés à T41 (migration v2). Doc Expo en ligne inaccessible depuis la session : API vérifiée dans les types et la doc fournis avec expo-sqlite 58.0.19.
- Reste / problèmes : brancher `getDatabase()` dans T11, T14, T32, T40.

## 2026-12-12 01:55 — développeur — T01
- Fait : système de traduction de l'interface. Moteur pur `src/core/i18n.ts` (variables, pluriels fr/en/ar, repli sur le français), un fichier par langue dans `src/i18n/locales/` (fr de référence, ar, en ; le typecheck exige les mêmes clés), langue persistée (zustand + AsyncStorage, fr par défaut), hook `useT()`. Tous les textes des écrans existants y passent. Test garde-fou contre le texte codé en dur dans `src/app/` et `src/components/`.
- PR : https://github.com/mehditkd/quran-app/pull/1
- Décisions : pas de bibliothèque externe (i18next…) pour rester léger et compatible Expo Go ; pas de détection de la langue du téléphone, le français reste par défaut comme le demande le cahier des charges.
- Reste / problèmes : sélecteur de langue et bascule droite-à-gauche pour l'arabe (`I18nManager`, redémarrage nécessaire) à faire avec l'écran Réglages (T02). Textes arabes de l'interface à faire relire par un arabophone.

## 2026-12-12 04:45 — mise en place — T00
- Fait : projet Expo SDK 58 + TypeScript + Expo Router ; texte officiel KFGQPC Hafs v18 importé (6236 versets, 604 pages) avec police Uthmanic Hafs v18 ; test d'intégrité épinglé par empreintes SHA-256 ; logique de base testée (`srs.ts`, `khatma.ts`, `playlist.ts`, recherche arabe) ; écran liste des sourates + lecteur verset par verset.
- Reste : tout le backlog V1.
- Note : depuis le cloud, seuls GitHub et les registres npm/pip sont joignables par le terminal. Pour récupérer des données, passer par des dépôts GitHub (git clone) ; pour lire de la doc, utiliser WebFetch.
