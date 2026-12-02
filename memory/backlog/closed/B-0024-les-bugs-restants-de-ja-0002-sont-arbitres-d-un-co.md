<!-- socle: couche=backlog zone=publique -->
# B-0024 — Les bugs restants de JA-0002 sont arbitrés d'un coup par l'humain

> statut : fait · origine : J-2026-12-02-F · lu : backlog@4edea5e7 · ref : ce commit

L'humain veut arbitrer tous les bugs restants d'un coup, puis laisser
l'agent enchaîner les corrections, regroupées quand les bugs sont proches
(C-0011@6fe2d7d9, qui organise C-0010@7d58e1e5 par vagues). Restent à arbitrer :
B-0002, B-0004, B-0005, B-0006, B-0007, B-0008, B-0009, B-0010, B-0011 et
B-0012 ; B-0003 est jugé vrai bug (D-0020@2a93a8c7), mais sa question de
conception reste ouverte : pendant un glisser hors du canvas, la tortue
suit-elle la souris dehors (la recommandation de l'agent), ou garde-t-elle
la direction du bord, comme aujourd'hui (J-2026-12-02-E).

## Satisfait quand

- [x] chaque bug restant de JA-0002 est jugé par l'humain, vrai bug ou choix voulu, et ses questions de conception sont tranchées
- [x] chaque vrai bug a sa tâche de correction, et les bugs proches sont regroupés en lots
