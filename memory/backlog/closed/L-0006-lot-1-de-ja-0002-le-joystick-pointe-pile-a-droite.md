<!-- socle: couche=backlog zone=publique -->
# L-0006 — Lot 1 de JA-0002 : le joystick pointé pile à droite (B-0001)

> statut : fait · origine : J-2026-12-02-B · lu : backlog@c9438329 · après : L-0005, T-0012 · utilisation-début : 1 %, 45 % · ref : ce commit · utilisation-fin : 12 %, 47 %

Le premier correctif de JA-0002, après la confirmation du comportement par
l'humain (C-0010@7d58e1e5) : `input.js`, `joystick.js` et
`tests/deplacements.test.js`. Une tâche, moins de 150 lignes : relue par
l'agent lui-même. Son test de régression, rejoué sur le commit d'avant, est
celui qu'attend la dernière case de B-0018.

## Revues

### Passe 1 — 2026-12-02

Commits : 32851d2..761649a

Relue par l'agent lui-même, sur le dossier court : aucun bloquant. Écarté :
pile au centre, la tortue reste tournée vers la droite et son animation de
marche tourne, comme avant le correctif (rien de neuf, rien que l'humain ait
demandé).

- Ouvre : rien
