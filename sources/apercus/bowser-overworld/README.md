# Aperçus de la planche 11, le Bowser classique

Faits par `apercus.py` (L-0033, T-0066), hors de `assets/` : ce que la planche permet de faire,
une action par GIF, ses directions dedans. Sous chaque case, sa direction et les rangées
de la recette `possibilites.json` qu'elle joue. Chaque case est centrée sur le centre des
pixels pleins de Bowser, sa masse, et non sur le milieu de sa boîte, qu'un bras tendu élargit :
dans une action, Bowser tel qu'il commence ; dans une boucle, en moyenne sur toutes ses frames.
En 10 bis, 24 et 25, où il tient quelque chose devant lui, la case est centrée sur ses pieds :
l'objet ne compte pas (D-0114). Ses pieds sont sur le bas de la case, sauf en 09, où la carapace
qui culbute en l'air est centrée en hauteur sur le repère du centre.

Un aperçu ne dépasse pas 720 px de large, pour que la page ne le réduise pas : son titre et ses
légendes se plient, ses cases passent à la ligne ; en 05, le coup de poing sur place est sous le
glissé (D-0114).

Les traits bleus sur les bords d'une case : en haut et en bas, le milieu de Bowser ; à gauche
et à droite, la hauteur du point où le jeu centrerait son image, 32 px au-dessus de ses pieds
(le milieu de Bowser debout), une proposition que l'extraction fixera. Le jeu dessine chaque
image centrée sur la position du joueur, et l'extraction calera les frames par les pieds
(ADR-0004) : debout, de profil ou de face, Bowser
mesure 62 px, de dos 68, ses piques au-dessus de la tête ; ses pieds ne bougent pas quand il se
tourne, sa tête si. 00 le montre, avec les deux autres calages possibles (D-0109).

Le rythme est celui de l'aperçu, pas celui du jeu ; dans 04, chaque direction fait sa brasse
en 800 ms, sauf h, d et g, en 600 : aucune frame n'y reste plus de 100 ms. La planche n'a que
quatre poses en h, d et g ; à 133 ms chacune, Bowser s'arrêtait à chaque fin de coup de bras en
d et g, et saccadait en h (D-0117). Mais h, d et g y nagent plus vite que les autres (D-0109) :
04 bis est la même nage, toutes les directions en 600 ms, les autres plus vite qu'en 04 ; à
l'humain de choisir. Aucune image du GIF ne dure moins de 20 ms : les navigateurs jouent à
100 ms une image de 10 ms (D-0116).
En 05, en g et bg, les pieds restent sur le sol pendant tout le coup ; en 07 bis, l'envol et le haut du saut
partent du sol, et seul l'aperçu les soulève ; en 29, Bowser se cale par le centre de sa masse,
la planche le décalant à mesure qu'il décroise les bras (D-0116) ; en 30, de face, par ses pieds, la
planche le décalant à mesure qu'il tend le bras (D-0117). Dans 14, une case qui boucle se répète
autant de fois qu'elle tient dans la plus longue, puis tient sa dernière image ; ses transitions
sont jugées comme celles d'une boucle.

Les aperçus sont numérotés à la suite (D-0115) ; 04 bis, 07 bis et 10 bis sont des versions de
04, 07 et 10, et gardent leur numéro. Retirés : la réception, la fin du saut, réunie à 07 (D-0107) ; deux
poses sans lien (`b139_01`, à plat ventre, puis roulé en boule) et la marche de face de 01 redite
(`b015_01`, frame pour frame, au contour près) (D-0111) ; et à la demande de l'humain, deux
aperçus en D-0111, le saut bras tendu vers le haut en D-0114, les mains sur les joues en D-0115,
le ventre seul, sans tête, de 14 (`b027`) en D-0117.
14 réunit les Bowser gros de la planche, parmi ceux des aperçus que l'humain n'a pas fait retirer :
ceux de l'ancien aperçu « assis par terre » (D-0115), et ceux de « ouvre grand la gueule », « bâille
et s'assoupit » et « à quatre pattes » (D-0116) ; dans les flammes, retiré en D-0111, il n'y est
plus. 44 et 45 séparent la chute de l'étalé par terre, qui ouvre 45 (D-0116).

