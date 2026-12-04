<!-- socle: couche=backlog zone=publique -->
# T-0058 — Les blocs de la planche 7 extraits : le gros et le petit bloc de brique avec leurs débris, le bloc « ? » et sa version marron

> statut : fait · origine : J-2026-12-04-V · besoin : B-0028 · lu : backlog@67b88430 · ref : ce commit

Ce que l'humain veut de la planche 7 (D-0094@f8e3c77c) : « le gros bloc
de brique (+ ses débris), le petit bloc de brique (+ ses débris) et le bloc
"?" Et ses versions marron », et « les frames de ces éléments ». La
planche, `sources/planches/blocks.png` (547 × 709), dessine des sprites
épars sur un fond uni. Sous « Overworld <Bowser Only> », le petit bloc de
brique (34 × 46) et ses deux débris, un éclat (14 × 14) et un morceau
(24 × 30) ; le gros bloc (64 × 83, de l'herbe à son pied) et les siens
(16 × 16 et 24 × 32). Sous « Overworld », le bloc « ? » (22 × 30) ; sous
chaque bloc de la rangée, sa version vide, marron : celle du « ? » garde
ses quatre boulons, que les autres n'ont pas. Une seule frame marron, la
sienne. Une recette par
l'outil (ADR-0002@033b2f58) les extrait, une animation d'une frame par
élément. Le protocole est celui de C-0014@ff8d2779 : rien dans `assets/`
avant la validation de l'humain.

## Fait quand

- [x] un test montre que la recette donne les huit éléments à leur taille sur la planche, et qu'aucune cellule ne coupe un sprite
- [x] l'humain a vu les éléments et dit lesquels garder, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/` et dans la galerie, et un test montre que la recette les redonne à l'octet
