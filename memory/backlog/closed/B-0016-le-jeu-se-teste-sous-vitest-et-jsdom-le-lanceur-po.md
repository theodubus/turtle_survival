<!-- socle: couche=backlog zone=publique -->
# B-0016 — Le jeu se teste sous vitest et jsdom : le lanceur posé, et le jeu entier qui se charge

> statut : fait · origine : J-2026-11-30-D · lu : backlog@6c497773 · ref : ce commit

Le projet n'a ni test ni lanceur. L'humain a décidé de tester sous vitest,
jsdom pour environnement, en dépendances de développement seulement
(D-0004@46a000f1) ; une sonde a montré que le DOM d'`index.html` ne suffit
pas et qu'un module ne se charge pas seul (J-2026-11-30-C), et l'humain a
choisi deux bouchons dans le fichier de préparation des tests, le jeu
chargé par `game.js` (D-0005@54791534).

Ce que la décision fixe : un package.json privé avec un script `test`, et
son verrou ; vitest et jsdom en dépendances de développement seulement ; le
jeu servi tel quel, sans étape de construction ; `node_modules/` ignoré par
git. Les deux bouchons : `FontFace` (et `document.fonts`), que jsdom n'a
pas, et un contexte 2D factice pour `getContext('2d')`, que jsdom
n'implémente pas.

## Satisfait quand

- [x] sur un clone neuf, `npm ci` puis `npm test` lancent les tests sous jsdom et passent
- [x] un test charge le jeu entier par son entrée, et échoue si un module lève une erreur à son chargement ou pendant la boucle du menu
- [x] le jeu se sert toujours tel quel : aucun fichier du jeu ne dépend du lanceur
