<!-- socle: couche=backlog zone=publique -->
# B-0054 — Des tests tuent les mutants survivants du jeu, les modules aux plafonds les plus hauts d'abord

> statut : ouvert · origine : J-2026-12-29-AE · lu : backlog@5b8872d0 · réserve : les plafonds empêchent déjà d'en ajouter, et l'eau passe d'abord · trié : L-0047

Le balayage du 29 décembre (T-0128) laisse 1 335 mutants survivants : autant de changements du code du jeu qu'aucun test ne voit. Les plafonds de `[mutation.caps]` empêchent d'en ajouter ; ils ne disent rien de ceux qui sont là.

Par module : `elements.js` 405, `player.js` 240, `menu.js` 174, `pause.js` 101, `game.js` 88, `projecteur.js` 66, `world.js` 59, `joystick.js` 58, `canvas.js` 50, `utils.js` 48, `input.js` 46. Une part vient du dessin, que les tests ne jugent pas exprès (B-0017) : elle se compte d'abord. Se découpe en tâches, une par module.

## Satisfait quand

- [ ] un changement de la logique du jeu, dans l'un des onze modules, fait échouer un test, et ce qui reste sous les plafonds est du dessin ou ne change rien, module par module
