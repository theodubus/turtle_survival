<!-- socle: couche=backlog zone=publique -->
# T-0005 — Tester utils.js : tirages aléatoires, géométrie, échelle, temps de jeu

> statut : ouvert · origine : J-2026-12-01-A · besoin : B-0017 · lu : backlog@60bba0cc

Un fichier de test neuf sous `tests/`, nommé utils.test.js, en un commit, selon ADR-0001 : le jeu chargé par `game.js`, les valeurs attendues tirées de `settings.js`, le hasard et le temps fixés, les bugs connus de JA-0002 sautés et nommés.

Fonctions visées : `now`, `generateNormalRandom`, `getNormalRandom`,
`getExponentialRandom`, `randomBool`, `getRandomPointInCircle`, `isPhone`,
`getScale`, `findTangencyPoints`, `isInsideRect`. `drawRoundedRect`
dessine : hors du périmètre. Le logarithme de 0 des tirages normaux est
un défaut de B-0011 : sauté.

## Fait quand

- [ ] chaque fonction visée est nommée par un test qui affirme son résultat, le hasard fixé
- [ ] `isPhone` et `getScale` sont testés en ordinateur et en téléphone (agent utilisateur et toucher simulés)
- [ ] `npm test` passe
