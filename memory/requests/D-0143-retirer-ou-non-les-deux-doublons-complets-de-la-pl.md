<!-- socle: couche=demandes zone=publique -->
# D-0143 — Retirer ou non les deux doublons complets de la planche 11, montrés côte à côte

> date : 2026-12-22

## Décision demandée

Retirer, ou non, les deux doublons complets des aperçus de la planche 11 : l'aperçu 21, et la première des
deux versions du rugissement de l'aperçu 36.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur
est Bowser, la grande tortue à carapace ; ses animations viennent de planches de sprites, des images où chaque
animation est une suite de petites images.

**Le chantier.** La planche 11, le Bowser classique, est parcourue en entier : 41 aperçus, des GIF numérotés, que
l'humain a tous validés entre le 9 et le 22 décembre 2026. Il reste à dire lesquelles de ces animations iront dans
le jeu, une fois écartées celles qui se redisent.

**La question.** Une première demande, le 13 décembre, listait neuf groupes de redites. Le 22, l'humain a demandé,
avant de décider, un visuel de ces doublons, et si les retirer toucherait aux animations qu'il a validées. Celle-ci
la remplace : trois GIF, côte à côte, et la réponse à sa question.

**Ce qui se redit en entier :**

- **21 dans 10.** 21 (avale un champignon) joue exactement les premières images de la case de droite de 10 (mange
  un champignon, puis rit). 10 continue ensuite.
- **36, deux versions.** De dos et de face, le même rugissement y est deux fois. Une centaine de pixels sur
  2 800 changent, sur le contour (un liseré gris) ; et, sur une image de dos, la main de droite.
- **Dans 10, « rit » est la fin de « mange un champignon, puis rit ».** Pas proposé au retrait : rire sans manger
  peut servir seul.

**Est-ce que cela touche aux animations validées ?** Les trois aperçus en cause le sont. 21 ne serait plus montré à
part, mais ses images restent toutes dans 10, qui ne change pas. 36 garderait le rugissement de dos et de face, une
fois chacun, et sa troisième pose. Les 38 autres aperçus ne changent pas d'une image : aucun ne joue ce qui part.
Seuls les numéros après 21 baissent d'un.

Les six autres groupes de la première demande ne partagent qu'une pose ou un morceau (s'accroupir avant deux sauts
différents, par exemple) : il n'y a rien à y retirer.

## Éléments cités

- D-0125@add1ada5 — la première demande sur les doublons, du 13 décembre, que celle-ci remplace.
- D-0142@6590f4eb — les mots de l'humain du 22 décembre, qui demandent un visuel et l'effet sur les animations validées.
- T-0069@0f00b9da — la tâche de l'humain, dire quelles actions de la planche 11 vont dans le jeu, qui attend cette réponse.

## Où regarder

- La page, avec les trois GIF en haut et le tableau de ce qui est touché :
  [doublons/README.md](../../sources/apercus/bowser-overworld/doublons/README.md).
- Ou chaque GIF : [21 et 10](../../sources/apercus/bowser-overworld/doublons/a-21-dans-10.gif),
  [les deux versions de 36](../../sources/apercus/bowser-overworld/doublons/b-36-deux-versions.gif),
  [« rit » dans 10](../../sources/apercus/bowser-overworld/doublons/c-rit-dans-10.gif). Y vérifier que la case
  « à retirer ? » ne montre rien que la case « reste » n'ait pas, au contour et à une main près pour 36.

## Options

Effort dans tous les cas : quelques minutes de l'agent. Réversible : la planche garde tout, l'historique du dépôt aussi.

- **Retirer les deux** (la recommandation). Risque faible : aucune image ne se perd, sauf la variante de 36 (son contour, et la main d'une image).
- **Retirer 21 seul**, ou **la première version de 36 seule**.
- **Ne rien retirer** : le jeu risque de recevoir deux fois les mêmes images.

## Conséquences

- Si l'humain valide : 21 et la première version de 36 partent, 22 à 38 deviennent 21 à 37, la page est refaite.
- S'il refuse : rien ne part, les 41 aperçus restent tels quels.
- Sans réponse : rien ne part, et le choix des actions à mettre dans le jeu attend.

## Recommandation

Retirer les deux.

Vérifié, mesuré par le script `doublons.py` : les images de 21 sont, au pixel et dans le même ordre, le début de 10 ;
les deux versions de 36 ont la même taille et le même nombre d'images ; à part 10, qui les garde, aucun autre aperçu ne joue
les images qui partent.

Supposé : que la version de 36 au liseré gris, celle qui reste, se raccorde mieux aux autres animations, qui l'ont aussi.

## Réponses possibles

- `valider` — les deux partent.
- `21-seul` — 21 part, 36 reste tel quel.
- `36-seul` — la première version de 36 part, 21 reste.
- `refuser` — rien ne part.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit.
