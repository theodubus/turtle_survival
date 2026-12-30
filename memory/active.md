<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

La première fonctionnalité que l'humain a choisie : l'eau, puis Bowser et les Mario qui y nagent (B-0051, D-0207@3099694c). Tout l'aperçu est validé : les lacs et les nages (D-0225@7b3745a8), les rivières et la boule à pics (D-0228@4ab0c519). Rien n'est encore dans le jeu.

La nage de Mario s'appelle `nage` (D-0211@451d4d30), et ses trois tests sont validés (D-0213@661f1069).

B-0028 : les planches sont toutes extraites, et les animations suffisent à l'humain « pour le moment » (D-0206).

## Prochaines étapes

1. L-0046 : la revue adversariale unique de l'eau (C-0032@a69cf124), sa cinquième passe, est en cours ; ses vérifications sont dans `tests/`. Restent ses bloquants, les treize GIF et leur page, puis la livraison par une pull request.
2. L-0048, mené en même temps par un sous-agent : la page des biomes et des bouts d'une rivière (T-0135, T-0136), sur `proto/biomes`, que l'humain juge.
3. L'eau plus légère : créée à l'avance, en arrière-plan (T-0137), ce que l'humain a rappelé.
4. L'entrée de l'eau dans le jeu se découpe (B-0051) ; dire à l'humain ce qui gagne à attendre son choix des biomes.
5. Le balayage de mutation du 5 janvier dira le compte d'`elements.js` depuis T-0134.
