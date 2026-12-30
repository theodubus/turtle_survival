<!-- socle: couche=decisions zone=publique -->
# ADR-0017 — L'eau se calcule au pixel, dans eau.js, sans image : surface, lacs, rivière et courant ; un nageur garde ses poses et s'y enfonce selon sa direction ; elle remplace ADR-0016

> statut : acceptée · date : 2026-12-29 · lu : decisions@32d8df64

## Contexte

ADR-0016@dbfaa5cf a choisi de calculer l'eau au pixel, au premier jet de l'aperçu (T-0131@e95b8997). Quatre jets plus tard, le choix tient, mais ses chiffres sont faux, et la rivière, le courant et l'immersion par direction n'y sont pas (D-0209@cd104f13 à D-0215@79830724).
Ses raisons restent les mêmes : en images, il faudrait une surface animée, une rive animée par forme de lac, et chaque pose de nage redessinée à moitié plongée, dans huit directions.

## Décision

- **L'eau** se calcule au pixel, sans image, dans les teintes de la lance de Mario (ADR-0015@e795c050) et deux bleus plus profonds : `sources/apercus/eau/eau.js`, en JavaScript et sans dépendance au DOM, que les aperçus dessinent et que le jeu pourra prendre tel quel.
- **La surface** est un motif de 256 px de côté (`TUILE`), une boucle de 3,2 s (`BOUCLE`), calculé une fois. À 128 px, un grand lac le montrait sept fois côte à côte.
- **La rive** se calcule depuis n'importe quelle forme : l'eau est 6 px plus basse que l'herbe (`BERGE`), et l'écume suit la distance au bord. Un lac se tire au hasard dans six familles ; une rivière suit une courbe donnée, un méandre dans l'aperçu.
- **Le courant** suit le cours de la rivière, à 54 px par seconde, et s'ajoute à chaque instant à la nage : à 58 px par seconde, un nageur fait du sur-place contre lui et file avec lui. Ses ronds dérivent de même. Sa force se réglera avec les autres constantes (B-0052@5196e0db).
- **Un nageur** garde ses poses : `plonger` bleuit et fait onduler ce qui est sous sa ligne d'eau. Elle dépend du personnage et de sa direction, car les poses ne montrent pas le corps à la même hauteur (`enfonce`, dans `scenes.js`) : pour Bowser, 34 px de dos, 28 de côté, 26 dans les diagonales du bas, 24 de face ; pour Mario, 22 de dos et 21 ailleurs.

## Conséquences

N'importe quelle animation peut entrer dans l'eau sans dessin nouveau, et n'importe quelle forme d'eau a sa rive. `verifier.mjs` juge la surface sans couture, l'immersion et le courant ; les tests attendent que l'humain valide l'eau (C-0027@c16fd42a).

Le calcul n'est pas encore à la vitesse du jeu. Mesuré dans une session cloud : 4,4 s pour les 40 images du motif ; par image, 7 ms pour un lac de 276 px de large, une quarantaine pour un de 800, et 0,4 s pour la rivière sur tout l'écran, dont la surface suit le cours et ne se prend pas dans le motif. Avant d'entrer dans le jeu, le motif se préparera au chargement, et la rivière se gardera en images ou se calculera autrement ; à mesurer sur un téléphone.

Défaire : retirer `sources/apercus/eau/` ; rien d'autre ne le lit.
