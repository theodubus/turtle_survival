<!-- socle: couche=backlog zone=publique -->
# T-0051 — La galerie des versions finales : outils/galerie.py refait galerie/ depuis assets/, sa page par personnage, et un test qui la dit à jour

> statut : fait · origine : J-2026-12-04-B · besoin : B-0034 · lu : backlog@c0057b8d · ref : ce commit

La forme que l'humain a validée (D-0085@65d953ab), écrite en
spécification dans B-0034 : un script, `outils/galerie.py`, refait le
dossier `galerie/` depuis `assets/` — un GIF par animation, une page
`README.md` par personnage, un manifeste des empreintes —, et un test le
dit à jour.

## Fait quand

- [x] `galerie/` contient un GIF par animation de `assets/`, et seulement eux, avec sa page et son manifeste ; le script les refait à l'identique
- [x] la page montre chaque animation, rangée par personnage, ses directions (les retournées dites) ou ses états, et les images fixes de `assets/`
- [x] un test échoue quand une animation de `assets/` manque à la galerie, y est en trop, ou a changé depuis son GIF
- [x] les liens de la page et du dossier sont donnés à l'humain
