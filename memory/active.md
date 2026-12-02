<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

JA-0002, les bugs du jeu corrigés, est clos (J-2026-12-02-AM) : L-0013,
son dernier lot, a fait T-0027 (B-0011, points f à h). Sa pull request
porte L-0013 et la clôture ; l'agent la fusionne, sa CI verte
(C-0009@7c7ee770), lue par ses check-runs (J-2026-12-02-AL).

C-0011@6fe2d7d9 reste en vigueur : le contrôle refuse sa levée par
D-0021@034da499, répondue `limiter` et non `valider`. Sa levée attend une
parole de l'humain.

## Prochaines étapes

1. L'humain lève C-0011@6fe2d7d9 par sa parole, consignée en séance ; la consigne
   passe alors `levée`, avec cette décision.
2. JA-0003, les nouvelles fonctionnalités : ses besoins se posent avec
   l'humain, B-0025 (le classement) compris. B-0015, la mutation par
   Stryker, se repose à lui d'abord (D-0019@2d15be56).
3. JA-0004 ensuite : B-0009, B-0026, B-0027.
