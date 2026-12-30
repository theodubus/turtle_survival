<!-- socle: couche=decisions zone=publique -->
# ADR-0019 — Une rivière se tire au hasard, morceau par morceau : cinq sortes de détails, et de la rivière ordinaire entre eux ; elle ne se passe jamais à pied

> statut : abandonnée · date : 2026-12-30 · lu : decisions@19b2c221 · remplacée-par : ADR-0021@431be55f

## Contexte

L'humain ne choisit pas une des cinq rivières proposées : il veut des rivières tirées au hasard, qui en combinent les détails, avec « de la riviere normale de temps en temps », et sans l'endroit où l'on traverse sans nager (D-0224@1216539a).
ADR-0018@bef5a3d2 donnait à une rivière un gué un passage sur trois, au hasard : c'est ce qu'il écarte. Le reste d'ADR-0018, les lacs et qui a pied, ne change pas.

## Décision

- **Un tirage** (`riviereAuHasard`, dans `eau.js`) enchaîne des morceaux, un virage chacun, à droite puis à gauche. Cinq sortes portent un détail : le chenal contre une rive et la large eau peu profonde en face (A), l'élargissement avec trois bancs et parfois de petites îles (B), la longue île et ses deux bras (C), l'eau peu profonde le long du virage (D), la même avec du sable (E). Une sixième, `calme`, est profonde d'une rive à l'autre.
- **L'ordre** : les cinq détails passent, mélangés, avant qu'un seul ne revienne, et un morceau calme suit un détail sur deux. Chaque sorte a son angle, sa longueur et ses mesures, tirés dans des bornes. Le même hasard rend la même rivière.
- **Jamais à pied d'une rive à l'autre** : le milieu du chenal est profond sur 26 px de chaque côté, d'un bout à l'autre ; il contourne les bancs et prend un bras de chaque île. Il n'y a plus de gué.

Écarté : tirer chaque détail sans mémoire, qui en répéterait un et en oublierait d'autres ; poser les détails à la main sur des tracés fixes, qu'on reconnaîtrait vite.

## Conséquences

Une rivière peut être aussi longue qu'on veut ; le jeu la fera pousser devant le joueur. `verifier.mjs` juge huit rivières en entier et cent tirages : on n'y passe jamais à pied, ce qui flotte les descend sans toucher l'eau claire, et chaque morceau est ce qu'il dit.
La part de calme, les tailles et la force du courant se régleront avec les autres constantes (B-0052@5196e0db).

Le calcul d'une rivière de trois écrans prend de 6 à 10 s dans une session cloud, quatre à la fois : trop pour une partie. Avant d'entrer dans le jeu, il se fera par morceaux, à l'avance ; à mesurer sur un téléphone.

Défaire : rendre à `creerRiviere` un tracé fixe ; le reste de l'eau ne lit pas le tirage.
