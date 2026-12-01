<!-- socle: couche=backlog zone=publique -->
# T-0006 — Tester game.js et pause.js : difficulté, étapes, temps de jeu, pause

> statut : fait · origine : J-2026-12-01-A · besoin : B-0017 · lu : backlog@60bba0cc · ref : ce commit

Un fichier de test neuf sous `tests/`, nommé game.test.js, en un commit, selon ADR-0001 : le jeu chargé par `game.js`, les valeurs attendues tirées de `settings.js`, le hasard et le temps fixés, les bugs connus de JA-0002 sautés et nommés.

Fonctions visées, dans `game.js` : `gameDifficulty`, `changeStage`,
`getStage`, `addDeltaTimeDifficulty`, `addGhostTime`, `getDeltaTime` ;
dans `pause.js` : `checkQuit`, `checkPause`, `pauseGame`, `unpauseGame`.
La difficulté dépend de `timerTime`, que seule la boucle de partie fait
avancer : le test lance la partie (étapes `transition` puis `game`) sous
faux minuteurs, sans entité (réglages mis à zéro avant l'import), et lit
`timerTime`. Les ennemis qui apparaissent pendant la pause sont B-0010 :
sautés.

## Fait quand

- [x] la difficulté vaut `initialDifficulty` au départ, 0,5 au milieu de la logistique calculé depuis les réglages, croît et reste sous 1
- [x] le temps de jeu avance avec la partie, ne compte ni la pause ni le mode fantôme (`addDeltaTimeDifficulty`, `addGhostTime`)
- [x] une absence de plus de deux secondes entre deux images met le jeu en pause (`checkQuit`), et la reprise ne compte pas la pause
- [x] si la boucle de partie ne se teste pas sans dessiner, son besoin de séparation est au backlog
- [x] `npm test` passe
