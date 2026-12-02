<!-- socle: couche=backlog zone=publique -->
# L-0009 — Lot 4 de JA-0002 : les entrées, clavier, souris et tactile

> statut : fait · origine : J-2026-12-02-M · lu : backlog@20572e96 · après : L-0008, T-0015, T-0016, T-0017, T-0018 · utilisation-début : 1 %, 55 % · ref : ce commit · utilisation-fin : 20 %, 57 %

Les entrées du joueur : `input.js` et `joystick.js`. Le clavier par
position (B-0002), la souris hors du canvas (B-0003), le doigt sous le
joystick (B-0006), le coin (0, 0) et le second doigt (B-0011 c, d). Chaque
correctif a son test qui échoue avant lui.

## Revues

### Passe 1 — 2026-12-02

Commits : 71e0416..466401a

- Bloquant : le pavé numérique, Verr. Num éteint, ne déplaçait plus la tortue (constat écarté par le relecteur, requalifié par l'agent : une régression)
- Ouvre : rien
