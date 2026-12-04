<!-- socle: couche=backlog zone=publique -->
# T-0059 — Les deux blocs de brique qui se cassent, créés depuis leurs frames et leurs débris

> statut : fait · origine : J-2026-12-04-V · besoin : B-0028 · lu : backlog@67b88430 · ref : ce commit

Ce que l'humain veut (D-0094@f8e3c77c) : « gros bloc de brique qui se
casse, moyen bloc de brique qui se casse ». La planche ne dessine que les
blocs entiers et leurs débris (T-0058) ; la casse se crée, comme les
attaques du magikoopa, par un module de création que la recette nomme
(ADR-0008@2fdf3b74). Le « moyen » bloc est le petit : la planche n'en
dessine que deux. Sur la première proposition, l'humain a demandé
(D-0095@d849c27a) une grosse brique sans sa touffe d'herbe, l'herbe qui
disparaît quand la brique casse, moins de morceaux, sans le clignotement,
d'après la casse du jeu d'origine ; la deuxième version, sur le modèle
de Super Mario Bros. (J-2026-12-04-Y), ne lui a pas plu : la casse revient
au comportement de la première, avec des débris plus désordonnés
(D-0097@2782dd35). L'aperçu en mouvement sort d'un script du dépôt, qui lit les
frames que l'outil écrit (C-0018@a033b804), dans le dossier `blocs` sous
`sources/apercus/`.

## Fait quand

- [x] un test montre que la casse de chaque bloc part du bloc entier, que ses autres frames ne posent que les pixels de ses débris, et qu'elle finit vide (D-0095) ; un autre, que ses débris sont peu nombreux et en désordre (D-0097)
- [x] un test montre que la grosse brique sans herbe garde les lignes de la brique au-dessus de l'herbe, refait sa dernière rangée, et n'a plus un pixel vert
- [x] l'humain a vu les deux casses en mouvement et dit lesquelles garder, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/` et dans la galerie, un test montre que la recette les redonne à l'octet, et le script de l'aperçu validé est dans le dossier `blocs` sous `sources/apercus/`
