<!-- socle: couche=backlog zone=publique -->
# B-0020 — Le lecteur de tests du socle trouve le corps d'un test de Playwright qui déstructure ses fixtures

> statut : fait · origine : J-2026-11-30-O · pour : humain · lu : backlog@a3311b72 · réserve : défaut du socle lui-même, que seul l'humain corrige dans son dépôt public · trié : L-0002 · ref : J-2026-11-30-AA

Au commit de T-0003, le contrôle `tests.creux` a refusé le test de fumée
comme « sans assertion », alors que son corps en compte trois. La cause,
dans `_bloc_accolades` de `.socle/engine/socle/tests_reader.py` (mode
`block = "braces"` de l'adaptateur JavaScript) : le corps d'un test commence
à la première accolade de sa ligne, et dans `test('…', async ({ page }) => {`,
c'est celle de la déstructuration des fixtures, que Playwright exige. Le
corps lu se réduit à ` page }) => {`. Le contournement, en place dans
`tests/fumee.spec.js` : le corps dans une fonction qui prend `page`,
appelée sur la ligne du test ; chaque test de Playwright à venir devra
l'imiter.

Mode d'emploi pour l'humain : corriger la lecture dans le dépôt public du
socle (https://github.com/theodubus/socle), pour qu'une accolade ouverte
dans les parenthèses de la signature ne soit pas prise pour le corps ;
puis, à la mise à jour qui l'apporte, ramener le test de fumée à la forme
habituelle et fermer ce besoin.

## Satisfait quand

- [x] un test écrit `test('…', async ({ page }) => { … })`, dont le corps affirme par `expect`, passe le contrôle `tests.creux`
