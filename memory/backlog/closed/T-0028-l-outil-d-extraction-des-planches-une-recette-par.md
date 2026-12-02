<!-- socle: couche=backlog zone=publique -->
# T-0028 — L'outil d'extraction des planches : une recette par planche, découpe en grille, fond détouré, frames calées

> statut : fait · origine : J-2026-12-02-AT · besoin : B-0028 · lu : backlog@14b21e1c · ref : ce commit

L'outil d'ADR-0002 : `outils/planches.js`, `outils/extraire-planche.js`,
`tests/planches.test.js`, sans dépendance nouvelle.

## Fait quand

- [x] un test montre que la lecture des PNG donne les mêmes pixels que Pillow, sur des planches RGB et RGBA qui couvrent les cinq filtres
- [x] un test montre la découpe en grille, le détourage du fond, le calage par le bas et le recadrage commun, et les noms des frames selon la convention des assets
- [x] un test montre que l'extraction refuse d'écraser un dossier d'animation sans `--remplacer`
