<!-- socle: couche=backlog zone=publique -->
# T-0052 — Les scènes : outils/scenes.py, la page scenes/README.md, un test qui la dit à jour, et la scène de la cage des goombas

> statut : fait · origine : J-2026-12-04-G · besoin : B-0036 · lu : backlog@1f5679c0 · ref : ce commit

Le script `outils/scenes.py` et ce qu'il écrit dans `scenes/` : la page,
le manifeste, et la première scène, la cage des goombas qui casse puis les
goombas qui se dispersent ; le test `tests/scenes.test.js`.

## Fait quand

- [x] `scenes/` contient le GIF de chaque scène, la page et le manifeste, que le script refait à l'identique depuis `assets/`
- [x] la scène de la cage montre la cage fermée, qui se tord, casse, puis les goombas libres qui se dispersent dans plusieurs directions
- [x] un test échoue quand une animation qu'emploie une scène a changé depuis, ou quand la page ne montre pas une scène
