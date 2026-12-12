# Cahier des charges — Quran App V1

Propriétaire du produit : Mehdi (mehditkd). Langue de l'équipe : français. Code et commentaires : anglais.

## Vision

La meilleure application Coran pour les francophones : **fiable comme un mushaf papier**, simple à utiliser, et pensée pour **mémoriser (hifz)**, **réviser** et **lire régulièrement**, seul ou en famille.

Inspiration : Golden Quran (très complète) — on reprend l'essentiel de la lecture et de l'écoute, sans ses défauts :
- bugs audio (deux pistes en même temps, lecture qui s'arrête, adhan coupé) ;
- pages qui sautent quand on change d'app ou qu'on tourne l'écran ;
- réglages en arabe seulement ;
- police imposée sans retour possible ;
- boucle de répétition rigide (impossible de choisir librement « du verset X au verset Y, N fois ») ;
- trop d'étapes pour changer de récitateur ou de tafsir.

## Principes non négociables

1. **Intégrité du texte.** Le texte coranique vient uniquement de `data/source/` (Complexe du Roi Fahd, KFGQPC Hafs v18), importé par `scripts/import-quran.mjs`. Aucun texte coranique n'est jamais écrit, retapé, corrigé ou généré par un agent. Le test `tests/quran-integrity.test.ts` doit toujours passer et ses empreintes ne sont jamais modifiées.
2. **Fiabilité avant fonctionnalités.** La position de lecture est sauvegardée et restaurée exactement (rotation, mise en arrière-plan, redémarrage). Un seul son à la fois. Tout fonctionne hors ligne une fois téléchargé.
3. **Français d'abord.** Interface en français, puis arabe et anglais. Aucun texte d'interface codé en dur hors des fichiers de traduction.
4. **Simplicité.** Changer de récitateur, de traduction ou de mode se fait en un geste depuis l'écran en cours.
5. **Bienveillance.** Séries avec pause possible, aucun message culpabilisant, pas de classement public.
6. **Vie privée.** Pas de compte obligatoire, pas de traceurs publicitaires ; données de l'utilisateur stockées sur le téléphone.

## Référence religieuse : manhaj salafi (demande explicite de Mehdi)

Mehdi suit le manhaj salafi. C'est un critère de choix pour **tout le contenu** de l'app :
- **Tafsir** : privilégier As-Sa'di, Ibn Kathir et le Tafsir al-Muyassar (publié par le Complexe du Roi Fahd). Aucun tafsir d'une autre orientation sans accord de Mehdi.
- **Traduction française** : en priorité celle publiée ou révisée par le Complexe du Roi Fahd ; toute autre traduction doit être validée par Mehdi.
- **Récitateurs** : récitations murattal classiques, sans aucune musique ni effet sonore ; ajouts prioritaires : imams du Haram (ex. Abdurrahman As-Sudais, Saud Ash-Shuraim, Maher Al-Muaiqly) après vérification des URL.
- **Invocations et rappels** (s'il y en a plus tard) : uniquement des textes authentiques avec leur référence (Coran ou hadith authentifié), sans invocation inventée.
- **Interface** : aucune musique, aucun son décoratif, aucune image d'être vivant ; décoration géométrique ou calligraphique seulement.
- **Pratiques collectives ou rituelles** (khatma de groupe, invocation de fin de khatma, compteur de tasbih, etc.) : ne rien ajouter qui suppose un avis religieux sans validation de Mehdi.
- En cas de doute : ne pas trancher, poser la question à Mehdi dans le journal.

## Périmètre V1

### 1. Lecture
- Liste des sourates, navigation par sourate, juz, hizb, page (1–604) et verset.
- **Mode mushaf** : pages de 15 lignes du mushaf de Médine, glissement horizontal de droite à gauche.
- **Mode verset** : verset par verset avec la traduction française sous chaque verset (activable).
- Taille de police réglable, mode nuit / sépia / clair.
- Reprise exacte de la dernière position, sans saut de page.
- Marque-pages multiples (plusieurs par page) avec couleur et note personnelle.
- Recherche en arabe (sans tenir compte des voyelles) et en français (dans la traduction).

### 2. Écoute
- 4 récitateurs au départ (Husary, Minshawi, Alafasy, Abdul Basit murattal), verset par verset.
- Surlignage du verset en cours de récitation, défilement automatique.
- **Boucle libre** : du verset X au verset Y (sur plusieurs sourates si besoin), chaque verset répété V fois, l'ensemble R fois, pause réglable entre deux répétitions.
- Vitesse 0,5× à 1,5×, lecture en arrière-plan et écran verrouillé.
- Téléchargement hors ligne par sourate, avec gestion de l'espace.

### 3. Hifz (mémorisation)
- **Jadeed** (nouveau) : choisir un passage, l'écouter en boucle, le lire, puis le réciter en **mode masqué** (versets cachés, révélés mot par mot ou verset par verset d'un toucher).
- **Muraja'ah** (révision) : chaque passage mémorisé devient une carte de **répétition espacée** (`src/core/srs.ts`). L'utilisateur s'auto-évalue (oublié / difficile / bien / facile) ; le plan du jour liste les passages à réviser, les plus fragiles d'abord.
- **Quiz** : « quel est le verset suivant ? », « de quelle sourate est ce verset ? », compléter le verset (choix parmi les vrais versets, jamais de texte inventé).
- Carte de progression : sourates et pages mémorisées.

### 4. Lecture régulière (khatma)
- Plan de khatma de 3 jours à 1 an, objectif du jour recalculé selon ce qui a été lu (`src/core/khatma.ts`).
- Séries (jours consécutifs) avec **pause** possible sans perdre la série.
- Rappel quotidien (notification locale) à l'heure choisie.
- Widget d'accueil : objectif du jour et dernière position (si faisable avec Expo, sinon V1.1).

### 5. Comprendre
- Traduction française du sens (licence vérifiée avant intégration, source documentée dans `docs/DATA-SOURCES.md`).
- Un tafsir court en français et un en arabe, si une source à la licence claire est trouvée ; sinon reporté.

### Hors V1 (versions suivantes)
- Correction de la récitation par reconnaissance vocale (V2, fonction phare).
- Khatma en famille (nécessite un serveur).
- Mot à mot français avec audio de chaque mot.
- Lecture Warsh (données déjà disponibles chez le KFGQPC).
- Horaires de prière, Qibla, adhkar.

## Technique

- Expo (SDK 58) + React Native + TypeScript strict, Expo Router (`src/app/`).
- Logique métier pure et testée dans `src/core/` (aucun import React Native).
- Stockage local : expo-sqlite (marque-pages, notes, cartes de révision, historique) ; état UI : zustand.
- Audio : expo-audio. Sources audio : everyayah.com (fichiers par verset).
- Tests : vitest (`npm test`) ; vérifications : `npm run check` (typecheck + tests) et `npx expo export --platform web` doit réussir.
- Mehdi teste sur son téléphone avec Expo Go.

## Définition de « terminé » pour une tâche
1. Le code fait ce que décrit la tâche, en français dans l'interface.
2. `npm run check` passe, l'export web réussit.
3. La logique non visuelle a des tests.
4. `docs/JOURNAL.md` et `docs/BACKLOG.md` sont mis à jour.
