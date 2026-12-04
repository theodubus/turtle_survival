<!-- socle: couche=backlog zone=publique -->
# T-0050 — La rentrée du koopa dans sa carapace en h, hd, d et b, créée par l'outil depuis la marche et la carapace

> statut : fait · origine : J-2026-12-03-AO · besoin : B-0028 · lu : backlog@5f217ec9 · ref : ce commit

Ce que l'humain veut (D-0078@4f1ba243) : « une rentrée de carapace dans
les 8 directions, tu peux essayer de construire les frames manquantes ?
(Sachant qu'avec la symétrie seules 5 sont suffisantes, on a deja côté
bas, il manque bas, côté, côté haut et haut) ». La planche 5
(`sources/planches/koopa-corps.png`) ne dessine la rentrée qu'en `bd`,
5 frames : le koopa s'accroupit (1, 2), plonge dans la carapace (3, 4),
la carapace fermée (5), identique à la 12ᵉ de la carapace qui tourne.
Les frames de `h`, `hd`, `d` et `b` se créent par un module de création
de l'outil, `koopa`, dans `outils/creations/`, que la recette
`sources/planches/koopa.json` nomme (ADR-0008@2fdf3b74), à partir de la
marche de chaque direction (planche 2), des pièces de la rentrée en
`bd` et des frames de la carapace qui tourne, dont certaines la montrent
sous d'autres angles. Le jeu retourne `hd`, `d`, `bd` pour `hg`, `g`,
`bg`. Les versions rouge et bleue suivent par les palettes de la
recette. Le protocole est celui de C-0014@ff8d2779 : l'animation en
mouvement montrée à l'humain, rien dans `assets/` avant sa validation.

## Fait quand

- [x] un test montre que la recette donne la rentrée en `h`, `hd`, `d`, `bd`, `b`, de 5 frames chacune, dans le cadre `koopa`, en vert, rouge et bleu, `bd` inchangée, chaque direction partant de la marche de sa direction et finissant sur une frame de la carapace
- [x] l'humain a vu la rentrée dans les huit directions en mouvement et l'a gardée, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/`, et un test montre que la recette les redonne à l'octet
