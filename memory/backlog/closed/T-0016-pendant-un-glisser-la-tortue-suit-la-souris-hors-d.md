<!-- socle: couche=backlog zone=publique -->
# T-0016 — Pendant un glisser, la tortue suit la souris hors du canvas, et s'arrête au relâchement, où qu'il ait lieu

> statut : fait · origine : J-2026-12-02-M · besoin : B-0003 · lu : backlog@20572e96 · ref : ce commit

Un commit : `joystick.js` écoute le mouvement et le relâchement de la souris
sur la fenêtre pendant un glisser commencé dans le canvas, en coordonnées du
canvas, comme l'humain l'a choisi (D-0023@76c45e95) ; sans bouton, la souris
ne dirige plus la tortue (le second symptôme de J-2026-12-02-E).

## Fait quand

- [x] relâcher la souris hors du canvas arrête la tortue : un test, qui échoue avant
- [x] pendant un glisser sorti du canvas, la tortue suit la direction de la souris : un test, qui échoue avant
- [x] la souris qui repasse sur le canvas sans bouton enfoncé ne dirige pas la tortue : un test, qui échoue avant
