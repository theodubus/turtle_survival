<!-- socle: couche=demandes zone=publique -->
# D-0212 — Remplacer l'adaptateur protégé pour mesurer chaque semaine, par des tests par mutation, la force des tests du jeu, et sortir les tests d'images de la vérification rapide

> date : 2026-12-29

## Décision demandée

Approuver deux fichiers protégés, aux empreintes ci-dessous. Une empreinte est la signature d'un texte : un caractère changé, et ton accord ne vaut plus. Le premier est l'adaptateur du projet : il lancerait les tests par mutation, et sortirait les tests d'images de la vérification rapide. Le second est nouveau : il lance la mutation chaque semaine sur GitHub.

## Contexte

**Le projet.** Turtle Survival est ton jeu de survie pour navigateur, en JavaScript, publié sur GitHub Pages. Un agent y travaille avec le socle, l'outil installé dans le dépôt. Le socle lance les tests à la fin de chaque tour de l'agent et avant chaque envoi sur GitHub. GitHub les relance ensuite sur chaque pull request.

**Le chantier.** Avant d'ajouter des fonctionnalités au jeu, on veut savoir si ses tests verraient une erreur. Le 2 décembre 2026, tu as retenu pour cela les tests par mutation, une fois tes animations faites. Le 28 décembre, tu as accepté de les préparer sans attendre, après la mise à jour du socle, faite depuis. L'outil s'appelle Stryker. Il est installé et réglé, et il a mesuré les onze fichiers de la logique du jeu. Reste à le brancher sur le socle, puis à fixer combien d'erreurs les tests de chaque fichier ont le droit de manquer.

**La question.** Ce branchement se fait dans l'adaptateur, `.socle/adapter.toml` : le fichier qui dit au socle comment lancer les tests. Il est protégé, l'agent ne le change qu'avec ton accord écrit. Pour ne te le faire lire qu'une fois, cette demande y joint un second choix, sur les tests d'images.

**Premier choix : la mutation, chaque semaine.** Stryker abîme exprès une copie du jeu, un détail à la fois : un `+` devient `-`, un `<` devient `<=`. Puis il relance les tests. Chaque version abîmée est un mutant. Si un test échoue, le mutant est tué : tout va bien. Si aucun n'échoue, il survit : une vraie erreur au même endroit passerait inaperçue. La mesure du 29 décembre :

| Fichier | Mutants | Tués | Survivants | Jamais couverts |
| --- | --- | --- | --- | --- |
| `elements.js` | 1 063 | 657 | 403 | 3 |
| `player.js` | 364 | 124 | 228 | 12 |
| `input.js` | 266 | 220 | 46 | 0 |
| `joystick.js` | 230 | 169 | 58 | 0 |
| `game.js` | 228 | 140 | 80 | 8 |
| `menu.js` | 221 | 47 | 87 | 87 |
| `projecteur.js` | 196 | 130 | 63 | 3 |
| `pause.js` | 178 | 77 | 80 | 21 |
| `utils.js` | 157 | 109 | 8 | 40 |
| `world.js` | 70 | 11 | 42 | 17 |
| `canvas.js` | 65 | 15 | 50 | 0 |
| **Les onze** | **3 038** | **1 699** | **1 145** | **191** |

*Jamais couverts* : aucun test ne passe par cette ligne. Ils comptent comme des survivants. Trente-neuf des tués le sont par le temps : le jeu abîmé tourne en rond ou traîne, ce qui se voit. Trois mutants de `joystick.js` ne se chargent pas : ils ne sont ni tués, ni survivants.

En clair : les tests voient 56 % de ces erreurs, et en manquent 1 336. Les 66 % que l'agent t'avait donnés d'abord étaient trop hauts : seize tests ne tenaient qu'à la suite d'autres tests, ce qui faussait la mesure ; c'est corrigé. Le clavier et la souris (`input.js`) sont les mieux tenus, à 83 %. Le décor (`world.js`), le menu (`menu.js`), l'affichage du score (`canvas.js`) et la tortue (`player.js`) le sont le moins, entre 16 et 34 %. Un survivant n'est pas toujours un manque : parfois, le changement ne modifie rien qu'un joueur verrait.

