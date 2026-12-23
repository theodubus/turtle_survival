<!-- socle: couche=demandes zone=publique -->
# D-0150 — Changer trois tests de la planche 9 et remplacer ses aperçus 02 bis, 02 ter version 2, 06 et 07 par ceux refaits

> date : 2026-12-23

## Décision demandée

Accepter que quatre aperçus de la planche 9 soient remplacés par ceux que l'agent a refaits, et que trois tests automatiques
changent avec eux, parce que tes retours du 23 décembre 2026 changent ce qu'ils vérifient.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est
Bowser, la grande tortue à carapace ; ses animations viennent de planches de sprites, des images où chaque animation est
une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu relis et corriges
un par un, avant de dire ce qui entre dans le jeu. Des tests automatiques vérifient sur ces GIF que chaque correction
demandée y reste. Une règle du projet interdit à l'agent de supprimer un test, ou d'en changer le résultat attendu, sans
ton accord écrit.

**La question.** Le 23 décembre, tu as demandé six corrections sur cette page. Toutes sont faites. Deux sont déjà en
place, car aucun test ne les contredit : 03 et la marche recolorée. Les quatre autres, 02 bis, 02 quater (la version
nouvelle), 06 et 07, attendent sur une page à part, parce que trois tests vérifient encore l'ancien état.

**Le premier test, à supprimer** avec l'aperçu qu'il vérifie, 02 ter version 2, que tu as demandé d'enlever :

`en 02 ter, version 2, les particules des morceaux, celles de la planche, naissent à leur place (D-0146)`

**Le deuxième test, à mettre à jour** :

`sur la planche 9, ne trouve plus ni aperçu décentré ni glissement au-delà de ceux qu’on a regardés`

Il compare les défauts qu'un script trouve dans les GIF à la liste de ceux déjà regardés et acceptés. Cette liste change :

- retirés : `02bis décentré 2`, `02bis décentré 3` (deux des trois cases ont disparu), `06 glisse 2` (le profil gauche, refait, ne
  glisse plus) et `07 glisse 1` (la même case porte maintenant un autre numéro) ;
- ajoutés : `02quater décentré 1` et `02quater décentré 2` (il commence par quelques particules éparpillées, comme 02 bis),
  `07 glisse 2` (c'est l'ancien `07 glisse 1`, le coup de poing de dos, inchangé au pixel près) et `07 rythme 4` (vers la gauche,
  le coup finit jusqu'à 0,3 seconde avant les autres, comme chez le Bowser classique, où tu l'as validé).

**Le troisième test, à réduire au profil droit** :

`en 06, de profil, la tête revient d’où elle a frappé, puis se relève, comme sur la planche (D-0146)`

Il suit l'œil de Dark Bowser, dans 06, sur les deux profils, qui étaient le miroir l'un de l'autre. Le profil gauche est
maintenant un autre coup, donné du bon bras : on y voit son visage pendant qu'il frappe. Le test garde les mêmes valeurs,
sur le profil droit seulement.

## Éléments cités

- D-0148@d700cc0f — tes retours du 23 décembre sur la planche 9, mot pour mot : les retraits, la version qui se forme en s'assemblant, 03, 06, 07 et la marche.
- D-0146@22f24b6e — tes retours précédents, du même jour, dont deux des trois tests portent le numéro dans leur nom.

## Où regarder

- Les quatre aperçus refaits : [a-valider/README.md](../../sources/apercus/dark-bowser/a-valider/README.md). Y vérifier que 02 quater
  se forme en venant de tous les côtés ; dans 06, le coup vers la gauche et la gueule au retour du poing vers la droite ; dans
  07, les huit directions.
- Les deux déjà en place : [README.md](../../sources/apercus/dark-bowser/README.md). Y vérifier 03, et tout en bas la mâchoire
  de la marche recolorée.
- Les tests, si tu veux les lire : [tests/defauts.test.js](../../tests/defauts.test.js).

## Options

- **Accepter** (la recommandation). Effort : quelques minutes de l'agent, pour ranger les fichiers. Risque faible : six
  tests nouveaux, déjà écrits, surveillent chaque correction. Réversible : l'historique du dépôt garde les anciens.
- **Refuser.** Effort : aucun. Risque : la page garde les aperçus que tu as demandé de changer. Réversible aussi.

## Conséquences

- Si tu valides : les quatre aperçus prennent leur place sur la page, 02 ter version 2 disparaît, les trois tests changent.
- Si tu refuses : la page reste comme elle est, et les aperçus refaits restent à part ou s'en vont, comme tu le diras.
- Sans réponse : rien ne bouge ; les aperçus refaits restent visibles sur leur page à part.

## Recommandation

Valider. Tu peux valider les tests et demander quand même d'autres retouches.

Vérifié : les six nouveaux tests passent sur les nouveaux GIF et échouent sur les anciens ; aucun autre test ne change ; le
coup de poing de dos, dans 07, est le même qu'avant, image par image ; les cas ajoutés à la liste ont été regardés.

Supposé : que ces images créées te plaisent. Les têtes, les yeux et la crête sont ceux de Dark Bowser, pris à la planche ; les
corps sont ceux du classique, recolorés par un script.

## Réponses possibles

- `valider` — les quatre aperçus prennent leur place, et les trois tests changent.
- `refuser` — rien ne change.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit.
