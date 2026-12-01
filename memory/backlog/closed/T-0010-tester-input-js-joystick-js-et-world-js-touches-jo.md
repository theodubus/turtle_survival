<!-- socle: couche=backlog zone=publique -->
# T-0010 — Tester input.js, joystick.js et world.js : touches, joystick, direction, déplacement du monde

> statut : fait · origine : J-2026-12-01-A · besoin : B-0017 · lu : backlog@60bba0cc · ref : ce commit

Un fichier de test neuf sous `tests/`, nommé deplacements.test.js, en un commit, selon ADR-0001 : le jeu chargé par `game.js`, les valeurs attendues tirées de `settings.js`, le hasard et le temps fixés, les bugs connus de JA-0002 sautés et nommés.

Fonctions visées : dans `input.js`, `keyDownHandler`, `keyUpHandler`,
`updateMovement`, `updateDirection`, `updateStatic` ; dans `joystick.js`,
`getDirection`, `getAngle` (par les évènements de la souris sur le
canvas) ; dans `world.js`, `updateWorldPosition`. `renderJoystick`,
`drawWorld` dessinent : hors du périmètre. Bugs connus sautés : le
joystick pointé pile à droite (B-0001), les touches qui restent enfoncées
(B-0002), le clic relâché hors du canvas (B-0003), le toucher au coin
(0, 0) (B-0011).

## Fait quand

- [x] chaque touche et chaque diagonale déplace le monde à la vitesse de la tortue, multipliée en invincibilité et en mode fantôme
- [x] la direction de la tortue suit les touches et le joystick, dans les huit secteurs
- [x] déplacer le monde déplace les entités et les cibles des projecteurs
- [x] `npm test` passe
