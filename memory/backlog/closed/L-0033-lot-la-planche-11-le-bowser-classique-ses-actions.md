<!-- socle: couche=backlog zone=publique -->
# L-0033 — Lot — la planche 11, le Bowser classique : ses actions complètes en aperçus animés

> statut : fait · origine : J-2026-12-05-E · lu : backlog@15dac5c6 · après : T-0066 · utilisation-début : 54 %, 70 % · ref : J-2026-12-22-AI · utilisation-fin : 52 % @ 2026-12-23T00:40:00Z, 7 % @ 2026-12-27T20:00:00Z

Le Bowser classique, planche 11 (D-0102), mené dans une nouvelle session :
T-0066, la planche parcourue en entier et ses actions montrées en
aperçus animés complets (C-0019@7975822a). Fichiers : une recette d'aperçu
et un script sous `sources/apercus/`, `tests/planches.test.js`, le
journal. Il ne suit ni L-0031 ni L-0032 : la planche 9 est de côté, ses
tâches attendent l'humain (T-0065), qui tranchera après ce lot.

## Revues

### Passe 1 — 2026-12-08

Commits : 269f1c8..3c616a6
- Bloquant : une même action répartie entre deux GIF selon sa direction (le rire en 11 et 42, la parole en 40 et 41), contre C-0019@7975822a
- Ouvre : rien

### Passe 2 — 2026-12-08

Commits : dc68817..73cb3cb
- Relue par l'agent (dossier court, moins de 150 lignes) : aucun constat
- Ouvre : rien

### Passe 3 — 2026-12-09

Commits : a3464c8..eb47082
- Relue par l'agent (dossier court, 146 lignes d'un script hors du jeu) : un commentaire de SUIT qui décrivait l'ancienne recherche, corrigé ; aucun bloquant
- Ouvre : rien

### Passe 4 — 2026-12-09

Commits : 76f4c7e..37410ef
- Bloquant : le tableau des transitions annoncé n'était pas dans le lot relu (commité depuis, 82a7274)
- Bloquant : le tableau juge le montage de l'aperçu, pas la planche : 07 « oui » par ses raccords, l'entrée de 09 et 27 qui n'est que leur sortie à l'envers
- Ouvre : rien

### Passe 5 — 2026-12-09

Commits : bf65ae8..78362d3 + arbre de travail 66bc9fc46916
- Bloquant : 07 de trois quarts calé par le centre des pixels pleins, Bowser décolle de 5 à 7 px en s'accroupissant
- Bloquant : la page des aperçus confond des cases de même nom (40, 53)
- Ouvre : rien

### Passe 6 — 2026-12-10

Commits : 71a229f..9785f53
- Bloquant : la tenue du coup de poing sur place rejouait la frappe avec le poing tenu, Bowser frappait trois fois
- Bloquant : la page des aperçus et le tableau des transitions pas refaits dans la plage relue (refaits depuis, 68aa79b)
- Ouvre : rien

### Passe 7 — 2026-12-10

Commits : 07c43a9..d948caa
- Bloquant : le tableau des transitions dit 14 relié à la pose debout par des frames créées, qui sont au milieu de l'action
- Ouvre : rien

### Passe 8 — 2026-12-10

