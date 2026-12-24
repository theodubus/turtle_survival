<!-- socle: couche=backlog zone=publique -->
# T-0074 — Le coup de poing du Bowser classique, ses pieds posés : chaque image où la planche la met, le pied d'appui tenu en b et bd, à revalider

> statut : fait · origine : D-0155 · besoin : B-0028 · lu : backlog@fab3c76c · ref : D-0165

L'humain, sur 07 de la planche 9 (D-0155) : « b et bd ont leurs pieds qui se deplacent pendant le coup, je viens de voir c'est aussi le cas pour bowser classique il faut tout me refaire
valider ». 05 de la planche 11 était validé (D-0140, D-0149) ; il ne l'est plus.

La cause : la recette d'aperçu découpe les rangées du coup à un pas de 112 à 117 px, et Bowser semblait avancer ; chaque image avait donc été calée sur la précédente, au mieux de leur
superposition, ce qui tenait le corps en place et faisait glisser les pieds. La planche range en fait tout le coup (`b016_01` à `b016_48`) sur une grille exacte de 115 × 81 px : dans son pas, chaque
image a la place qu'elle a dans le jeu d'origine (`sur_la_grille`, `sources/apercus/bowser-overworld/apercus.py`). En b et bd, où il ne fait pas de pas, les deux pieds y glissent encore ensemble : le pied
qui le porte est tenu en place (`APPUIS`).

Fait (J-2026-12-23-S) : l'aperçu 05, la recette `sources/planches/bowser-overworld.json` et `assets/bowser` ; aucune autre animation ne change. Attend que l'humain le revoie.

## Fait quand

- [x] glissé et sur place, dans les huit directions, chaque image du coup est où la planche la met, et en b et bd le pied d'appui ne bouge pas ; deux tests le vérifient, sur la table du jeu
- [x] l'humain l'a revu et dit s'il le garde : « Ok pour les coups de poing bowser classique » (D-0165)
