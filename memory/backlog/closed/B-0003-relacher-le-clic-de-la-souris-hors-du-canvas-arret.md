<!-- socle: couche=backlog zone=publique -->
# B-0003 — Relâcher le clic de la souris hors du canvas arrête la tortue

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : ce commit

Dans `joystick.js` (ligne 100), le relâchement de la souris n'est écouté
que sur le canvas. Un clic-glisser qui se termine hors du canvas laisse le
joystick actif : la tortue continue d'avancer dans la dernière direction.

Constaté dans un navigateur sans interface (Playwright) : le décor bougeait
encore d'environ 53 px par seconde après le relâchement hors du canvas.

Pour le reproduire : cliquer-glisser dans le canvas, sortir du canvas, puis
relâcher.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] relâcher le clic de la souris, dans le canvas ou hors de lui, arrête le déplacement par le joystick
