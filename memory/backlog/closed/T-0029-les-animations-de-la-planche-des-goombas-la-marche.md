<!-- socle: couche=backlog zone=publique -->
# T-0029 — Les animations de la planche des goombas : la marche en huit directions et la cage pleine qui se casse

> statut : fait · origine : J-2026-12-02-AT · besoin : B-0028 · lu : backlog@14b21e1c · après : T-0028 · ref : ce commit

Ce que l'humain veut de la planche 1, `sources/planches/goombas.png`
(D-0038@24291305) : la marche dans les huit directions, et la cage pleine
de goombas qui se casse, pas la cage vide. Sa recette,
`sources/planches/goombas.json` : la marche, la grille de 8 × 8 en haut à
gauche, une ligne par direction (h, hd, d, bd, b, bg, g, hg, dans le sens
des aiguilles d'une montre depuis le haut) ; la cage, les trois rangées
fermée, tordue, cassée, de 14 frames chacune.

La marche est validée (D-0039@1ff7f65e) et versée dans `assets/goomba/`.
La cage se range en trois états, `fermee`, `tordue`, `cassee`, de 14
frames calées ensemble (D-0040@03c31f62, ADR-0003), validés
(D-0041) et versés dans `assets/goomba_cage/`.

## Fait quand

- [x] un test montre que la recette donne 64 frames de marche de même taille, nommées par direction, et 42 frames de cage de même taille
- [x] l'humain a vu les deux animations en mouvement et les a validées, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/goomba/` et `assets/goomba_cage/`
