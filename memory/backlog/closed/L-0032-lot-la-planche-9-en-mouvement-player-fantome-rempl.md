<!-- socle: couche=backlog zone=publique -->
# L-0032 — Lot — la planche 9 en mouvement : player_fantome remplacé, un aperçu animé par groupe

> statut : fait · origine : J-2026-12-05-A · lu : backlog@5357e444 · après : L-0033, T-0061, T-0063, T-0064, T-0070, T-0071, T-0072, T-0073, T-0074, T-0075, T-0076, T-0077, T-0078, T-0079, T-0080, T-0081 · utilisation-début : 19 % @ 2026-12-25T00:10:00Z, 76 % @ 2026-12-27T20:00:00Z · ref : D-0187 · utilisation-fin : 9 % @ 2026-12-27T15:10:00Z, 92 % @ 2026-12-27T20:00:00Z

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

Le 23 décembre, cinquième tour (D-0148) : T-0064 et T-0070 reprennent, avec T-0072 et T-0073, les images à créer pour 06 et 07.

Du 23 décembre au soir : les tours suivants, tous traités, chacun au journal. Sixième (D-0151) ; septième (D-0154) ; huitième (D-0155, T-0074) ; neuvième (D-0157, J-2026-12-23-W : T-0072, T-0075) ; dixième (D-0159, J-2026-12-23-Z : T-0072, T-0076) ;
onzième (D-0160, J-2026-12-23-AB : T-0064, T-0072, T-0077, T-0078) ; douzième (D-0161, J-2026-12-23-AD : T-0072, T-0077, T-0079).

Les tours suivants, tous traités, chacun au journal : treizième (D-0162, J-2026-12-24-A, J-2026-12-24-C) ; quatorzième (D-0165, J-2026-12-24-G), le coup de poing du classique validé, T-0074 close ; quinzième (D-0167, J-2026-12-24-I).

Seizième tour (D-0169, J-2026-12-24-K) : D-0166 et D-0168 validées ; 09 à sa place (T-0080, J-2026-12-24-L), les cheveux de 08, 09 et 16 (T-0081, J-2026-12-24-M), D-0170 validée, à leur place (J-2026-12-24-V).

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

### Passe 19 — 2026-12-24

Commits : 49f1d64..762be7b
- Bloquant : la page de la planche 11 montrait encore le coup de poing, seul à retravailler, que l'humain vient de valider
- Bloquant : en 09 et 16, de profil, la crête se couchait et se relevait de 8 px d'une image à l'autre, le défaut de 08 (D-0161)
- Ouvre : rien

### Passe 20 — 2026-12-24

Commits : 40a612c..3e7387b
- Bloquant : en 16, de face, le test du ventre s'arrêtait une rangée dessous et ne jugeait que les jambes ; un ventre qui rétrécit ou disparaît passait
- Ouvre : rien

### Passe 21 — 2026-12-24

Commits : f5daec9..f9eac18
- Ouvre : rien ; relue par l'agent, le lot est petit

### Passe 22 — 2026-12-24

Commits : fddf54f..c0b8be9
- Bloquant : en 09 et 16, de profil, une fente d'une rangée derrière la crête, et un filet brun devant la corne, clignotaient pendant le rugissement
- Bloquant : en 09, de profil, la crête sautait encore de 7 px en entrant dans le geste et en en sortant, images que le test nouveau écartait
- Ouvre : rien

### Passe 23 — 2026-12-24

Commits : ef2b3ca..86eea18
- Ouvre : rien ; relue par l'agent, le lot est petit
