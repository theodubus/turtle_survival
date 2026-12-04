<!-- socle: couche=backlog zone=publique -->
# T-0060 — Le bloc « ? » qui est activé : il saute et devient marron, créé depuis ses deux frames

> statut : fait · origine : J-2026-12-04-V · besoin : B-0028 · lu : backlog@67b88430 · ref : ce commit

Ce que l'humain veut (D-0094@f8e3c77c) : le bloc « ? » « et ses versions
marron qui permettent de faire l'animation où on tape dessus », et
l'animation du « bloc "?" qui est activé ». Elle se crée par le module de
la planche (ADR-0008@2fdf3b74) depuis les deux frames de T-0058 : le
bloc frappé saute, devient marron en haut de son saut, puis retombe à sa
place. L'aperçu en mouvement sort du script du dossier `blocs` sous
`sources/apercus/` (C-0018@a033b804).

## Fait quand

- [x] un test montre que l'activation part du bloc « ? » et finit sur le bloc marron, à sa place, et qu'entre les deux le bloc ne fait que monter puis redescendre
- [x] l'humain a vu l'activation en mouvement et l'a gardée, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/` et dans la galerie, un test montre que la recette les redonne à l'octet, et le script de l'aperçu validé est dans le dossier `blocs` sous `sources/apercus/`