Commits : ba2f1f1..068a6ec
- Bloquant : 14 ne réunissait pas tous les Bowser gros (b007_01, b066_02 manquaient ; les vues de dos n'en sont pas)
- Bloquant : dans 14, la page jugeait comme des actions les cases qui bouclent
- Ouvre : rien

### Passe 9 — 2026-12-10

Commits : 46464e8..2523181
- Bloquant : en 05, le calage par le bas (sol) posé aussi en hd, que l'humain disait sans défaut : Bowser y montait de 5 à 11 px pendant le poing
- Ouvre : rien

### Passe 10 — 2026-12-11

Commits : b7f4e56..4e03037
- Bloquant : en 04, h, d et g refont leur brasse plus vite que les autres directions, que l'humain reprochait en D-0109, sans le lui demander : 04 bis (toutes en 600 ms) mis à côté, le choix posé en D-0118
- Ouvre : rien

### Passe 11 — 2026-12-12

Commits : 4f0e685..040b9ff

- Bloquant : sous chaque action, la page disait qu'elle part de la pose neutre et y revient, contre ses pastilles rouges
- Ouvre : rien

### Passe 12 — 2026-12-12

Commits : 16d5438..375818b

- Bloquant : cinq pixels de la patte brune de la frame 2 restaient sous la première frame créée du bras de devant de bd
- Ouvre : rien

### Passe 13 — 2026-12-13

Commits : 9fcde87..8df0529

- Bloquant : aucun
- Ouvre : rien

### Passe 14 — 2026-12-13

Commits : 6d366bf..09039e9

- Bloquant : `doublons.py` gardait pour chaque frame la première ressemblance, « presque » avant la même frame : les images 01 et 02 montraient des différences qui n'existent pas
- Ouvre : rien

### Passe 15 — 2026-12-22

Commits : 4b5e542..5dd19de

- Relue par l'agent (dossier court, moins de 150 lignes d'un script hors du jeu) : un commentaire de `transitions.py` qui citait encore 06 pour ses frames créées, corrigé ; aucun bloquant
- Ouvre : rien

### Passe 16 — 2026-12-22

Commits : 38c6642..273e04f

- Aucun bloquant. Un constat écarté par le relecteur, corrigé quand même : de la dernière frame créée à la pose debout, en b et bd, la tête et les bras changeaient ensemble (une troisième frame créée les sépare, J-2026-12-22-L)
- Ouvre : rien

### Passe 17 — 2026-12-22

Commits : a0fca7d..31cfef8

- Relue par l'agent (dossier court, moins de 150 lignes d'un script hors du jeu), image par image dans le GIF écrit : aucun bloquant
- Ouvre : rien

### Passe 18 — 2026-12-22

Commits : 1443854..35627ba

- Relue par l'agent (dossier court, moins de 150 lignes d'un script hors du jeu), image par image dans les GIF 06 et 19 écrits : aucun bloquant
- Ouvre : rien

### Passe 19 — 2026-12-22

Commits : 6122e35..f5f3779

- Bloquant : en 30, le calage par la médiane arrondie des griffes laissait le pied aller et venir de 1 px pendant les rages (le milieu entier des griffes, arrondi vers le talon ; mesuré ensuite sur les pixels du pied : aucun mouvement dans les huit cases)
- Ouvre : rien

### Passe 20 — 2026-12-22

Commits : c85b0b8..240e3b8

- Bloquant : en 06 b, à la toute fin, la gueule se fermait, se rouvrait puis se refermait, et le menton redescendait d'un pixel (la frame aux poings fermés gardait sa gueule presque fermée ; la mâchoire du souffle y est posée, le menton remonte d'un pixel par image)
- Bloquant : en 06 b, le visage changeait de dessin sur un corps immobile, quand la gueule se ferme (seule la mâchoire se ferme, le visage change à l'image suivante, quand les bras bougent)
- Ouvre : rien

### Passe 21 — 2026-12-22

Commits : 93e4be0..09fc7ee

- Aucun bloquant. Deux constats écartés par le relecteur, corrigés quand même : la page disait que la légende de 04 bis marque les frames créées de la brasse, elle le fait maintenant ; deux commentaires du calage de 06, périmés
- Ouvre : rien

### Passe 22 — 2026-12-22

Commits : c76e96d..c76e96d + arbre de travail f7bfaebe9304

- Relue par l'agent (dossier court, une dizaine de lignes de deux scripts hors du jeu) : la page des doublons relancée après le changement de nom, identique à l'octet ; aucun constat
- Ouvre : rien
