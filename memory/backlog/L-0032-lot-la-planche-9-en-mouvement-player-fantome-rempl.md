<!-- socle: couche=backlog zone=publique -->
# L-0032 — Lot — la planche 9 en mouvement : player_fantome remplacé, un aperçu animé par groupe

> statut : en cours · origine : J-2026-12-05-A · lu : backlog@5357e444 · après : L-0033, T-0061, T-0063, T-0064, T-0070, T-0071, T-0072, T-0073, T-0074, T-0075, T-0076, T-0077, T-0078, T-0079, T-0080 · utilisation-début : 55 % @ 2026-12-24T14:10:00Z, 59 % @ 2026-12-27T20:00:00Z

La suite de la planche 9 que l'humain demande (D-0101) : T-0063 remplace
l'ancien `player_fantome` par l'extraction de la recette
(`sources/planches/dark-bowser.json`, `assets/player_fantome/`, la
galerie) ; T-0064 montre chaque groupe de la planche en mouvement
(`sources/apercus/dark-bowser/`, `tests/planches.test.js`). Il suit
T-0061, close, et non L-0031 : L-0031 attend que l'humain dise quoi
extraire (T-0062), et il le dira sur ces aperçus.

Le 22 décembre, l'humain a répondu sur les aperçus (D-0141) : le lot reprend, avec
T-0064, ses retours ; T-0070, la marche recolorée ; T-0071, le script qui cherche
les défauts, sur ces mêmes aperçus.

Le 23 décembre, cinquième tour (D-0148) : T-0064 et T-0070 reprennent, avec T-0072 et T-0073, les images à créer pour 06 et 07. L'humain demande que ce soit dans une
session neuve, programmée.

Le même jour, D-0150 validée, tous les aperçus corrigés sont sur la page : le lot attend que l'humain la juge (T-0065).

Le même jour, sixième tour (D-0151) traité et D-0152 validée : la page est complète, le lot attend le retour de l'humain (T-0065).

Le même jour, septième tour (D-0154) traité : le lot attend de nouveau le retour de l'humain (T-0065).

Le même jour, huitième tour (D-0155) traité, avec T-0074, le même coup de poing chez le classique ; T-0070 close. D-0156 attend l'humain, pour un test, et le lot son retour (T-0065).

Le même jour, neuvième tour (D-0157), D-0156 validée : le lot reprend, avec 06 (T-0072) et la boule dans les huit directions (T-0075).

Neuvième tour traité (J-2026-12-23-W) : le lot attend D-0158, pour un test, et le retour de l'humain (T-0065).

Dixième tour (D-0159), D-0158 validée et T-0075 close : 06 (T-0072) et la culbute dans les huit directions (T-0076), traités (J-2026-12-23-Z) ; le lot attend le retour de l'humain (T-0065), et ce qu'il fait de 08 et 09.

Onzième tour (D-0160) : le lot reprend, avec 03 (T-0064), 06 (T-0072), 08 et 09 réunis aux couleurs beiges (T-0077) et 15, une seule animation (T-0078).

Onzième tour traité (J-2026-12-23-AB) : le lot attend le retour de l'humain sur la page (T-0065).

Douzième tour (D-0161) traité (J-2026-12-23-AD) : 06 (T-0072), 08 (T-0077), un bonus, 15 (T-0079) ; le lot attend le retour de l'humain sur la page (T-0065), et s'il veut 14 dans toutes les directions (T-0078).

Treizième tour (D-0162) traité (J-2026-12-24-A) : 09 dans les huit directions, et 16, la même sur ses jambes (T-0080) ; 14 partout (T-0078) ; 15, ses mains (T-0079). D-0163 validée : le lot attend le retour de l'humain sur la page, après la mise à jour du socle (J-2026-12-24-C).

Quatorzième tour (D-0165) : le lot reprend, avec 09 et 16, le museau et le ventre (T-0080), 14, le pic de l'axe (T-0078), 08 bis, l'ancienne 08 grise (T-0077), et le coup de poing du classique validé, T-0074 close (J-2026-12-24-G).

## Revues

### Passe 1 — 2026-12-05

Commits : 7f3de68..1c3f248
- Ouvre : rien

### Passe 2 — 2026-12-22

Commits : 60657ed..20a87cd

- Bloquant : la page disait la culbute absente de la planche 9 et la boule sans directions, quand 17b et 19a sont celles du classique
- Bloquant : l'aperçu 10 jouait quatre directions du roulé à la suite dans une seule case
- Bloquant : la page disait que la planche 11 n'a rien pour l'aperçu 06, et de dos seulement pour 08
- Ouvre : rien

### Passe 3 — 2026-12-22

Commits : bb3b6d3..5adb955 + arbre de travail 5a704b8a3366

