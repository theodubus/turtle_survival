# La galerie des animations

Les versions finales : chaque animation de `assets/`, que l'humain a validée, en mouvement.
Une direction que le jeu retourne, parce qu'une décision le dit, est montrée retournée, comme il
le fera. Le rythme est celui de la galerie : 100 ms par frame, sauf celui des aperçus validés
ou du jeu quand il le fixe.

Refaite depuis `assets/` par `python3 outils/galerie.py` ; un test dit quand elle n'est plus à jour.
Les [scènes](../scenes/README.md) montrent ces animations qui s'enchaînent, comme le jeu les jouera.

- [Bowser, la planche 11](#bowser-la-planche-11)
- [Dark Bowser, la planche 9](#dark-bowser-la-planche-9)
- [Les flammes des deux Bowser](#les-flammes-des-deux-bowser)
- [Mario, la planche 10](#mario-la-planche-10)
- [La tortue](#la-tortue)
- [Les ennemis d'origine](#les-ennemis-dorigine)
- [La nourriture et le fantôme](#la-nourriture-et-le-fantôme)
- [Les goombas](#les-goombas)
- [Le koopa](#le-koopa)
- [Le magikoopa](#le-magikoopa)
- [Le wiggler](#le-wiggler)
- [Les blocs](#les-blocs)
- [Les images fixes](#les-images-fixes)

## Bowser, la planche 11

### `bowser`

40 animations, 1063 images, chacune une seule fois. Jouées par leur nom par `animations.js` ; [toutes leurs directions](https://theodubus.github.io/turtle_survival/outils/jouer.html#bowser).

![bowser](bowser.gif)

- [`marche`](../sources/apercus/bowser-overworld/01-marche.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : marche, dans les huit directions
- [`debout`](../sources/apercus/bowser-overworld/02-debout.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : debout, immobile, dans les huit directions (une image chacune)
- [`respire`](../sources/apercus/bowser-overworld/03-respire.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : debout, respire sur place, dans les huit directions
- [`nage`](../sources/apercus/bowser-overworld/04-nage.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : nage la brasse, dans les huit directions, chaque coup de bras dans le même temps
- [`nage_entre_et_sort`](../sources/apercus/bowser-overworld/04bis-entre-et-sort-de-la-nage.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : entre dans l'eau et en sort par un saut, huit directions : debout, s'accroupit, saute, retombe à la nage, fait 2 brasses, s'élance hors de l'eau, retombe accroupi et se redresse
- [`coup_de_poing`](../sources/apercus/bowser-overworld/05-coup-de-poing.gif) · `glisse_h`, `glisse_hd`, `glisse_d`, `glisse_bd`, `glisse_b`, `glisse_bg`, `glisse_g`, `glisse_hg`, `sur_place_h`, `sur_place_hd`, `sur_place_d`, `sur_place_bd`, `sur_place_b`, `sur_place_bg`, `sur_place_g`, `sur_place_hg` : coup de poing, huit directions, de deux façons : en haut glissé (arme, frappe, tient le poing en glissant en avant, revient), en bas sur place (arme, frappe, tient, revient) ; de la pose debout à la pose debout
- [`souffle_de_feu`](../sources/apercus/bowser-overworld/06-souffle-de-feu.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, revient) ; avant et après le souffle, des frames créées ou d'autres actions ; les flammes manquent
- [`saute`](../sources/apercus/bowser-overworld/07-saute.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : s'accroupit, saute bras levés, retombe accroupi, fléchit plusieurs fois sur ses jambes, puis se redresse, huit directions
- [`saute_plus_longtemps`](../sources/apercus/bowser-overworld/07bis-saute-plus-longtemps.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : le même saut, huit directions, plus longtemps en l'air : l'envol et le haut du saut tenus, Bowser soulevé par l'aperçu
- [`carapace`](../sources/apercus/bowser-overworld/08-carapace.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : debout, s'accroupit, rentre dans sa carapace, glisse, en ressort et se redresse, huit directions ; rentrer est ressortir joué à l'envers
- [`carapace_culbute`](../sources/apercus/bowser-overworld/09-carapace-culbute.gif) · `serie_1`, `serie_2`, `serie_3`, `serie_4`, `serie_5`, `serie_6`, `serie_7`, `serie_8` : la carapace seule, qui culbute en l'air, huit séries
- [`rit`](../sources/apercus/bowser-overworld/10-rit.gif) · `rit`, `mange_puis_rit` : rit, de face : porte les mains à son visage, glousse derrière, puis rit la tête renversée, gueule grande ouverte ; à droite, mange d'abord un champignon et serre les poings
- [`tombe_a_plat_ventre`](../sources/apercus/bowser-overworld/11-tombe-a-plat-ventre.gif) : bras en l'air, tombe à plat ventre, puis reste étendu (de face)
- [`livre`](../sources/apercus/bowser-overworld/12-livre.gif) : se retourne, sort un livre rouge, le feuillette, le lit, puis le range
- [`leve_le_poing`](../sources/apercus/bowser-overworld/13-leve-le-poing.gif) : se tourne vers nous et lève le poing, puis l'agite
- [`boule_a_pics`](../sources/apercus/bowser-overworld/14-boule-a-pics.gif) · `h`, `hd`, `d`, `bd`, `autre_1`, `autre_2`, `autre_3` : roulé en boule à pics, roule sur lui-même, sept séries
- [`culbute`](../sources/apercus/bowser-overworld/15-culbute.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : culbute en l'air, roulé sur lui-même, dans les huit directions
- [`tombe_du_ciel`](../sources/apercus/bowser-overworld/16-tombe-du-ciel.gif) : tombe du ciel, vu de dessus, en agitant les bras, et s'écrase à plat
- [`se_releve`](../sources/apercus/bowser-overworld/17-se-releve.gif) · `version_1`, `version_2` : étendu à plat ventre, se relève (de face, deux versions)
- [`pousse`](../sources/apercus/bowser-overworld/18-pousse.gif) · `d`, `g` : de profil, se met en position, puis pousse devant lui, à droite et à gauche
- [`poings_serres`](../sources/apercus/bowser-overworld/19-poings-serres.gif) · `h`, `d`, `b`, `g`, `b_poings_baisses` : énervé, serre les poings et les dents, dans quatre directions ; de face, de deux façons, les poings levés ou baissés
- [`tire_arc_boute`](../sources/apercus/bowser-overworld/20-tire-arc-boute.gif) · `dents_serrees`, `yeux_plisses`, `tete_rejetee` : tire quelque chose vers lui, arc-bouté, de trois quarts (bd) : les dents serrées, les yeux plissés, puis en rejetant la tête en arrière
- [`avale_un_champignon`](../sources/apercus/bowser-overworld/21-avale-une-boule.gif) : tient un champignon contre lui, le porte à sa bouche et l'avale (de face) ; le début de la case de droite de 10
- [`avale_une_carapace`](../sources/apercus/bowser-overworld/22-avale-une-carapace.gif) : sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)
- [`bouffees`](../sources/apercus/bowser-overworld/23-bouffees-de-profil.gif) · `d`, `g` : de profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche
- [`pleure`](../sources/apercus/bowser-overworld/24-pleure.gif) : assis par terre, de face, pleure en se frottant les yeux avec les poings
- [`joint_les_mains_et_ricane`](../sources/apercus/bowser-overworld/25-joint-les-mains-et-ricane.gif) : joint les mains devant lui, l'air rusé, ricane, puis rit gueule ouverte (de face)
- [`bras_croises`](../sources/apercus/bowser-overworld/26-bras-croises.gif) · `version_1`, `version_2` : bras croisés, hoche la tête, puis décroise les bras (de face, deux versions)
- [`tend_le_bras`](../sources/apercus/bowser-overworld/27-tend-le-bras.gif) : se tourne et tend le bras sur le côté, puis le garde tendu (de face)
- [`parle`](../sources/apercus/bowser-overworld/28-parle.gif) : parle, la gueule qui s'ouvre et se ferme (de face)
- [`boxe`](../sources/apercus/bowser-overworld/29-boxe.gif) · `h`, `d`, `b`, `g` : se met en garde et enchaîne les coups de poing, dans quatre directions
- [`poing_au_ciel_et_rage`](../sources/apercus/bowser-overworld/30-poing-au-ciel-et-rage.gif) · `a_la_suite_g`, `a_la_suite_d`, `poing_au_ciel_g`, `poing_au_ciel_d`, `tete_a_mi_hauteur_g`, `tete_a_mi_hauteur_d`, `tete_levee_g`, `tete_levee_d` : de profil, à gauche et à droite. En haut, toute la rage à la suite : debout, serre le poing, grince des dents, la tête de plus en plus haute, lève le poing au ciel, l'abaisse, puis revient debout. Au milieu, lève le poing au ciel, l'abaisse en criant, puis grince des dents. En bas, il grince des dents, seul : la tête à mi-hauteur, puis levée
- [`grand_coup_de_poing`](../sources/apercus/bowser-overworld/31-grand-coup-de-poing.gif) · `g`, `d` : grand coup de poing de profil : arme le poing derrière lui, frappe de bas en haut dans une traînée jaune, puis garde le poing levé en criant, à gauche et à droite
- [`saute_sur_place`](../sources/apercus/bowser-overworld/32-saute-sur-place.gif) : de face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi
- [`blesse`](../sources/apercus/bowser-overworld/33-blesse.gif) · `se_redresse`, `crie`, `parle`, `regarde`, `tourne_la_tete`, `ouvre_la_main` : blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main
- [`regarde_a_gauche_et_a_droite`](../sources/apercus/bowser-overworld/34-regarde-a-gauche-et-a-droite.gif) : debout, de face, regarde à gauche et à droite
- [`se_tourne_et_crie`](../sources/apercus/bowser-overworld/35-se-tourne-et-crie.gif) : de face, crie, les mains devant lui, puis se tourne vers sa droite en criant, et crie de profil en se penchant en avant
- [`rugit_bras_ecartes`](../sources/apercus/bowser-overworld/36-rugit-bras-ecartes.gif) · `version_1_h`, `version_1_b`, `version_2_h`, `version_2_b`, `gueule_ouverte_b` : accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte
- [`se_gonfle_et_se_tourne`](../sources/apercus/bowser-overworld/37-se-gonfle-et-se-tourne.gif) : de face, bras écartés, serre les dents en se gonflant, puis se tourne vers sa gauche en rugissant, et reste penché en avant, de profil
- [`etale_se_redresse_et_boude`](../sources/apercus/bowser-overworld/38-etale-se-redresse-et-boude.gif) : étalé par terre, de face, se soulève et se redresse assis, les poings au sol, détourne longuement la tête, puis revient de face

## Dark Bowser, la planche 9

### `dark_bowser`

19 animations, 774 images, chacune une seule fois. Jouées par leur nom par `animations.js` ; [toutes leurs directions](https://theodubus.github.io/turtle_survival/outils/jouer.html#dark_bowser).

![dark_bowser](dark_bowser.gif)

- [`flotte_visage_blanc`](../sources/apercus/dark-bowser/01-flotte-huit-directions.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : visage blanc : flotte sur place, dans les huit directions
- [`se_forme_en_s_assemblant`](../sources/apercus/dark-bowser/02-se-forme-en-s-assemblant.gif) · `d`, `g` : visage blanc : se forme en s'assemblant, de tous les côtés vers le centre, flotte, puis se disperse de tous les côtés
- [`flotte`](../sources/apercus/dark-bowser/03-flotte.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : flotte sur place, ouvre et ferme la gueule, dans les huit directions
- [`marche_de_dos`](../sources/apercus/dark-bowser/04-marche-de-dos.gif) : museau beige : marche de dos, sur ses jambes
- [`debout`](../sources/apercus/dark-bowser/05-debout.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : debout sur ses jambes, immobile, dans les huit directions (une image chacune)
- [`coup_de_poing_en_flottant`](../sources/apercus/dark-bowser/06-coup-de-poing-en-flottant.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : coup de poing en flottant, dans les huit directions (arme, tient, frappe, revient)
- [`coup_de_poing`](../sources/apercus/dark-bowser/07-coup-de-poing-debout.gif) · `sur_place_h`, `sur_place_hd`, `sur_place_d`, `sur_place_bd`, `sur_place_b`, `sur_place_bg`, `sur_place_g`, `sur_place_hg` : museau beige : coup de poing sur ses jambes, dans les huit directions (arme, frappe, tient, revient)
- [`aspire_et_souffle`](../sources/apercus/dark-bowser/08-aspire-et-souffle.gif) · `d`, `g` : museau beige : aspire tête levée, retient son souffle face à nous, puis souffle, en flottant
- [`rugit_en_flottant`](../sources/apercus/dark-bowser/09-rugit-en-flottant.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : rugit en flottant, dans les huit directions (se cabre, se jette en avant, rugit, revient)
- [`rugit_debout`](../sources/apercus/dark-bowser/10-rugit-debout.gif) : museau beige : rugit de face, debout sur ses jambes
- [`se_pose_sur_ses_jambes`](../sources/apercus/dark-bowser/11-se-pose-sur-ses-jambes.gif) : museau beige : ouvre la gueule, se fait pousser les jambes et se pose, de face
- [`boule_a_pics`](../sources/apercus/dark-bowser/12-boule-a-pics.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : la boule à pics, qui roule, dans les huit directions
- [`culbute`](../sources/apercus/dark-bowser/13-culbute.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : culbute, roulé sur lui-même, dans les huit directions
- [`petite_boule_a_pics`](../sources/apercus/dark-bowser/14-petite-boule-a-pics.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : la petite boule à pics, qui roule, dans les huit directions
- [`se_pose_puis_rugit`](../sources/apercus/dark-bowser/15-se-pose-puis-rugit.gif) : museau beige : se fait pousser les jambes, se pose, puis rugit, debout, de face (bonus : 11 puis 10)
- [`rugit_sur_ses_jambes`](../sources/apercus/dark-bowser/16-rugit-sur-ses-jambes.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : la 09 avec des pieds : rugit sur ses jambes, dans les huit directions (se cabre, se jette en avant, rugit, revient)
- [`marche`](../sources/apercus/dark-bowser/essai-marche-recoloree.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : marche, dans les huit directions : celle du Bowser classique, recolorée en Dark Bowser
- [`souffle_de_feu`](../sources/apercus/flammes/17-dark-bowser-sur-ses-jambes-huit-directions.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : souffle du feu, sur ses jambes, dans les huit directions ; les flammes sont dans assets/flammes
- [`souffle_de_feu_en_flottant`](../sources/apercus/flammes/14-extrait-dark-bowser.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : museau beige : souffle du feu en flottant, dans les huit directions ; les flammes sont dans assets/flammes

## Les flammes des deux Bowser

### `flammes`

4 souffles de feu, 19 images de boule, chacune une seule fois. Joués par leur nom dans les huit directions par `flammes.js` ; et 1 geyser, qui sort du sol, avec son trou.

![flammes](flammes.gif)

- [`bowser_feu`](../sources/apercus/flammes/09-bowser-huit-directions.gif) : Bowser : le lance-flammes sans fumée, du jaune à la braise
- [`dark_bowser_feu`](../sources/apercus/flammes/10-dark-bowser-huit-directions.gif) : Dark Bowser : le lance-flammes sans fumée, du violet clair au bleu nuit
- [`bowser_lance_flammes`](../sources/apercus/flammes/reference/lance-flammes-de-bowser.gif) : Bowser : le lance-flammes, du blanc au rouge, qui finit en fumée ; le geyser le joue
- [`dark_bowser_lance_flammes`](../sources/apercus/flammes/reference/lance-flammes-de-dark-bowser.gif) : Dark Bowser : le lance-flammes, qui finit en fumée
- [`geyser_de_feu`](../sources/apercus/flammes/15-geyser.gif) : Le geyser de feu : il crache vers le haut, puis se tait

## Mario, la planche 10

### `mario`

38 animations, 732 images, chacune une seule fois. Jouées par leur nom par `animations.js` ; [toutes leurs directions](https://theodubus.github.io/turtle_survival/outils/jouer.html#mario).

![mario](mario.gif)

- [`debout`](../sources/apercus/mario/01-debout.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : debout, dans les huit directions (une image chacune)
- [`marche`](../sources/apercus/mario/02-marche.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : marche, dans les huit directions
- [`court`](../sources/apercus/mario/03-court.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : court, dans les huit directions
- [`saute`](../sources/apercus/mario/04-saute.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : saute, un poing en l'air, dans les huit directions
- [`marteau_au_sol`](../sources/apercus/mario/05-marteau-au-sol.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : coup de marteau au sol, dans les huit directions
- [`marteau_en_hauteur`](../sources/apercus/mario/06-marteau-en-hauteur.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : coup de marteau en hauteur, dans les huit directions
- [`se_met_en_garde`](../sources/apercus/mario/07-se-met-en-garde.gif) · `h`, `d`, `b`, `g` : se met en garde, dans quatre directions
- [`parle`](../sources/apercus/mario/08-parle.gif) · `h`, `d`, `b`, `g` : parle en agitant les mains, dans quatre directions
- [`dit_oui`](../sources/apercus/mario/09-dit-oui.gif) · `h`, `d`, `b`, `g` : hoche la tête, dans quatre directions
- [`dit_non`](../sources/apercus/mario/10-dit-non.gif) · `h`, `d`, `b`, `g` : secoue la tête, dans quatre directions
- [`parle_en_l_air`](../sources/apercus/mario/11-parle-en-l-air.gif) · `g`, `d` : lève la tête et parle à plus grand que lui, à gauche et à droite
- [`se_renverse`](../sources/apercus/mario/12-se-renverse.gif) · `g`, `d` : lève la tête, se penche en arrière et bat des bras pour ne pas tomber, à gauche et à droite
- [`tombe_a_plat_ventre`](../sources/apercus/mario/13-tombe-a-plat-ventre.gif) · `g`, `d` : bascule en avant et s'étale à plat ventre, à gauche et à droite
- [`panique`](../sources/apercus/mario/14-panique.gif) · `h`, `d`, `b`, `g` : sursaute, en l'air, et bat des bras, dans quatre directions
- [`saute_de_joie`](../sources/apercus/mario/15-saute-de-joie.gif) · `h`, `d`, `b`, `g` : saute de joie, les bras au ciel, deux fois, dans quatre directions
- [`victoire`](../sources/apercus/mario/16-victoire.gif) : tourne sur lui-même, s'accroupit, puis lève le poing
- [`sursaute`](../sources/apercus/mario/17-sursaute.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : deux sursauts, dans les huit directions : les bras écartés, puis déséquilibré (une image chacun)
- [`tombe`](../sources/apercus/mario/18-tombe.gif) · `h`, `d`, `b`, `g` : tombe et bat des bras, la casquette qui s'envole, dans quatre directions
- [`fulmine`](../sources/apercus/mario/19-fulmine.gif) · `g`, `d` : fulmine : sa casquette saute et la vapeur lui sort de la tête, à gauche et à droite
- [`essouffle`](../sources/apercus/mario/20-essouffle.gif) · `g`, `d` : essoufflé, penché en avant, à gauche et à droite
- [`se_cambre`](../sources/apercus/mario/21-se-cambre.gif) · `g`, `d` : se cambre, la tête en arrière et les mains sur la poitrine, et se balance, à gauche et à droite
- [`reflechit`](../sources/apercus/mario/22-reflechit.gif) : réfléchit, la tête penchée, la main au menton
- [`tend_l_oreille`](../sources/apercus/mario/23-tend-l-oreille.gif) : met la main à l'oreille et écoute
- [`pousse`](../sources/apercus/mario/24-pousse.gif) : pousse devant lui, de plus en plus fort, à droite
- [`marche_courbe`](../sources/apercus/mario/25-marche-courbe.gif) : marche courbé, une main dans le dos, à droite
- [`ramasse`](../sources/apercus/mario/26-ramasse.gif) : s'accroupit et tend la main vers le sol, à droite
- [`boit`](../sources/apercus/mario/27-boit.gif) · `cafe`, `verre` : boit une tasse, ou un verre, puis le lève au ciel
- [`electrocute`](../sources/apercus/mario/28-electrocute.gif) : électrocuté : on voit son squelette
- [`gonfle`](../sources/apercus/mario/29-gonfle.gif) : gonfle peu à peu, jusqu'à devenir tout rond, de dos
- [`gros_marche`](../sources/apercus/mario/30-gros-marche.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : tout rond, marche, dans les huit directions
- [`gros_crache`](../sources/apercus/mario/31-gros-crache.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : tout rond, crache de l'eau jusqu'à se vider, dans les huit directions
- [`goutte_d_eau`](../sources/apercus/mario/32-goutte-d-eau.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg`, `eclate` : la goutte d'eau qu'il crache, dans les huit directions ; au centre, elle éclate
- [`carapace_marche`](../sources/apercus/mario/33-carapace-marche.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : en carapace, marche, dans les huit directions
- [`carapace_saute`](../sources/apercus/mario/34-carapace-saute.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : en carapace, saute, dans les huit directions
- [`carapace_rentre`](../sources/apercus/mario/35-carapace-rentre.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : en carapace, rentre dedans, dans les huit directions (une image)
- [`carapace_parle`](../sources/apercus/mario/36-carapace-parle.gif) · `g`, `d` : en carapace, parle, à gauche et à droite
- [`carapace_poing_leve`](../sources/apercus/mario/37-carapace-poing-leve.gif) : en carapace, lève le poing
- [`crache_lance`](../sources/apercus/mario/38-crache-lance.gif) · `h`, `hd`, `d`, `bd`, `b`, `bg`, `g`, `hg` : crache une lance d'eau, sans la goutte de 32, dans les huit directions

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
