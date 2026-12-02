<!-- socle: couche=backlog zone=publique -->
# B-0015 — La mutation par Stryker mesure la force des tests

> statut : ouvert · origine : J-2026-11-30-C · lu : backlog@09598492 · réserve : à reconsidérer quand les tests couvriront la logique de jeu (décision de l'humain, J-2026-11-30-C) ; condition atteinte, B-0017 satisfait : la question revient à l'humain · trié : L-0006

La mutation modifie le code exprès (un `+` en `-`, un `<` en `<=`) et
vérifie qu'un test au moins échoue : un mutant qui survit montre du code
qu'aucun test ne vérifie vraiment. L'adaptateur du projet la déclare
absente, faute de tests. L'adaptateur JavaScript maintenu par le socle
l'emploie par Stryker, avec un balayage hebdomadaire. L'humain a demandé de
la garder hors de JA-0001, en réserve, jusqu'à ce que les tests couvrent la
logique de jeu.

## Satisfait quand

- [ ] un balayage de mutation tourne sur la logique de jeu, et ses mutants survivants sont tenus sous un plafond par module
