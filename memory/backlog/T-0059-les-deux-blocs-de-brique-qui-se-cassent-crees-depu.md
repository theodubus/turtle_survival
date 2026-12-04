<!-- socle: couche=backlog zone=publique -->
# T-0059 — Les deux blocs de brique qui se cassent, créés depuis leurs frames et leurs débris

> statut : ouvert · origine : J-2026-12-04-V · besoin : B-0028 · lu : backlog@67b88430

Ce que l'humain veut (D-0094@f8e3c77c) : « gros bloc de brique qui se
casse, moyen bloc de brique qui se casse ». La planche ne dessine que les
blocs entiers et leurs débris (T-0058) ; la casse se crée, comme les
attaques du magikoopa, par un module de création que la recette nomme
(ADR-0008@2fdf3b74) : le bloc tremble, disparaît, et ses débris, posés
sur sa surface, volent en paraboles, retombent au sol, rebondissent et
s'effacent. Le « moyen » bloc est le petit : la planche n'en dessine que
deux. L'aperçu en mouvement sort d'un script du dépôt, qui lit les frames
que l'outil écrit (C-0018@a033b804), dans le dossier `blocs` sous
`sources/apercus/`.

## Fait quand

- [ ] un test montre que la casse de chaque bloc part du bloc entier, que ses autres frames ne posent que les pixels de ses débris (et l'herbe du sol, pour le gros), et qu'elle finit vide de briques
- [ ] l'humain a vu les deux casses en mouvement et dit lesquelles garder, ou ce qu'il a demandé de changer est fait et revu
- [ ] les frames validées sont dans `assets/` et dans la galerie, un test montre que la recette les redonne à l'octet, et le script de l'aperçu validé est dans le dossier `blocs` sous `sources/apercus/`
