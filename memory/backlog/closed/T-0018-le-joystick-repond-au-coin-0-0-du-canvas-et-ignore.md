<!-- socle: couche=backlog zone=publique -->
# T-0018 — Le joystick répond au coin (0, 0) du canvas et ignore un second doigt

> statut : fait · origine : J-2026-12-02-M · besoin : B-0011 · lu : backlog@20572e96 · ref : ce commit

Un commit : `joystick.js` sait si le joystick est posé sans tester la
vérité de ses coordonnées (le coin (0, 0) en est une), et ne le relâche que
quand le doigt qui l'a posé se lève (B-0011, points c et d).

## Fait quand

- [x] un clic posé au pixel (0, 0) du canvas pilote la tortue : un test, qui échoue avant
- [x] lever un second doigt laisse le premier diriger la tortue : un test, qui échoue avant
