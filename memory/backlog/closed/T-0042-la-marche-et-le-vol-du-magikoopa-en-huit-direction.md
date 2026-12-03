<!-- socle: couche=backlog zone=publique -->
# T-0042 — La marche et le vol du magikoopa en huit directions extraits de la planche 3

> statut : fait · origine : J-2026-12-03-K · besoin : B-0028 · lu : backlog@b0020b08 · utilisation-début : 29 %, 80 % · ref : J-2026-12-03-AJ

Ce que l'humain veut des planches 3 et 6 (D-0058) : « le magikoopa qui se
déplace en marchant, en volant ». La planche 3,
`sources/planches/magikoopa.png`, les dessine en huit directions
(J-2026-12-03-K) : la marche, 8 frames par direction ; le vol sur un
balai, 4 colonnes par direction, la première au chapeau droit, une pose à
part (le vol sur place), les trois suivantes au chapeau rabattu, la
boucle du vol. Une recette, `sources/planches/magikoopa.json`, les
extrait par l'outil (ADR-0002) : `magikoopa`, `magikoopa_vol` et
`magikoopa_vol_arret`, calées dans le cadre commun `magikoopa` par leur
appui (ADR-0004), pour s'enchaîner avec les attaques (T-0043).

## Fait quand

- [x] un test montre que la recette donne la marche en huit directions de 8 frames, le vol de 3 et le vol sur place de 1, toutes de la taille du cadre `magikoopa`, et qu'aucune cellule ne coupe un sprite
- [x] l'humain a vu les animations en mouvement et dit lesquelles garder, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/`, et un test montre que la recette les redonne à l'octet
