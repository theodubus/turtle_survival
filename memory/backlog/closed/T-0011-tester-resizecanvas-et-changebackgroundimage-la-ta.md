<!-- socle: couche=backlog zone=publique -->
# T-0011 — Tester resizeCanvas et changeBackgroundImage : la taille du canvas, la tortue recentrée, le décor

> statut : fait · origine : J-2026-12-01-E · besoin : B-0017 · lu : backlog@1782b752 · ref : J-2026-12-01-I

Des tests, en un commit, selon ADR-0001, dans un fichier neuf sous `tests/`
ou dans `tests/deplacements.test.js` : les deux fonctions exportées qui
calculent sans dessiner et qu'aucun test de B-0017 ne nomme après L-0004,
relevées à sa clôture. `resizeCanvas` (`canvas.js`) donne au canvas sa
taille d'après la fenêtre, bornée, et recentre la tortue ;
`changeBackgroundImage` (`world.js`) change l'image du décor. Les distances
d'apparition et les boutons qui ne suivent pas le redimensionnement sont un
bug connu (B-0005) : ils ne s'affirment pas.

## Fait quand

- [x] `resizeCanvas` donne au canvas la taille que la page lui donne au chargement, pour plusieurs tailles de fenêtre, et place la tortue en son centre
- [x] `changeBackgroundImage` change l'image du décor
- [x] `npm test` passe
