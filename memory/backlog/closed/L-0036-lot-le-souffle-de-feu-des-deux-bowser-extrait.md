<!-- socle: couche=backlog zone=publique -->
# L-0036 — Lot — le souffle de feu des deux Bowser extrait

> statut : fait · origine : J-2026-12-25-E · lu : backlog@886fbe64 · après : T-0100, T-0086, T-0087, T-0088, T-0089, T-0090, T-0091, T-0092, T-0093, T-0094, T-0095, T-0096, T-0097, T-0098, T-0099 · utilisation-début : 2 % @ 2026-12-27T15:10:00Z, 92 % @ 2026-12-27T20:00:00Z · ref : D-0187 · utilisation-fin : 9 % @ 2026-12-27T15:10:00Z, 92 % @ 2026-12-27T20:00:00Z

Les flammes choisies (D-0177) entrent dans `assets/`, avec leur code et leurs tests (T-0086) ; les quatre usages proposés pour le mélange 1 se montrent en mouvement (T-0087, D-0178). Les deux touchent les mêmes flammes et la même page. Fichiers : `sources/apercus/flammes/`, une recette dans `sources/planches/`, `assets/`, `outils/` ou `animations.js`, `tests/planches.test.js`.

Il n'attend pas la planche 9, que l'humain juge de son côté (T-0065, L-0032) ; un retour de lui sur cette page passe avant.

Le 25 décembre, l'humain a répondu (D-0180, J-2026-12-25-L) : le lot reprend. Dans l'ordre : T-0090, les frames de Dark Bowser, dont les autres se servent ; T-0086, le départ du feu de 17 ; T-0089, les trois flammes à comparer ; T-0091, le geyser, et 18 et 19 retirés.

Le même jour, il a répondu sur la page refaite (D-0182, J-2026-12-25-R) : le lot reprend, dans l'ordre T-0093, T-0094, T-0095.

Le 26 décembre, il a validé D-0183, gardé le geyser adouci et relevé deux défauts (D-0184, J-2026-12-26-A) : le lot reprend, dans l'ordre T-0094, T-0096, T-0095.

Tout est fait le même jour (J-2026-12-26-C, J-2026-12-26-D). Il attend que l'humain juge la page : les flammes extraites, 13 et 14, et Dark Bowser corrigé (T-0086).

Le même jour, il a relevé un trait noir derrière la corne et la première boule de 11, et demandé Dark Bowser sur ses pieds (D-0185, J-2026-12-26-E) : le lot reprend, dans l'ordre T-0097, T-0098, T-0099. Les trois sont faites ; il attend de nouveau que l'humain juge la page (T-0086).

Le 27 décembre, il demande si le feu vers le bas part avant les autres (D-0186) : oui, dans 13 et 14 ; corrigé (T-0100, J-2026-12-27-A). Le lot attend qu'il juge la page (T-0086).

## Revues

### Passe 1 — 2026-12-25

Commits : c6ee6f4..3291ae6
- Bloquant : le test de la gueule ne regardait que le corps ; un feu qui sort encore après qu'elle s'est refermée passait, en 18 et 21
- Bloquant : le test des boules cherchait le sol là où le feu tombe le mieux ; une gueule trop basse partout passait
- Ouvre : rien

### Passe 2 — 2026-12-25

Commits : af6b9ae..7ec0f72
- Bloquant : la narine de Dark Bowser, de profil, noire tant qu'il crache, et le test du nez, qui l'écartait
- Bloquant : le test des cheveux n'exigeait pas de trait, et ne lisait pas les vues de dos
- Ouvre : rien

### Passe 3 — 2026-12-25

Commits : b6e3833..124472f + arbre de travail 039a3492f414
- Bloquant : de trois quarts dos, la crête déchirée une image sur deux, son pied pris à l'autre pose et non sa pointe ; le test ne lisait pas ces deux directions
- Bloquant : les yeux de Dark Bowser bruns dans 14, leur rouge perdu par la palette du GIF ; aucun test ne le regardait
- Ouvre : rien

### Passe 4 — 2026-12-26

Commits : 06a8e75..053326c
- Bloquant : de profil, un pixel du trait de la corne de Dark Bowser, presque noir, seul sur sa tempe une fois l'ombre partie ; le test ne le voyait pas
- Ouvre : rien

### Passe 5 — 2026-12-26

Commits : 1345c44..1869eb1
- Bloquant : aucun ; relecture de l'agent lui-même, sur le dossier court (102 lignes de code et de tests)
- Ouvre : rien

### Passe 6 — 2026-12-27

Commits : a3113b5..7aa7e71
- Bloquant : aucun ; relecture de l'agent lui-même, sur le dossier court
- Ouvre : rien
