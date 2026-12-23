<!-- socle: couche=demandes zone=publique -->
# D-0156 — Changer un test de la planche 9, la liste des glissements déjà regardés, et mettre en place ses aperçus 06 et 07 refaits

> date : 2026-12-23

## Décision demandée

Accepter qu'un test automatique suive les corrections que tu as demandées le 23 décembre 2026 sur les aperçus 06 et 07 de la planche 9.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent
de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu corriges avant de dire ce qui entre dans le jeu.
Des tests automatiques vérifient sur ces GIF que chaque correction demandée y reste. Une règle du projet interdit à l'agent d'en changer le
résultat attendu sans ton accord écrit.

**La question.** Tes derniers retours sont tous traités, et la page montre tous les aperçus dans leur dernière version. Mais pour deux d'entre eux, 06 (le coup de
poing en flottant) et 07 (le coup de poing debout), un test vérifie encore l'ancien état : l'ancienne version reste dans le dépôt, repliée sous la nouvelle.

**Le test à mettre à jour** :

`sur la planche 9, ne trouve plus ni aperçu décentré ni glissement au-delà de ceux qu’on a regardés`

Un script cherche dans les GIF les personnages mal centrés et ceux qui glissent, et le test compare ce qu'il trouve à la liste de ceux déjà regardés et
acceptés. Chacun y est noté par le numéro de l'aperçu et celui de sa case. La liste raccourcit :

- retirés : `07 glisse 2`, le coup vers le haut, dont les pieds ne glissent plus ; `06 glisse 1`, le coup en flottant vers le haut, que le script ne signale plus ;
- renumérotés, parce que 06 passe de quatre cases à huit : `06 glisse 3` (la droite) devient `06 glisse 5`, et `06 glisse 4` (le bas) devient `06 glisse 7`.

Ces deux cases-là sont les mêmes images qu'avant, au pixel près.

## Éléments cités

- D-0155@d102df81 — tes retours du 23 décembre, mot pour mot : les pieds de 07, les particules et les diagonales de 06, le centrage de face.

## Où regarder

- La page complète, tous les aperçus : [dark-bowser/README.md](../../sources/apercus/dark-bowser/README.md). Pour cette demande, y vérifier que les pieds de 07
  restent posés en bas et en bas à droite, et que les diagonales et le haut de 06 te plaisent.

## Options

- **Accepter** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : cinq tests nouveaux surveillent ces corrections. Réversible :
  l'historique du dépôt garde l'ancien état.
- **Refuser.** Effort : aucun. Risque : la page garde les anciens 06 et 07, sans diagonales, les pieds qui glissent. Réversible aussi.

## Conséquences

- Si tu valides : les nouveaux 06 et 07 remplacent les anciens, qui s'en vont, la liste du test change, et tout est fusionné.
- Si tu refuses : la page revient aux anciens 06 et 07.
- Sans réponse : la page montre les nouveaux, les anciens repliés dessous, et rien n'est fusionné.

## Recommandation

Valider. Tu peux valider et demander quand même d'autres retouches : dis-le avec ta réponse.

Vérifié : avec les deux aperçus en place, ce test est le seul de la planche 9 qui échoue ; les tests nouveaux échouent sur les anciens GIF et passent sur les nouveaux.

Supposé : que les six directions où il fait un vrai pas, en 07, te conviennent. Ses pieds y bougent encore, mais l'un après l'autre.

## Réponses possibles

- `valider` — 06 et 07 prennent leur place, et la liste du test change.
- `refuser` — rien ne change.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit.