Le second fichier est un workflow, un travail que GitHub lance seul. Il referait cette mesure chaque nuit du lundi au mardi, vers 3 h 23 à Paris l'hiver, et à la demande. Chaque fichier du jeu reçoit un plafond : le nombre de mutants que ses tests manquent aujourd'hui. Ce plafond ne peut ensuite que baisser : en relever un demande ton accord. Si du code nouveau arrive sans vrai test, le plafond est dépassé, et le workflow ouvre un ticket (une « issue ») sur le dépôt. C'est son seul droit d'écriture, et l'agent s'en occupe. Un plafond dépassé ne bloque aucun envoi. Le dépôt est public : ces minutes de GitHub sont gratuites. Le workflow s'arrête de lui-même au bout de 5 h 50 ; ici, la mesure entière a pris 1 h 16.

L'adaptateur désigne les fichiers à mesurer par une règle, pas par une liste : tous ceux du jeu, sauf les réglages (`settings.js`) et les trois fichiers d'animation, dont les tests relisent des images et prennent plusieurs secondes par mutant. Avec une liste, chaque fichier nouveau redemanderait ton accord, ou serait oublié sans que rien ne le dise. Avec la règle, il entre seul dans la mesure, et le socle refuse le travail de l'agent tant que ce fichier n'a pas son plafond. Une autre demande suffirait pour revenir à une liste.

**Second choix : les tests d'images hors de la vérification rapide.** Le projet a 695 tests. Les 252 du jeu prennent 4 secondes. Les 443 autres relisent les images du jeu, celles de tes personnages surtout ; avec eux, il en faut 53. L'agent les attend tous à chaque tour et avant chaque envoi, même s'il n'a touché aucune image. Avec l'adaptateur proposé, la vérification rapide ne lance que les 252. La vérification complète et GitHub lancent toujours les 695, et une pull request n'est verte qu'avec eux.

Ce qui change dans l'adaptateur, hors commentaires et titre :

```diff
 [capabilities.tests]
-command = "npx vitest run"
+command = "npx vitest run --project jeu"

 [capabilities.mutation]
-absent = "pas encore de Stryker (…)"
-replacement = "relecture du diff (…)"
+tool = "stryker"
+command = '''(efface l'ancien rapport) ;
+  npx stryker run --reporters json,clear-text'''
+modules = ["*.js"]
+modules_exclude = ["*.config.js", "settings.js",
+  "animations.js", "flammes.js", "jets.js"]
+has_code = '\bfunction\b|=>'
+parser = "stryker"

+[[steps]]
+name = "images"
+command = "npx vitest run --project images"
```

## Éléments cités

- B-0015@1e710c15 — le besoin : la mutation tourne sur la logique du jeu, chaque fichier sous son plafond.
- T-0127@9e915a46 — la tâche qui prépare Stryker et pose cette demande.
- T-0128@763e77ac — la tâche d'après ta réponse : poser l'adaptateur, mesurer les plafonds, lancer le workflow une fois.
- .socle/adapter.toml sha256:70d368b0078331fc
- .github/workflows/socle-mutation.yml sha256:f4115f6deea863c3

## Où regarder

- L'adaptateur proposé, posé tel quel si tu valides : https://github.com/theodubus/turtle_survival/blob/claude/eager-ramanujan-w90xdk/docs/adaptateur-propose.toml — vérifier les blocs `[capabilities.tests]`, `[capabilities.mutation]` et `[[steps]]`, ceux de l'extrait ci-dessus.
- L'adaptateur en place, pour comparer : https://github.com/theodubus/turtle_survival/blob/claude/eager-ramanujan-w90xdk/.socle/adapter.toml
- Le workflow proposé, posé tel quel si tu valides : https://github.com/theodubus/turtle_survival/blob/claude/eager-ramanujan-w90xdk/docs/workflow-propose.yml — vérifier l'horaire (`cron`, écrit en temps universel) et les droits (`permissions`).

