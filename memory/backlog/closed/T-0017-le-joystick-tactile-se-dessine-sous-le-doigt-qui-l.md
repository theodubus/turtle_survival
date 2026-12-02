<!-- socle: couche=backlog zone=publique -->
# T-0017 — Le joystick tactile se dessine sous le doigt qui le pose

> statut : fait · origine : J-2026-12-02-M · besoin : B-0006 · lu : backlog@20572e96 · ref : ce commit

Un commit : `joystick.js` prend la position d'un doigt par rapport au canvas
(`clientX` moins le bord du canvas), comme pour la souris ; mesuré avant :
10 et 32 px d'écart sur un iPhone 12, 19 et 212 sur un iPad Mini
(J-2026-12-02-J).

## Fait quand

- [x] un doigt posé dessine le joystick centré sous lui, le canvas étant décalé dans la page : un test, qui échoue avant
- [x] la direction donnée par un doigt qui glisse ne change pas : un test
