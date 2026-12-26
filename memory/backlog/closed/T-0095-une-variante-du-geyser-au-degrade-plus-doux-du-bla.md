<!-- socle: couche=backlog zone=publique -->
# T-0095 — Une variante du geyser au dégradé plus doux, du blanc au jaune, à l'orange et au rouge, proposée à côté de l'actuelle

> statut : fait · origine : J-2026-12-25-R · besoin : B-0046 · après : D-0183 · lu : backlog@37766dd8 · ref : J-2026-12-26-C

L'humain (D-0182) : « Geyser c'est top » ; « le lance flammes geyser on passe vite du jaune clair au rouge, poussible de proposer une variante ou on adoucit un peut plus le dégradé blanc/jaune/orange/rouge ? ».

Une boule n'a aujourd'hui que quatre teintes : `JAUNE`, `ORANGE`, `ROUGE` et `SUIE` (`melange`, `sources/apercus/flammes/variantes.py`), chacune sur un quart de son vol. Plus d'étapes, de rampes intermédiaires, l'adouciraient ; chacune ajoute une image de boule à `assets/flammes`. Le geyser joue le lance-flammes de Bowser sans réglage à lui (ADR-0011) : une variante qui lui est propre devient un souffle de plus, qu'il désigne.

La montrer à côté de l'actuelle, sur le même sol, au même instant. L'actuelle reste tant qu'il n'a pas choisi.

Faite (J-2026-12-25-U) : l'aperçu 16 de la page refaite. L'humain : « Geyser on garde l'adouci » (D-0184).

Il est entré dans `assets/flammes` (J-2026-12-26-C) : `bowser_lance_flammes`, le souffle que le geyser désigne (ADR-0011), prend lui-même le dégradé adouci (`DOUX`, `variantes.py`). Ni la liste des quatre souffles (D-0183) ni le nom que le geyser désigne ne changent. L'aperçu où l'humain a choisi, l'ancien à côté de l'adouci, est gardé dans `sources/apercus/flammes/reference/`, où son test le lit.

## Fait quand

- [x] le geyser d'`assets/flammes` joue le dégradé adouci, et la page le montre

- [x] la page des flammes montre les deux geysers, l'actuel et la variante, au même instant
- [x] le lien est donné à l'humain, avec la question : laquelle garder