## Options

- **Les deux** (recommandé, `valider`). Effort : aucun pour toi. Risque : un test d'images cassé se voit sur GitHub, quelques minutes après l'envoi, et non avant ; l'agent les lance donc lui-même quand il touche une image ou un fichier d'animation. Autre risque : GitHub endort un travail planifié après soixante jours sans activité sur le dépôt. La vérification des pull requests échoue alors, jusqu'à ce que tu le réactives d'un bouton, dans l'onglet Actions. Réversible, par une demande comme celle-ci.
- **La mutation seule** (`mutation-seule`). Effort : une seconde réponse, courte. Ton accord vaut pour un texte exact ; l'agent te présenterait donc un autre adaptateur, sans le bloc `images`. Risque : le même sommeil de GitHub ; l'agent continue d'attendre les 53 secondes. Réversible de même.
- **Rien** (`refuser`). Effort : aucun. Risque : la mutation ne se lance qu'à la main, et rien ne dit quand les tests faiblissent. Réversible à tout moment.

## Conséquences

- Si tu valides : l'agent relance l'installeur du socle, le programme qui y pose les fichiers : il remplace l'adaptateur et pose le workflow. L'agent vérifie les deux empreintes, retire les copies proposées et fixe les plafonds. Après la fusion de la pull request, il lance le workflow une fois sur GitHub, pour voir qu'il va au bout. Écrire les tests qui manquent est un travail à part, découpé ensuite, les plus hauts plafonds d'abord.
- Si tu réponds `mutation-seule` : rien n'est posé tout de suite ; l'agent t'envoie la demande réduite décrite plus haut.
- Si tu refuses : l'adaptateur reste tel quel, les copies proposées sont retirées. Stryker reste installé, à lancer à la main.
- Sans réponse : rien ne change, et l'agent travaille sur autre chose.

Dans tous les cas, le jeu publié ne change pas : le navigateur ne charge jamais Stryker. Sa licence, Apache 2.0, laisse ton projet sous la sienne, MIT. L'installation signale des failles de gravité modérée dans deux paquets dont Stryker se sert, `minimatch` et `qs`, sans correctif pour cette version. Elles ne concernent que la machine qui lance les tests, sur notre propre code.

## Recommandation

`valider`, les deux choix ensemble.

Vérifié, sur une copie jetable du dépôt :

- l'installeur donne ces deux fichiers protégés à approuver, et ces deux empreintes ; l'adaptateur en place retiré, il pose le nouveau à l'octet près ;
- la vérification complète lance les tests du jeu, ceux des images et une partie de cinq secondes dans un navigateur ; tous passent, et seul ton accord manque ;
- les 695 tests sont les mêmes, un à un, avant et après leur partage en deux groupes ;
- le socle lit la mesure et en tire un plafond par fichier, survivants et jamais couverts additionnés ;
- un fichier nouveau, ajouté pour l'essai, est aussitôt réclamé par le socle ;
- trois fichiers mesurés une seconde fois ont exactement les mêmes survivants.

Supposé : la mesure tient dans les 5 h 50 sur une machine de GitHub, qui a autant de processeurs que celle d'ici (quatre). Et l'installeur remplace l'adaptateur dès ton accord consigné : il l'annonce, mais l'essayer aurait demandé d'écrire une fausse réponse de toi.

## Réponses possibles

- `valider` — les deux choix : l'agent pose l'adaptateur proposé et le workflow.
- `mutation-seule` — la mutation oui, les tests d'images restent dans la vérification rapide : l'agent te renvoie une demande courte, avec cet adaptateur-là.
- `refuser` — l'adaptateur reste tel quel.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
