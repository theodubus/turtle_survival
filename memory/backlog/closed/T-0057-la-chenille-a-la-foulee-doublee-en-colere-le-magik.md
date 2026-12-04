<!-- socle: couche=backlog zone=publique -->
# T-0057 — La chenille à la foulée doublée en colère, le magikoopa qui marque un arrêt avant d'attaquer, la descente du goomba ralentie

> statut : fait · origine : J-2026-12-04-Q · besoin : B-0038 · lu : backlog@b0020b08 · ref : ce commit

Un commit : dans `settings.js`, `entities.wiggler.colere.pas` à 7, la
foulée doublée en colère, à la cadence de 60 ms de D-0091 ; dans
`outils/scenes.py`, la chenille qui le reprend, le magikoopa debout
300 ms avant son attaque, la descente du goomba en 800 ms au lieu de
700 ; le test des scènes confronte la nouvelle valeur ; les GIF refaits.

## Fait quand

- [x] la scène reprend de `settings.js` la foulée de la chenille en colère (le test des scènes)
- [x] le magikoopa et la chenille refaits, la cage et le koopa identiques à l'octet, aucune image de moins de 40 ms (le test des scènes)
