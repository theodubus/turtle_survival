<!-- socle: couche=demandes zone=publique -->
# D-0016 — Valider les valeurs attendues de cinq tests de player.test.js, tirées des réglages après la revue

> date : 2026-12-01

## Décision demandée

Autoriser le changement de la manière dont cinq tests de `tests/player.test.js`, écrits ce matin et jamais fusionnés, calculent leurs valeurs attendues : depuis les réglages du jeu plutôt que par des durées et des arrondis supposés.

## Contexte

**Le projet.** Turtle Survival est ton jeu de survie pour navigateur : une tortue survit à des vagues d'ennemis, en JavaScript pur, publié sur GitHub Pages. Le travail en cours pose ses premiers tests automatiques, lancés à chaque push par la CI.

**Le chantier.** Le 30 novembre, tu as choisi vitest sous jsdom pour tester le jeu, puis demandé que la logique de jeu qui ne dessine pas soit testée module par module. Ce matin, le premier lot a écrit trois fichiers de test (63 tests) pour `utils.js`, `game.js` et `pause.js`, `player.js`. Une décision de l'agent, ADR-0001, veut que les valeurs attendues se tirent de `settings.js`, pour que tes futurs réglages des constantes ne fassent changer aucun test.

**La question.** La relecture sans contexte du lot a trouvé que cinq tests de `player.test.js` dépendaient quand même d'un réglage. Ils étaient déjà poussés sur la branche de travail (pas fusionnés) ; la règle du projet interdit à l'agent de changer seul la valeur attendue d'un test poussé : le push est refusé tant que tu ne l'as pas validé.

Les cinq tests, et ce qui change :

- `avec animation, met les points en attente, puis les rend à la fin du repas`, `à la fin du repas, les points rendus ne dépassent pas le maximum` et `un second repas pendant le premier rend aussitôt les points du premier` : ils attendaient la fin du repas de la tortue après 3 secondes écrites en dur. Or la durée du repas dépend du réglage `baseAnimationSpeed` (35 ms par image aujourd'hui) : à 160 ms, les trois échouaient alors que le jeu marche. Ils font maintenant tourner la partie jusqu'à la fin du repas (borne : 50 secondes), puis vérifient les mêmes points de vie qu'avant.
- `compte les secondes entières de jeu et les ennemis tués, par les facteurs des réglages` : même formule qu'avant, écrite dans une fonction commune ; la valeur attendue ne change pas.
- `chaque ennemi tué ajoute son facteur, et le score ne bouge pas dans la seconde` : il ajoutait un facteur à un score déjà arrondi, donc arrondissait deux fois. Avec un facteur de temps non entier (2,5 points par seconde), il échouait alors que le score est juste. Il calcule maintenant chaque score attendu par la formule entière du jeu : `arrondi(secondes entières × facteur de temps + ennemis tués × facteur par ennemi)`.

Avec les réglages actuels, les nouvelles attentes donnent les mêmes nombres qu'avant ; elles tiennent aussi sous les sept réglages que le relecteur avait changés pour les faire tomber.

## Éléments cités

- ADR-0001@a9351fc4 — la décision de l'agent sur la manière d'écrire ces tests : valeurs tirées des réglages, hasard et temps maîtrisés, bugs connus nommés sans être affirmés.
- T-0007@313761de — la tâche qui a écrit les tests de `player.js`.
- B-0017@02f7d27a — le besoin que sert ce travail : la logique de jeu qui ne dessine pas est testée, module par module.

## Où regarder

- Le changement des cinq tests, poussé juste après cette demande, depuis la version d'avant : https://github.com/theodubus/turtle_survival/compare/d8fad2ba0c1611a15c5cf7387539bf3891c43806...ccr-17973c53-1o1xkm (le fichier `tests/player.test.js` : vérifier que chaque test garde ce qu'il vérifiait, et que seule la façon d'attendre la fin du repas et de calculer le score change).
- La version d'avant, poussée : [tests/player.test.js](https://github.com/theodubus/turtle_survival/blob/d8fad2ba0c1611a15c5cf7387539bf3891c43806/tests/player.test.js).
- La décision ADR-0001 : [ADR-0001](https://github.com/theodubus/turtle_survival/blob/d8fad2ba0c1611a15c5cf7387539bf3891c43806/memory/decisions/ADR-0001-les-tests-de-la-logique-de-jeu-tirent-leurs-valeur.md).

## Options

- **Valider** : les cinq tests corrigés restent. Effort : nul. Risque : faible, les nombres attendus sont les mêmes aujourd'hui. Réversible : un commit rétablit l'ancienne version.
- **Refuser** : l'agent rétablit les cinq tests d'avant. Effort : un commit. Risque : ces tests casseront au premier réglage de `baseAnimationSpeed` ou du facteur de temps du score, et leur correction reviendra en demande. Réversible.

## Conséquences

Si tu valides : la pull request du lot part, sa CI passe, et l'agent la fusionne. Si tu refuses : l'agent rétablit les tests d'avant, et la pull request part avec eux. Sans réponse : le lot reste sur la branche de travail, sa pull request attend, et l'agent avance sur le lot suivant.

## Recommandation

Valider. Vérifié : les 63 tests passent ; les cinq tests corrigés passent aussi avec `baseAnimationSpeed` à 160 et un facteur de temps de 2,5 ou de 0,5, là où les anciens échouaient ; une erreur volontaire dans le calcul du score (l'arrondi à la seconde retiré) les fait toujours échouer. Supposé : aucun autre réglage futur ne les fait tomber.

## Réponses possibles

- `valider` — les cinq tests corrigés restent, et le lot se livre.
- `refuser` — l'agent rétablit les cinq tests d'avant, puis livre le lot.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
