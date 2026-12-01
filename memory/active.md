<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

L-0003 livré (J-2026-12-01-C), D-0016 validée : la pull request #10, sa CI,
puis la fusion par l'agent (C-0009@7c7ee770). La conversation de la session
dépasse le seuil de contexte des lots : après la fusion, elle passe la main.

## Prochaines étapes

1. La fusion de la pull request #10, puis la passation.
2. L-0004, le second lot de B-0017 (T-0008 `elements.js`, T-0009
   `projecteur.js`, T-0010 `input.js`, `joystick.js`, `world.js`), sur les
   façons de faire d'ADR-0001 et l'aide `tests/partie.js` (son étoile du
   mode fantôme, sans plafond). Ses tests reprennent la leçon de L-0003 :
   aucune durée ni arrondi supposés, une attente qui dépend d'un réglage
   tourne jusqu'à l'état attendu.
3. B-0018 attend le rejeu d'un premier correctif.
4. B-0023 attend l'humain : supprimer la branche fusionnée de la pull
   request #9.
