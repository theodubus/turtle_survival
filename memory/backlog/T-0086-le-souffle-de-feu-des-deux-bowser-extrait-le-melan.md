<!-- socle: couche=backlog zone=publique -->
# T-0086 — Le souffle de feu des deux Bowser extrait : le mélange 5, joué par son nom dans les huit directions, le 1 gardé à côté

> statut : bloqué · origine : J-2026-12-25-E · besoin : B-0028 · lu : backlog@886fbe64

L'humain retient le mélange 5 pour les deux Bowser, et ne veut pas jeter le 1 (D-0177). À extraire dans `assets/`, comme du matériel prêt : le jeu ne s'en sert pas encore (C-0023@cd2e5885).

Pour s'y prendre :

- la source est `sources/apercus/flammes/variantes.py` : `melange(5, qui)` et `melange(1, qui)`, et ce qu'ils changent au réglage du vrai jeu ; `jet` dit où est chaque boule ;
- une flamme n'est pas une suite d'images : trois dessins de boule, recolorés par étapes, que l'on tourne, agrandit et efface. Extraire les boules recolorées et une table de réglages, joués par un code du jeu, est une piste ; dérouler des images toutes faites en est une autre. L'agent tranche en ADR, dans l'esprit d'ADR-0009@4b740578 ;
- chaque souffle part de la gueule (`GUEULE`, et `ASPIRE` pour l'aspiration, dans `sources/apercus/dark-bowser-combat/flammes.py`), dans les huit directions ; vers le haut, il passe derrière Bowser (`DERRIERE`) ;
- aucune boule ne naît quand la gueule se referme ; au duel, les boules des deux jets se posent par âge, les plus vieilles derrière (J-2026-12-25-B) ;
- la page des flammes suit (C-0022@803b3c10, C-0021@ef0ae50d) : le 5, choisi, n'y est plus à choisir ; le 1 y reste, en attente d'un usage (B-0046). Si ses GIF sont refaits, choisir la palette sur les images entières : 11 et 12 y ont perdu le rouge des yeux de Dark Bowser (J-2026-12-25-C).

Extrait le 25 décembre (J-2026-12-25-H) ; il attend que l'humain juge 15 à 17 (T-0088).

## Fait quand

- [x] le mélange 5 de Bowser et celui de Dark Bowser se jouent par leur nom, dans les huit directions, et un test vérifie que leurs boules ont les places, les tailles et les couleurs de l'aperçu choisi
- [x] le mélange 1 est extrait à côté, sous son propre nom, et un test le vérifie de même
- [ ] un aperçu fait depuis `assets/` est montré à l'humain, qui l'a validé (C-0014@ff8d2779)
