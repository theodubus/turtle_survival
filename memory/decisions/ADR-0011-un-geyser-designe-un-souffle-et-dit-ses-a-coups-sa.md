<!-- socle: couche=decisions zone=publique -->
# ADR-0011 — Un geyser désigne un souffle et dit ses à-coups, sans réglage à lui

> statut : acceptée · date : 2026-12-25 · lu : decisions@c98a4f34

## Contexte

L'humain garde le geyser de feu, un piège qui crache vers le haut par à-coups (D-0180@15e97c41). Il entre dans `assets/` avec les souffles (ADR-0010@520026e5). Son feu
est le lance-flammes de Bowser, sans rien changer : seuls diffèrent d'où il sort, quand, et le trou qu'on voit au sol.

Deux autres voies : un cinquième souffle, qui recopierait le réglage du lance-flammes, à tenir égal pour rien ; ou des images toutes faites, qu'ADR-0010@520026e5 a déjà
écartées pour les flammes.

## Décision

- **`geysers`**, dans la table d'`assets/flammes`, à côté de `souffles` : par son nom, le souffle et la direction qu'il joue, `feu` et `repos`, en ms, et `trou`, l'image du
  trou et son coin, compté depuis le milieu de l'ouverture, d'où sort le feu.
- **`flammes.js`** le joue : `geyserA` dit ses boules à un instant, et s'il crache ; `dessinerTrou` et `dessinerGeyser` sont à part, parce que ce qui passe dessus se
  dessine entre les deux. Comme un souffle, il ne dépend que du temps et d'une graine ; le hasard change à chaque fois qu'il crache.
- **Le trou** est dessiné par `sources/apercus/flammes/recette.py`, aucune planche n'en ayant : une margelle des couleurs des dalles d'`assets/ground.jpeg`, et la braise au fond.

## Conséquences

Changer le lance-flammes de Bowser change le geyser. Un autre geyser, aux couleurs de Dark Bowser ou à un autre rythme, est une ligne de plus. Le jeu ne s'en sert pas
encore (C-0023@cd2e5885) : où sont les trous, et ce que le feu fait à qui le touche, se décidera alors.

Défaire : retirer `geysers` de la recette et les trois fonctions ; aucun autre module ne les lit.
