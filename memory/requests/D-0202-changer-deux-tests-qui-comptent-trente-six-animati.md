<!-- socle: couche=demandes zone=publique -->
# D-0202 — Changer deux tests qui comptent trente-six animations de Mario, pour y ajouter ses deux crachats, que tu as validés

> date : 2026-12-28

## Décision demandée

Accepter que deux tests automatiques attendent trente-huit animations de Mario au lieu de trente-six : les deux de plus sont ses crachats, le jet et la lance d'eau, que tu as validés.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** Chaque animation que tu valides entre dans `assets/`, le dossier des images du jeu, où elle se joue par son nom. Le 28 décembre 2026, tu as validé trente-six animations de Mario, la dernière planche, et elles y sont. Ses deux crachats, l'aperçu 31, où il se vide de son eau, et l'aperçu 38, la lance d'eau, étaient encore à corriger ou à choisir ; tu les as validés le même jour, puis toute la page. Il reste à les ranger avec les autres.

**La question.** Deux tests disent « trente-six, et le crachat attend ». Une fois les deux crachats rangés, ils seraient faux. Une règle du projet interdit à l'agent de changer ce qu'un test attend sans ton accord écrit, même quand le changement suit ce que tu viens de valider.

Les deux tests, et ce qui y change :

```text
1. a les trente-six animations que l’humain a validées, une par aperçu ; le crachat attend (D-0199)
   avant : trente-six noms ; l'aperçu 31 est mis à part
   après : les mêmes, plus « gros_crache » et « crache_lance », dans les huit directions ; les aperçus 39 et 40, les deux duels,
   sont mis à part : ce sont des scènes, pas des animations de Mario
2. la page des animations de Bowser les joue toutes, l’une après l’autre, sans se figer
   avant : la liste de Mario a 36 animations ; après : 38
```

Le premier changera aussi de nom, puisque le crachat n'attend plus. Tout le reste de ces deux tests ne bouge pas, et les deux crachats gagnent les vérifications des autres : joués par leur nom, ils doivent redonner l'aperçu que tu as validé. « crache_lance » est Mario seul ; l'eau de la lance, le jeu la calcule à chaque instant, comme le feu de Bowser.

## Éléments cités

- T-0115@c2c30b0a — la tâche qui range le crachat dans `assets/` et vide la page de Mario.
- T-0125@e22f8bc2 — la tâche qui met la lance d'eau dans le jeu, calculée comme le feu.
- D-0200@735d12c3 — ta réponse du 28 décembre : les Mario qui crachent sont bons, et la première variante d'eau est gardée.
- D-0201@941696f7 — ta réponse du 28 décembre : la page de Mario est validée.
- D-0199@3cdd3019 — ta réponse du 28 décembre qui validait les trente-six autres animations, et que le premier test cite dans son nom.

## Où regarder

- Le premier test, sa liste de noms : [tests/mario.test.js](https://github.com/theodubus/turtle_survival/blob/73ca4bd09e80a8a61158d69494f293c1e7bf46c6/tests/mario.test.js#L29).
- Le second, la ligne qui compte les animations de Mario : [tests/fumee.spec.js](https://github.com/theodubus/turtle_survival/blob/73ca4bd09e80a8a61158d69494f293c1e7bf46c6/tests/fumee.spec.js#L114).

## Options

- **Changer les deux tests** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : ils restent aussi stricts, avec deux animations de plus. Réversible : l'historique du dépôt garde tout.
- **Laisser les tests comme ils sont.** Aucun effort, aucun risque, réversible : les crachats validés restent alors hors du jeu, sur une branche à part.

## Conséquences

- Si tu valides : les deux crachats entrent dans `assets/`, et la page de Mario se vide ; l'étape des animations est presque finie.
- Si tu refuses : les crachats ne se rangent pas, et les deux tests ne bougent pas.
- Sans réponse : le travail est prêt sur la branche de l'agent, mais ne peut pas être fusionné.

## Recommandation

Valider. Vérifié : ce sont les deux seuls tests qui comptent les animations de Mario. Supposé : rien.

## Réponses possibles

- `valider` — les deux tests changent comme ci-dessus, et les deux crachats entrent dans le jeu.
- `refuser` — les tests restent, et les crachats aussi, sur leur branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
