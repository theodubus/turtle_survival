<!-- socle: couche=backlog zone=publique -->
# B-0027 — La distance d'apparition des ennemis arbitrée : dans un canvas presque carré, certains naissent à l'écran

> statut : ouvert · origine : J-2026-12-02-AH · lu : backlog@093061ab

L'anneau où naissent les ennemis (`elements.js`, `enemySpawnRadius`)
commence à 0,8 fois le plus grand côté du canvas, divisé par
`destopDividerRadius` (1,2 aujourd'hui) : 0,667 fois ce côté. Un point de
l'écran peut être jusqu'à une demi-diagonale du centre, qui dépasse ce
rayon dès que le petit côté du canvas passe 0,88 fois le grand. Dans un
canvas carré de 600 × 600, environ 0,9 % des ennemis naissent dans les
coins de l'écran, au lieu d'arriver de dehors ; dans un canvas de
1000 × 600, aucun.

Constat de la revue de L-0012, mesuré par simulation (J-2026-12-02-AH),
non vu en partie. Le défaut existe dès le chargement, sans
redimensionnement. C'est un coefficient, que l'humain arbitre en JA-0004 ;
d'ici là, le jeu n'y change rien (C-0013@45b73f9b).

## Satisfait quand

- [ ] l'humain a dit si les ennemis doivent toujours naître hors de l'écran, quelle que soit la forme du canvas
- [ ] la distance d'apparition des ennemis suit son choix
