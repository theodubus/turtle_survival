<!-- socle: couche=backlog zone=publique -->
# T-0129 — Seize tests du jeu ne tiennent que par ceux d'avant : chacun passe lancé seul, sans changer une valeur attendue

> statut : fait · origine : J-2026-12-29-A · besoin : B-0015 · lu : backlog@e950a057 · ref : ce commit

Vu en préparant T-0127 : seize des 252 tests du jeu échouent lancés seuls. Ils supposent que ceux d'avant, dans leur fichier, ont tourné. La suite entière passe, mais Stryker ne lance que les tests qui touchent la ligne modifiée : 493 des 1 975 mutants tués ne le sont que par ces seize, à tort pour une part (sur `pause.js`, trente des cinquante-neuf survivent quand toute la suite tourne). Des plafonds posés avant seraient trop bas.

La liste, dans l'entrée de journal du second correctif de `passation/`, à reprendre : neuf dans `tests/game.test.js`, cinq dans `tests/elements.test.js`, deux dans `tests/redimensionnement.test.js`. Chacun pose lui-même l'état qu'il lui faut ; aucune valeur attendue ne change. Puis le balayage se remesure, module par module.

## Fait quand

- [x] chacun des tests du jeu passe lancé seul, et la suite entière passe toujours
