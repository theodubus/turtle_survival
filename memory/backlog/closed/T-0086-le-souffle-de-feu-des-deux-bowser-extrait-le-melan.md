<!-- socle: couche=backlog zone=publique -->
# T-0086 — Le souffle de feu des deux Bowser extrait : le mélange 5, joué par son nom dans les huit directions, le 1 gardé à côté

> statut : fait · origine : J-2026-12-25-E · besoin : B-0028 · lu : backlog@886fbe64 · ref : D-0187

L'humain retient le mélange 5 pour les deux Bowser, et ne veut pas jeter le 1 (D-0177). À extraire dans `assets/`, comme du matériel prêt : le jeu ne s'en sert pas encore (C-0023@cd2e5885).

Pour s'y prendre :

- la source est `sources/apercus/flammes/variantes.py` : `melange(5, qui)` et `melange(1, qui)`, et ce qu'ils changent au réglage du vrai jeu ; `jet` dit où est chaque boule ;
- une flamme n'est pas une suite d'images : trois dessins de boule, recolorés par étapes, que l'on tourne, agrandit et efface. Extraire les boules recolorées et une table de réglages, joués par un code du jeu, est une piste ; dérouler des images toutes faites en est une autre. L'agent tranche en ADR, dans l'esprit d'ADR-0009@4b740578 ;
- chaque souffle part de la gueule (`GUEULE`, et `ASPIRE` pour l'aspiration, dans `sources/apercus/dark-bowser-combat/flammes.py`), dans les huit directions ; vers le haut, il passe derrière Bowser (`DERRIERE`) ;
- aucune boule ne naît quand la gueule se referme ; au duel, les boules des deux jets se posent par âge, les plus vieilles derrière (J-2026-12-25-B) ;
- la page des flammes suit (C-0022@803b3c10, C-0021@ef0ae50d) : le 5, choisi, n'y est plus à choisir ; le 1 y reste, en attente d'un usage (B-0046). Si ses GIF sont refaits, choisir la palette sur les images entières : 11 et 12 y ont perdu le rouge des yeux de Dark Bowser (J-2026-12-25-C).

Extrait le 25 décembre (J-2026-12-25-H) ; l'humain a jugé 15 à 17 (D-0180) :

- « Sur la 17 dark bowser commence a cracher avant » : `extraites.py` le joue à 80 ms par pose, la gueule ouverte à 1 280 ms, et Bowser au rythme d'`assets/bowser`, à 1 420 ms vers la droite. Lui donner les durées du classique, direction par direction ; 16 aussi ;
- les cheveux et le nez de Dark Bowser : T-0090, à faire d'abord, ses frames servant ici.

Il n'a rien repris des flammes elles-mêmes, sans dire qu'elles vont : le lui demander sur la page refaite, avec les trois flammes à comparer (T-0089).

Le rythme est corrigé (J-2026-12-25-O) : sur 18 et 19, Dark Bowser a celui de Bowser dans `assets/bowser`, direction par direction. Il attend que l'humain juge 17 à 19 (T-0092).

Le 25 décembre, l'humain a gardé l'entre-deux à la place du jet nourri (D-0182) : T-0094 l'extrait, T-0093 corrige Dark Bowser. Sa dernière case attend qu'il juge le tout.

Le 26 décembre, la page est refaite avec ses réponses (J-2026-12-26-C) : les flammes extraites sont 13 et 14. Il n'en a encore rien dit (D-0184) : le lui demander avec la page.

Le même jour, il répond sur la page (D-0185) : le trait noir derrière la corne (T-0097), la première boule de 11 (T-0098), et Dark Bowser sur ses pieds, à montrer aussi (T-0099). Il n'a toujours rien dit de 13 et 14 : le lui redemander.

Le 27 décembre (D-0186), il n'a « normalement […] plus rien à en dire », et veut un dernier check de la page. 13 et 14 y ont changé : le feu y part au même instant dans les huit directions (T-0100).

Le 27 décembre, il valide la page (D-0187, J-2026-12-27-B).

## Fait quand

- [x] le mélange 5 de Bowser et celui de Dark Bowser se jouent par leur nom, dans les huit directions, et un test vérifie que leurs boules ont les places, les tailles et les couleurs de l'aperçu choisi
- [x] le mélange 1 est extrait à côté, sous son propre nom, et un test le vérifie de même
- [x] un aperçu fait depuis `assets/` est montré à l'humain, qui l'a validé (C-0014@ff8d2779)
