<!-- socle: couche=backlog zone=publique -->
# T-0002 — Poser vitest et jsdom, les deux bouchons, et le test qui charge le jeu par game.js

> statut : fait · origine : J-2026-11-30-D · besoin : B-0016 · lu : backlog@6c497773 · ref : ce commit

Un commit : le package.json privé (script `test` : `vitest run`), son
verrou, vitest et jsdom en dépendances de développement, la configuration
de vitest (environnement jsdom, fichier de préparation), le fichier de
préparation qui pose les deux bouchons et le canvas d'`index.html`, le test
qui importe `game.js` et laisse tourner la boucle du menu, et
`node_modules/` dans le `.gitignore`. La sonde du journal (J-2026-11-30-C) a
fait tourner ces bouchons.

## Fait quand

- [x] `npm ci` puis `npm test` passent sur un clone neuf, sous jsdom
- [x] le test de chargement échoue quand une erreur est injectée au chargement d'un module du jeu, puis passe une fois l'erreur retirée
- [x] `git status` ne montre pas `node_modules/` après `npm ci`
