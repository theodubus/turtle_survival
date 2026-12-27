<!-- socle: couche=backlog zone=publique -->
# L-0038 — Lot — la planche 9 extraite dans assets : les animations de Dark Bowser jouées par leur nom

> statut : fait · origine : J-2026-12-27-D · lu : backlog@295583e9 · après : T-0103 · utilisation-début : 1 % @ 2026-12-28T01:00:00Z, 0 % @ 2027-01-03T20:00:00Z · ref : ce commit · utilisation-fin : 16 % @ 2026-12-28T01:00:00Z, 2 % @ 2027-01-03T20:00:00Z

La planche 9 validée (D-0187) s'extrait comme la 11 (L-0034, ADR-0009@4b740578). Une seule tâche, T-0103. Fichiers : `assets/`, `sources/planches/`, une recette à côté de `sources/apercus/dark-bowser/apercus.py`, `outils/feuille.js`, la galerie, `tests/`.

Il n'attend pas ce que l'humain gardera des planches 12 et 10 (T-0101, T-0102). Les gestes de la 12 iront dans la même feuille s'il les garde : même taille, mêmes couleurs, seul le trait change (J-2026-12-27-C).

## Revues

### Passe 1 — 2026-12-27

Commits : c995a06..e99d671

- Bloquant : le test des durées laissait passer celle de la dernière pose d'une boucle, celle de `debout`, et une série qui ne boucle plus ; les valeurs livrées étaient justes
- Ouvre : rien
