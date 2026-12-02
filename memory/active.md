<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

B-0001, le premier bug de JA-0002, choisi par l'agent (D-0017@16d45f61) :
son comportement est mesuré dans Chromium et montré à l'humain
(J-2026-12-02-A). C-0010 fixe l'ordre : l'humain confirme le comportement,
puis juge si c'est un vrai bug ou un choix voulu ; la correction ne vient
qu'ensuite.

## Prochaines étapes

1. Attendre la réponse de l'humain sur B-0001 : comportement confirmé, vrai
   bug, et ce que fait le joystick ramené pile au centre.
2. S'il valide : une tâche, le correctif et son test de régression, qui
   échoue sur le commit d'avant ; il satisfait aussi la dernière case de
   B-0018, puis JA-0001.
3. Les autres bugs de JA-0002, un par un, de la même façon (C-0010).
