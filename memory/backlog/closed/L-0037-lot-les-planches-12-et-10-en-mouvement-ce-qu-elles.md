<!-- socle: couche=backlog zone=publique -->
# L-0037 — Lot — les planches 12 et 10 en mouvement : ce qu'elles donneraient, un aperçu par action

> statut : fait · origine : J-2026-12-27-B · lu : backlog@b2090810 · après : T-0101, T-0102 · utilisation-début : 9 % @ 2026-12-27T15:10:00Z, 92 % @ 2026-12-27T20:00:00Z · ref : ce commit · utilisation-fin : 24 % @ 2026-12-27T15:10:00Z, 94 % @ 2026-12-27T20:00:00Z

Les deux planches que l'humain demande à voir (D-0187), dans cet ordre : la 12, ce qu'on n'a pas ; puis la 10. Les deux se font de même, une recette de découpe, un script, une page, sans rien verser dans `assets/`. Fichiers : `sources/apercus/`, `tests/planches.test.js`.

L'extraction de la planche 9 (T-0103), validée le même jour, a ses propres fichiers, `assets/` et `sources/planches/` : elle fait le lot d'après.

## Revues

### Passe 1 — 2026-12-27

Commits : f5ea165..69ee536
- Bloquant : aucun test ne montrait que les cases de Mario ne coupent aucun sprite ; la découpe, elle, était juste
- Ouvre : rien
