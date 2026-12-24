<!-- socle: couche=demandes zone=publique -->
# D-0168 — Changer trois tests de la planche 9 pour tes derniers retours : l'œil de profil, 08 bis à retirer, et le ventre de 16

> date : 2026-12-24

## Décision demandée

Accepter que trois tests automatiques des aperçus de Dark Bowser changent, parce que tes retours du 24 décembre 2026 demandent le contraire de ce qu'ils vérifient.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque
animation est une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu corriges avant de dire ce qui entre dans le jeu. Tes retours du 24 décembre 2026 sont traités : l'œil de
Dark Bowser de profil, le ventre de la version avec des pieds, 08 bis retirée, et le Bowser classique qui crache du feu ajouté pour comparer.

**La question.** Trois tests, écrits le même jour pour tes retours d'avant et pas encore dans la version publiée, vérifient les images d'alors. Une règle du projet interdit à l'agent de supprimer un test, ou de
changer ce qu'il attend, sans ton accord écrit, même quand c'est toi qui demandes le changement.

**Les tests à changer** :

1. `08 bis est l’ancienne animation au ventre et aux pics gris : les images de la planche, sans une retouche, dans l’ordre (D-0165)` — supprimé. Tu as écrit « Tu peux retirer 8 bis » : il n'a plus rien à lire.
2. `en 09 et 16, de profil, tête levée, l’œil est celui que la planche dessine quand il lève la tête en 08, et la crête aussi, qui se couche et se relève sans saut (D-0165)` — remplacé. Il exigeait l'œil écrasé en un
   trait rouge sombre que tu trouves bizarre. Le nouveau exige l'œil de la pose debout à toutes les images, et garde ce que l'ancien disait de la crête, les cheveux noirs.
3. `en 09 et 16, de face, son ventre ne gonfle plus avant le cri : sa largeur reste celle de la pose neutre, comme chez le classique (D-0165)` — il attend toujours 19 pixels de large au plus, mais les mesure sur huit
   rangées au lieu de douze. Le ventre de la version avec des pieds est maintenant plus court, et douze rangées remontaient jusqu'à la mâchoire.

## Éléments cités

- D-0167@2d7409df — tes derniers retours, mot pour mot : 08 bis à retirer, les yeux bizarres, le ventre qui gonfle, et le classique pour comparer.
- D-0165@b0dd0c9c — tes retours d'avant, le même jour, que ces trois tests vérifiaient.

## Où regarder

- La page complète, tous les aperçus : [dark-bowser/README.md](../../sources/apercus/dark-bowser/README.md). À 09 et à 16, les cases « g » et « d » pour l'œil ; à 16, la case « b », en bas au milieu, pour le ventre ; et,
  sous chacun, le Bowser classique, aux mêmes instants.

## Options

- **Changer les trois tests** (la recommandation). Effort : aucun de plus, c'est fait et poussé. Risque faible : deux tests nouveaux s'y ajoutent, le ventre et les jambes de 16 qui ne bougent pas, et le classique en référence.
  Réversible : l'historique garde tout.
- **Garder les trois tests.** Effort : une dizaine de minutes, pour revenir en arrière. Risque : l'œil bizarre et 08 bis reviennent avec eux. Réversible aussi.

## Conséquences

- Si tu valides : ces changements peuvent être fusionnés, une fois ta réponse donnée aussi à l'autre demande sur 09.
- Si tu refuses : 08 bis et l'ancien œil reviennent sur la page.
- Sans réponse : la page montre déjà les nouvelles images, mais rien n'est fusionné.

## Recommandation

Valider. Valider ces tests ne valide pas les images : tu peux demander d'autres retouches avec ta réponse.

Vérifié : les nouveaux tests échouent sur les images d'avant et passent sur les nouvelles ; tous les autres tests du projet passent.

Supposé : que « 15 », dans ton message, voulait dire 16, la seule des deux qui a une gauche et une droite.

## Réponses possibles

- `valider` — les trois tests changent comme ci-dessus.
- `refuser` — les trois tests restent, et les images reviennent à ce qu'ils exigent.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
