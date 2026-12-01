<!-- socle: couche=backlog zone=publique -->
# B-0017 — La logique de jeu indépendante de l'affichage est testée

> statut : fait · origine : J-2026-11-30-D · lu : backlog@6c497773 · après : B-0016, B-0022 · ref : J-2026-12-01-I

Les premiers tests après le chargement, selon la décision de l'humain
(D-0004@46a000f1) : la logique de jeu qui ne dépend pas de l'affichage, les
calculs, les collisions, les constantes et les formules que JA-0004
réglera. Les modules se chargent par `game.js` (D-0005@54791534).

Ce besoin se découpe en tâches une fois le lanceur posé, module par module.
Un module trop lié au DOM pour se tester se signale ; sa séparation va au
backlog, hors de ce jalon.

## Satisfait quand

- [x] chaque fonction exportée qui calcule sans dessiner (difficulté, score, tirages aléatoires, géométrie, collisions) est nommée par un test qui affirme son résultat
- [x] chaque module dont la logique ne se teste pas sans l'affichage a son besoin de séparation au backlog
