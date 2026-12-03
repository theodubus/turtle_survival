<!-- socle: couche=backlog zone=publique -->
# T-0044 — La montée sur le balai du magikoopa extraite de la planche 3, dans son cadre

> statut : fait · origine : J-2026-12-03-L · besoin : B-0028 · lu : backlog@eb734fbb · ref : J-2026-12-03-AJ

Ce que l'humain demande (D-0059) : « Rajoute la montée du balai ». La
rangée de 16 frames de la planche 3, de profil vers la gauche
(J-2026-12-03-L), entre dans la recette `sources/planches/magikoopa.json`,
`magikoopa_monte_balai`, direction `g`, dans le cadre `magikoopa` : elle
s'enchaîne de la marche vers la gauche au vol, que le jeu retourne pour la
droite (ADR-0004). L'humain la veut dans toutes les directions (D-0060) :
`h`, `hd`, `bd`, `b` créées au geste de la planche, sans bouffée
(D-0061), `hg` et `bg` retournées (J-2026-12-03-N) L'humain veut
encore la paille du balai de face vue sur sa longueur, et, la baguette
étant toujours dans la main droite, le côté retourné refait comme une
version à part (D-0066, J-2026-12-03-T). ; comme les attaques
créées, elles entrent dans l'outil une fois validées (T-0045).

Les huit directions, stockées selon ADR-0008@2fdf3b74 : la montée garde
`h`, `hd`, `bd`, `b` (créées par l'outil) et `g` (la planche), que le
test compte ; le jeu retourne `g`, `hd`, `bd` pour `d`, `hg`, `bg`, comme
le prototype les faisait et comme l'aperçu 64 les montre (J-2026-12-03-AJ).

## Fait quand

- [x] un test montre que la recette donne la montée sur le balai, 16 frames `g_<n>.png` de la taille du cadre `magikoopa`, et qu'aucune cellule de la recette ne coupe un sprite
- [x] l'humain a vu la montée en huit directions, enchaînée à la marche et au vol, et l'a gardée, ou ce qu'il a demandé de changer est fait et revu
- [x] un test montre que la montée a ses huit directions de 16 frames, celles que la planche ne dessine pas créées par l'outil
- [x] les frames validées sont dans `assets/`, et un test montre que la recette les redonne à l'octet
