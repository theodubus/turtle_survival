<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

L-0003 (J-2026-12-01-B) attend D-0016 : l'humain valide les valeurs
attendues de cinq tests de `tests/player.test.js`, changées par la revue.
Leur correction reste dans l'arbre, non commitée, jusqu'à la réponse
(skill `socle-request`) ; une copie est sur la branche locale
`sauvegarde-L-0003` (commit:3fd60fd, non poussé), au cas où le conteneur
serait remplacé, elle se perdrait avec lui.

## Prochaines étapes

1. La réponse à D-0016 consignée (`socle answer --relayed`), puis la
   correction de `tests/player.test.js` commitée (ou les tests d'avant
   rétablis, sur un refus) ; L-0003 clos (`--usage`), sa pull request, sa
   CI, la fusion par l'agent (C-0009@7c7ee770).
2. Ensuite : L-0004, le second lot de B-0017 (T-0008 `elements.js`, T-0009
   `projecteur.js`, T-0010 `input.js`, `joystick.js`, `world.js`), sur les
   façons de faire d'ADR-0001 et l'aide `tests/partie.js`.
3. B-0018 attend le rejeu d'un premier correctif.
4. B-0023 attend l'humain : supprimer la branche fusionnée de la pull
   request #9.
