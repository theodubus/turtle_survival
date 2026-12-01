<!-- socle: couche=backlog zone=publique -->
# L-0003 — Lot 1 de B-0017 : les calculs — tirages, géométrie, difficulté, temps, score

> statut : fait · origine : J-2026-12-01-A · lu : backlog@60bba0cc · après : L-0002, T-0005, T-0006, T-0007 · utilisation-début : 5 %, 32 % · ref : ce commit · utilisation-fin : 11 %, 37 %

Le premier lot de B-0017 : les fonctions qui calculent sans toucher aux
entités — les tirages aléatoires et la géométrie (`utils.js`), la difficulté,
le temps de jeu et la pause (`game.js`, `pause.js`), le joueur et son score
(`player.js`). Trois fichiers de test neufs sous `tests/`, aucun code du jeu
changé ; ils posent ensemble les façons de faire d'ADR-0001 (réglages,
hasard, faux minuteurs), que le lot 2 reprend.

## Revues

### Passe 1 — 2026-12-01

Commits : d7e1c8a..b75207f
- Bloquant : la fin du repas attendue après une durée écrite en dur, qui dépend de `baseAnimationSpeed`
- Bloquant : le passage de la difficulté à 0,5 supposé encore à venir, faux pour un milieu de logistique sous 8,7 s
- Bloquant : le score attendu arrondi deux fois, faux pour un facteur de temps non entier
- Bloquant : B-0010 et B-0011 sautés sans être nommés dans les tests
- Ouvre : rien
