# Les doublons des aperçus de la planche 11

Faits par `doublons.py` (D-0119, D-0123, T-0066) : les frames de la planche qu'une case d'un
aperçu redit d'une autre case, du même aperçu ou d'un autre, validés compris. Une frame est
redite **au pixel** (la même image), **presque** (au moins 90% de leurs pixels pleins
pareils, au meilleur décalage de 1 px), ou en **miroir**. Ne comptent ni les frames
créées, ni la pose debout et la respiration, que beaucoup d'actions partagent pour en partir ou y
revenir, ni les raccords que 06 et 08 empruntent à d'autres actions. Les mesures sont dans
`doublons.json`.

Sous chaque paire, une image : en haut, les frames redites de la première case ; en dessous,
sous chacune, la frame de la seconde case qui la redit, avec son nom dans la recette
(`rangée#frame`) ; quand elle n'est redite que presque, une troisième rangée marque en magenta
les pixels qui diffèrent (deux frames de même taille seulement). La part dit combien des frames
de chaque case l'autre redit.

## En mouvement : les doublons complets

![21 est le début de 10 : les mêmes images, puis 10 continue](a-21-dans-10.gif)

![36 a deux versions du même rugissement (au ralenti) ; en magenta, les pixels qui changent](b-36-deux-versions.gif)

![Dans 10, la case de gauche est la fin de celle de droite](c-rit-dans-10.gif)

## Ce que retirer change aux animations validées

Décidé le 23 décembre 2026 (D-0143, C-0024) : rien ne se retire. Chaque animation garde son nom et se joue ;
à l'extraction, une même image ne se stockera qu'une fois. Le tableau dit ce que retirer aurait changé.

Retirer, c'est ne plus montrer ni extraire deux fois la même chose : l'aperçu ou la case part, les images de la
planche restent. Aucune autre animation ne change d'une image, sinon de numéro.

| À retirer ? | Ses rangées de la planche | Qui d'autre les joue, et ne change pas |
| --- | --- | --- |
| [21](../21-avale-une-boule.gif) (validé, D-0121) | `b039_02`, `b039_03` | [10](../10-rit.gif) (validé, D-0122) |
| [36](../36-rugit-bras-ecartes.gif) (validé, D-0138), ses deux cases `b055` | `b055_01`, `b055_02` | aucune ; 36 garde les deux mêmes en `b102` |

## Tout ce qui se redit

### [10](../10-rit.gif) — Rit, de face : porte les mains à son visage, glousse derrière, puis rit la tête renversée, gueule grande ouverte ; à droite, mange d'abord un champignon et serre les poings (validé, D-0122)

**10 · rit** et **10 · mange un champignon, puis rit** (01.png) : 47 frames redites (47 pixel) ; 100% des 47 frames de la première, 72% des 79 de la seconde.

![10 et 10](01.png)

### [10](../10-rit.gif) — Rit, de face : porte les mains à son visage, glousse derrière, puis rit la tête renversée, gueule grande ouverte ; à droite, mange d'abord un champignon et serre les poings (validé, D-0122) ; [21](../21-avale-une-boule.gif) — Tient un champignon contre lui, le porte à sa bouche et l'avale (de face) ; le début de la case de droite de 10 (validé, D-0121)

**10 · mange un champignon, puis rit** et **21 · b039_02 b039_03** (02.png) : 37 frames redites (36 pixel, 1 presque) ; 47% des 79 frames de la première, 100% des 26 de la seconde.

![10 et 21](02.png)

**10 · rit** et **21 · b039_02 b039_03** (03.png) : 5 frames redites (4 pixel, 1 presque) ; 11% des 47 frames de la première, 19% des 26 de la seconde.

![10 et 21](03.png)

### [36](../36-rugit-bras-ecartes.gif) — Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte (validé, D-0138)

**36 · h · b055_01** et **36 · h · b102_01** (04.png) : 4 frames redites (4 presque) ; 100% des 4 frames de la première, 100% des 4 de la seconde.

![36 et 36](04.png)

**36 · b · b055_02** et **36 · b · b102_02** (05.png) : 4 frames redites (4 presque) ; 100% des 4 frames de la première, 100% des 4 de la seconde.

![36 et 36](05.png)

### [17](../17-se-releve.gif) — Étendu à plat ventre, se relève (de face, deux versions) (validé, D-0119)

**17 · b175_01 b175_02** et **17 · b166_01 b169_01** (06.png) : 21 frames redites (20 pixel, 1 presque) ; 38% des 56 frames de la première, 62% des 64 de la seconde.

![17 et 17](06.png)

### [07](../07-saute.gif) — S'accroupit, saute bras levés, retombe accroupi, fléchit plusieurs fois sur ses jambes, puis se redresse, huit directions (validé, D-0114) ; [32](../32-saute-sur-place.gif) — De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi (validé, D-0121)

**07 · b** et **32 · b176_01** (07.png) : 10 frames redites (10 presque) ; 50% des 20 frames de la première, 36% des 33 de la seconde.

![07 et 32](07.png)

### [07 bis](../07bis-saute-plus-longtemps.gif) — Le même saut, huit directions, plus longtemps en l'air : l'envol et le haut du saut tenus, Bowser soulevé par l'aperçu (validé, D-0135) ; [32](../32-saute-sur-place.gif) — De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi (validé, D-0121)

