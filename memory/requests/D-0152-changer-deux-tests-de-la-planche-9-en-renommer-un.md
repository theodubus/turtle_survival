<!-- socle: couche=demandes zone=publique -->
# D-0152 — Changer trois tests de la planche 9, en renommer un, et mettre en place ses aperçus 02, 06 et 07 refaits

> date : 2026-12-23

## Décision demandée

Accepter que quatre tests automatiques suivent les retours que tu as donnés le 23 décembre 2026 sur les aperçus 02, 06 et 07 de la planche 9.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses
animations viennent de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu corriges avant de dire ce qui entre
dans le jeu. Des tests automatiques vérifient sur ces GIF que chaque correction demandée y reste. Une règle du projet interdit à l'agent
d'en changer le résultat attendu sans ton accord écrit.

**La question.** Tes derniers retours sont tous traités. 03, 06 et la marche recolorée sont déjà sur la page. 02 et 07 attendent à côté, parce
que deux tests vérifient encore l'ancien état, et qu'un troisième porte l'ancien nom de l'aperçu 02. Un quatrième vient d'une erreur de
l'agent : il avait compris que tu voulais des particules de face, en 06, et les y a ajoutées, avec un test ; tu parlais de la droite.

**Le premier test, à mettre à jour** :

`sur la planche 9, ne trouve plus ni aperçu décentré ni glissement au-delà de ceux qu’on a regardés`

Il compare les défauts qu'un script trouve dans les GIF à la liste de ceux déjà regardés et acceptés. Cette liste change :

- retirés : `02bis décentré 1`, parti avec l'aperçu ; `07 rythme 4`, le poing qui finissait avant les autres, corrigé ;
- renommés : `02quater décentré 1` et `02quater décentré 2` deviennent `02 décentré 1` et `02 décentré 2`.

**Le deuxième test, à réduire et à renommer** :

`en 07, le coup de poing dans les huit directions, au rythme de celui du classique, sans rien de ses couleurs (D-0148)`

Il vérifie que chaque direction garde le rythme du Bowser classique, qui n'est justement pas le même d'une direction à l'autre : c'est ce que
tu as vu. Il ne vérifie plus que les couleurs, et s'appelle `en 07, le coup de poing dans les huit directions, sans rien des couleurs du
classique (D-0148)`. Un test nouveau, déjà écrit, vérifie que les huit poings partent, sont tendus et rentrent au même instant.

**Le troisième test, à renommer seulement** :

`en 02 quater, il se forme pendant que ses morceaux viennent de tous les côtés vers le centre (D-0148)`

Il s'appelle `en 02, il se forme pendant que ses morceaux viennent de tous les côtés vers le centre (D-0148)`. Ce qu'il vérifie ne change pas.

**Le quatrième test, à réduire et à renommer** :

`en 06, le poing tendu, des gouttes de brume restent derrière lui, dans les quatre directions (D-0151)`

Il vérifie les quatre directions. Il ne vérifie plus que la droite et la gauche, celles de tes retours, et s'appelle `en 06, de profil, le
poing tendu, des gouttes de brume restent derrière lui, à l’opposé du coup (D-0151)`. De face, 06 redevient ce qu'il était.

## Éléments cités

- D-0151@7a244ed6 — tes retours du 23 décembre, mot pour mot : 02 quater devient 02 et se disperse de tous les côtés, les poings de 07 à synchroniser.
- D-0153@31b647c8 — ta précision du même jour : « le bas », c'était le bas du corps, pour l'image de droite.
- D-0148@d700cc0f — tes retours précédents, du même jour, dont deux de ces tests portent le numéro dans leur nom.

## Où regarder

- Les trois aperçus refaits : [a-valider/README.md](../../sources/apercus/dark-bowser/a-valider/README.md). Y vérifier que 02 se disperse de
  tous les côtés, que 06, de face, n'a plus de particules pendant le coup, et que les huit poings de 07 vont ensemble.

## Options

- **Accepter** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : les tests nouveaux surveillent ces corrections.
  Réversible : l'historique du dépôt garde l'ancien état.
- **Refuser.** Effort : aucun. Risque : la page garde les aperçus que tu as demandé de changer. Réversible aussi.

## Conséquences

- Si tu valides : 02, 06 et 07 prennent leur place, les anciens 02, 02 bis et 02 ter disparaissent, les quatre tests changent, et tout est fusionné.
- Si tu refuses : la page garde les anciens 02 et 07, et 06 garde ses particules de face.
- Sans réponse : rien n'est fusionné ; les aperçus refaits restent visibles sur la branche.

## Recommandation

Valider. Tu peux valider et demander quand même d'autres retouches, ou garder les particules de face si elles te plaisent : dis-le avec ta réponse.

Vérifié : avec les trois aperçus en place, seuls le premier, le deuxième et le quatrième échouent ; les tests nouveaux échouent sur les anciens GIF et passent
sur les nouveaux.

Supposé : que le rythme commun te plaise. Les images sont les mêmes ; certaines durent un peu plus longtemps, d'autres un peu moins.

## Réponses possibles

- `valider` — 02, 06 et 07 prennent leur place, et les quatre tests changent.
- `refuser` — rien ne change.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit.
