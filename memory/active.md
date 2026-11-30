<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

B-0022 : la mise à jour du socle que l'humain a demandée (J-2026-11-30-Z),
sur la branche `claude/dreamy-bardeen-1531sd`. L'installeur a recopié le
moteur ; dix fichiers protégés changent, à faire approuver par une
demande poussée seule, puis commités avec la mémoire. Cette pull request,
l'agent ne la fusionne pas (J-2026-11-30-Z).

## Prochaines étapes

1. La demande des fichiers protégés poussée seule, puis les fichiers, le
   test de fumée ramené à la forme habituelle de Playwright, et B-0019,
   B-0020, B-0021 fermés s'ils sont vus corrigés ; la pull request
   ouverte.
2. La réponse de l'humain consignée mot pour mot et poussée, la porte
   `python3 .socle/socle ci` lancée, sa durée donnée ; B-0022 fermé.
3. Seulement après la fusion : le prochain lot de JA-0001, B-0017 à
   découper (la logique de jeu indépendante de l'affichage, testée) ;
   B-0018 attend le rejeu d'un premier correctif.
