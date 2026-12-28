<!-- socle: couche=demandes zone=publique -->
# D-0189 — Ajouter les deux souffles de feu de Dark Bowser à trois tests qui comptent et comparent ses animations

> date : 2026-12-27

## Décision demandée

Accepter que trois tests automatiques, qui connaissent la liste exacte des animations de Dark Bowser, y comptent aussi ses deux souffles de feu.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** Les animations validées entrent dans `assets/`, le dossier des images du jeu, où chacune se joue par son nom. Le 27 décembre 2026, tu as validé la planche 9, Dark Bowser, et la page des flammes. Ses dix-sept animations y sont depuis le soir même, et les flammes y étaient déjà. Il manquait
Dark Bowser qui crache du feu : son corps et les flammes, au même rythme.

**La question.** C'est fait : deux animations de plus, une sur ses jambes, une en flottant. Elles rejouent des images qu'il avait déjà, aux durées des aperçus que tu as validés. Mais trois tests disent « dix-sept animations, celles-là et pas d'autres ». Une règle du projet interdit à l'agent
de changer ce qu'un test attend sans ton accord écrit.

**Les tests à changer** :

```text
1. a les seize animations que l’humain a validées, une par aperçu, et la marche recolorée (D-0187, D-0155)
2. %s, jouée par son nom, redonne image par image l’aperçu validé
3. la page des animations de Bowser les joue toutes, l’une après l’autre, sans se figer
```

- Le premier a la liste des animations : elle gagne `souffle_de_feu` et `souffle_de_feu_en_flottant`, et leurs aperçus, 17 et 14 de la page des flammes.
- Le deuxième compare chaque animation à son GIF. Il laisse les deux souffles de côté, parce que le feu y passe devant Dark Bowser ; deux tests nouveaux les comparent à leurs GIF, image par image, dans les huit directions.
- Le troisième ouvre la page qui joue les animations, et y compte celles de Dark Bowser : dix-neuf au lieu de dix-sept.

Rien n'est retiré : les dix-sept autres sont vérifiées comme avant.

Une chose à savoir : dans l'aperçu 17, sur ses jambes, il crachait 80 millièmes de seconde avant Bowser. Dans `assets/`, il reste debout ce temps-là de plus avant de se cabrer, et les deux crachent ensemble. Le geste lui-même ne change pas.

## Éléments cités

- D-0187@40ba6953 — ta réponse du 27 décembre, qui valide la page des flammes et la planche 9.
- D-0155@d102df81 — ta réponse du 23 décembre, qui a dit parfaite la marche recolorée de Dark Bowser.
- ADR-0013@d1b7db33 — la décision de l'agent sur ces deux animations : leurs noms, leurs durées, et pourquoi la pose debout dure un peu plus.

## Où regarder

- Les deux aperçus que ces animations suivent : 14 et 17 de [la page des flammes](../../sources/apercus/flammes/README.md).
- Le détail du choix : [la décision de l'agent](../decisions/ADR-0013-dark-bowser-crache-au-rythme-du-classique-deux-sou.md).

## Options

- **Changer les trois tests** (la recommandation). Effort : aucun de plus, c'est prêt. Risque faible : le jeu ne se sert pas encore de ces animations. Réversible.
- **Ne pas ajouter ces animations.** Effort : quelques minutes pour les retirer. Aucun risque, réversible : les flammes et les cris restent dans `assets/`, mais il faudrait accorder leurs rythmes le jour où Dark Bowser crachera en jeu.

## Conséquences

- Si tu valides : la pull request qui les porte est fusionnée, et Dark Bowser peut cracher par son nom.
- Si tu refuses : les deux animations sont retirées, et les trois tests restent comme avant.
- Sans réponse : la pull request attend, sa vérification automatique rouge à cause de ces trois tests. L'extraction des planches 12 et 10 peut commencer sans elle.

## Recommandation

Valider.

Vérifié : toute la suite de tests passe avec ces changements ; les tests nouveaux échouent sur six erreurs glissées exprès ; l'aperçu 14, refait depuis `assets/`, est identique au tien, à l'octet.

Supposé : que tu préfères les deux Bowser qui crachent ensemble à l'instant exact de l'aperçu 17, puisque c'est ce que tu avais demandé le 25 décembre.

## Réponses possibles

- `valider` — les trois tests changent, et la pull request est fusionnée.
- `refuser` — les deux animations sont retirées, les tests restent.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
