<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

JA-0001. Le lot L-0002 est clos (J-2026-11-30-W) : le jeu se teste sous
vitest et jsdom, le test de fumée joue cinq secondes dans Chromium, et
l'adaptateur les fait lancer par le socle et par la CI. La pull request
#8 porte le lot ; l'agent la fusionne, sa CI verte (C-0004@fa1a07ae,
C-0009@7c7ee770). Après la fusion, aucun lot ne s'enchaîne : passation
manuelle, reprise par « reprends » (D-0014@455cc9dc).

## Prochaines étapes

1. La session qui reprend : retirer la passation, puis attendre la mise à
   jour du socle (B-0022, bloqué), que l'humain demandera ; la mener comme
   celle du 30 novembre (J-2026-11-30-I), et fermer B-0019, B-0020 et
   B-0021 si leurs critères tiennent.
2. Seulement après : le prochain lot de JA-0001, B-0017 à découper (la
   logique de jeu indépendante de l'affichage, testée) ; B-0018 attend le
   rejeu d'un premier correctif.
