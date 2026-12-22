<!-- socle: couche=demandes zone=publique -->
# D-0125 — Quels doublons des aperçus de la planche 11 retirer

> date : 2026-12-13

## Décision demandée

Parmi les animations qui se redisent dans les aperçus de la planche 11, lesquelles supprimer.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages ; son
joueur est maintenant Bowser, la grande tortue à carapace, que l'humain a choisi, animé par des planches de
sprites : des images où chaque animation est une suite de petites images, les frames.

**Le chantier.** Le dépôt a onze planches ; la 11, le Bowser classique (la 9 est un Bowser sombre), est
parcourue en entier : chaque action qu'elle permet est montrée dans un aperçu, un GIF animé numéroté (00 à
39), fait de cases, chacune une direction ou une variante de l'action. Un script en tient la recette : la
liste des frames de la planche que joue chaque case. Depuis le 9 décembre, l'humain les regarde tour par
tour, en valide (un aperçu validé reste dans le dépôt mais sort de la page qui montre les aperçus), en fait
corriger ou supprimer. Le 12 décembre, il a demandé s'il y avait « pas mal d'animations en doubles » ; une
première mesure a été donnée, sans lien ni image. Le 13, il a répondu qu'ainsi il lui était difficile de
décider, et a demandé de les lui montrer.

**La question.** Les doublons sont remesurés sur les aperçus d'aujourd'hui, renumérotés le même jour (19
séparé en 19 et 20, les suivants décalés d'un numéro ; aucune autre demande en attente ne cite leurs
numéros), chacun avec son lien, une image et ce qui se redit. Il reste à dire lesquels supprimer, avant
d'extraire pour le jeu les frames de chaque action gardée.

La mesure, faite par un script du dépôt, `doublons.py` : chaque frame qu'une case joue est comparée à celles
de toutes les autres cases, validées comprises, au pixel, puis « presque » (au moins 90 % des pixels pareils,
à un pixel de décalage près), et en miroir. Ne comptent ni les frames que l'agent a dessinées pour compléter
la planche, ni la pose debout et la respiration, d'où beaucoup d'actions partent. 78 paires de cases se
redisent ; 57 comme il faut, sans être proposées : la gauche dessinée en miroir de la droite dans une même
action, dont le jeu a besoin, ou deux versions voulues par l'humain (07, le saut, et 07 bis, le même tenu
plus longtemps en l'air ; en 05, le coup de poing glissé et sur place). Restent 21 paires, en neuf groupes.
Une rangée de la recette se nomme `bNNN_MM` (bloc NNN de la planche, rangée MM). Trois groupes redisent une
case entière :

1. **21 est tout entier dans 10** (images 02 et 03). 21 (« avale une boule » par son nom de fichier ; il
   tient un champignon et l'avale, de face ; validé le 13) joue les rangées `b039_02` et `b039_03` ; la case
   de droite de 10 (« mange un champignon, puis rit », validé le même jour) commence par ces mêmes frames,
   puis rit. L'extraction des planches déjà faites prend des rangées de la planche, pas des aperçus :
   avaler sans rire resterait extractible depuis la recette de 10.
2. **36 a deux versions presque pareilles** (images 04 et 05 ; la troisième rangée marque en magenta les
   pixels qui diffèrent). 36 (rugit bras écartés, pas encore validé) a deux versions de dos (`b055_01`,
   `b102_01`) et deux de face (`b055_02`, `b102_02`), quatre frames chacune, de même taille. Par frame,
   environ 105 pixels sur 2 800 diffèrent, presque tous sur le contour : `b102` a autour du sprite un liseré
   de pixels gris, comme les autres frames de la planche (36 à 41 % des pixels du contour, ainsi la pose
   debout), `b055` aucun. Seule exception : la première frame de dos de `b055` dessine un peu autrement la
   main de droite (88 pixels).
3. **Dans 10, « rit » est tout entier dans « mange un champignon, puis rit »** (image 01). Les 47 frames de
   la case de gauche sont la fin de celle de droite ; l'humain a fait réunir ces deux cases dans 10 le 12.

Les six autres groupes partagent une pose, une partie d'une case : les deux versions de 17 (se relève,
validé ; elles commencent autrement) partagent leur seconde moitié, 21 frames ; 07 et 07 bis, chacun avec 32
(saute sur place, validé), l'accroupi avant et après le saut, 10 frames ; 33 (blessé, validé), la pose de fin
de « se redresse », d'où partent ses autres cases, 8 frames ; 14 (boule à pics), 22 (avale une carapace) et
39 (étalé par terre), 08 (carapace) et 09 (carapace qui culbute), une à cinq frames.

