<!-- socle: couche=demandes zone=publique -->
# D-0188 — Vider les pages des aperçus validés, la planche 9 et les flammes, en changeant les quatre tests qui l'empêchent

> date : 2026-12-27

## Décision demandée

Accepter que quatre tests automatiques, qui exigent que les pages de Dark Bowser et des flammes montrent tous leurs aperçus, les laissent sortir de ces pages maintenant que tu les as validés.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque animation est une suite de petites images.

**Le chantier.** Chaque planche a une page d'aperçus, des GIF numérotés, que tu regardes et valides avant qu'ils entrent dans `assets/`, le dossier des images du jeu. Le 12 décembre 2026, tu as demandé qu'un aperçu validé reste dans le dépôt mais sorte de sa page, pour qu'elle ne garde que ce qui est peut-être à retravailler. C'est fait pour le Bowser classique. Le 27 décembre, tu as validé la planche 9, Dark Bowser, et la page des flammes. Les animations de Dark Bowser sont depuis dans `assets/`.

**La question.** Ces deux pages devraient donc se vider, et quatre tests l'interdisent. Ils datent du temps où tu les jugeais, et voulais y voir tous les aperçus. Une règle du projet interdit à l'agent de changer ce qu'un test attend sans ton accord écrit.

Aucun GIF n'est supprimé. Les sections de chaque page, avec leurs GIF et leurs notes, passent telles quelles dans un fichier `explications.md`, à côté, vers lequel la page renvoie, comme pour le Bowser classique.

**Les tests à changer.** Ils vérifieront la même chose sur `explications.md`, et que la page, elle, ne montre plus rien de validé :

```text
1. la page de la planche 9 montre chacun de ses aperçus, une fois, dans l’ordre
2. le Bowser classique qui crache du feu est en référence sous 09 et 16 : ses images du jeu, aux mêmes instants qu’eux (D-0167)
3. la page des flammes montre toutes ses variantes, puis tous les aperçus du vrai jeu (C-0025)
4. la page montre tous les aperçus du dossier, et aucun qui n’y soit pas (C-0025)
```

Du deuxième, seule la dernière ligne change, celle qui lit la page. Le quatrième lit la page des flammes du vrai jeu, que celle des flammes reprend à la fin.

## Éléments cités

- C-0022@803b3c10 — ta consigne du 12 décembre : un aperçu validé reste dans le dépôt, mais sort de la page.
- C-0025@2df96e2e — ta consigne du 23 décembre : la page qu'on te donne montre tous les aperçus de la planche, jusqu'à ce que tu la valides.
- D-0187@40ba6953 — ta réponse du 27 décembre, qui valide la page des flammes et la planche 9.
- D-0167@2d7409df — tes retours du 24 décembre, dont le Bowser classique à montrer à côté de Dark Bowser pour comparer.

## Où regarder

- Les deux pages à vider : [Dark Bowser](../../sources/apercus/dark-bowser/README.md) et [les flammes](../../sources/apercus/flammes/README.md).
- Ce que cela donnera : [la page du Bowser classique](../../sources/apercus/bowser-overworld/README.md), déjà vidée, et son lien vers les explications.

## Options

- **Vider les pages** (la recommandation). Effort : une demi-heure de l'agent au plus. Risque faible : les aperçus se retrouvent un lien plus loin. Réversible.
- **Laisser ces deux pages comme elles sont.** Aucun effort, aucun risque, réversible : elles continuent de montrer des aperçus déjà validés, contre ta consigne du 12 décembre.

## Conséquences

- Si tu valides : les quatre tests changent, et les deux pages se vident.
- Si tu refuses : rien ne change, et l'agent note que ta consigne ne vaut pas pour ces deux pages.
- Sans réponse : les pages restent pleines. Rien d'autre n'attend.

## Recommandation

Valider : c'est ta consigne, et seuls ces tests empêchent de la suivre.

Vérifié : ce sont les seuls tests qui lisent ces trois pages.

Supposé : que valider « la page des flammes » valait aussi pour les flammes du vrai jeu, qu'elle montre à la fin.

## Réponses possibles

- `valider` — les quatre tests changent, et les pages se vident.
- `refuser` — les pages restent comme elles sont.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
