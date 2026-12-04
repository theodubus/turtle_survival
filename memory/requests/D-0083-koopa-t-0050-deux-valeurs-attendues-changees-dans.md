<!-- socle: couche=demandes zone=publique -->
# D-0083 — Koopa (T-0050) : deux valeurs attendues changées dans tests/planches.test.js, le test des chaussures qui rentrent et la liste du premier test du koopa — oui ?

> date : 2026-12-04 · forme : séance · sujet : tests/planches.test.js

## Question posée

Deux tests de tests/planches.test.js, dont la valeur attendue change avec la rentrée du koopa (T-0050) ; un « oui » suffit :
1. « quand il plonge (D-0080) : de face et de dos, ses yeux étirés sont au milieu ; de dos, ce sont ses chaussures qu’on voit rentrer, sans peau jaune » — en h et hd, sous la ligne 30, les pixels des chaussures qu'on voit aux frames 3 et 4 : avant, exactement ceux de la marche à la même place ; après, ceux de la marche 2 pixels plus haut à la frame 3 et 4 pixels plus haut à la frame 4, la dernière ligne (le sol) étant celle de la carapace.
2. « la recette donne la marche en trois couleurs, cinq directions de 8 frames, la rentrée en bd de 5 frames et la carapace de 12, dans le cadre koopa », si la rentrée est validée — la rentrée de chaque couleur : avant, 5 frames (bd seulement) ; après, 25 (h, hd, d, bd, b, 5 chacune) ; et l'ordre des 12 animations attendues : les trois koopa_*_rentre passent en fin de liste, l'outil rangeant les animations créées après les autres. Le reste du test ne bouge pas.
