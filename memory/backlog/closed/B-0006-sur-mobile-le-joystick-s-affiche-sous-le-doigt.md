<!-- socle: couche=backlog zone=publique -->
# B-0006 — Sur mobile, le joystick s'affiche sous le doigt

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : ce commit

Dans `joystick.js` (lignes 81 et 85), la position d'un doigt est prise par
rapport à l'écran (`clientX`, `clientY`), alors que le joystick se dessine
en coordonnées du canvas, qui est centré dans la page. Sur mobile, le
joystick s'affiche donc décalé du doigt (de quelques pixels sur un
téléphone, davantage sur une tablette). La direction du déplacement n'est
pas touchée : seul le dessin est décalé.

Constat de lecture du code, non reproduit sur un appareil.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] sur un écran tactile, le joystick s'affiche centré sous le doigt qui le pose, et suit le doigt qui le déplace
