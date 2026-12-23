<!-- socle: couche=demandes zone=publique -->
# D-0147 — Changer deux tests de la planche 9 que les retours du 23 décembre rendent faux

> date : 2026-12-23

## Décision demandée

Accepter que deux tests automatiques des aperçus de la planche 9 changent, parce que tes retours du 23 décembre 2026
changent ce qu'ils vérifient.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est
Bowser, la grande tortue à carapace ; ses animations viennent de planches de sprites, des images où chaque animation est
une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu relis et corriges
un par un. Des tests automatiques vérifient sur ces GIF que chaque correction demandée y reste. Une règle du projet
interdit à l'agent de supprimer un test, ou d'en changer le résultat attendu, sans ton accord écrit.

**La question.** Le 23 décembre, tu as refusé la version 2 de l'aperçu 02 ter (« non c'est pas ce que j'ai demandé ») et
demandé une version de dos des aperçus 03 et 06. Les deux sont faits. Deux tests vérifiaient l'ancien état : ils échouent
maintenant, et la pull request ne peut pas être fusionnée tant que tu n'as pas répondu.

**Le premier test**, à remplacer :

`en 02 ter, version 2, chaque grain est déjà à sa place, et sur tout le corps à la fois (D-0144)`

Il vérifiait l'apparition que tu as refusée : Bowser entier, découvert grain par grain, dans huit directions. Un nouveau
test prend sa place : l'apparition ne se sert que des particules de la planche, chacune à la place de son morceau dès la
première image, dans les deux profils.

**Le second test**, à compléter :

`sur la planche 9, ne trouve plus ni aperçu décentré ni glissement au-delà de ceux qu’on a regardés`

Il compare la liste des défauts qu'un script trouve dans les GIF à celle des cas déjà regardés et acceptés. Pour l'aperçu
06, le coup de poing en flottant, la liste avait deux cas « glisse », les deux profils. Elle en a quatre : les deux
profils, la face et le dos. Ce n'est pas un défaut : Bowser recule quand il arme son poing et avance quand il frappe. De
profil et de face, c'est la planche qui le place ainsi ; l'aperçu recalait ses images à sa façon, d'où la tête qui
partait en arrière, que tu as signalée.

## Éléments cités

- D-0146@22f24b6e — tes retours du 23 décembre sur la planche 9, mot pour mot : 02 ter version 2 refusée, une version de dos pour 03 et 06.
- D-0144@909c5413 — tes retours précédents, du même jour, dont le premier test porte le numéro dans son nom.

## Où regarder

- La page des aperçus : [README.md](../../sources/apercus/dark-bowser/README.md). Y vérifier 02 ter version 2, et le coup de poing de 06 dans ses quatre directions.
- Les tests, si tu veux les lire : [tests/defauts.test.js](../../tests/defauts.test.js).

## Options

- **Accepter** (la recommandation). Effort : aucun, c'est déjà écrit. Risque faible : le nouveau test et la liste
  complétée gardent la même surveillance. Réversible : l'historique du dépôt garde les anciens.
- **Refuser.** Effort : quelques minutes de l'agent, pour remettre l'ancienne version 2 de 02 ter et ôter la direction de
  dos de 06. Risque : revenir à ce que tu as refusé. Réversible aussi.

## Conséquences

- Si tu valides : la pull request devient verte et l'agent la fusionne.
- Si tu refuses : ces deux aperçus reviennent à leur version d'avant.
- Sans réponse : tout reste visible sur la branche, mais rien n'est fusionné.

## Recommandation

Valider.

Vérifié : les nouveaux tests passent sur les nouveaux GIF et échouent sur les anciens ; aucun autre test ne change de
résultat attendu ; les quatre cas « glisse » ont été regardés image par image.

Supposé : que la nouvelle version 2 de 02 ter est bien celle que tu voulais ; toi seul peux le dire, et tu peux valider
les tests tout en demandant d'autres retouches.

## Réponses possibles

- `valider` — les deux tests changent.
- `refuser` — ils restent, et les deux aperçus reviennent en arrière.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit.
