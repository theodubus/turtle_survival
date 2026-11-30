<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

JA-0001. Le lot L-0002 est clos (J-2026-11-30-W) : le jeu se teste sous
vitest et jsdom, le test de fumée joue cinq secondes dans Chromium, et
l'adaptateur les fait lancer par le socle et par la CI. La pull request
#8 porte le lot ; l'agent la fusionne, sa CI verte (C-0004@fa1a07ae,
C-0009@7c7ee770).

## Prochaines étapes

1. Fusionner la #8, suivre les workflows de la branche par défaut,
   supprimer les branches de l'agent contenues (`socle prune-branches`).
2. Le prochain lot de JA-0001 : découper B-0017 (la logique de jeu
   indépendante de l'affichage, testée) ; B-0018 attend le rejeu d'un
   premier correctif.
3. B-0019, B-0020 et B-0021 attendent la mise à jour du socle qui les
   corrige.
