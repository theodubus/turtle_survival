<!-- socle: couche=backlog zone=publique -->
# B-0004 — Le premier projecteur garde son délai à chaque passage en mode fantôme

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : ce commit

Dans `game.js` (lignes 20 et 97), l'heure du prochain projecteur
(`nextProjecteur`) n'est jamais remise à zéro en sortant du mode fantôme.
Au premier passage, un projecteur apparaît après environ 2 secondes ; aux
passages suivants, l'heure gardée est déjà passée et le premier projecteur
apparaît aussitôt, sans ce délai.

Constat de lecture du code, non reproduit en partie.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] à chaque passage en mode fantôme, le premier projecteur apparaît après le même délai qu'au premier passage
