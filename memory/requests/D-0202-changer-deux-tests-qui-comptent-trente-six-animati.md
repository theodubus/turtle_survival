<!-- socle: couche=demandes zone=publique -->
# D-0202 — Changer deux tests qui comptent trente-six animations de Mario, pour y ajouter son crachat, que tu as validé

> date : 2026-12-28

## Décision demandée

Accepter que deux tests automatiques attendent trente-sept animations de Mario au lieu de trente-six : la trente-septième est son crachat, que tu as validé.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** Chaque animation que tu valides entre dans `assets/`, le dossier des images du jeu, où elle se joue par son nom. Le 28 décembre 2026, tu as validé trente-six animations de Mario, la dernière planche, et elles y sont. Son crachat, où il se vide de son eau, était encore à corriger ; tu l'as validé le même jour, puis toute la page. Il reste à le ranger avec les autres.

**La question.** Deux tests disent « trente-six, et le crachat attend ». Une fois le crachat rangé, ils seraient faux. Une règle du projet interdit à l'agent de changer ce qu'un test attend sans ton accord écrit, même quand le changement suit ce que tu viens de valider.

Les deux tests, et ce qui y change :

```text
1. a les trente-six animations que l’humain a validées, une par aperçu ; le crachat attend (D-0199)
   avant : trente-six noms, et l'aperçu 31, le crachat, mis à part
   après : les mêmes, plus « gros_crache », dans les huit directions ; mis à part, les aperçus 38, 39 et 40, la lance d'eau et les deux duels,
   qui ne sont pas des suites d'images
2. la page des animations de Bowser les joue toutes, l’une après l’autre, sans se figer
   avant : la liste de Mario a 36 animations ; après : 37
```

Le premier changera aussi de nom, puisque le crachat n'attend plus. Tout le reste de ces deux tests ne bouge pas, et le crachat gagne les vérifications des autres : joué par son nom, il doit redonner au pixel l'aperçu que tu as validé.

## Éléments cités

- T-0115@c2c30b0a — la tâche qui range le crachat dans `assets/` et vide la page de Mario.
- D-0200@735d12c3 — ta réponse du 28 décembre : les Mario qui crachent sont bons, et la première variante d'eau est gardée.
- D-0201@941696f7 — ta réponse du 28 décembre : la page de Mario est validée.
- D-0199@3cdd3019 — ta réponse du 28 décembre qui validait les trente-six autres animations, et que le premier test cite dans son nom.

## Où regarder

- Le premier test, sa liste de noms : [tests/mario.test.js](https://github.com/theodubus/turtle_survival/blob/73ca4bd09e80a8a61158d69494f293c1e7bf46c6/tests/mario.test.js#L29).
- Le second, la ligne qui compte les animations de Mario : [tests/fumee.spec.js](https://github.com/theodubus/turtle_survival/blob/73ca4bd09e80a8a61158d69494f293c1e7bf46c6/tests/fumee.spec.js#L114).

## Options

- **Changer les deux tests** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : ils restent aussi stricts, avec une animation de plus. Réversible : l'historique du dépôt garde tout.
- **Laisser les tests comme ils sont.** Aucun effort, aucun risque, réversible : le crachat validé reste alors hors du jeu, sur une branche à part.

## Conséquences

- Si tu valides : le crachat entre dans `assets/`, et la page de Mario se vide ; l'étape des animations est presque finie.
- Si tu refuses : le crachat ne se range pas, et les deux tests ne bougent pas.
- Sans réponse : le travail est prêt sur la branche de l'agent, mais ne peut pas être fusionné.

## Recommandation

Valider. Vérifié : ce sont les deux seuls tests qui comptent les animations de Mario. Supposé : rien.

## Réponses possibles

- `valider` — les deux tests changent comme ci-dessus, et le crachat entre dans le jeu.
- `refuser` — les tests restent, et le crachat aussi, sur sa branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
