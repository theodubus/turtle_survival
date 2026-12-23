<!-- socle: couche=backlog zone=publique -->
# L-0034 — Lot — la planche 11 extraite : ses 40 animations dans assets, jouées par leur nom

> statut : fait · origine : J-2026-12-23-E · lu : backlog@b7703b4b · après : T-0068 · utilisation-début : 32 % @ 2026-12-23T13:00:00Z, 63 % @ 2026-12-28T14:00:00Z · ref : J-2026-12-23-H · utilisation-fin : 54 % @ 2026-12-23T13:00:00Z, 66 % @ 2026-12-28T14:00:00Z

L'extraction que l'humain confirme (D-0145), en un lot : T-0068. Une feuille, une table et un module qui la joue (ADR-0009).
Fichiers : `sources/apercus/bowser-overworld/recette.py`, `sources/planches/`, `outils/feuille.js`, `outils/galerie.py`, `assets/bowser/`,
`animations.js`, `outils/jouer.html`, `tests/bowser.test.js`. Il ne touche pas au jeu, ni à la planche 9 (L-0032, qui attend l'humain).

## Revues

### Passe 1 — 2026-12-23

Commits : 3fd23db..95a1ee0
- Bloquant : le point au sol ne valait que pour les actions qui partent de la pose debout ; Bowser sautait de 2 à 7 px en passant à d'autres
- Bloquant : la page qui joue les animations se figeait quand on en changeait
- Ouvre : rien
