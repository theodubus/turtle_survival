<!-- socle: couche=backlog zone=publique -->
# L-0004 — Lot 2 de B-0017 : les collisions et les déplacements — entités, projecteurs, commandes

> statut : fait · origine : J-2026-12-01-A · lu : backlog@60bba0cc · après : L-0003, T-0008, T-0009, T-0010 · utilisation-début : 18 %, 38 % · ref : ce commit · utilisation-fin : 53 %, 43 %

Le second lot de B-0017 : les collisions et les déplacements — les entités,
leurs apparitions et leurs contacts (`elements.js`), les projecteurs du mode
fantôme (`projecteur.js`), les commandes et le monde qui défile (`input.js`,
`joystick.js`, `world.js`). Trois fichiers de test neufs sous `tests/`, qui
reprennent les façons de faire du lot 1 ; c'est là que se rencontrent la
plupart des bugs connus de JA-0002, sautés et nommés (ADR-0001).

## Revues

### Passe 1 — 2026-12-01

Commits : 860979f..ffb5ef1

- Bloquant : « une fois par seconde » non cerné (un délai de 600 ms passait)
- Bloquant : « au plus tous les 250 ms » non cerné (120 à 300 ms passaient)
- Bloquant : le bord de l'ellipse des dégâts jamais éprouvé (une ellipse double passait)
- Bloquant : la place qu'un contact libère jamais vue (sans la baisse du compteur, tout passait)
- Ouvre : rien