- Ouvre : rien ; dossier refait avant d'être confié, le lot n'était pas tout commité

### Passe 4 — 2026-12-22

Commits : bb3b6d3..44468cb

- Bloquant : la page ne disait pas comment l'aperçu 11, une boucle, se relie à la pose neutre (C-0020@a5d68929)
- Ouvre : rien

### Passe 5 — 2026-12-22

Commits : 655b0a6..2e028e2

- Ouvre : rien

### Passe 6 — 2026-12-23

Commits : 11744ac..b5263e0

- Bloquant : de dos, un bout de la pique de la pose debout restait à côté de la vraie, au pied de la crête
- Bloquant : la page disait que rien ne manquait à 02 ter, version 2, dont l'apparition est créée par l'aperçu
- Ouvre : rien

### Passe 7 — 2026-12-23

Commits : e58aa51..8a8526b
- Bloquant : 06 de dos gardait un bout de jambe sous la carapace, deux images, et la pique de la queue sur le rebord blanc
- Bloquant : la page disait encore que le poing levé passe sous la mâchoire sans son avant-bras, que le lot remet
- Ouvre : rien

### Passe 8 — 2026-12-23

Commits : 7134ffa..167880d
- Bloquant : 06 vers la droite, au retour du poing, la gueule s'ouvrait encore un peu sur la dernière image retouchée
- Bloquant : 06 vers la gauche gardait un bout de jambe à côté de la brume, sur trois frames
- Bloquant : 06 vers la droite, un trou de deux pixels entre le menton et la main
- Bloquant : aucun test ne montrait que 07, de dos, est inchangé
- Ouvre : rien

### Passe 9 — 2026-12-23

Commits : 12f8db0..73d465e
- Ouvre : rien

### Passe 10 — 2026-12-23

Commits : 390e607..1e02e64
- Bloquant : 06 de face, « le bas », n'avait toujours pas de particules, le poing tendu ; écarté depuis, l'humain parlait bien du bas du corps, vers la droite (D-0153)
- Bloquant : la page disait encore noir l'avant-bras de la marche, passé en bleu, et de 07 qu'il a le rythme du classique
- Ouvre : rien

### Passe 11 — 2026-12-23

Commits : 14526e4..1eaa872
- Ouvre : rien

### Passe 12 — 2026-12-23

Commits : f9f412d..c884e11
- Bloquant : 06 passait de 588 à 762 px de large, au-delà des 720 de la page, par une goutte trop loin derrière la traîne
- Ouvre : rien

### Passe 13 — 2026-12-23

Commits : ff8588b..12be9b3
- Bloquant : `transitions.py` plantait sur les seize cases de 05, posées sur la grille sans la pose debout qui les encadre ; aucun test ne le lance
- Bloquant : D-0156 taisait un glissement nouveau, `06 glisse 3`, la diagonale haut-droite pendant l'armement ; supprimé, la liste de la demande est exacte
- Ouvre : rien

### Passe 14 — 2026-12-23

Commits : d07095b..91c6442
- Bloquant : en bd, un reste de cuisse sous le poing proche, celui qui se lève, et le test regardait sous l'autre
- Ouvre : rien

### Passe 15 — 2026-12-23

Commits : fe12a49..cc79c1b

- Bloquant : en 06, bg, le clou et le bord droit du bracelet du poing qui ne frappe pas disparaissaient encore une image sur deux ; la protection s'arrêtait à la main, et le test ne cherchait que de la peau nue
- Ouvre : rien

### Passe 16 — 2026-12-23

Commits : bcd9f3d..3195094

- Bloquant : en 08, mains levées, une griffe passait au beige une image sur deux ; le test acceptait tout gris devenu beige
- Bloquant : en 06, bg, à la première image du poing tendu, le nettoyage du vide laissait dépasser un pixel gris ; le test sautait ces images
- Ouvre : rien

### Passe 17 — 2026-12-23

Commits : 95e9452..a2454ed

- Bloquant : en 06, bd, aucun test ne voyait revenir le ressaut près du bracelet ; il s'arrêtait deux colonnes avant
- Ouvre : rien

### Passe 18 — 2026-12-24

Commits : 5495c8c..95eb1bc
- Bloquant : en 15 et 16, de face, le trait manquait au bord d'un poing et d'une cuisse mis à nu, et des gouttes de brume et des trous d'un pixel clignotaient autour des jambes
- Bloquant : en 09 et 16, de dos, la crête sautait de 4 px, posée sur trop peu de crinière
- Bloquant : en 09 et 16, des points bleus dans les pics, entre les dents et dans la gueule, un point beige dans un poing, un clou de bracelet dans le vide
- Bloquant : en 09, de profil, la brume disparaissait au retour, derrière la main
- Ouvre : rien
