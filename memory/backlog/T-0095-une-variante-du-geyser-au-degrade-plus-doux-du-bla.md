<!-- socle: couche=backlog zone=publique -->
# T-0095 — Une variante du geyser au dégradé plus doux, du blanc au jaune, à l'orange et au rouge, proposée à côté de l'actuelle

> statut : ouvert · origine : J-2026-12-25-R · besoin : B-0046 · après : D-0183 · lu : backlog@37766dd8

L'humain (D-0182) : « Geyser c'est top » ; « le lance flammes geyser on passe vite du jaune clair au rouge, poussible de proposer une variante ou on adoucit un peut plus le dégradé blanc/jaune/orange/rouge ? ».

Une boule n'a aujourd'hui que quatre teintes : `JAUNE`, `ORANGE`, `ROUGE` et `SUIE` (`melange`, `sources/apercus/flammes/variantes.py`), chacune sur un quart de son vol. Plus d'étapes, de rampes intermédiaires, l'adouciraient ; chacune ajoute une image de boule à `assets/flammes`. Le geyser joue le lance-flammes de Bowser sans réglage à lui (ADR-0011) : une variante qui lui est propre devient un souffle de plus, qu'il désigne.

La montrer à côté de l'actuelle, sur le même sol, au même instant. L'actuelle reste tant qu'il n'a pas choisi.

Faite (J-2026-12-25-U) : l'aperçu 16 de la page refaite. L'humain : « Geyser on garde l'adouci » (D-0184).

Le faire entrer dans `assets/flammes` : le plus simple est que `bowser_lance_flammes`, le souffle que le geyser désigne (ADR-0011), prenne lui-même le dégradé adouci (`DOUX`, `variantes.py`). Aucune valeur attendue ne change alors, ni la liste des quatre souffles (D-0183), ni le nom que le geyser désigne ; seule sa référence, dans `reference/`, se refait. L'ancien dégradé reste au commit 71dc1fc. Puis `ESSAIS` s'en va de `recette.py`, 15 se refait avec lui, et 16 quitte la page, avec son test, dont la suppression demande son accord : à moins qu'il ne compare l'adouci à une référence gardée.

## Fait quand

- [ ] le geyser d'`assets/flammes` joue le dégradé adouci, et la page le montre

- [ ] la page des flammes montre les deux geysers, l'actuel et la variante, au même instant
- [ ] le lien est donné à l'humain, avec la question : laquelle garder
