<!-- socle: couche=decisions zone=publique -->
# ADR-0022 — L'eau se dessine en lisant un motif déjà calculé, au lieu de le recalculer à chaque pixel : 7 ms par image au lieu de 450

> statut : proposée · date : 2026-12-30 · lu : decisions@11a11b84

## Contexte

L'humain demande si l'eau reste « raisonnablement léger pour le processeur » (D-0226@789b8a23). Mesuré : non. Une image de rivière, à l'écran du jeu, prenait 454 ms, et il en faut 12,5 par seconde ; un lac, 51 ms. ADR-0017@2e10445f dit que l'eau se calcule au pixel, sans image, et reste.

## Décision

- **Le motif de la surface** se répète tous les 256 px et toutes les 3,2 s : ses 40 images se calculent une fois. Une rivière y lit chaque pixel, à sa place le long du courant, au lieu de recalculer la formule.
- **Ce qui ne bouge pas** (la terre, le sable, la place de chaque pixel dans le motif) se calcule une fois par étendue d'eau. Le bord de l'eau et la limite des deux eaux demandent un peu plus, avec des sinus lus dans des tables.

Écarté : un dessin par la carte graphique (WebGL), un second moteur à tenir pour un gain dont le jeu n'a pas besoin ; une eau à moitié de ses pixels, moins nette.

## Conséquences

La même rivière, au même écran : 454 ms par image avant, 7 après. Mesuré ensuite dans Chromium, dans une session cloud, sur trois vues de la longue rivière, l'eau sur 42 % de l'écran :

| | une image | part d'un cœur | créer un écran de rivière |
| --- | --- | --- | --- |
| ordinateur, 1000 × 600 | 5 ms | 7 % | 0,7 s |
| le même, ralenti quatre fois | 27 ms | 34 % | 3,5 s |
| téléphone simulé, 370 × 600, ralenti quatre à six fois | 15 à 17 ms | 20 % | 1,6 à 2,1 s |

Le motif demande 0,4 s en tout, une fois, et deux secondes environ au téléphone simulé.
Un lac ne change pas à l'œil : un pixel sur dix mille. Une rivière en change 4 %, ses mailles calées au pixel.

Reste à faire quand l'eau entrera dans le jeu : créer la rivière à l'avance et en arrière-plan, car près d'une seconde de calcul figerait le jeu ; étaler le dessin d'une image d'eau sur plusieurs images du jeu ; et mesurer sur un vrai téléphone, ce qu'aucune de ces mesures ne remplace.

Défaire : reprendre `eauA` et `motifA` d'avant ce commit.
