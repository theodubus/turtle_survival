<!-- socle: couche=decisions zone=publique -->
# ADR-0016 — L'eau se calcule au pixel, dans eau.js, sans image ; un nageur s'y plonge par une ligne d'eau, sans poses à lui

> statut : abandonnée · date : 2026-12-29 · lu : decisions@4c8aeefe · remplacée-par : ADR-0017@2e10445f

## Contexte

L'humain veut de l'eau dans le jeu, et Bowser comme les Mario qui y nagent (D-0207@3099694c). Aucune image d'eau n'existe, et T-0131@0ef38dda laisse l'agent choisir : calculée, ou en images. Les deux nages, elles, existent, `nage_entre_et_sort` et
`court` (D-0208@110588a4), mais dessinées hors de l'eau, le corps entier.

En images, il faudrait une surface animée, puis une rive pour chaque forme de lac, son écume animée aussi, et chaque pose de nage redessinée à moitié plongée, dans huit directions.

## Décision

- **L'eau** se calcule au pixel, sans image, comme la lance de Mario (ADR-0015@e795c050), et dans ses teintes, plus deux bleus profonds : `sources/apercus/eau/eau.js`, en JavaScript et sans dépendance au DOM, que les aperçus dessinent et que le jeu pourra prendre tel quel. Un seul code, donc, au lieu d'un prototype
  en Python à traduire.
- **La surface** est un motif de 128 px qui se répète, une boucle de 3,2 s ; il se calcule une fois. **Un lac** est un contour tiré au hasard ; l'eau y est 6 px plus basse que l'herbe, et l'écume suit la distance à la rive.
- **Un nageur** garde ses poses : `plonger` bleuit et fait onduler ce qui est sous sa ligne d'eau, une hauteur et une largeur par personnage. Les ronds et l'éclaboussure sont calculés aussi.

## Conséquences

N'importe quelle animation peut entrer dans l'eau sans dessin nouveau, et n'importe quelle forme d'eau a sa rive. `verifier.mjs` prouve que la surface se répète sans couture, dans l'espace et dans le temps ; les tests l'attendront validée (C-0027@c16fd42a).

Le calcul n'est pas encore à la vitesse du jeu : dans une session cloud, 2,2 s pour les 40 images du motif, et 26 ms par image pour un lac de 280 px de large. Avant d'entrer dans le jeu, le motif devra se préparer au chargement, et chaque lac se garder en images, ou seule sa rive se recalculer ; à mesurer sur un téléphone.

Défaire : retirer `sources/apercus/eau/` ; rien d'autre ne le lit.
