# Les scènes

Les animations de `assets/` qui s'enchaînent, comme le jeu les jouera : chaque scène pose les
frames validées par leur appui, les déplace, et retourne celles que le jeu retourne ; elle ne
dessine que le sol et les ombres. Les animations seules sont dans la [galerie](../galerie/README.md).

Refaites depuis `assets/` par `python3 outils/scenes.py` ; un test dit quand elles ne sont plus à jour.

## La cage des goombas

La cage fermée, que les goombas poussent, se tord, casse, puis cède ; libres, ils se dispersent, chacun dans sa direction.

![La cage des goombas](cage.gif)

Animations : `goomba`, `goomba_cage`.

## Le magikoopa

Il marche, s'arrête et attaque au feu un goomba qui approche ; touché, le goomba s'enflamme, décolle en parabole et s'écrase en bouffée ; le magikoopa monte sur son balai et s'envole, en changeant plusieurs fois de direction.

![Le magikoopa](magikoopa.gif)

Animations : `bouffee`, `boule_de_feu`, `goomba`, `goomba_feu`, `goomba_feu_envol`, `goomba_feu_monte`, `goomba_feu_tombe`, `magikoopa`, `magikoopa_attaque_feu`, `magikoopa_monte_balai`, `magikoopa_vol`.

## La chenille

Assemblée comme le jeu la posera (ADR-0007) : elle se promène, s'énerve (elle s'arrête, clignote, saute de rage), puis repart en colère, plus vite.

![La chenille](chenille.gif)

Animations : `wiggler_anneau_1`, `wiggler_anneau_2`, `wiggler_anneau_3`, `wiggler_anneau_4`, `wiggler_anneau_rouge_1`, `wiggler_anneau_rouge_2`, `wiggler_anneau_rouge_3`, `wiggler_anneau_rouge_4`, `wiggler_tete`, `wiggler_tete_rouge`.

## Le koopa

Il marche, rentre dans sa carapace, qui tourne puis file et rebondit contre les goombas qui s'approchent, chacun disparaissant dans une bouffée.

![Le koopa](koopa.gif)

Animations : `bouffee`, `goomba`, `koopa_vert`, `koopa_vert_carapace`, `koopa_vert_carapace_vite`, `koopa_vert_rentre`.
