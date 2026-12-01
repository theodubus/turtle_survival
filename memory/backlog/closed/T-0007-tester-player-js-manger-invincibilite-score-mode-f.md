<!-- socle: couche=backlog zone=publique -->
# T-0007 — Tester player.js : manger, invincibilité, score, mode fantôme

> statut : fait · origine : J-2026-12-01-A · besoin : B-0017 · lu : backlog@60bba0cc · ref : ce commit

Un fichier de test neuf sous `tests/`, nommé player.test.js, en un commit, selon ADR-0001 : le jeu chargé par `game.js`, les valeurs attendues tirées de `settings.js`, le hasard et le temps fixés, les bugs connus de JA-0002 sautés et nommés.

Fonctions visées : `eat`, `invinciblePlayer`, `updatePlayer`, `getScore`,
`activateGhost`, `deactivateGhost`, `getGhostStatus`. Les fonctions
`draw…` et `deathTransition` dessinent : hors du périmètre. Le bonus de
vitesse qui survit au mode fantôme est un défaut de B-0011 : sauté.

## Fait quand

- [x] manger rend des points de vie sans dépasser le maximum, avec et sans animation, et pendant l'invincibilité
- [x] l'invincibilité dure le temps donné et change la vitesse d'animation, rendue à son terme (`updatePlayer`)
- [x] le score se calcule depuis le temps de jeu et les ennemis tués, par les facteurs des réglages
- [x] entrer en mode fantôme remplit sa barre et lève l'invincibilité ; en sortir vide les projecteurs et compte le temps passé hors du chrono
- [x] `npm test` passe
