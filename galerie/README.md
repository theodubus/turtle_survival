# La galerie des animations

Les versions finales : chaque animation de `assets/`, que l'humain a validée, en mouvement.
Une direction que le jeu retourne, parce qu'une décision le dit, est montrée retournée, comme il
le fera. Le rythme est celui de la galerie : 100 ms par frame, sauf celui des aperçus validés
ou du jeu quand il le fixe.

Refaite depuis `assets/` par `python3 outils/galerie.py` ; un test dit quand elle n'est plus à jour.
Les [scènes](../scenes/README.md) montrent ces animations qui s'enchaînent, comme le jeu les jouera.

- [La tortue](#la-tortue)
- [Les ennemis d'origine](#les-ennemis-dorigine)
- [La nourriture et le fantôme](#la-nourriture-et-le-fantôme)
- [Les goombas](#les-goombas)
- [Le koopa](#le-koopa)
- [Le magikoopa](#le-magikoopa)
- [Le wiggler](#le-wiggler)
- [Les blocs](#les-blocs)
- [Les images fixes](#les-images-fixes)

## La tortue

### `boule`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 6 frames chacune

![boule](boule.gif)

### `eat_food`

19 frames

![eat_food](eat_food.gif)

### `player`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 17 frames chacune

![player](player.gif)

### `player_death`

20 frames

![player_death](player_death.gif)

### `player_fantome`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 4 frames chacune

![player_fantome](player_fantome.gif)

### `player_up`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 6 frames chacune

![player_up](player_up.gif)

## Les ennemis d'origine

### `enemy`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![enemy](enemy.gif)

### `enemy_green`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![enemy_green](enemy_green.gif)

## La nourriture et le fantôme

### `fantome`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 4 frames chacune

![fantome](fantome.gif)

### `food`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![food](food.gif)

## Les goombas

### `bouffee`

6 frames

![bouffee](bouffee.gif)

### `goomba`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![goomba](goomba.gif)

### `goomba_cage`

4 états stockés (cassee, fermee, libre, tordue), 14 frames chacun

![goomba_cage](goomba_cage.gif)

### `goomba_face`

3 états stockés (entrouverte, fermee, ouverte), 3 frames chacun

![goomba_face](goomba_face.gif)

### `goomba_fache`

1 frame

![goomba_fache](goomba_fache.gif)

### `goomba_feu`

6 frames

![goomba_feu](goomba_feu.gif)

### `goomba_feu_bascule`

6 frames

![goomba_feu_bascule](goomba_feu_bascule.gif)

### `goomba_feu_envol`

3 frames

![goomba_feu_envol](goomba_feu_envol.gif)

### `goomba_feu_monte`

6 frames

![goomba_feu_monte](goomba_feu_monte.gif)

### `goomba_feu_renverse`

6 frames

![goomba_feu_renverse](goomba_feu_renverse.gif)

### `goomba_feu_tombe`

6 frames

![goomba_feu_tombe](goomba_feu_tombe.gif)

### `goomba_tempete`

6 frames

![goomba_tempete](goomba_tempete.gif)

### `goomba_trois_quarts`

8 frames

![goomba_trois_quarts](goomba_trois_quarts.gif)

### `goomba_trois_quarts_immobile`

1 frame

![goomba_trois_quarts_immobile](goomba_trois_quarts_immobile.gif)

## Le koopa

### `koopa_bleu`

5 directions stockées (h, hd, d, b, bd), 8 frames chacune ; hg, g, bg retournées par le jeu (ADR-0008, D-0078)

![koopa_bleu](koopa_bleu.gif)

### `koopa_bleu_carapace`

12 frames

![koopa_bleu_carapace](koopa_bleu_carapace.gif)

### `koopa_bleu_carapace_vite`

6 frames

![koopa_bleu_carapace_vite](koopa_bleu_carapace_vite.gif)

### `koopa_bleu_rentre`

5 directions stockées (h, hd, d, b, bd), 5 frames chacune ; hg, g, bg retournées par le jeu (ADR-0008, D-0078)

![koopa_bleu_rentre](koopa_bleu_rentre.gif)

### `koopa_rouge`

5 directions stockées (h, hd, d, b, bd), 8 frames chacune ; hg, g, bg retournées par le jeu (ADR-0008, D-0078)

![koopa_rouge](koopa_rouge.gif)

### `koopa_rouge_carapace`

12 frames

![koopa_rouge_carapace](koopa_rouge_carapace.gif)

### `koopa_rouge_carapace_vite`

6 frames

![koopa_rouge_carapace_vite](koopa_rouge_carapace_vite.gif)

### `koopa_rouge_rentre`

5 directions stockées (h, hd, d, b, bd), 5 frames chacune ; hg, g, bg retournées par le jeu (ADR-0008, D-0078)

![koopa_rouge_rentre](koopa_rouge_rentre.gif)

### `koopa_vert`

5 directions stockées (h, hd, d, b, bd), 8 frames chacune ; hg, g, bg retournées par le jeu (ADR-0008, D-0078)

![koopa_vert](koopa_vert.gif)

### `koopa_vert_carapace`

12 frames

![koopa_vert_carapace](koopa_vert_carapace.gif)

### `koopa_vert_carapace_vite`

6 frames

![koopa_vert_carapace_vite](koopa_vert_carapace_vite.gif)

### `koopa_vert_rentre`

5 directions stockées (h, hd, d, b, bd), 5 frames chacune ; hg, g, bg retournées par le jeu (ADR-0008, D-0078)

![koopa_vert_rentre](koopa_vert_rentre.gif)

## Le magikoopa

### `boule_de_feu`

10 frames

![boule_de_feu](boule_de_feu.gif)

### `formes_magiques`

24 frames

![formes_magiques](formes_magiques.gif)

### `magikoopa`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![magikoopa](magikoopa.gif)

### `magikoopa_attaque_feu`

8 directions stockées : hg, h, hd, g, d, b, bd de 19 frames ; bg de 12 frames

![magikoopa_attaque_feu](magikoopa_attaque_feu.gif)

### `magikoopa_attaque_magie`

8 directions stockées : hg, h, hd, g, d, b, bd de 18 frames ; bg de 13 frames

![magikoopa_attaque_magie](magikoopa_attaque_magie.gif)

### `magikoopa_monte_balai`

5 directions stockées (h, hd, g, b, bd), 16 frames chacune ; hg, d, bg retournées par le jeu (ADR-0008)

![magikoopa_monte_balai](magikoopa_monte_balai.gif)

### `magikoopa_vol`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 3 frames chacune

![magikoopa_vol](magikoopa_vol.gif)

### `magikoopa_vol_arret`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 1 frame chacune

![magikoopa_vol_arret](magikoopa_vol_arret.gif)

## Le wiggler

### `wiggler_anneau_1`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_anneau_1](wiggler_anneau_1.gif)

### `wiggler_anneau_2`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_anneau_2](wiggler_anneau_2.gif)

### `wiggler_anneau_3`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_anneau_3](wiggler_anneau_3.gif)

### `wiggler_anneau_4`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_anneau_4](wiggler_anneau_4.gif)

### `wiggler_anneau_colere_1`

1 direction stockée (g), 8 frames chacune

![wiggler_anneau_colere_1](wiggler_anneau_colere_1.gif)

### `wiggler_anneau_colere_2`

1 direction stockée (g), 8 frames chacune

![wiggler_anneau_colere_2](wiggler_anneau_colere_2.gif)

### `wiggler_anneau_colere_3`

1 direction stockée (g), 8 frames chacune

![wiggler_anneau_colere_3](wiggler_anneau_colere_3.gif)

### `wiggler_anneau_colere_4`

1 direction stockée (g), 8 frames chacune

![wiggler_anneau_colere_4](wiggler_anneau_colere_4.gif)

### `wiggler_anneau_rouge_1`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_anneau_rouge_1](wiggler_anneau_rouge_1.gif)

### `wiggler_anneau_rouge_2`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_anneau_rouge_2](wiggler_anneau_rouge_2.gif)

### `wiggler_anneau_rouge_3`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_anneau_rouge_3](wiggler_anneau_rouge_3.gif)

### `wiggler_anneau_rouge_4`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_anneau_rouge_4](wiggler_anneau_rouge_4.gif)

### `wiggler_colere`

5 états stockés (anneau1, anneau2, anneau3, anneau4, tete), 8 frames chacun

![wiggler_colere](wiggler_colere.gif)

### `wiggler_profil`

5 états stockés (anneau1, anneau2, anneau3, anneau4, tete), 8 frames chacun

![wiggler_profil](wiggler_profil.gif)

### `wiggler_profil_colere`

5 états stockés (anneau1, anneau2, anneau3, anneau4, tete), 16 frames chacun

![wiggler_profil_colere](wiggler_profil_colere.gif)

### `wiggler_profil_pose`

5 états stockés (anneau1, anneau2, anneau3, anneau4, tete), 1 frame chacun

![wiggler_profil_pose](wiggler_profil_pose.gif)

### `wiggler_tete`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_tete](wiggler_tete.gif)

### `wiggler_tete_colere`

1 direction stockée (g), 8 frames chacune

![wiggler_tete_colere](wiggler_tete_colere.gif)

### `wiggler_tete_rouge`

8 directions stockées (hg, h, hd, g, d, bg, b, bd), 8 frames chacune

![wiggler_tete_rouge](wiggler_tete_rouge.gif)

## Les blocs

### `bloc_brique_gros`

1 frame

![bloc_brique_gros](bloc_brique_gros.gif)

### `bloc_brique_gros_casse`

39 frames

![bloc_brique_gros_casse](bloc_brique_gros_casse.gif)

### `bloc_brique_gros_eclat`

1 frame

![bloc_brique_gros_eclat](bloc_brique_gros_eclat.gif)

### `bloc_brique_gros_morceau`

1 frame

![bloc_brique_gros_morceau](bloc_brique_gros_morceau.gif)

### `bloc_brique_gros_sans_herbe`

1 frame

![bloc_brique_gros_sans_herbe](bloc_brique_gros_sans_herbe.gif)

### `bloc_brique_gros_sans_herbe_casse`

39 frames

![bloc_brique_gros_sans_herbe_casse](bloc_brique_gros_sans_herbe_casse.gif)

### `bloc_brique_petit`

1 frame

![bloc_brique_petit](bloc_brique_petit.gif)

### `bloc_brique_petit_casse`

32 frames

![bloc_brique_petit_casse](bloc_brique_petit_casse.gif)

### `bloc_brique_petit_eclat`

1 frame

![bloc_brique_petit_eclat](bloc_brique_petit_eclat.gif)

### `bloc_brique_petit_morceau`

1 frame

![bloc_brique_petit_morceau](bloc_brique_petit_morceau.gif)

### `bloc_question`

1 frame

![bloc_question](bloc_question.gif)

### `bloc_question_active`

10 frames

![bloc_question_active](bloc_question_active.gif)

### `bloc_vide`

1 frame

![bloc_vide](bloc_vide.gif)

## Les images fixes

### `ground.jpeg`

<img src="../assets/ground.jpeg" alt="ground.jpeg" width="200">

### `star.png`

<img src="../assets/star.png" alt="star.png" width="200">

### `stone.jpeg`

<img src="../assets/stone.jpeg" alt="stone.jpeg" width="200">
