<!-- socle: couche=backlog zone=publique -->
# T-0046 — Le rythme des attaques du magikoopa tiré de sources : préparation, vitesse, taille et rotation des projectiles

> statut : ouvert · origine : J-2026-12-03-L · besoin : B-0028 · lu : backlog@eb734fbb

Ce que l'humain demande (D-0059) : la vitesse du magikoopa, celle des
projectiles, leur taille, leur rotation, cherchées en ligne pour un
rendu naturel. La source chiffrée trouvée est le code désassemblé de
Super Mario World (J-2026-12-03-L) ; les valeurs qui en sont tirées sont
des propositions, que montrent les aperçus, et que JA-0004 arbitrera
quand le magikoopa entrera dans le jeu (C-0013@45b73f9b). L'humain les
veut un peu ralenties, et une attaque de même durée, au même tir, dans
toutes les directions (D-0060) : le minutage se fait par phases
(J-2026-12-03-M).

## Fait quand

- [ ] l'humain a vu les attaques à ce rythme et dit ce qu'il garde, ou ce qu'il a demandé de changer est fait et revu
- [ ] un test montre que la durée d'une attaque et l'instant du tir ne dépendent pas de sa direction
- [ ] les valeurs gardées sont écrites avec leur source là où le jeu les lira (`settings.js`), ou dans la décision qui les fixe si le magikoopa n'y entre pas encore
