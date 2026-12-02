<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

B-0028 (D-0036), avant B-0015 (D-0037) puis B-0025 : les planches de
`sources/planches/`, une à une selon C-0014@ff8d2779 ; les sprites tirés
de jeux existants restent (F-0007). Les planches 1 (goombas) et 4
(tempête de goombas) sont faites.

L-0018, en cours : la planche 8, la chenille (D-0049, D-0050).
T-0035 : la recette `sources/planches/wiggler.json`, quatorze animations
dans le cadre `wiggler` (J-2026-12-02-BO). T-0036 et T-0037 : la chenille
assemblée de profil et dans les huit directions (J-2026-12-02-BP),
refaite selon D-0051 (J-2026-12-02-BS) : les rangées C et D sont une pose
enroulée (anneaux `bd`, `bd`, `b`, `b`), donc la chenille droite prend
les rangées `d` et `g` des blocs B ; la tête plus près ; l'onde proposée.
Les cinq GIF montrés sont dans `sources/apercus/wiggler/`.

## Prochaines étapes

1. Le jugement de l'humain sur `4-chenille-profil-refaite.gif` et
   `5-chenille-huit-directions-refaite.gif` : ce qu'il garde (directions,
   écarts, onde), ou ce qu'il faut encore changer.
2. Puis ce qu'il garde se verse dans `assets/` par la recette, un test à
   l'octet ; les écarts gardés des assemblages s'écrivent là où le jeu les
   retrouvera, un test les lit.
3. La revue du lot, sa pull request, sa fusion ; puis la planche suivante,
   l'aperçu réaffiché (C-0015@45082cb7).
4. B-0015, puis les fonctionnalités de JA-0003, puis JA-0004.
