<!-- socle: couche=backlog zone=publique -->
# T-0008 — Tester elements.js : apparitions, vagues, déplacements, collisions

> statut : fait · origine : J-2026-12-01-A · besoin : B-0017 · lu : backlog@60bba0cc · ref : ce commit

Un fichier de test neuf sous `tests/`, nommé elements.test.js, en un commit, selon ADR-0001 : le jeu chargé par `game.js`, les valeurs attendues tirées de `settings.js`, le hasard et le temps fixés, les bugs connus de JA-0002 sautés et nommés.

Fonctions visées : `spawnEnemy`, `getEntities`, `updateEnemiesPosition`,
`updateEnemies`, `filterEnemies`, `waveEnemy`, `getWaveEnemy`,
`resetLastWave`, `deleteTimeouts`, `spawnFood`, `spawnStar`, `spawnGhost`,
`resetStar`, `resetGhost`. `drawArrows` et `drawEnemy` dessinent : hors du
périmètre. Bugs connus sautés : les zones de contact du mode fantôme
(B-0009 : seul le contact franc s'affirme), les vagues pendant la pause
(B-0010).

## Fait quand

- [x] chaque type d'entité apparaît dans son anneau, avec la vitesse, les dégâts et la taille des réglages
- [x] chaque collision (ennemi, nourriture, étoile, fantôme) a son effet, en mode normal, invincible et fantôme ; un ennemi ne blesse qu'une fois par seconde ; la mort change d'étape
- [x] une entité trop loin disparaît, et son compteur baisse ; un ennemi avance vers la tortue, et la fuit en mode fantôme
- [x] une vague compte `ceil(maxEnemiesPerWave × difficulté)` ennemis, multipliés en mode fantôme
- [x] `npm test` passe
