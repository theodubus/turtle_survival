<!-- socle: couche=decisions zone=publique -->
# ADR-0008 — La création des frames du magikoopa entre dans l'outil : un module de création que la recette nomme, ses directions stockées, son rythme dans settings.js

> statut : acceptee · date : 2026-12-03 · lu : decisions@d3f210d0

## Contexte

L'humain a validé toutes les animations du magikoopa (D-0074@441ddd1c), en huit
directions. Une part vient des planches 3 et 6 par la recette
`sources/planches/magikoopa.json` et l'outil (ADR-0002@033b2f58) : la
marche, le vol, le vol sur place, la montée sur le balai vers la gauche,
l'attaque vers la gauche (planche 3) et de trois quarts face (planche 6),
les deux projectiles. L'autre part a été créée par un prototype en Python
et Pillow, hors de l'outil, `sources/apercus/magikoopa/prototype/` :
les attaques en `h`, `hd`, `d`, `bd`, `b`, `hg`, et la montée en `h`,
`hd`, `bd`, `b`. T-0045@7c30d006 demande que la création entre dans
l'outil, pour que la recette redonne ces frames à l'octet, et qu'une
décision dise comment. L'outil est un script Node sans dépendance : le
prototype ne peut pas y entrer tel quel.

Le stockage des directions est à trancher aussi. ADR-0004@b5a4e860 ne
stocke aucune frame retournée : le jeu retourne l'image d'une direction
pour avoir sa direction miroir. Cela vaut pour la montée, dont `d`, `hg`
et `bg` sont les retournements de `g`, `hd` et `bd`. Pas pour les
attaques : `bd` y est créée, la baguette dans la main droite (D-0067@3e75beb5),
alors que `bg` est l'attaque de la planche 6 retournée ; retourner la
`bd` stockée donnerait la baguette dans la main gauche. Les attaques
n'ont pas non plus le même nombre de frames partout : 19 au feu et 18
aux formes magiques, sauf en `bg`, 12 et 13, ceux de la planche 6.

Enfin le rythme des attaques, tiré du code de Super Mario World et
ralenti à la demande de l'humain (D-0060@53526400), doit s'écrire là où le jeu le
lira, ou dans la décision qui le fixe (T-0046@d1a3b132).

## Décision

- **Un module de création, que la recette nomme.** Une recette peut
  donner `creation`, le nom d'un module `outils/creations/<nom>.js`. Il
  exporte `creer(frames)` : il reçoit les frames que la recette extrait
  et dérive, par nom d'animation (deux entrées de même nom mettent leurs
  frames ensemble), et rend des animations `{ nom, frames }`. Chacune
  remplace, à l'écriture, l'animation extraite de même nom, ou s'ajoute.
  L'outil l'appelle après l'extraction et les dérivées ; le module ne lit
  ni n'écrit de fichier.
- **Le module du magikoopa porte le prototype pixel pour pixel.**
  `outils/creations/magikoopa.js` refait, en JavaScript, ce que faisait
  `creer_frames.py` : mêmes pièces, mêmes poses, mêmes manches, mêmes
  traînées, même balai. Avant que le prototype se retire, chaque frame
  créée par le module est comparée, pixel à pixel, à celle du prototype ;
  elles doivent être identiques. Les arrondis et les divisions suivent
  ceux de Python (arrondi au pair, division entière vers le bas) ; un
  ordre que le prototype tenait d'un ensemble Python devient un ordre
  explicite, vérifié sans effet sur ses frames. Les scripts d'aperçus
  (`apercus.py`, `feuille.py`, `trous.py`) restent et lisent les frames
  que l'outil écrit, `apercus.py` le rythme dans `settings.js` ;
  `mains.py`, qui montrait la main de la baguette avant qu'elle soit
  refaite, se retire avec le prototype.
- **Les directions stockées.** Une direction dont la direction miroir est
  stockée dans la même animation, et en est le retournement, ne se stocke
  pas (ADR-0004) : la montée stocke `h`, `hd`, `bd`, `b`, `g`, et le jeu
  retourne `g`, `hd`, `bd` pour `d`, `hg`, `bg`. Une direction qui n'est
  le retournement d'aucune direction stockée se stocke : les attaques
  stockent leurs huit directions, `bg` étant l'attaque de la planche 6
  retournée par l'outil. Le jeu dessine donc une direction par ses
  propres frames quand elles existent, et sinon retourne celles de sa
  direction miroir.
- **Le rythme dans `settings.js`.** `entities.magikoopa` donne, pour
  chaque attaque, la préparation (1 000 ms du début du geste au tir), la
  frame du coup au feu (175 ms, juste avant le tir), la durée de chaque
  frame après le tir (175 ms), l'image du tir dans chaque direction (la
  16ᵉ au feu, la 15ᵉ aux formes magiques ; la 9ᵉ et la 10ᵉ en `bg`), la
  vitesse des projectiles (150 px/s), l'image de la boule de feu (40 ms)
  et le tour des formes (480 ms), chacun avec sa source. Le tir tombe à
  1 s, et l'attaque dure 1,7 s, dans toutes les directions. Ces valeurs
  sont celles que l'humain a vues et gardées ; JA-0004@16d4244a les arbitrera
  avec les autres coefficients du jeu (C-0013@45b73f9b).

## Conséquences

La recette de la planche 3 nomme `creation: "magikoopa"` ; l'outil
redonne les 311 frames que le module écrit (les créées et `bg` retournée) avec les autres, et les tests le montrent à
l'octet sur celles versées dans `assets/`. Le prototype en Python se
retire du dépôt une fois la parité vérifiée : le journal garde son
histoire, et l'outil devient la seule source des frames. Une autre
planche qui demande des frames créées ajoutera son module à
`outils/creations/`. Défaire : retirer `outils/creations/`, la clé
`creation` de la recette et l'appel dans l'outil ; les frames versées
restent des PNG ordinaires.
