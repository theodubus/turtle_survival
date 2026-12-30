<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

La première fonctionnalité que l'humain a choisie : l'eau, puis Bowser et les Mario qui y nagent (B-0051, D-0207@3099694c). Tout l'aperçu est validé : les lacs et les nages (D-0225@7b3745a8), les rivières et la boule à pics (D-0228@4ab0c519). Relue et livrée avec ses tests (L-0046) ; rien n'est encore dans le jeu.

La nage de Mario s'appelle `nage` (D-0211@451d4d30), et ses trois tests sont validés (D-0213@661f1069).

B-0028 : les planches sont toutes extraites, et les animations suffisent à l'humain « pour le moment » (D-0206).

## Prochaines étapes

1. L-0048 : la cinquième version de la page est sur `proto/biomes` (J-2026-12-30-X). Retenus : le désert 3A, la neige 4A et 4D, la prairie 14C, la vase 1, le cactus 3, la glace 1 (D-0229@aa455fe4). Il choisit encore : le marécage et sa boue, la piqûre du cactus, les neiges et la glace, la forêt ; puis les arbres, le passage (7) et les rivières (8 à 12). La lande (6) se revoit plus tard. Ensuite, la spécification ; ses GIF validés vont alors dans la branche principale (C-0028@de354b41).
2. Sans l'attendre, l'eau plus légère : créée à l'avance, en arrière-plan (T-0137), ce qu'il a rappelé. Choisir aussi la hauteur de son cadre (J-2026-12-30-O).
3. L'entrée de l'eau dans le jeu se découpe (B-0051) ; dire à l'humain ce qui gagne à attendre son choix des biomes.
4. Le balayage de mutation du 5 janvier dira le compte d'`elements.js` depuis T-0134.
