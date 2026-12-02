<!-- socle: couche=backlog zone=publique -->
# T-0012 — Corriger le joystick pointé pile à droite, immobile pile au centre

> statut : fait · origine : J-2026-12-02-B · besoin : B-0001 · lu : backlog@c9438329 · ref : J-2026-12-02-C

Le correctif de B-0001, validé par l'humain après la confirmation de son
comportement (D-0018@c165de31, C-0010@7d58e1e5) : un commit, le code et son test de
régression, qui échoue sur le commit d'avant. `updateMovement`
(`input.js`) suit le joystick dès qu'il donne un angle, nul compris ;
`getAngle` (`joystick.js`) ne donne aucun angle quand le joystick est pile
au centre, où `Math.atan2(0, 0)` vaudrait 0, comme pile à droite. La
direction où la tortue se tourne au centre ne change pas (l'humain n'en a
rien demandé).

## Fait quand

- [x] le joystick poussé exactement vers la droite, au-dedans comme au-delà de son rayon, déplace le monde comme la flèche droite
- [x] le joystick ramené pile au centre ne donne aucun angle et ne déplace pas le monde
- [x] `npm test` passe, et le nouveau test échoue sur le commit d'avant
