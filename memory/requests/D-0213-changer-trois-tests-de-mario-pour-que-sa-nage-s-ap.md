<!-- socle: couche=demandes zone=publique -->
# D-0213 — Changer trois tests de Mario, pour que sa nage s'appelle nage

> date : 2026-12-29

## Décision demandée

Accepter que trois tests automatiques attendent le nom « nage », au lieu de « court », pour l'animation où Mario nage.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et les Mario seront ses ennemis ; chacun joue ses animations, des suites de petites images, par leur nom.

**Le chantier.** Tu as choisi l'eau comme première fonctionnalité nouvelle, avec Bowser et les Mario qui y nagent. Mario avait déjà sa nage parmi ses animations, mais l'agent l'avait prise pour une course et nommée « court ». Tu l'as signalé, puis tu as accepté, le 29 décembre 2026, qu'elle s'appelle « nage ».

**La question.** Ta réponse vaut pour le nom, mais la question ne disait pas quels tests changent, et elle en annonçait deux : il y en a trois. Le contrôle automatique du projet refuse un changement de test tant qu'une réponse de toi ne nomme pas ce test, mot pour mot. Cette demande les nomme donc.

Les trois tests, et ce qui y change :

```text
1. a les trente-huit animations que l’humain a validées, une par aperçu, hors les deux duels, qui sont des scènes (D-0199, D-0202)
   la liste des noms : « court » devient « nage » ; toujours trente-huit animations
2. a les pieds au point au sol au début de chaque animation, le milieu du corps au-dessus ; il quitte le sol en courant et en tombant
   l'exception pour « court » vaut pour « nage » ; le nom du test finit par « en nageant et en tombant »
3. une marche ou une course ne rejoue pas la même image au raccord
   les animations qu'il regarde : celles de marche et « nage », toujours trente-trois ; le nom du test dit « une marche ou une nage »
```

Rien d'autre n'y bouge : ils restent aussi stricts. Les images de la nage, leur place et leur rythme sont les mêmes qu'avant.

## Éléments cités

- D-0211@451d4d30 — ta réponse du 29 décembre, « Oui », à la question de renommer la nage de Mario.
- D-0208@110588a4 — ton message du 29 décembre, qui dit que l'animation « court » est sa nage.
- T-0132@74c98ae8 — la tâche qui montre Mario dans l'eau, et qui renomme sa nage.
- D-0199@3cdd3019 — ta réponse du 28 décembre qui validait les animations de Mario, et que le premier test cite dans son nom.
- D-0202@6a1df86c — ta réponse du 28 décembre qui portait leur nombre à trente-huit, citée elle aussi dans ce nom.

## Où regarder

- Les trois tests, avant le changement : [la liste des animations](https://github.com/theodubus/turtle_survival/blob/8afb5e67caf7ba348c9bec3334b5159b9c6cc053/tests/mario.test.js#L30), [les pieds au sol](https://github.com/theodubus/turtle_survival/blob/8afb5e67caf7ba348c9bec3334b5159b9c6cc053/tests/mario.test.js#L86), [le raccord des boucles](https://github.com/theodubus/turtle_survival/blob/8afb5e67caf7ba348c9bec3334b5159b9c6cc053/tests/mario.test.js#L157). Le mot « court » y est chaque fois ce qui change.

## Options

- **Changer les trois tests** (la recommandation). Effort : aucun, c'est prêt. Risque faible : ils vérifient la même chose sous un autre nom. Réversible : l'historique du dépôt garde tout.
- **Garder le nom « court ».** Effort de quelques minutes pour revenir en arrière, aucun risque, réversible : la nage garde alors un nom trompeur dans les fichiers, sans rien changer à ce que tu vois dans le jeu.

## Conséquences

- Si tu valides : la nage de Mario s'appelle « nage » partout.
- Si tu refuses : elle garde le nom « court », et les tests ne bougent pas.
- Sans réponse : le renommage attend sur la branche de l'agent, qui ne peut pas être fusionnée ; les aperçus de l'eau avancent quand même.

## Recommandation

Valider. Vérifié : ce sont les trois seuls tests qui nomment cette animation, et les 695 tests du projet passent avec le nouveau nom. Supposé : rien.

## Réponses possibles

- `valider` — les trois tests changent comme ci-dessus.
- `refuser` — la nage garde le nom « court ».
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
