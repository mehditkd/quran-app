# T12 — Données de mise en page du mushaf de Médine (recherche, 2026-12-12)

Objectif : savoir, pour chaque mot du texte KFGQPC Hafs v18 (`data/source/`), sur quelle ligne (1–15) de quelle page (1–604) il se trouve, depuis une source à licence claire.

## Ce que le dépôt contient déjà (source officielle KFGQPC)
- Pour chaque verset : `page`, `line_start`, `line_end` (déjà importés dans `assets/quran/hafs.json`).
- **Aucune information au niveau du mot** : 4 455 versets s'étendent sur plusieurs lignes, et `aya_text` ne contient aucun marqueur de saut de ligne.
- Le jeu « Hafs Smart v8 » du KFGQPC (même dépôt source) a les mêmes colonnes ; son guide précise qu'il **n'est pas prévu pour reproduire une page complète du mushaf de Médine**, seulement des versets.

## Sources examinées
| Source | Contenu | Correspondance avec KFGQPC v18 | Licence |
|---|---|---|---|
| `thetruetruth/quran-data-kfgqpc` (commit `281dbbe`) | Hafs v18, Hafs Smart v8, autres lectures | — (c'est notre source) | Conditions KFGQPC à confirmer (voir DATA-SOURCES) |
| `zonetecde/mushaf-layout` (branche `v2`, commit `d826d1b`), éditions QPC1 et QPC2, mot → ligne → page | Données récupérées par l'API Quran.com (Quran Foundation, identifiants requis) | QPC2 : mêmes pages pour les 6 236 versets, mais **462 versets** ont une ligne de début ou de fin différente (ex. fin de la sourate 3, p. 76, décalage d'une ligne). QPC1 : 56 versets sur une autre page. | Code ISC ; **aucune licence pour les données** (conditions de l'API Quran.com) ; polices QPC « King Fahad Complex, All rights reserved » |
| `quran/quran.com-images` | Base SQL de glyphes par page/ligne (édition QPC v1) | Édition v1, différente | Non vérifiée, données de glyphes et non du texte |

Méthode de comparaison : pour chaque verset, page et lignes de son premier et de son dernier mot dans la source externe (hors marqueur de fin de verset isolé), comparées à `page/line_start/line_end` du KFGQPC.

## Conclusion
Aucune source vérifiée ne donne la répartition des mots du texte KFGQPC v18 sur les 15 lignes. Utiliser une mise en page externe obligerait à associer ses mots à notre texte par position, ce qui est fragile (le découpage en mots ne coïncide pas toujours) et sans licence claire. **T12 est bloquée.**

## Alternatives proposées à Mehdi
1. **Mode page « fidèle à la page » (recommandé pour la V1, sans nouvelle donnée)** : afficher exactement les versets de chaque page officielle (1–604), avec en-têtes de sourate et basmala, glissement droite→gauche, numéros de page/juz, et le texte de la page en bloc justifié. Pages et versets identiques au mushaf papier ; seule la coupure des lignes à l'intérieur d'un verset peut différer. Les lignes de début/fin officielles permettent de garder la page à la bonne hauteur.
2. **Mise en page exacte au mot** : obtenir une autorisation écrite (KFGQPC pour ses données de mise en page, ou Quran Foundation / QUL pour leurs jeux « mushaf layout ») puis importer avec un test de correspondance mot à mot. Nécessite une démarche de Mehdi.
