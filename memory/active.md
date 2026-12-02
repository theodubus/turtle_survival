<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

L'arbitrage de JA-0002 est fini (J-2026-12-02-M) : treize tâches de
correction, T-0015 à T-0027, en cinq lots, L-0009 à L-0013, enchaînés sans
revenir vers l'humain (C-0011@6fe2d7d9). Chaque correction garde les
coefficients et les formules (C-0013@45b73f9b). B-0009 et B-0026 attendent
JA-0004.

L-0009, les entrées, et L-0010, le mode fantôme, sont clos (J-2026-12-02-T,
J-2026-12-02-Y) : B-0002, B-0003, B-0004, B-0006, B-0007 et B-0008 sont
satisfaits.

L-0011, les minuteries et le nettoyage, est en cours, repris à la demande
de l'humain : T-0024 et T-0025 sont closes (J-2026-12-02-AA,
J-2026-12-02-AB) ; T-0023 est commitée (J-2026-12-02-Z), mais trois tests
d'avant y changent de mesure, sous D-0030, posée avant eux : la CI la
refuse jusqu'à la réponse de l'humain. B-0011 garde ses points f à h.

## Prochaines étapes

1. La réponse de l'humain à D-0030 : consignée, puis T-0023 close, B-0010
   et B-0012 satisfaits, L-0011 clos, sa pull request fusionnée par
   l'agent, sa CI verte (C-0009@7c7ee770). Refusée : T-0023 retirée du lot,
   le reste livré, une autre voie proposée.
2. Puis L-0012 (revu à froid), L-0013 ; JA-0002 se clôt avec le dernier, et
   C-0011@6fe2d7d9 se lève alors (D-0021@034da499).
3. B-0015 reste en réserve jusqu'avant JA-0003 (D-0019@2d15be56).