Des frames créées, qui ne sont pas sur la planche, et que la légende de leur case nomme : en 04,
la brasse de face (b), et en bd et bg le bras du fond à mi-chemin, quand il sort et quand il
rentre ; en 06, Bowser qui se redresse après le souffle (d, b, g). En 13, le bras monte en une
frame, de trois quarts à de face : la planche n'a pas, dans ce dessin, de bras de face au poing à
hauteur d'épaule (D-0115). En 40, la droite est le miroir de la gauche : la planche n'en a que la
remontée, au pixel le miroir de celle de gauche, et la décale d'un pixel par frame (D-0115).

En 15, les quatre premières séries sont déjà dans le jeu (`assets/boule`), au pixel ; sa légende
dit dans quelles directions.

Sous chaque aperçu, ses transitions depuis et vers la pose neutre (debout, ou qui respire),
avec les seules images de la planche (C-0020) : **directe**, l'action part de la pose neutre
ou y revient ; **un saut d'une frame**, une pose debout qui en diffère par la gueule, un bras,
une flexion ; **impossible avec les images de la planche**, une autre posture, aucune transition
n'existe sur la planche : il faut des frames prises ailleurs ou créées. Une mesure, faite par
`transitions.py`, dont `transitions.md` donne le détail, case par case.

## 00 — Debout, se tourne sur place (h, hd, d, bd, b, bg, g, hg) : calé par les pieds, par le haut de la tête, par le milieu de sa hauteur

