<!-- socle: couche=decisions zone=publique -->
# ADR-0002 — L'outil d'extraction des planches : un script Node sans dépendance, une recette JSON par planche

> statut : acceptee · date : 2026-12-02 · lu : decisions@24ace902

## Contexte

B-0028@0b8425d7 enrichit la bibliothèque d'assets des frames que l'humain veut
tirer de onze planches de sprites (`sources/planches/`), une planche à la
fois (C-0014@ff8d2779). Toutes posent leurs sprites sur un fond d'une
seule couleur (bleu, vert, ou transparent), en rangées régulières : la
marche des goombas est une grille de 8 × 8 cellules de 30 × 24 pixels,
sprites calés par les pieds ; la cage des goombas, des rangées de 14
cellules au pas de 82 pixels, de hauteurs différentes. Les frames doivent
arriver dans `assets/` détourées, calées entre elles, nommées selon la
convention du jeu. Le faire à la main, sur onze planches, serait long et
inégal : un outil se justifie.

La bibliothèque pngjs, envisagée d'abord en dépendance de développement,
n'a pas été installée : le mode automatique de la session l'a refusée.
L'outil s'en passe.

## Décision

- Un module Node, `outils/planches.js`, et son script,
  `outils/extraire-planche.js <recette.json> <sortie> [--remplacer]`, en
  JavaScript comme le jeu et ses tests, testé sous vitest
  (`tests/planches.test.js`). Aucune dépendance : les PNG se lisent et
  s'écrivent par le zlib de Node. La lecture prend les PNG 8 bits RGB ou
  RGBA non entrelacés, le format des onze planches, et refuse les autres ;
  ses sommes de pixels égalent celles de Pillow sur les onze.
- Une recette JSON par planche, à côté d'elle (`sources/planches/<nom>.json`) :
  `planche`, le fichier ; `animations`, chacune avec `nom` (son dossier
  sous la sortie), `grilles` (des grilles `x`, `y`, `largeur`, `hauteur`,
  `colonnes`, `lignes`, et `pasX`, `pasY` si les cellules ne se touchent
  pas), et `directions` si l'animation en a, les frames se partageant entre
  elles dans l'ordre. `fond` force la couleur du fond, sinon le pixel en
  haut à gauche.
- Chaque cellule est détourée (la couleur du fond devient transparente),
  posée par son coin bas gauche sur un même cadre, puis toutes les frames
  d'une animation se recadrent sur la boîte qui les contient toutes : même
  taille, et ce qui bouge bouge comme sur la planche. Les frames gardent la
  taille de la planche ; leur échelle dans le jeu se décidera avec les
  fonctionnalités.
- Un dossier d'animation qui existe est refusé, sauf `--remplacer`.
- Les aperçus animés montrés à l'humain (des GIF agrandis) ne sont pas des
  assets : ils se font hors du dépôt.

## Conséquences

La recette garde, pour chaque animation, d'où viennent ses frames :
l'extraction se refait à l'identique. Une planche d'une autre forme (des
sprites épars sans rangées) demandera une autre manière de trouver les
cellules, qui s'ajoutera aux grilles. Défaire : retirer `outils/`, le test
et les recettes ; les assets écrits restent des PNG ordinaires.
