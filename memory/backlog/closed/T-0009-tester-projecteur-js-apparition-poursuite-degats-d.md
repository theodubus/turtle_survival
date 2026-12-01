<!-- socle: couche=backlog zone=publique -->
# T-0009 — Tester projecteur.js : apparition, poursuite, dégâts du faisceau

> statut : fait · origine : J-2026-12-01-A · besoin : B-0017 · lu : backlog@60bba0cc · ref : ce commit

Un fichier de test neuf sous `tests/`, nommé projecteur.test.js, en un commit, selon ADR-0001 : le jeu chargé par `game.js`, les valeurs attendues tirées de `settings.js`, le hasard et le temps fixés, les bugs connus de JA-0002 sautés et nommés.

Fonctions visées : `getProjecteurs`, `addProjecteur`, `emptyProjecteurs`,
`projectorDamage`, `updateTargets`, `updateProjecteurs`. `drawProjecteur`
et `drawProjecteurBase` dessinent : hors du périmètre. Bugs connus sautés :
l'origine du faisceau (B-0007, `x_ori`), le délai du premier projecteur
(B-0004).

## Fait quand

- [x] un projecteur apparaît hors de l'écran, jusqu'au plafond de projecteurs ; au-delà, seule la difficulté monte
- [x] la tortue dans l'ellipse perd un point de fantôme, au plus tous les 250 ms, et sort du mode fantôme à zéro ; hors de l'ellipse, rien
- [x] un projecteur se dirige vers sa cible, en change une fois atteinte, et accélère loin de la tortue
- [x] `npm test` passe
