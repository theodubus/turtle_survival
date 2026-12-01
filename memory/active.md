<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

L-0005 livré (J-2026-12-01-I) : `tests/canvas.test.js`, la suite compte
190 tests ; B-0017 est satisfait. La chaîne programmée s'arrête
(J-2026-12-01-J) : la passation, en prompt à copier, est le dernier commit
de la pull request, que l'agent fusionne, sa CI verte (C-0009@7c7ee770).

## Prochaines étapes

1. Avec l'humain : choisir le premier bug de JA-0002 (B-0001 à B-0012) à
   corriger ; l'agent le réexplique, ils le reconfirment, l'humain valide
   (C-0001@4df9d44b). Rien n'est prêt avant.
2. Ce premier correctif, rejoué par vitest sur le commit d'avant, satisfait
   la dernière case de B-0018, puis JA-0001.
