<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

B-0028 (D-0036), avant B-0015 (D-0037) puis B-0025 : les planches de
`sources/planches/`, une à une selon C-0014@ff8d2779 ; les sprites tirés
de jeux existants restent (F-0007). Les planches 1, 4 et 8 sont faites.

L-0022, les planches 3 et 6 (D-0058) : le magikoopa qui marche et vole en
huit directions (T-0042), et ses attaques au feu et aux formes magiques,
dans les directions `bd` et `g` que dessinent les planches (T-0043). La
recette `sources/planches/magikoopa.json` les extrait ; les aperçus,
dans `sources/apercus/magikoopa/`, sont montrés à l'humain
(J-2026-12-03-K). Rien n'est dans `assets/` avant sa validation.

## Prochaines étapes

1. La réponse de l'humain sur les aperçus : ce qu'il garde, l'ordre des
   frames des attaques ; puis le stockage des deux directions d'une
   attaque, de nombres de frames différents, les tests, le versement
   dans `assets/`.
2. S'il le demande, les frames des attaques dans les autres directions :
   une tâche à part.
3. La planche suivante, l'aperçu réaffiché (C-0015@45082cb7) ; puis
   B-0015, les fonctionnalités de JA-0003, et JA-0004.
