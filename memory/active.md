<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

JA-0001, lot L-0002 : T-0002, T-0003 et T-0004 faits. L'humain a validé
D-0013 et supprimé l'adaptateur ; l'installeur, relancé une fois, a posé
l'adaptateur qui suit les tests, et la CI de GitHub reçoit Node, `npm ci`
et Chromium (J-2026-11-30-U). La pull request #8 attend sa CI.

## Prochaines étapes

1. La CI de la pull request #8 verte, avec vitest et le test de fumée :
   clore B-0014 et le lot L-0002 dans un dernier commit (chantier actif,
   journal, coût du lot, suite du projet), attendre sa CI, puis fusionner
   la #8 (C-0004@fa1a07ae, C-0009@7c7ee770) et suivre les workflows de la
   branche par défaut.
2. B-0018 reste ouvert sur un critère : un correctif rejoué par vitest
   sur le commit d'avant, que montrera le premier correctif du jeu.
3. Puis le prochain lot de JA-0001 : découper B-0017 (la logique de jeu
   testée).
