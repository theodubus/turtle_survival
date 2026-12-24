<!-- socle: couche=demandes zone=publique -->
# D-0170 — Changer quatre tests de la planche 9 pour les nouveaux cheveux de Dark Bowser en 08, 09 et 16

> date : 2026-12-24

## Décision demandée

Accepter les nouveaux cheveux de Dark Bowser dans les aperçus 08, 09 et 16, et que quatre tests automatiques, qui exigent les anciens, changent avec eux.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque
animation est une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu corriges avant de dire ce qui entre dans le jeu. Le 24 décembre 2026, tu as validé le ventre de 09, qui ne
gonfle plus, et demandé des cheveux plus naturels dans « les deux versions de crache feu + 8 ». Il reste ensuite à chercher les flammes, puis à juger toute la page.

**La question.** Tu écrivais que les cheveux « bougent d'un coup avant/arrière », sans « inertie du personnage », et tu laissais le choix : les faire bouger autrement, ou pas du tout. C'est fait, et la page montre les
deux versions. Une règle du projet interdit à l'agent de changer ce qu'un test attend sans ton accord écrit, et quatre tests exigent les anciens cheveux.

**Ce qui change.** Chez le Bowser classique, la crinière est d'une pièce avec la tête : elle tourne quand la tête tourne, et ne bouge pas sinon. Les cheveux de Dark Bowser font maintenant pareil. En plus, leur bout
prend un petit retard quand il se jette en avant ou recule, et le rattrape en quelques images.

- En 09 et 16, à gauche et à droite, ils se couchaient de 10 pixels en deux images alors que la tête ne tournait pas. Ils restent maintenant dressés pendant tout le geste, à 2 pixels près. En 09, où il flotte la
  tête penchée, ils se redressent en deux images quand il commence, et reviennent en deux images. Les autres directions ne changent pas.
- En 08, ils se couchent encore quand il lève la tête, parce qu'elle tourne. Mais ils ne se hérissent plus tout seuls quand il gonfle les joues, et ne bougent plus pendant qu'il souffle. À la fin, ils se redressent en quatre
  images.

**Les tests à changer** :

1. `il aspire, retient son souffle et souffle le ventre et les pics beiges, d’un bout à l’autre ; le reste est au pixel celui de la planche (D-0160)` — il compare toujours 08 à la planche, mais plus les cheveux.
2. `en 08, sa crête se relève peu à peu quand il a soufflé, et il se remet à flotter sans se figer ni sauter (D-0161)` — les cheveux se redressent de plus de 10 pixels au lieu de plus de 14, puisqu'ils sont moins couchés, par
   pas de 5 au plus au lieu de 7. La première et la dernière image se comparent à la planche sous l'œil, et non plus en entier.
3. `en 09 et 16, il rugit dans les huit directions, aux mêmes instants, la gauche en miroir, sans une couleur que la planche 9 n’a pas (D-0162)` — à gauche et à droite, les deux images du rugissement se répètent à partir
   de la troisième, et non de la première : les cheveux finissent de se redresser.
4. `en 09 et 16, de profil, l’œil est celui de la pose debout à toutes les images, dans le creux entre la joue et le nez, et la crête, celle de 08 quand il lève la tête, se couche et se relève sans saut (D-0165, D-0167)` —
   renommé sans la crête, il ne juge plus que l'œil.

Un cinquième test, nouveau, juge les cheveux à la place de ce que ceux-ci n'en disent plus.

## Éléments cités

- D-0169@4b09ece1 — ta demande du 24 décembre, mot pour mot : des cheveux plus naturels, et les flammes à chercher.
- D-0160@77de8f91 — ton choix du 23 décembre de ne garder qu'une animation pour 08, au ventre et aux pics beiges, que le premier test vérifie.
- D-0161@d45687d0 — ta remarque du même jour sur les cheveux de 08, qui bougeaient déjà d'un coup à la fin, que le deuxième test vérifie.
- D-0162@55fb79f7 — ta demande d'avoir le rugissement dans les huit directions, et une version avec des pieds, que le troisième test vérifie.
- D-0165@b0dd0c9c et D-0167@2d7409df — tes retours du 24 décembre sur le museau et sur les yeux, que le quatrième test vérifie.

## Où regarder

- La page des aperçus : [dark-bowser/README.md](../../sources/apercus/dark-bowser/README.md). À 08, 09 et 16, les nouveaux cheveux ; repliée dessous, la version d'avant. En 09 et 16, regarder les cases « g » et « d » ; le
  Bowser classique est juste dessous, aux mêmes instants.

## Options

- **Les nouveaux cheveux** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : un test nouveau mesure les cheveux à chaque image. Réversible.
- **Garder les anciens.** Effort : quelques minutes. Risque : le défaut signalé reste. Réversible aussi.

## Conséquences

- Si tu valides : les trois GIF prennent leur place, les quatre tests changent comme ci-dessus, et tout est fusionné.
- Si tu refuses : 08, 09 et 16 gardent les anciens cheveux ; dis ce qui ne va pas dans les nouveaux, et l'agent les reprend.
- Sans réponse : la page montre les deux versions, et rien n'est fusionné.

## Recommandation

Valider. Tu peux demander d'autres retouches avec ta réponse.

Vérifié : les nouveaux GIF mis à la place des anciens, ces quatre tests sont les seuls des aperçus à échouer, et ils passent une fois changés ; le test nouveau échoue sur chacun des trois anciens GIF.

Supposé : que « les deux versions de crache feu » voulait dire 09 et 16, et que tu parlais surtout de la gauche et de la droite.

## Réponses possibles

- `valider` — les nouveaux cheveux prennent leur place, et les quatre tests changent.
- `refuser` — les anciens cheveux restent, et les tests aussi.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