![Debout, se tourne sur place (h, hd, d, bd, b, bg, g, hg) : calé par les pieds, par le haut de la tête, par le milieu de sa hauteur](00-calage.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : directe dans chaque case

## 01 — Marche, dans les huit directions

![Marche, dans les huit directions](01-marche.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : directe : h, hd, d, b, g, hg ; un saut d'une frame : bd, bg

## 02 — Debout, immobile, dans les huit directions (une image chacune)

![Debout, immobile, dans les huit directions (une image chacune)](02-debout.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : directe dans chaque case

## 03 — Debout, respire sur place, dans les huit directions

![Debout, respire sur place, dans les huit directions](03-respire.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : directe dans chaque case

## 04 — Nage la brasse, dans les huit directions

![Nage la brasse, dans les huit directions](04-nage.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : un saut d'une frame : h, bd, b, bg ; impossible avec les images de la planche : hd, d, g, hg
- des frames créées dans l'action même, qui ne sont pas sur la planche et ne font aucune de ces transitions, marquées dans la légende (bd, b, bg)

## 04 bis — Nage la brasse, dans les huit directions, toutes dans le même temps

![Nage la brasse, dans les huit directions, toutes dans le même temps](04bis-nage-meme-brasse.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : un saut d'une frame : h, bd, b, bg ; impossible avec les images de la planche : hd, d, g, hg
- des frames créées dans l'action même, qui ne sont pas sur la planche et ne font aucune de ces transitions, marquées dans la légende (bd, b, bg)

## 05 — Coup de poing, huit directions, de deux façons : en haut glissé (arme, frappe, tient le poing en glissant en avant, revient), en bas sur place (arme, frappe, tient, revient)

![Coup de poing, huit directions, de deux façons : en haut glissé (arme, frappe, tient le poing en glissant en avant, revient), en bas sur place (arme, frappe, tient, revient)](05-coup-de-poing.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame : glissé (h, hd, bd, b, bg, g), sur place (h, hd, bd, b, bg, g) ; impossible avec les images de la planche : glissé (d, hg), sur place (d, hg)
- vers la pose neutre, après : un saut d'une frame : glissé (h, hd, bd, b, bg, g, hg), sur place (h, hd, d, bd, b, bg, g, hg) ; impossible avec les images de la planche : glissé (d)

## 06 — Souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, revient) ; avant et après le souffle, des frames d'autres actions ; les flammes manquent

![Souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, revient) ; avant et après le souffle, des frames d'autres actions ; les flammes manquent](06-souffle-de-feu.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame : h, hd, hg ; impossible avec les images de la planche : d, bd, b, bg, g
- vers la pose neutre, après : directe : hd, hg ; un saut d'une frame : h, bd, bg ; impossible avec les images de la planche : d, b, g
- l'aperçu fait ces transitions d'images empruntées à d'autres actions, nommées dans la légende de chaque case (h, hd, d, bd, b, bg, g, hg)
- et de frames créées, qui ne sont pas sur la planche, marquées dans la légende (d, b, g)

## 07 — S'accroupit, saute bras levés, retombe accroupi, fléchit plusieurs fois sur ses jambes, puis se redresse, huit directions

![S'accroupit, saute bras levés, retombe accroupi, fléchit plusieurs fois sur ses jambes, puis se redresse, huit directions](07-saute.gif)

- depuis la pose neutre, avant l'action : directe : hd, hg ; un saut d'une frame : h, d, bd, b, bg, g
- vers la pose neutre, après : directe : h ; un saut d'une frame : hd, d, bd, b, bg, g, hg

## 07 bis — Le même saut, huit directions, plus longtemps en l'air : l'envol et le haut du saut tenus, Bowser soulevé par l'aperçu

![Le même saut, huit directions, plus longtemps en l'air : l'envol et le haut du saut tenus, Bowser soulevé par l'aperçu](07bis-saute-plus-longtemps.gif)

- depuis la pose neutre, avant l'action : directe : hd, hg ; un saut d'une frame : h, d, bd, b, bg, g
- vers la pose neutre, après : directe : h ; un saut d'une frame : hd, d, bd, b, bg, g, hg

## 08 — Rentre dans sa carapace, glisse, puis en ressort, huit directions ; rentrer est ressortir joué à l'envers

![Rentre dans sa carapace, glisse, puis en ressort, huit directions ; rentrer est ressortir joué à l'envers](08-carapace.gif)

- depuis la pose neutre, avant l'action : directe : hd, hg ; un saut d'une frame : h, d, bd, bg, g ; impossible avec les images de la planche : b
- vers la pose neutre, après : directe : hd, hg ; un saut d'une frame : h, d, bd, bg, g ; impossible avec les images de la planche : b
- l'entrée n'est pas sur la planche : c'est la sortie jouée à l'envers (h, hd, d, bd, b, bg, g, hg)

## 09 — La carapace seule, qui culbute en l'air, huit séries

![La carapace seule, qui culbute en l'air, huit séries](09-carapace-culbute.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : impossible avec les images de la planche dans chaque case

## 10 — Rit, de face : porte les mains à son visage, glousse derrière, puis rit la tête renversée, gueule grande ouverte

![Rit, de face : porte les mains à son visage, glousse derrière, puis rit la tête renversée, gueule grande ouverte](10-rit.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 10 bis — Mange d'abord un champignon, serre les poings, puis rit comme en 10 (de face)

![Mange d'abord un champignon, serre les poings, puis rit comme en 10 (de face)](10bis-mange-un-champignon-et-rit.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 11 — Bras en l'air, tombe à plat ventre, puis reste étendu (de face)

![Bras en l'air, tombe à plat ventre, puis reste étendu (de face)](11-tombe-a-plat-ventre.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 12 — Se retourne, sort un livre rouge, le feuillette, le lit, puis le range

![Se retourne, sort un livre rouge, le feuillette, le lit, puis le range](12-livre.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame
- vers la pose neutre, après : un saut d'une frame

## 13 — Se tourne vers nous et lève le poing, puis l'agite

![Se tourne vers nous et lève le poing, puis l'agite](13-leve-le-poing.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 14 — Bowser gros : assis par terre, s'assoit (trois versions, la première se relève ensuite), s'arrondit, se tasse, crie, parle, se gratte la tête, ouvre les mains, regarde autour de lui, cligne des yeux ; debout, ouvre grand la gueule, bâille et s'assoupit, les bras levés ; de profil, à quatre pattes

![Bowser gros : assis par terre, s'assoit (trois versions, la première se relève ensuite), s'arrondit, se tasse, crie, parle, se gratte la tête, ouvre les mains, regarde autour de lui, cligne des yeux ; debout, ouvre grand la gueule, bâille et s'assoupit, les bras levés ; de profil, à quatre pattes](14-gros.gif)

- les actions, depuis la pose neutre, avant : directe : s'assoit puis se relève, bâille, s'assoupit, se réveille en sursaut ; un saut d'une frame : s'assoit (b119_01 b119_02), ouvre grand la gueule et rugit, puis la referme ; impossible avec les images de la planche : s'assoit (b133_01 b133_02), s'arrondit les poings au sol, debout les bras levés (une image), g (à plat ventre, se soulève, avance à quatre pattes)
- les actions, vers la pose neutre, après : directe : s'assoit puis se relève ; un saut d'une frame : ouvre grand la gueule et rugit, puis la referme, g (à plat ventre, se soulève, avance à quatre pattes) ; impossible avec les images de la planche : s'assoit (b133_01 b133_02, b119_01 b119_02), s'arrondit les poings au sol, bâille, s'assoupit, se réveille en sursaut, debout les bras levés (une image)
- les cases qui bouclent, où l'on entre et dont on sort par leur frame la plus proche de la pose neutre : un saut d'une frame : g (à quatre pattes, couleurs pâlies) ; impossible avec les images de la planche : se tasse et ouvre la gueule (poings au sol), crie les poings au sol, parle en agitant les bras, se gratte la tête, ouvre les mains, regarde autour de lui, crie, cligne des yeux

## 15 — Roulé en boule à pics, roule sur lui-même, sept séries

![Roulé en boule à pics, roule sur lui-même, sept séries](15-boule-a-pics.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : impossible avec les images de la planche dans chaque case

## 16 — Culbute en l'air, roulé sur lui-même, dans les huit directions

![Culbute en l'air, roulé sur lui-même, dans les huit directions](16-culbute.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : impossible avec les images de la planche dans chaque case

## 17 — Tombe du ciel, vu de dessus, en agitant les bras, et s'écrase à plat

![Tombe du ciel, vu de dessus, en agitant les bras, et s'écrase à plat](17-tombe-du-ciel.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 18 — Étendu à plat ventre, se relève (de face, deux versions)

![Étendu à plat ventre, se relève (de face, deux versions)](18-se-releve.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche dans chaque case
- vers la pose neutre, après : directe dans chaque case

## 19 — De profil, se met en position, puis pousse devant lui, à droite et à gauche

![De profil, se met en position, puis pousse devant lui, à droite et à gauche](19-pousse.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame dans chaque case
- vers la pose neutre, après : un saut d'une frame dans chaque case

## 20 — Rugit tête levée, de profil, à droite et à gauche

![Rugit tête levée, de profil, à droite et à gauche](20-rugit-de-profil.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame dans chaque case
- vers la pose neutre, après : impossible avec les images de la planche dans chaque case

## 21 — Se couvre de feuilles comme un buisson, guette caché dedans, puis en surgit bras levés, rugit vers le ciel, et baisse la tête vers nous (de face)

![Se couvre de feuilles comme un buisson, guette caché dedans, puis en surgit bras levés, rugit vers le ciel, et baisse la tête vers nous (de face)](21-buisson.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 22 — Étendu à plat ventre, de face : agite les bras gueule ouverte, ou remue la tête, ou lève un bras en l'air et le tient, la gueule qui s'ouvre

![Étendu à plat ventre, de face : agite les bras gueule ouverte, ou remue la tête, ou lève un bras en l'air et le tient, la gueule qui s'ouvre](22-etendu-se-debat.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : impossible avec les images de la planche dans chaque case

## 23 — Serre les poings, en garde, dans quatre directions ; de trois quarts aussi (bd), deux versions, et une où il serre les dents, puis rejette la tête en arrière, un poing devant le visage

![Serre les poings, en garde, dans quatre directions ; de trois quarts aussi (bd), deux versions, et une où il serre les dents, puis rejette la tête en arrière, un poing devant le visage](23-poings-serres.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : un saut d'une frame : h ; impossible avec les images de la planche : d, b, g, bd (b124_01, b125_01, b131_01)

## 24 — Tient un champignon contre lui, le porte à sa bouche et l'avale (de face) ; le début de 10 bis

![Tient un champignon contre lui, le porte à sa bouche et l'avale (de face) ; le début de 10 bis](24-avale-une-boule.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 25 — Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)

![Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)](25-avale-une-carapace.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 26 — De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche

![De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche](26-bouffees-de-profil.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame dans chaque case
- vers la pose neutre, après : un saut d'une frame dans chaque case

## 27 — Assis par terre, de face, pleure en se frottant les yeux avec les poings

![Assis par terre, de face, pleure en se frottant les yeux avec les poings](27-pleure.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : impossible avec les images de la planche

## 28 — Joint les mains devant lui, l'air rusé, ricane, puis rit gueule ouverte (de face)

![Joint les mains devant lui, l'air rusé, ricane, puis rit gueule ouverte (de face)](28-joint-les-mains-et-ricane.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame
- vers la pose neutre, après : impossible avec les images de la planche

## 29 — Bras croisés, hoche la tête, puis décroise les bras (de face, deux versions)

![Bras croisés, hoche la tête, puis décroise les bras (de face, deux versions)](29-bras-croises.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche dans chaque case
- vers la pose neutre, après : un saut d'une frame dans chaque case

## 30 — Se tourne et tend le bras sur le côté, puis le garde tendu : de face, et de dos (de trois quarts, hg)

![Se tourne et tend le bras sur le côté, puis le garde tendu : de face, et de dos (de trois quarts, hg)](30-tend-le-bras.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame dans chaque case
- vers la pose neutre, après : impossible avec les images de la planche dans chaque case

## 31 — Rugit accroupi, griffes en avant, dans quatre directions ; de face aussi longuement, puis se redresse ; de profil aussi la gueule entrouverte, puis grande ouverte

![Rugit accroupi, griffes en avant, dans quatre directions ; de face aussi longuement, puis se redresse ; de profil aussi la gueule entrouverte, puis grande ouverte](31-rugit-accroupi.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame : h ; impossible avec les images de la planche : d (b044_01), b (b035_02), g (b044_02), b (b162_01 b162_02), d (b072_01 b072_02), g (b072_03 b072_04)
- vers la pose neutre, après : un saut d'une frame : h ; impossible avec les images de la planche : d (b044_01), b (b035_02), g (b044_02), b (b162_01 b162_02), d (b072_01 b072_02), g (b072_03 b072_04)

## 32 — Parle, la gueule qui s'ouvre et se ferme, dans quatre directions ; puis d'autres versions, de dos, de face et de trois quarts (bd)

![Parle, la gueule qui s'ouvre et se ferme, dans quatre directions ; puis d'autres versions, de dos, de face et de trois quarts (bd)](32-parle.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : un saut d'une frame : h (b036_01), d, b (b036_02), g, h (b047_01), b (b047_02, b053_02, b053_03), bd ; impossible avec les images de la planche : b (b059_01)

## 33 — Se met en garde et enchaîne les coups de poing, dans quatre directions

![Se met en garde et enchaîne les coups de poing, dans quatre directions](33-boxe.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame dans chaque case
- vers la pose neutre, après : un saut d'une frame : h ; impossible avec les images de la planche : d, b, g

## 34 — De profil : lève le poing au ciel, l'abaisse en criant, puis grince des dents, le poing serré, en tremblant de rage, à gauche et à droite ; puis d'autres façons de grincer des dents, de profil et de face

![De profil : lève le poing au ciel, l'abaisse en criant, puis grince des dents, le poing serré, en tremblant de rage, à gauche et à droite ; puis d'autres façons de grincer des dents, de profil et de face](34-poing-au-ciel-et-rage.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame : b ; impossible avec les images de la planche : g (b074_05 b079_01 b074_01 b074_02), d (b111_02 b116_01 b111_02 b108_01 b108_02), g (b074_03, b074_04), d (b111_01, b112_01)
- vers la pose neutre, après : un saut d'une frame : b ; impossible avec les images de la planche : g (b074_05 b079_01 b074_01 b074_02), d (b111_02 b116_01 b111_02 b108_01 b108_02), g (b074_03, b074_04), d (b111_01, b112_01)

## 35 — Grand coup de poing de profil : arme le poing derrière lui, frappe de bas en haut dans une traînée jaune, puis garde le poing levé en criant, à gauche et à droite

![Grand coup de poing de profil : arme le poing derrière lui, frappe de bas en haut dans une traînée jaune, puis garde le poing levé en criant, à gauche et à droite](35-grand-coup-de-poing.gif)

- depuis la pose neutre, avant l'action : un saut d'une frame dans chaque case
- vers la pose neutre, après : impossible avec les images de la planche dans chaque case

## 36 — De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi

![De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi](36-saute-sur-place.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 37 — Blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main

![Blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main](37-blesse.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : impossible avec les images de la planche dans chaque case

## 38 — Debout, de face, regarde à gauche et à droite

![Debout, de face, regarde à gauche et à droite](38-regarde-a-gauche-et-a-droite.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : un saut d'une frame

## 39 — De face, crie, les mains devant lui, puis se tourne vers sa droite en criant, et crie de profil en se penchant en avant

![De face, crie, les mains devant lui, puis se tourne vers sa droite en criant, et crie de profil en se penchant en avant](39-se-tourne-et-crie.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : un saut d'une frame

## 40 — De profil, crie en abattant le bras de haut en bas, la main ouverte, puis le relève, à gauche et à droite

![De profil, crie en abattant le bras de haut en bas, la main ouverte, puis le relève, à gauche et à droite](40-abat-le-bras.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : impossible avec les images de la planche dans chaque case

## 41 — Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte

![Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte](41-rugit-bras-ecartes.gif)

- une boucle, où l'on entre et dont on sort par sa frame la plus proche de la pose neutre : impossible avec les images de la planche dans chaque case

## 42 — De face, bras écartés, serre les dents en se gonflant, puis se tourne vers sa gauche en rugissant, et reste penché en avant, de profil

![De face, bras écartés, serre les dents en se gonflant, puis se tourne vers sa gauche en rugissant, et reste penché en avant, de profil](42-se-gonfle-et-se-tourne.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 43 — De face : sursaute, gueule grande ouverte et griffes levées, puis se ramasse, ferme les yeux, et finit avec un sourire en coin

![De face : sursaute, gueule grande ouverte et griffes levées, puis se ramasse, ferme les yeux, et finit avec un sourire en coin](43-sursaute-et-sourit.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche

## 44 — De profil, se débat en tombant, en criant : à gauche, puis retombe assis par terre ; à droite (la planche n'a pas sa chute assise)

![De profil, se débat en tombant, en criant : à gauche, puis retombe assis par terre ; à droite (la planche n'a pas sa chute assise)](44-se-debat-en-tombant.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche dans chaque case
- vers la pose neutre, après : impossible avec les images de la planche dans chaque case

## 45 — Étalé par terre, de face, se soulève et se redresse assis, les poings au sol, détourne longuement la tête, puis revient de face

![Étalé par terre, de face, se soulève et se redresse assis, les poings au sol, détourne longuement la tête, puis revient de face](45-etale-se-redresse-et-boude.gif)

- depuis la pose neutre, avant l'action : impossible avec les images de la planche
- vers la pose neutre, après : impossible avec les images de la planche
