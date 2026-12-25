<!-- socle: couche=decisions zone=publique -->
# ADR-0010 — Une flamme se joue par ses boules et un réglage, pas par des images toutes faites

> statut : acceptée · date : 2026-12-25 · lu : decisions@0f57d527

## Contexte

L'humain a choisi le mélange 5 des flammes pour les deux Bowser, et veut garder le 1 (D-0177@d47079bb). Ils entrent dans `assets/` pour que le jeu les
joue par leur nom, comme les animations d'ADR-0009@4b740578 (T-0086@ede8115b).

Une flamme n'est pas une suite d'images. Ce sont des boules, crachées l'une après l'autre, que l'on tourne, agrandit, recolore et efface en
s'éloignant ; leur angle, leur taille et leur écart se tirent au hasard. Tout tient dans douze images de boule et une douzaine de nombres par souffle.

L'autre voie : dérouler le souffle en images toutes faites. Pour une seconde en boucle, à 30 images par seconde, dans les cinq directions que le miroir ne donne pas, cela fait
600 images d'environ 130 × 90 px pour les quatre souffles, contre douze de 46 px. Le feu y serait toujours le même, et il ne pourrait ni durer ce que dure la
gueule ouverte, ni s'arrêter où il rencontre l'autre au duel.

## Décision

- **`assets/flammes`** a la forme d'ADR-0009 : `images.png`, les douze boules, chacune une fois (C-0024@42c57b2b) ; `animations.json`, leurs rectangles, puis
  `gueules`, d'où sort le feu de chaque Bowser, compté depuis son point au sol, et `souffles`, le réglage de chacun, par son nom : `bowser_jet_nourri`,
  `dark_bowser_jet_nourri`, `bowser_lance_flammes`, `dark_bowser_lance_flammes`.
- **`flammes.js`** les joue. Où est chaque boule ne dépend que du temps et d'une graine : rien à retenir d'une image à l'autre, la pause fige le feu avec le reste,
  et une même graine redonne le même souffle.
- **La gueule** : `momentDuSouffle` tient les poses où elle est grande ouverte aussi longtemps que le feu sort, puis la referme. Ces poses sont relevées dans
  `assets/bowser` ; celles de Dark Bowser viendront avec l'extraction de la planche 9 (L-0031@d61a2fa7), qui lui donnera sa feuille.
- **La recette**, `sources/planches/flammes.json`, vient de `sources/apercus/flammes/recette.py`, qui lit `variantes.py`, le script des aperçus que l'humain a vus : les
  réglages ne s'écrivent qu'à un endroit.

## Conséquences

Un test rejoue les quatre souffles avec les tirages mêmes des aperçus et les compare à leurs GIF, dans les huit directions : place, taille et couleur. Le canvas tourne et agrandit
les boules lui-même ; d'un navigateur à l'autre, leur bord peut changer d'un pixel. Changer un souffle, c'est changer un nombre et relancer la recette. Le jeu ne s'en sert pas encore (C-0023@cd2e5885).

Défaire : retirer `flammes.js`, `assets/flammes` et sa recette ; aucun autre module ne les lit.
