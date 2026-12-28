<!-- socle: couche=demandes zone=publique -->
# D-0196 — Supprimer les trois tests de la planche 12, dont tu ne gardes rien, et laisser la page de Mario se vider une fois validée

> date : 2026-12-28

## Décision demandée

Accepter que trois tests automatiques de la planche 12 disparaissent avec ses aperçus, et qu'un quatrième, celui de la page de Mario, laisse les aperçus en sortir une fois que tu les auras validés.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** Chaque planche a sa page d'aperçus, des GIF numérotés que tu regardes avant que les animations entrent dans `assets/`, le dossier des images du jeu. Il ne reste que deux planches : la 12, les gestes de combat de Dark Bowser, et la 10, Mario. Le 28 décembre 2026, tu as dit ne rien garder des nouveautés de la 12, et tu as donné tes corrections sur Mario.

**La question.** Les aperçus de la planche 12 ne servent plus, mais trois tests exigent qu'ils soient là. Un quatrième exige que la page de Mario montre tous ses aperçus, alors que ta consigne du 12 décembre veut qu'un aperçu validé en sorte. Une règle du projet interdit à l'agent de supprimer ou de changer un test sans ton accord écrit ; les quatre se demandent ici en une fois.

Les trois tests à supprimer, avec le dossier `sources/apercus/dark-bowser-gestes`, ses seize GIF, sa page et son script :

```text
la recette d’aperçu donne les 49 rangées de poses de la planche, 401 images
ses cases ne coupent aucun sprite, et chaque pixel des poses tombe dans une seule
la page montre tous ses aperçus, une fois, dans l’ordre, puis les effets ; aucun plus large que sa colonne (C-0025, D-0114)
```

Le test à changer, une fois la page de Mario validée. Il vérifiera la même chose sur `explications.md`, le fichier où passent les aperçus validés, et que la page ne les montre plus :

```text
la page montre tous ses aperçus, une fois, dans l’ordre ; aucun plus large que sa colonne (C-0025, D-0114)
```

L'image de la planche 12 reste : la boule de feu de Dark Bowser en vient, et ses propres tests ne bougent pas.

## Éléments cités

- D-0195@0a549ab5 — ta réponse du 28 décembre : rien de la planche 12, et tes corrections sur Mario.
- C-0022@803b3c10 — ta consigne du 12 décembre : un aperçu validé reste dans le dépôt, mais sort de sa page.
- C-0025@2df96e2e — ta consigne du 23 décembre, que ces tests citent : la page montre tous les aperçus, jusqu'à ce que tu la valides.
- D-0114@4ff4f24a — tes retours du 10 décembre sur la planche 11, dont les aperçus trop petits à agrandir : la page rétrécit un GIF plus large que sa colonne, et ces tests refusent qu'il le soit.
- D-0188@e1eb1d40 — le même accord, que tu as donné le 28 décembre pour les pages de la planche 9 et des flammes.

## Où regarder

- Ce qui serait supprimé : [les aperçus de la planche 12](../../sources/apercus/dark-bowser-gestes/README.md).
- Ce que deviendra la page de Mario : [celle du Bowser classique](../../sources/apercus/bowser-overworld/README.md), déjà vidée, et son lien vers les explications.

## Options

- **Supprimer les trois et changer le quatrième** (la recommandation). Effort : une demi-heure de l'agent au plus. Risque faible : rien du jeu n'en dépend. Réversible : l'historique du dépôt garde tout.
- **Tout laisser en place.** Aucun effort, aucun risque, réversible : les seize aperçus restent, sans servir, et la page de Mario reste pleine même validée.

## Conséquences

- Si tu valides : la planche 12 sort du dépôt, sauf son image, et la page de Mario se videra quand tu l'auras validée.
- Si tu refuses : les aperçus et les tests restent comme ils sont.
- Sans réponse : rien ne bouge, et rien d'autre n'attend.

## Recommandation

Valider : c'est la suite de ce que tu viens de décider.

Vérifié : aucun autre test ne lit ces deux pages, et ni les flammes ni la planche 9 ne se servent du dossier à supprimer.

Supposé : que « on garde rien » veut aussi dire effacer les aperçus, et non seulement ne pas les mettre dans le jeu.

## Réponses possibles

- `valider` — les trois tests partent avec les aperçus de la planche 12, et celui de Mario change une fois sa page validée.
- `refuser` — tout reste en place.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
