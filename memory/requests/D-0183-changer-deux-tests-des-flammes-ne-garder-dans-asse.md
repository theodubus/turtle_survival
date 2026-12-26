<!-- socle: couche=demandes zone=publique -->
# D-0183 — Changer deux tests des flammes : le lance-flammes sans fumée prend la place du jet nourri pour les deux Bowser

> date : 2026-12-25

## Décision demandée

Accepter que deux tests automatiques, qui exigent encore le jet nourri, exigent à sa place le lance-flammes sans fumée que tu as choisi.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** Les flammes que crachent Bowser et Dark Bowser se choisissent sur une page d'aperçus, des GIF numérotés. Le 25 décembre 2026 au matin, tu avais retenu le jet nourri, sans vouloir jeter le lance-flammes ; les deux sont prêts à servir dans le dossier du jeu, `assets/`, sans que le jeu s'en serve encore. Le soir, tu as gardé à la place le lance-flammes sans fumée, et le geyser tel qu'il est.

**La question.** La page est refaite avec le seul jet que tu gardes. Une règle du projet interdit à l'agent de changer ce qu'un test attend sans ton accord écrit, et deux tests exigent encore les flammes d'avant.

**Les tests à changer** :

1. `a le jet nourri des deux Bowser, que l’humain a choisi, et leur lance-flammes, gardé à côté (D-0177), dans les huit directions` — il lit la liste des flammes d'`assets/`. Elle en a quatre, et en garde quatre : le jet nourri de chaque Bowser y laisse sa place au lance-flammes sans fumée ; leur lance-flammes, que tu ne voulais pas jeter, y reste. Son titre le dit : `a le lance-flammes sans fumée des deux Bowser, que l’humain a choisi (D-0182), et leur lance-flammes, gardé à côté (D-0177), dans les huit directions`.
2. `%s : l’entre-deux finit comme le jet nourri, avec %s, et sans la fumée du lance-flammes (D-0180)` — il comparait trois flammes côte à côte dans un même GIF, qui n'en montre plus qu'une. Il vérifie toujours qu'elle finit en braise ou en bleu nuit, et sans fumée : moins de 1 000 pixels de gris, quand le lance-flammes en a plus de 20 000. Son titre devient `%s : la flamme finit avec %s, et sans la fumée du lance-flammes (D-0180, D-0182)`.

Les autres tests des flammes lisent les nouveaux GIF par leur nouveau nom, et exigent la même chose. Des tests nouveaux vérifient ce que tu as signalé : rien ne disparaît ni ne se fige à la fin, et Dark Bowser ne tremble plus de côté.

## Éléments cités

- D-0182@210ff2cd — ta réponse du 25 décembre au soir : garder le lance-flammes sans fumée et le geyser, refaire la page avec le seul jet retenu.
- D-0177@d47079bb — ta réponse du même jour au matin : le jet nourri retenu, le lance-flammes à ne pas jeter, pour les deux Bowser.
- D-0180@15e97c41 — ta demande de comparer trois flammes, que le second test vérifiait.

## Où regarder

- La page refaite : [flammes/a-valider/README.md](../../sources/apercus/flammes/a-valider/README.md). Le jet retenu seul, de 07 à 14, puis les geysers, 15 et 16.

## Options

- **Changer les deux tests** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : le jet nourri quitte `assets/`, où rien ne le joue. Réversible : il reste dans l'historique du dépôt.
- **Garder aussi le jet nourri dans `assets/`.** Effort : quelques minutes. Risque : une flamme que rien ne joue. Réversible aussi ; dis-le avec ta réponse, la liste du premier test en a alors six.

## Conséquences

- Si tu valides : la page refaite prend la place de l'ancienne, les deux tests changent, et tout est fusionné.
- Si tu refuses : l'ancienne page et le jet nourri restent ; dis ce qui ne va pas, et l'agent le reprend.
- Sans réponse : la page refaite attend à côté de l'ancienne, et rien n'est fusionné.

## Recommandation

Valider. Tes remarques sur les flammes elles-mêmes, et ton choix du geyser, peuvent venir avec la même réponse ou plus tard.

Vérifié : avec ces deux changements, toute la suite de tests passe, et les tests nouveaux échouent sur les anciens GIF.

Supposé : que « les feux bowser » voulait dire ceux des deux Bowser, et que tu ne tiens plus au jet nourri.

## Réponses possibles

- `valider` — les deux tests changent, et la page refaite prend sa place.
- `refuser` — l'ancienne page, les anciens tests et le jet nourri restent.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
