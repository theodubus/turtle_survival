<!-- socle: couche=backlog zone=publique -->
# T-0026 — Les boutons, le canvas et les distances d'apparition suivent la taille de la fenêtre, dans le menu comme en partie

> statut : fait · origine : J-2026-12-02-M · besoin : B-0005 · lu : backlog@20572e96 · utilisation-début : 37 %, 6 % · ref : J-2026-12-02-AG

Un commit ou plusieurs : le redimensionnement écouté dès le menu ; les zones
des boutons (menu, pause, écran de fin) et les distances d'apparition
recalculées à chaque taille du canvas, leurs formules gardées
(C-0013@45b73f9b). Le plus gros des correctifs ; sa revue se fait à froid.

## Fait quand

- [x] dans le menu, le canvas suit la taille de la fenêtre : un test, qui échoue avant
- [x] après un redimensionnement, chaque bouton répond au clic là où il est dessiné : un test, qui échoue avant
- [x] après un redimensionnement, les ennemis naissent hors de l'écran : un test, qui échoue avant
