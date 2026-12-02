<!-- socle: couche=backlog zone=publique -->
# B-0010 — Aucun ennemi n'apparaît pendant la pause

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : ce commit

Dans `elements.js` (ligne 87), une vague d'ennemis est programmée par une
suite de `setTimeout`, un ennemi toutes les 0,1 seconde, sur plusieurs
secondes (jusqu'à 28 secondes en mode fantôme). Ces minuteries continuent
pendant la pause : des ennemis apparaissent alors que le jeu est arrêté, et
la partie reprend avec eux déjà placés.

Constat de lecture du code, non reproduit en partie.

La cinquième correction de B-0012 touche les mêmes minuteries : elles
s'intègrent ensemble.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] aucun ennemi n'apparaît pendant que le jeu est en pause, et la vague reprend où elle en était à la reprise
