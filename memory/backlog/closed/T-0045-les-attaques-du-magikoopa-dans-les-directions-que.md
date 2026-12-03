<!-- socle: couche=backlog zone=publique -->
# T-0045 — Les attaques du magikoopa dans les directions que les planches ne dessinent pas, frames créées

> statut : fait · origine : J-2026-12-03-L · besoin : B-0028 · lu : backlog@eb734fbb · ref : J-2026-12-03-AJ

Ce que l'humain demande (D-0059) : « Créé les frame pour faire les
attaques dans les directions manquantes ». Les planches dessinent les
attaques en `bd` (planche 6) et `g` (planche 3) ; le jeu retourne `bg` et
`d`. Restent `h`, `hd` et `b`, créées à partir du corps de la marche, de
sa baguette déplacée, d'une manche dessinée et de l'arc de feu de la
planche 3 ; `hg` est `hd` retournée (J-2026-12-03-L). Le prototype est
hors du dépôt : une fois le rendu validé, la création entre dans l'outil
(ADR-0002), pour que la recette redonne les frames, et une décision dit
comment. L'humain trouve les attaques bonnes ; la baguette
étant toujours dans la main droite, le côté retourné et ses diagonales
sont à refaire comme des versions à part (D-0066, J-2026-12-03-T).

## Fait quand

- [x] l'humain a vu les attaques en huit directions en mouvement et a gardé les frames créées, ou ce qu'il a demandé de changer est fait et revu
- [x] la recette redonne les frames créées par l'outil, et un test le montre, à l'octet, sur celles versées dans `assets/`
- [x] un test montre que chaque attaque a ses directions `h`, `hd`, `b` créées, de la taille du cadre `magikoopa`, avec le nombre de frames validé
