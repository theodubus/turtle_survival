<!-- socle: couche=decisions zone=publique -->
# ADR-0004 — Les animations d'un personnage qui s'enchaînent se calent ensemble par ses pieds, dans un cadre commun centré sur eux ; le jeu les retourne et les déplace

> statut : acceptee · date : 2026-12-02 · lu : decisions@ef1dec9d

## Contexte

L'humain garde tout ce que L-0016@9e08e8d3 a produit (D-0047@5bd9869d) et dit ce qui
lui sert : les animations du goomba en feu, la bouffée blanche, la
transition du goomba normal au goomba en feu. Il imagine un goomba qui
décolle et monte enflammé, qui descend après un saut ou non, en parabole
(pas en saut droit), et la bouffée en option, par exemple quand il tombe
sur un ennemi ; il demande si cela change la manière de stocker les
animations, et s'il faut des frames retournées pour la parabole dans
l'autre sens.

Ces cas enchaînent des animations différentes sur un même goomba. Le jeu
déplace lui-même ses entités et dessine l'image de chacune centrée sur sa
position (`elements.js`). Or chaque rangée de la planche 4 se cale sur sa
propre bande : les pieds du goomba tombent à 35 pixels du haut de sa
cellule debout en feu, à 29 quand il monte, à 71 quand il tombe. Calées
chacune de leur côté (ADR-0002@033b2f58), ces animations ont chacune leur
cadre, et le goomba sauterait d'une place à l'autre à chaque changement.
La transition vient en plus de deux planches : le goomba normal de la
planche 1, le goomba en feu de la planche 4.

## Décision

- Une grille de recette peut donner `appui`, `[x, y]` en coordonnées de
  cellule : `x`, la ligne verticale au milieu du corps ; `y`, la ligne
  juste sous les pieds. Mesurés sur la planche, les pixels sombres du
  corps, médians sur les cellules de la grille.
- Les animations d'une recette qui portent le même `cadre` se calent
  ensemble : chaque frame se pose de sorte que son appui tombe sur un même
  point d'un cadre commun, qui contient toutes leurs frames et dont le
  milieu, en largeur, passe par l'appui. Toutes ont la même taille ;
  l'appui est au milieu de la largeur, à la même hauteur dans toutes.
  Chaque grille d'une animation à cadre doit donner son appui : l'outil
  refuse sinon.
- Une animation peut prendre ses frames dans une autre planche que celle
  de sa recette (`planche` sur l'animation), pour entrer dans un cadre fait
  ailleurs.
- La famille du goomba en feu, cadre `goomba_feu`, dans la recette de la
  planche 4 : les six animations de feu ; la bouffée, son appui 12 pixels
  sous son centre, qui couvre ainsi le corps ; et les neuf goombas de face
  de la planche 1, `goomba_face`, états `fermee`, `entrouverte`,
  `ouverte` (la bouche), frames 1 écrasé, 2 normal, 3 étiré.
- Aucune frame retournée n'est stockée : pour l'autre sens, le jeu
  retourne l'image au dessin, autour du milieu du cadre, où passe l'appui.
- Les sauts ne se figent pas en frames : le jeu déplace le goomba et
  choisit l'animation selon la phase. L'enchaînement montré à l'humain
  (J-2026-12-02-BE@558411f2, J-2026-12-02-BF@f2100be0) : décollage, `goomba_feu_envol` ;
  montée, `goomba_feu_monte` ; sommet, `goomba_feu` ; descente,
  `goomba_feu_tombe` ; à l'arrivée, `bouffee` en option ; et la transition
  normal → feu, `goomba_face` `fermee_2`, `fermee_1`, `ouverte_3`, puis
  `goomba_feu`.
- Les animations qui ne s'enchaînent pas (la tempête, les goombas sans
  feu de la planche 4) gardent le calage d'ADR-0002.

## Conséquences

Les frames de la famille sont plus grandes, leurs marges transparentes ;
le jeu dessine chaque phase à la même position et à la même échelle, et le
retournement garde le goomba en place. La recette des goombas ne change
pas. Défaire : retirer `cadre` et `appui` de la recette et réextraire,
chaque animation retrouve son cadre serré ; des frames retournées
s'ajouteraient par une option de l'outil, si le retournement au dessin
coûtait trop.
