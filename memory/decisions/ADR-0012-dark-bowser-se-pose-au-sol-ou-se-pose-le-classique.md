<!-- socle: couche=decisions zone=publique -->
# ADR-0012 — Dark Bowser se pose au sol où se pose le classique : chaque animation se cale sur sa jumelle, et le reste sur les images partagées

> statut : acceptée · date : 2026-12-27 · lu : decisions@1bc41e7a

## Contexte

La planche 9, validée (D-0187@40ba6953), s'extrait comme la 11 : une feuille, une table (ADR-0009@4b740578). Ses aperçus disent où chaque image est dans sa case,
pas où est le sol : chacun centre Dark Bowser à sa façon, par sa masse ou par ses pieds, et ce qui flotte ne touche rien. Le jeu passera d'un Bowser à l'autre, et de lui qui flotte
à lui debout : il ne doit pas sauter.

Les flammes supposent déjà une place. `assets/flammes` compte d'où sort le feu de Dark Bowser depuis le point au sol du classique (ADR-0010@520026e5).

## Décision

- **La référence est `assets/bowser`.** Le coup de poing et le cri sur ses jambes viennent des images du classique, à leur place : ils ne bougent pas. La marche, la marche de
  dos, la boule à pics et la culbute ont le même dessin que chez lui : chacune se pose là où sa silhouette recouvre le mieux la sienne.
- **Ce qui flotte** se cale sur lui debout : le cri en flottant sur le même cri sur ses jambes, à la même image. C'est la place que les flammes supposaient. Le visage blanc se cale sur le museau
  beige qui flotte.
- **Le reste** se pose sur la première image qu'il partage avec ce qui est déjà posé, comme chez le classique.
- **Il se pose puis rugit** (15, et 11, qui en est le début) part en flottant et finit debout. Les deux bouts ne tombent pas ensemble, l'aperçu validé en décide : ce sont ses pieds, à
  la fin, qui sont au sol, et il part 3 px plus haut que quand il flotte. Trois pixels se voient moins en l'air que sous ses pieds.
- **La petite boule**, sans jumelle, touche le sol par sa pique la plus basse, comme la grosse.
- **La gauche** est le miroir exact de la droite quand elle en a les images. Chez le classique, la marche et la culbute vers la gauche s'en écartent de 1 à 4 px, comme dans ses aperçus validés.
- **Une même action porte le même nom** chez les deux, ses séries aussi : `marche`, `debout`, `culbute`, `coup_de_poing` et son `sur_place_<direction>`. `boule_a_pics` aussi, mais le
  classique n'y a que quatre directions, et Dark Bowser les huit.

`sources/apercus/dark-bowser/recette.py` le fait (`ORDRE`, `SUR`, `CLASSIQUE`) ; ce qu'il a en commun avec la recette du classique est dans `sources/apercus/personnage.py`.

## Conséquences

Un test regarde, direction par direction, que la silhouette de Dark Bowser recouvre le mieux celle du classique sans bouger d’un pixel ; à un pixel près en hauteur quand il crache ou flotte.
Si une place change dans `assets/bowser`, relancer aussi cette recette. Les gestes de combat de la planche 12, s'ils sont gardés, se poseront de même.

Défaire : la place ne tient qu'aux `x` et `y` de la table ; un autre calage se change dans la recette, sans toucher aux images.
