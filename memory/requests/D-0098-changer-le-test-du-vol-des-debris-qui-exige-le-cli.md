<!-- socle: couche=demandes zone=publique -->
# D-0098 — Changer le test du vol des débris, qui exige le clignotement, et la liste attendue des animations créées, d'après D-0095 et D-0097

> date : 2026-12-04

## Décision demandée

Valider deux changements de valeurs attendues dans les tests de la casse des briques : le test du vol des débris n'exige plus qu'ils clignotent, et la liste des animations créées s'allonge de la grosse brique sans herbe et de sa casse.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, gratuit, où une tortue échappe à des vagues d'ennemis ; tu l'enrichis d'animations tirées de planches de sprites que tu donnes.

**Le chantier.** Le 4 décembre, tu as choisi la planche des blocs et demandé la casse des deux briques ; un module du dépôt la crée, la planche ne la dessinant pas. Sur la première version, tu as demandé une grosse brique sans herbe, l'herbe qui disparaît à la casse, moins de morceaux et pas de clignotement. La deuxième version, sur le modèle de Super Mario Bros., ne t'a pas plu : tu as demandé de revenir au comportement de la première, avec des débris moins symétriques. C'est fait : le bloc tremble, puis cinq débris (quatre pour le petit bloc), en désordre, volent, rebondissent une fois, se posent, puis s'effacent sans clignoter, et l'herbe part avec la brique.

**La question.** Deux des trois tests de la première version redeviennent justes tels quels, mais le troisième exige que les débris clignotent avant de s'effacer, et un autre attend l'ancienne liste des animations créées. La politique du projet interdit de changer une valeur attendue sans ta validation écrite qui nomme le test : la casse refaite attend ta réponse pour être poussée.

Les changements, dans `tests/planches.test.js` :

1. Dans le test `un débris part de sa place, monte, retombe sur son sol, rebondit une fois moins haut, se pose, puis s’efface` : la première position attendue d'un débris perd le champ `visible: true`, que le module ne donne plus ; les deux assertions du clignotement (la dernière position visible, au moins une position invisible) sont remplacées par une seule : posé, le débris reste à la même place ses cinq dernières images, puis s'efface. Le reste du test (il monte, retombe sur son sol, rebondit une fois moins haut, part du bon côté) ne change pas.
2. Dans le test `la création des blocs refuse une recette sans un bloc ou un débris` : la liste des animations créées passe de `bloc_brique_gros_casse`, `bloc_brique_petit_casse`, `bloc_question_active` à `bloc_brique_gros_sans_herbe`, `bloc_brique_gros_casse`, `bloc_brique_gros_sans_herbe_casse`, `bloc_brique_petit_casse`, `bloc_question_active`.

S'ajoutent, sans demander de validation : un test de la grosse brique sans herbe (plus un pixel vert, sa dernière rangée refaite) et un test du désordre (quatre ou cinq débris, chacun son départ, son sol et sa vitesse, partis des deux côtés).

## Éléments cités

- D-0096@af406776 — la demande d'avant, qui supprimait trois tests pour la deuxième version, retirée : celle-ci la remplace.
- D-0094@f8e3c77c — ton choix de la planche des blocs et de ce qu'il faut en extraire, le 4 décembre.
- D-0095@d849c27a — tes retours sur la première casse : la brique sans herbe, l'herbe qui disparaît, moins de morceaux, sans clignotement.
- D-0097@2782dd35 — ton retour sur la deuxième casse : revenir au comportement de la première, avec des débris plus désordonnés.
- C-0018@a033b804 — ta consigne : chaque animation proposée sort d'un script du dépôt, qui la refait.

## Où regarder

- [tests/planches.test.js](https://github.com/theodubus/turtle_survival/blob/20e7af9fff029f7925c2cbcba455f2de17dc1649/tests/planches.test.js), la version poussée, vers la fin du fichier, dans le groupe de tests de la planche des blocs : vérifier que les deux tests nommés plus haut affirment le clignotement et l'ancienne liste.
- Les aperçus de la casse refaite, envoyés dans la conversation avec cette demande : vérifier qu'ils montrent ce que tu attends.

## Options

- **Valider** : les deux tests changent comme dit plus haut ; aucun effort de ton côté ; risque faible, le test du vol garde tout le reste de ce qu'il affirme ; réversible, l'historique garde l'ancienne version.
- **Refuser** : les deux tests restent ; la casse refaite ne peut pas être poussée, il faudrait remettre le clignotement que tu as écarté.

## Conséquences

- Si tu valides : la casse refaite est poussée avec ses tests, et tu juges les animations sur les aperçus.
- Si tu refuses : la casse refaite reste en local, non poussée ; le lot de la planche des blocs s'arrête là.
- Sans réponse : rien de la casse refaite n'est poussé ; le lot attend.

## Recommandation

Valider. Vérifié : avec la casse refaite et ces deux changements, les 332 tests de la suite passent, et les deux tests de la première version sur le tremblement et sur ce qui reste au sol passent sans changer. Supposé : que la casse refaite te convienne ; si tu demandes encore des changements, les tests s'ajusteront de même.

## Réponses possibles

- `valider` — les deux tests nommés changent comme dit, la casse refaite est poussée.
- `refuser` — les deux tests restent ; la casse refaite n'est pas poussée.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
