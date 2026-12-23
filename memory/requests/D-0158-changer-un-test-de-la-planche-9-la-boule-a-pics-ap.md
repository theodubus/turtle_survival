<!-- socle: couche=demandes zone=publique -->
# D-0158 — Changer un test de la planche 9 : la boule à pics, aperçu 13, dans huit directions au lieu de quatre

> date : 2026-12-23

## Décision demandée

Accepter qu'un test automatique attende la boule à pics de Dark Bowser dans huit directions, au lieu de quatre.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent
de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu corriges avant de dire ce qui entre dans le jeu.
Le 23 décembre 2026, tu as demandé si l'aperçu 13, la boule à pics qui roule, pouvait se faire dans toutes les directions. C'est fait. Tes cinq
remarques du même message sur l'aperçu 06, le coup de poing en flottant, sont traitées aussi, sans rien demander à ce test.

**La question.** Un test compte les directions de l'aperçu 13 et en veut encore quatre. Une règle du projet interdit à l'agent de changer le résultat
attendu d'un test sans ton accord écrit. D'ici là, la page montre la nouvelle boule, l'ancienne repliée dessous.

**Le test à mettre à jour** :

`la boule à pics qui roule et la culbute sont deux aperçus : la planche n’a rien de l’une à l’autre (D-0155)`

Il vérifie que la boule et la culbute sont deux aperçus séparés. En passant, il compte les images de la boule, direction par direction : trois images dans
chacune des quatre directions, `[3, 3, 3, 3]`. Il en attendrait trois dans chacune des huit, `[3, 3, 3, 3, 3, 3, 3, 3]`. Le reste du test ne change pas.

## Éléments cités

- D-0157@dfdae4ff — tes retours du 23 décembre, mot pour mot : les cinq remarques sur 06, et la boule dans toutes les directions.
- D-0155@d102df81 — tes retours d'avant, où tu demandais si la boule et la culbute étaient deux animations : elles sont séparées depuis, et ce test le vérifie.

## Où regarder

- La page complète, tous les aperçus : [dark-bowser/README.md](../../sources/apercus/dark-bowser/README.md). Pour cette demande, y vérifier la section 13 : les
  quatre diagonales roulent dans le bon sens, et leurs couleurs vont avec celles des quatre autres.

## Options

- **Accepter** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : un test nouveau vérifie les huit directions. Réversible :
  l'historique du dépôt garde l'ancien état.
- **Refuser.** Effort : aucun. Risque : la boule reste sans diagonales. Réversible aussi.

## Conséquences

- Si tu valides : la nouvelle boule remplace l'ancienne, qui s'en va, le test en attend huit, et tout est fusionné.
- Si tu refuses : l'aperçu 13 revient à ses quatre directions.
- Sans réponse : la page montre la nouvelle, l'ancienne repliée dessous, et rien n'est fusionné.

## Recommandation

Valider. Tu peux valider et demander quand même d'autres retouches : dis-le avec ta réponse.

Vérifié : avec la nouvelle boule en place, ce test est le seul du projet qui échoue, et il passe une fois changé comme ci-dessus. Les quatre directions de la planche
sont les mêmes qu'avant, au pixel près.

Supposé : que le sens où roulent les diagonales te convienne ; c'est celui de la boule du Bowser classique dans le jeu.

## Réponses possibles

- `valider` — la nouvelle boule prend sa place, et le test en attend huit.
- `refuser` — l'aperçu 13 garde ses quatre directions.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit.
