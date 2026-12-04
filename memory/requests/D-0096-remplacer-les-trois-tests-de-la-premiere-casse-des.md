<!-- socle: couche=demandes zone=publique -->
# D-0096 — Remplacer les trois tests de la première casse des briques et la liste attendue des animations créées, d'après D-0095

> date : 2026-12-04 · retirée : la casse revient au modèle de la première version, et deux des trois tests redeviennent justes ; une demande nouvelle la remplace, qui la cite

## Décision demandée

Valider la suppression de trois tests qui décrivent la première casse des briques, que tu as écartée, et le changement de la liste attendue des animations créées, remplacés par des tests de la casse refaite.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, gratuit, où une tortue échappe à des vagues d'ennemis ; tu l'enrichis d'animations tirées de planches de sprites que tu donnes.

**Le chantier.** Le 4 décembre, tu as choisi la planche des blocs : la grosse et la petite brique avec leurs débris, le bloc « ? » et sa version marron, et trois animations, les deux briques qui se cassent et le « ? » activé. La planche ne dessine pas ces animations : un module du dépôt les crée. Sur la première proposition, tu as demandé une grosse brique sans herbe, l'herbe qui disparaît à la casse, moins de morceaux et pas de clignotement, d'après la casse du jeu d'origine. La casse est refaite sur celle de Super Mario Bros., lue dans son code : quatre débris qui tournent en vol, sans rebond.

**La question.** Trois tests poussés avec la première proposition affirment ce que tu as écarté (le tremblement, l'herbe qui reste, le rebond et le clignotement), et un autre attend l'ancienne liste des animations créées. La politique du projet interdit de supprimer un test ou de changer une valeur attendue sans ta validation écrite qui les nomme : le travail refait attend ta réponse pour être poussé.

Les tests à supprimer, dans `tests/planches.test.js` :

1. `la casse de chaque bloc part du bloc entier, au milieu du cadre, puis le fait trembler` : il affirme le tremblement d'un pixel avant la casse.
2. `après le tremblement, la casse ne pose que les pixels de ses débris, et de l’herbe du gros bloc ; elle finit sans brique` : il affirme que l'herbe reste au sol après la casse.
3. `un débris part de sa place, monte, retombe sur son sol, rebondit une fois moins haut, se pose, puis s’efface` : il affirme le rebond, la pose et le clignotement.

La valeur attendue à changer, dans le test `la création des blocs refuse une recette sans un bloc ou un débris` : la liste des animations créées passe de `bloc_brique_gros_casse`, `bloc_brique_petit_casse`, `bloc_question_active` à `bloc_brique_gros_sans_herbe`, `bloc_brique_gros_casse`, `bloc_brique_gros_sans_herbe_casse`, `bloc_brique_petit_casse`, `bloc_question_active` : la brique sans herbe et sa casse s'ajoutent.

Les tests qui les remplacent (ajoutés, ils ne demandent pas de validation) : la casse part du bloc entier, puis ne pose plus que les couleurs de ses quatre débris, et finit vide ; deux morceaux en haut, deux éclats en bas, en miroir, ceux du haut lancés plus haut ; un débris monte puis retombe sans rebondir et s'efface sous sa ligne de sol ; son image se retourne en vol, comme dans Super Mario Bros. ; la grosse brique sans herbe n'a plus un pixel vert.

## Éléments cités

- D-0094@f8e3c77c — ton choix de la planche des blocs et de ce qu'il faut en extraire, le 4 décembre.
- D-0095@d849c27a — tes retours sur la première casse : la brique sans herbe, l'herbe qui disparaît, moins de morceaux, sans clignotement.
- B-0028@0b8425d7 — le besoin d'enrichir la bibliothèque d'animations du jeu à partir de tes planches.
- C-0018@a033b804 — ta consigne : chaque animation proposée sort d'un script du dépôt, qui la refait.

## Où regarder

- [tests/planches.test.js](https://github.com/theodubus/turtle_survival/blob/2e897b8e7ae9170608f773e03f766c9324a71432/tests/planches.test.js), la version poussée : vers la fin du fichier, dans le groupe de tests de la planche des blocs, vérifier que les trois tests et la liste nommés plus haut décrivent bien la casse que tu as écartée.
- Les aperçus de la casse refaite, envoyés dans la conversation avec cette demande : vérifier qu'ils montrent ce que tu attends.

## Options

- **Valider** : les trois tests se suppriment, la liste change, les nouveaux tests entrent ; aucun effort de ton côté ; risque faible, les nouveaux tests couvrent la casse refaite ; réversible, l'historique garde les anciens.
- **Refuser** : les anciens tests restent ; la casse refaite ne peut pas être poussée telle quelle, il faudrait revenir à la première casse, que tu as écartée ; aucun effort, mais le lot s'arrête.

## Conséquences

- Si tu valides : le travail refait est poussé, avec ses tests, et tu juges les animations sur les aperçus.
- Si tu refuses : la casse refaite reste en local, non poussée ; le lot de la planche des blocs s'arrête là.
- Sans réponse : rien de la casse refaite n'est poussé ; le lot attend.

## Recommandation

Valider. Vérifié : avec la casse refaite, les 332 tests de la suite passent, nouveaux tests compris, et les trois anciens tests échoueraient (plus de tremblement, plus d'herbe, plus de rebond). Supposé : que la casse refaite te convienne ; si tu demandes encore des changements, les nouveaux tests s'ajusteront de même.

## Réponses possibles

- `valider` — les trois tests nommés se suppriment, la liste attendue change, le travail refait est poussé.
- `refuser` — les anciens tests restent ; la casse refaite n'est pas poussée.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
