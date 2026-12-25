<!-- socle: couche=backlog zone=publique -->
# T-0091 — Le geyser de feu, gardé par l'humain, entre dans assets/ ; 18 et 19 quittent la page des flammes

> statut : fait · origine : J-2026-12-25-L · besoin : B-0046 · lu : backlog@d7eb1446 · ref : D-0182

L'humain (D-0180) : « 18 19 on peut oublier » ; « 20 geyser : j'aime beaucoup, on garde ça ».

- **Le geyser** (`geysers`, dans usages.py (retiré depuis, au commit 4f5c518)) s'extrait comme les souffles (ADR-0010) : le lance-flammes de Bowser, vers le haut, depuis un trou du sol, 0,75 s de feu puis 1,5 s de repos. Son trou est dessiné pour l'aperçu : en proposer un qui aille avec le sol du jeu, à faire valider. Le piège lui-même n'entre dans le jeu qu'une fois les animations finies (C-0023@cd2e5885).
- **18 et 19** (la fin du souffle, la carapace-fusée) partent : leurs GIF, leur code, leurs sections ; les suivants se renumérotent (C-0021@ef0ae50d). Deux tests de `tests/planches.test.js` lisent 18, celui de la gueule et celui du feu : leur ligne part avec lui, sur D-0180. Si le contrôle des tests la refuse, une question courte à l'humain, qui les nomme.

Fait le 25 décembre (J-2026-12-25-O, ADR-0011@ebbf7895) ; il attend que l'humain juge le trou, sur 20 (T-0092).

## Fait quand

- [x] le geyser se joue par son nom depuis `assets/`, par à-coups, et un test le vérifie
- [x] son trou a été montré à l'humain, qui l'a validé
- [x] la page des flammes ne montre plus 18 ni 19, et ses numéros se suivent