**07 bis · b** et **32 · b176_01** (08.png) : 10 frames redites (10 presque) ; 50% des 20 frames de la première, 36% des 33 de la seconde.

![07 bis et 32](08.png)

### [33](../33-blesse.gif) — Blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main (validé, D-0121)

**33 · tourne la tête** et **33 · ouvre la main** (09.png) : 4 frames redites (2 pixel, 2 presque) ; 50% des 8 frames de la première, 33% des 9 de la seconde.

![33 et 33](09.png)

**33 · se redresse** et **33 · regarde** (10.png) : 8 frames redites (2 pixel, 6 presque) ; 47% des 17 frames de la première, 3% des 31 de la seconde.

![33 et 33](10.png)

**33 · se redresse** et **33 · tourne la tête** (11.png) : 8 frames redites (8 presque) ; 47% des 17 frames de la première, 12% des 8 de la seconde.

![33 et 33](11.png)

**33 · se redresse** et **33 · ouvre la main** (12.png) : 8 frames redites (8 presque) ; 47% des 17 frames de la première, 11% des 9 de la seconde.

![33 et 33](12.png)

**33 · regarde** et **33 · tourne la tête** (13.png) : 1 frame redite (1 presque) ; 3% des 31 frames de la première, 12% des 8 de la seconde.

![33 et 33](13.png)

**33 · regarde** et **33 · ouvre la main** (14.png) : 1 frame redite (1 presque) ; 3% des 31 frames de la première, 11% des 9 de la seconde.

![33 et 33](14.png)

### [14](../14-boule-a-pics.gif) — Roulé en boule à pics, roule sur lui-même, sept séries (validé, D-0114)

**14 · b073_01** et **14 · b073_10** (15.png) : 2 frames redites (2 pixel) ; 33% des 6 frames de la première, 6% des 18 de la seconde.

![14 et 14](15.png)

**14 · b073_01** et **14 · b073_11** (16.png) : 2 frames redites (2 pixel) ; 33% des 6 frames de la première, 11% des 9 de la seconde.

![14 et 14](16.png)

**14 · b073_01** et **14 · b073_12** (17.png) : 2 frames redites (2 pixel) ; 33% des 6 frames de la première, 6% des 18 de la seconde.

![14 et 14](17.png)

**14 · b073_10** et **14 · b073_11** (18.png) : 1 frame redite (1 pixel) ; 6% des 18 frames de la première, 11% des 9 de la seconde.

![14 et 14](18.png)

**14 · b073_11** et **14 · b073_12** (19.png) : 1 frame redite (1 pixel) ; 11% des 9 frames de la première, 6% des 18 de la seconde.

![14 et 14](19.png)

### [22](../22-avale-une-carapace.gif) — Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face) (validé, D-0135) ; [38](../38-etale-se-redresse-et-boude.gif) — Étalé par terre, de face, se soulève et se redresse assis, les poings au sol, détourne longuement la tête, puis revient de face (validé, D-0138)

**22 · b143_02 b143_03 b143_04** et **38 · b151_01, 19 à 27** (20.png) : 5 frames redites (2 pixel, 3 presque) ; 10% des 50 frames de la première, 22% des 55 de la seconde.

![22 et 38](20.png)

### [08](../08-carapace.gif) — Debout, s'accroupit, rentre dans sa carapace, glisse, en ressort et se redresse, huit directions ; rentrer est ressortir joué à l'envers (validé, D-0138) ; [09](../09-carapace-culbute.gif) — La carapace seule, qui culbute en l'air, huit séries (validé, D-0135)

**08 · h** et **09 · b042_09** (21.png) : 2 frames redites (2 presque) ; 8% des 24 frames de la première, 12% des 8 de la seconde.

![08 et 09](21.png)

## Ce qui se redit comme il faut

Nommé ici, sans image, et pas proposé au retrait : une direction dessinée en miroir d'une autre
dans la même action, dont le jeu a besoin (la planche dessine souvent la gauche en miroir de la
droite, et l'aperçu fait la gauche de 06 du miroir de la droite) ; et deux versions
d'une action que l'humain a voulues l'une et l'autre : 07 et 07 bis (D-0114), le coup de poing
glissé et sur place de 05, faits des mêmes images (D-0110), et dans 30, la case qui enchaîne toutes
les autres (D-0136).

- **En miroir** : 23 (d et g) ; 30 (g · b074_05 b079_01 b074_01 b074_02 et d · b111_02 b116_01 b111_02 b108_01 b108_02, g · b074_03 et d · b112_01, g · b074_04 et d · b111_01) ; 18 (d et g) ; 08 (hd et hg, d et g, bd et bg) ; 07 (bd et bg, hd et hg, d et g) ; 07 bis (bd et bg, hd et hg, d et g) ; 14 (b073_10 et b073_12, b073_02 et b073_04) ; 29 (d et g) ; 06 (bd et bg, hd et hg, d et g) ; 01 (hd et hg, d et g, bd et bg) ; 31 (g et d) ; 04 (hd et hg, bd et bg, d et g) ; 09 (b042_10 et b042_16, b042_11 et b042_15, b042_12 et b042_14) ; 15 (hd et hg, d et g, bd et bg) ; 19 (d et g)
- **Versions** : 30 ; 07 et 07 bis ; 05
