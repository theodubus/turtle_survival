<!-- socle: couche=backlog zone=publique -->
# T-0103 — La planche 9 extraite dans assets : les animations de Dark Bowser jouées par leur nom, comme celles du classique

> statut : fait · origine : J-2026-12-27-B · besoin : B-0028 · lu : backlog@b2090810 · ref : ce commit

La planche 9 validée (D-0187), ses animations entrent dans `assets/`, à la façon d'ADR-0009@4b740578 : une feuille, chaque image une fois, une table qui nomme chaque animation (C-0024@42c57b2b). La recette rejoue le code des aperçus, comme `sources/apercus/bowser-overworld/recette.py`. La marche du classique recolorée, qu'il a dite parfaite (D-0155), en fait partie.

Les points au sol se calent avec ceux du classique, ses jumelles : le jeu passera d'un Bowser à l'autre. `assets/player_fantome` reste : le jeu le charge.

La page de la planche 9 et celle des flammes, validées, devraient se vider (C-0022@803b3c10), mais trois tests exigent qu'elles montrent tous leurs aperçus (`tests/planches.test.js`, `tests/defauts.test.js`) : les changer demande l'accord de l'humain.

## Fait quand

- [x] chaque aperçu validé de la planche 9, et la marche, se jouent par leur nom depuis `assets/`, et un test les compare, image par image, place, couleur et durée, aux GIF validés
- [x] aucune image n'est stockée deux fois, son miroir compris ; un test le montre
- [x] la galerie et `outils/jouer.html` les montrent
