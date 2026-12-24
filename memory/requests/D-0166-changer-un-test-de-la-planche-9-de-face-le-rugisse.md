<!-- socle: couche=demandes zone=publique -->
# D-0166 — Changer un test de la planche 9 : de face, le rugissement 09 ne joue plus tel quel le ventre qui gonfle de la planche

> date : 2026-12-24

## Décision demandée

Accepter que, de face, le rugissement 09 de Dark Bowser garde un ventre de la même taille avant de rugir, et que le test automatique qui exigeait les images de la planche telles quelles change avec lui.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque
animation est une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu corriges avant de dire ce qui entre dans le jeu. Le 24 décembre 2026, tu as fait des retours sur
quatre d'entre eux. Le museau de 09 et de 16, le pic de la petite boule et l'ancienne version de 08 sont traités ; rien ne s'y opposait.

**La question.** Tu as aussi demandé, pour 09 et 16 de face : « son ventre se gonfle beaucoup avant de cracher du feu, c'est pas le cas pour bowser classique, si ?? ». Non, ce n'est pas le cas du
classique : son ventre fait 17 à 19 pixels de large du début à la fin. Chez Dark Bowser, c'est la planche elle-même qui le dessine ainsi : il passe de 17 à 23 pixels, et tout le buste s'arrondit, sur
sept images. L'agent a donc retouché ces sept images : la tête, les épaules et les bras restent ceux de la planche, et le buste est celui de l'image juste avant qu'il gonfle.

La question ne porte plus que sur 09. Dans 16, la version avec des pieds, tu as trouvé le même jour le ventre encore mal fait : elle a maintenant, de face, le corps de Dark Bowser quand il rugit debout, qui
ne bouge pas, et aucun test ne s'y oppose. Pour 09, un test exige encore, de face, les images de la planche au pixel près, et une règle du projet interdit à l'agent de changer le résultat attendu d'un test
sans ton accord écrit.

**Le test à mettre à jour** :

`09 et 16 sont le même geste : de la crête aux épaules, la même image ; 16 a des pieds, qui ne bougent pas, 09 n’en a pas (D-0162)`

Sa dernière vérification veut, de face, les 25 images de la planche. Elle voudrait les 18 qui ne gonflent pas, au pixel près, et, pour les sept autres, tout ce qui est au-dessus de la mâchoire. Le reste du test
ne change pas.

## Éléments cités

- D-0165@b0dd0c9c — tes retours du 24 décembre, mot pour mot, dont celui sur le ventre qui gonfle.
- D-0167@2d7409df — tes retours suivants, le même jour, dont celui sur le ventre de la version avec des pieds.
- D-0162@55fb79f7 — ta demande d'avant : le rugissement dans les huit directions, et une version avec des pieds ; le test la vérifie.

## Où regarder

- La page complète, tous les aperçus : [dark-bowser/README.md](../../sources/apercus/dark-bowser/README.md). À 09, la nouvelle version, et, repliée dessous, la même avec le ventre qui gonfle : comparer la case « b », en
  bas au milieu, juste avant qu'il rugisse. Juste dessous, le Bowser classique qui crache du feu, aux mêmes instants.

## Options

- **Le ventre ne gonfle plus** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : un test nouveau mesure la largeur du ventre à chaque image. Réversible : la planche et l'historique gardent
  l'ancienne version.
- **Garder la planche telle quelle.** Effort : quelques minutes. Risque : de face, 09 gonfle, quand ses sept autres directions, faites depuis le classique, et 16 ne gonflent pas. Réversible aussi.

## Conséquences

- Si tu valides : la nouvelle version de 09 prend sa place, le test change comme ci-dessus, et tout est fusionné.
- Si tu refuses : 09 garde, de face, le ventre qui gonfle de la planche ; 16 et les autres corrections restent.
- Sans réponse : la page montre les deux versions de 09, et rien n'est fusionné.

## Recommandation

Valider. Valider ce test ne valide pas les images : tu peux demander d'autres retouches avec ta réponse.

Vérifié : les largeurs du ventre, mesurées image par image chez les deux Bowser ; et, la nouvelle version mise à la place de 09, ce test est le seul des aperçus de la planche 9 à échouer.

Supposé : que ta question voulait dire que ce gonflement te gêne.

## Réponses possibles

- `valider` — le ventre ne gonfle plus, 09 prend sa nouvelle version, et le test change.
- `refuser` — 09 garde, de face, le ventre de la planche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit.
