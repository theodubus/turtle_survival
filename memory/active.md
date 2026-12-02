<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

L'arbitrage de JA-0002 est fini (J-2026-12-02-M) : treize tâches de
correction, T-0015 à T-0027, en cinq lots, L-0009 à L-0013, enchaînés sans
revenir vers l'humain (C-0011@6fe2d7d9). Chaque correction garde les
coefficients et les formules (C-0013@45b73f9b). B-0009 et B-0026 attendent
JA-0004.

L-0009, les entrées, L-0010, le mode fantôme, et L-0011, les minuteries et
le nettoyage, sont clos (J-2026-12-02-T, J-2026-12-02-Y, J-2026-12-02-AD) :
B-0002, B-0003, B-0004, B-0006, B-0007, B-0008, B-0010 et B-0012 sont
satisfaits ; B-0011 garde ses points f à h. La pull request #19, qui
portait L-0011, est fusionnée.

L-0012, le redimensionnement, est en cours dans la session programmée
(J-2026-12-02-AF) : T-0026 est faite et close (J-2026-12-02-AG), sa revue
à froid reste à faire, par un relecteur sans contexte (le lot dépasse
150 lignes de code et de tests).

## Prochaines étapes

1. La revue de L-0012, puis sa pull request, que l'agent fusionne, sa CI
   verte (C-0009@7c7ee770) ; B-0005 se clôt avec le lot. Puis L-0013, la
   page et le README (T-0027, B-0011 f à h). JA-0002 se clôt avec le
   dernier, et C-0011@6fe2d7d9 se lève alors (D-0021@034da499).
2. B-0015 reste en réserve jusqu'avant JA-0003 (D-0019@2d15be56).
