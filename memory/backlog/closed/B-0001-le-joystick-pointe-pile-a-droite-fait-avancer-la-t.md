<!-- socle: couche=backlog zone=publique -->
# B-0001 — Le joystick pointé pile à droite fait avancer la tortue

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : J-2026-12-02-C

Dans `input.js` (ligne 29), `updateMovement` teste `if (angle)` pour savoir
si le joystick est actif. Un angle de 0, joystick poussé exactement vers la
droite, est faux en JavaScript : le code passe au clavier, aucune touche
n'est enfoncée, et la tortue s'arrête. Avec la souris, dont les coordonnées
sont entières, le cas est courant.

Constaté dans un navigateur sans interface (Playwright), avant l'installation
du socle : 0 px de déplacement en glissant pile à droite, 76 px avec un
pixel d'écart vertical.

Pour le reproduire : en partie, cliquer-glisser la souris horizontalement
vers la droite, sans bouger verticalement.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] le joystick poussé exactement vers la droite fait avancer la tortue vers la droite, comme dans toute autre direction
