# Backlog V1

Règles : prendre la **première tâche `TODO`** dont les dépendances sont `DONE`. La passer en `DOING (agent, date)` dans un commit sur `main` avant de commencer. Une tâche = une branche `task/<id>-<slug>` = une pull request.
Statuts : `TODO` · `DOING` · `REVIEW` (PR ouverte) · `DONE` · `BLOCKED` (raison dans le journal).
Si une tâche est trop grosse pour une session, la découper ici en sous-tâches et n'en faire que la première.

## Socle

| ID | Tâche | Dépend de | Statut |
|---|---|---|---|
| T00 | Données Hafs officielles, test d'intégrité, logique de base (srs, khatma, playlist), liste des sourates et lecteur verset par verset | — | DONE |
| T01 | Système de traduction de l'interface (fr par défaut, ar, en) avec un fichier par langue ; tout le texte d'interface existant y passe | T00 | REVIEW (PR #1) |
| T02 | Thème : clair / sépia / nuit, taille de police réglable, persistés ; écran Réglages | T01 | TODO |
| T03 | Base locale expo-sqlite : schéma versionné avec migrations (positions, marque-pages, notes, cartes srs, historique de lecture, réglages) + tests de la couche d'accès | T00 | REVIEW |
| T04 | Navigation à onglets : Lire · Écouter · Hifz · Progrès · Réglages | T01 | TODO |
| T05 | Métadonnées hizb / quarts de hizb / sajdas depuis une source libre documentée dans `docs/DATA-SOURCES.md`, avec tests (60 hizb, 240 quarts) | T00 | REVIEW (PR #3) |

## Lecture

| ID | Tâche | Dépend de | Statut |
|---|---|---|---|
| T10 | Écran « Aller à » : sourate, juz, hizb, page, verset (sourate:verset) | T04, T05 | TODO |
| T11 | Sauvegarde et reprise **exacte** de la position (verset visible), y compris rotation, arrière-plan et redémarrage ; test de non-régression du bug « page qui saute » | T03 | TODO |
| T12 | Rechercher des données de mise en page du mushaf de Médine (mot → ligne → page, 15 lignes) sous licence claire ; documenter ; importer avec tests. Ne jamais modifier le texte. Si rien de fiable : `BLOCKED` et proposer une alternative | T00 | BLOCKED (voir journal, PR #4) |
| T13 | Mode mushaf : pages de 15 lignes, glissement droite→gauche, numéro de page, en-têtes de sourate et basmala | T12 | TODO |
| T14 | Marque-pages multiples avec couleur + notes par verset ; liste des marque-pages | T03 | TODO |
| T15 | Recherche arabe (sans voyelles) avec mise en évidence et accès direct au verset | T04 | TODO |
| T16 | Traduction française du sens : trouver une source à licence compatible, la documenter, l'importer, l'afficher sous les versets (activable), recherche en français | T01 | TODO |

## Écoute

| ID | Tâche | Dépend de | Statut |
|---|---|---|---|
| T20 | Lecteur audio (expo-audio) verset par verset : un seul son à la fois garanti, file d'attente de `src/core/playlist.ts`, verset surligné, défilement auto | T04 | TODO |
| T21 | Boucle libre X→Y, V répétitions par verset, R répétitions de l'ensemble, pause entre répétitions, vitesse 0,5–1,5× ; réglable en un geste depuis le lecteur | T20 | TODO |
| T22 | Lecture en arrière-plan / écran verrouillé, contrôles sur l'écran verrouillé | T20 | TODO |
| T23 | Téléchargement hors ligne par sourate et par récitateur, progression, suppression, espace utilisé | T20, T03 | TODO |
| T24 | Choix du récitateur en un geste ; vérifier chaque URL everyayah des récitateurs de `RECITERS` | T20 | TODO |

## Hifz

| ID | Tâche | Dépend de | Statut |
|---|---|---|---|
| T30 | Mode masqué : versets cachés, révélation au toucher (mot ou verset), compteur d'indices utilisés | T04 | TODO |
| T31 | Jadeed : choisir un passage → écouter en boucle → lire → réciter masqué → l'ajouter à mes passages mémorisés | T21, T30, T03 | TODO |
| T32 | Muraja'ah : plan du jour à partir des cartes srs, auto-évaluation 4 niveaux, persistance | T31 | TODO |
| T33 | Quiz : verset suivant, sourate du verset, compléter le verset (réponses tirées uniquement des vrais versets) | T03 | TODO |
| T34 | Carte de progression du hifz (sourates / pages mémorisées, passages fragiles) | T32 | TODO |

## Lecture régulière

| ID | Tâche | Dépend de | Statut |
|---|---|---|---|
| T40 | Plan de khatma : création (durée ou date de fin), objectif du jour recalculé, pages lues enregistrées automatiquement en lisant | T03, T11 | TODO |
| T41 | Séries avec pause, écran Progrès (calendrier, série, khatma) | T40 | TODO |
| T42 | Rappel quotidien par notification locale | T40 | TODO |

## Finitions V1

| ID | Tâche | Dépend de | Statut |
|---|---|---|---|
| T50 | Icône, écran de démarrage, nom de l'app (proposer 3 noms à Mehdi dans le journal) | — | DOING (dev, 2026-12-12) |
| T51 | Accessibilité (lecteurs d'écran, tailles de texte système) et performance (liste de 6236 versets fluide) | T13, T20 | TODO |
| T52 | Configuration EAS (profils preview/production), sans lancer de build payant sans accord de Mehdi | T50 | TODO |
| T53 | Recette complète V1 : parcours de chaque fonction, liste des bugs dans le backlog | toutes | TODO |
