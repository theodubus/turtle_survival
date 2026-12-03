<!-- socle: couche=backlog zone=publique -->
# T-0047 — La marche du koopa en trois couleurs extraite de la planche 2

> statut : fait · origine : J-2026-12-03-AL · besoin : B-0028 · lu : backlog@b0020b08 · ref : J-2026-12-03-AO

Ce que l'humain veut de la planche 2 (D-0076@3cab9ef6) : « koopa qui
marche (pour les 3 couleurs) ». La planche,
`sources/planches/koopa-troopa.png` (729 × 375), dessine le koopa en
vert, en rouge et en bleu ; ses directions et ses frames sont à mesurer
sur elle. Une recette par l'outil (ADR-0002@033b2f58) les extrait, une
animation par couleur, dans un cadre commun avec celles de la planche 5
(T-0048), calées par leur appui (ADR-0004@b5a4e860), pour qu'elles
s'enchaînent (T-0049). Le protocole est celui de C-0014@ff8d2779 :
l'animation en mouvement montrée à l'humain, rien dans `assets/` avant sa
validation.

## Fait quand

- [x] un test montre que la recette donne la marche du koopa dans chacune des trois couleurs, dans les directions de la planche, de la taille du cadre commun, et qu'aucune cellule ne coupe un sprite
- [x] l'humain a vu les marches en mouvement et dit lesquelles garder, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/`, et un test montre que la recette les redonne à l'octet
