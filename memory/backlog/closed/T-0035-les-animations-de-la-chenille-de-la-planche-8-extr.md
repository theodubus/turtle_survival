<!-- socle: couche=backlog zone=publique -->
# T-0035 — Les animations de la chenille de la planche 8 extraites par une recette, montrées à l'humain

> statut : fait · origine : J-2026-12-02-BN · besoin : B-0028 · lu : backlog@b0020b08 · ref : ce commit

Ce que l'humain veut de la planche 8, `sources/planches/wiggler.png` :
« fais tout ce que tu arrives à faire, je jugerai en fonction des
résultats » (D-0050). Ses zones (J-2026-12-02-BM) : A, la tête dans huit
directions, et la tête rouge ; B1 à B4, les anneaux du corps dans huit
directions, et une rangée rouge chacun ; C, la chenille en colère de
profil, en 8 et en 16 frames ; D, la chenille calme de profil. Une
recette, sources/planches/wiggler.json (à créer), les extrait par l'outil
(ADR-0002), avec des directions ou des états selon l'animation
(ADR-0003), calées par un appui commun là où elles s'assemblent
(ADR-0004). Rien n'entre dans `assets/` avant que l'humain l'ait vu et
gardé (C-0014@ff8d2779).

## Fait quand

- [x] un test montre que la recette donne les animations de la planche 8, leur nombre de frames et leurs noms, de même taille dans chaque animation, et qu'aucune cellule ne coupe un sprite
- [x] l'humain a vu les animations en mouvement et dit lesquelles garder, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames gardées sont dans `assets/`, et un test montre que la recette les redonne à l'octet
