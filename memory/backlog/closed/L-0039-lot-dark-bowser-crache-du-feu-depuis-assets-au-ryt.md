<!-- socle: couche=backlog zone=publique -->
# L-0039 — Lot — Dark Bowser crache du feu depuis assets, au rythme validé

> statut : fait · origine : J-2026-12-27-H · lu : backlog@ee4f3290 · après : T-0105 · utilisation-début : 27 % @ 2026-12-28T01:00:00Z, 4 % @ 2027-01-03T20:00:00Z · ref : ce commit · utilisation-fin : 1 % @ 2026-12-28T14:00:00Z, 5 % @ 2027-01-03T20:00:00Z

Une seule tâche, T-0105 : la feuille de Dark Bowser est là (L-0038), il lui manque son souffle, au rythme des aperçus 14 et 17 de la page des flammes. Il n'attend personne.

Fichiers : `sources/apercus/dark-bowser/recette.py`, `sources/apercus/flammes/recette.py` et `extraites.py`, à côté, les recettes de `sources/planches/`, `assets/dark_bowser`, `assets/flammes`,
la galerie, `tests/dark-bowser.test.js` et `tests/flammes.test.js`. `extraites.py` pourra lire `assets/dark_bowser` au lieu de refaire sa feuille le temps du film. `sources/apercus/flammes/README.md`
dit encore Dark Bowser « pas encore extrait » : à corriger là.

## Revues

### Passe 1 — 2026-12-27

Commits : df59bc7..15db9c2
- Ouvre : rien