## Éléments cités

- T-0066@a0fa8c51 — la tâche de la planche 11 : chaque action en un aperçu animé, que l'humain valide.
- D-0119@ceac5064 — les retours de l'humain du 12 décembre, dont la question des doublons et 10 réuni.
- D-0123@3c9285cf — la réponse de l'humain du 13 décembre : les doublons à montrer avec lien, visuel et explication.
- C-0022@803b3c10 — la consigne : un aperçu validé reste dans le dépôt mais sort de la page des aperçus.
- D-0110@cfcdebfc — le coup de poing glissé et sur place, faits des mêmes images, voulus par l'humain.
- D-0114@4ff4f24a — les retours de l'humain qui valident 07 et 07 bis, deux versions du saut.

## Où regarder

- La page des doublons, une section par groupe, chacune avec les liens des aperçus, ses images (en haut les
  frames redites, en dessous celles qui les redisent) et les parts redites :
  [doublons/README.md](../../sources/apercus/bowser-overworld/doublons/README.md). Y vérifier les images 01
  à 05, et que les autres ne montrent que des poses partagées.
- Les aperçus : [10](../../sources/apercus/bowser-overworld/10-rit.gif),
  [21](../../sources/apercus/bowser-overworld/21-avale-une-boule.gif),
  [36](../../sources/apercus/bowser-overworld/36-rugit-bras-ecartes.gif).

## Options

Supprimer veut dire retirer du dépôt l'aperçu ou la case, son GIF et sa recette, comme les suppressions
passées ; les aperçus suivants se renumérotent. Effort : un tour de travail de l'agent. Réversible : tout
reste dans l'historique du dépôt.

- **Supprimer 21 et, dans 36, les deux cases `b055`** (la recommandation). Risque faible : 10 joue toutes
  les frames de 21 ; 36 garde une version de dos et une de face, celles au liseré gris.
- **Supprimer 21 seul**, ou **les cases `b055` de 36 seules**.
- **Garder `b055` plutôt que `b102` dans 36** : pour qui préfère le contour sans liseré, ou sa main.
- **Ne rien supprimer** : aucun effort ; la page et la liste des actions gardent ces redites.
- **Supprimer davantage** : la case « rit » de 10, une version de 17, une pose partagée ; le risque est de
  perdre une action jouable seule (rire sans manger, se relever de deux façons).

## Conséquences

- Si l'humain valide : 21 et les cases `b055` de 36 supprimés ; 22 devient 21, …, 39 devient 38, le journal
  donne l'ancien numéro de chacun ; la page refaite.
- S'il refuse : rien n'est supprimé ; la page des doublons reste.
- Sans réponse : rien n'est supprimé ; la liste des actions à extraire attend.

## Recommandation

Supprimer 21 et les cases `b055` de 36 ; garder le reste.

Vérifié (mesuré par `doublons.py`, images relues) : 21 joue les mêmes rangées que le début de la case de
droite de 10 ; dans 36, `b055` et `b102` ont la même taille et diffèrent par le liseré de leur contour, et
une main dans une frame ; le liseré gris de `b102` est celui des autres frames de la planche ; les six autres
groupes partagent au plus 21 frames d'une case qui en a davantage.

Supposé : que le liseré gris raccorde mieux aux autres animations en jeu ; que l'extraction prendra
avaler sans rire dans les rangées de 10 (l'extraction n'est pas encore écrite) ; que rire seul et les deux
façons de se relever servent en jeu, ce que l'humain seul sait.

## Réponses possibles

- `valider` — 21 et les cases `b055` de 36 supprimés, la renumérotation faite, la page refaite.
- `21-seul` — 21 supprimé ; 36 gardé tel quel.
- `36-seul` — les cases `b055` de 36 supprimées ; 21 gardé.
- `refuser` — rien n'est supprimé.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.

Un autre choix (garder `b055`, supprimer davantage) se dit librement, par numéro et case.
