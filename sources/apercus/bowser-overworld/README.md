# Aperçus de la planche 11, le Bowser classique

Faits par `apercus.py` (L-0033, T-0066), hors de `assets/` : ce que la planche permet de faire,
une action par GIF, ses directions dedans. Sous chaque case, sa direction et les rangées
de la recette `possibilites.json` qu'elle joue. Chaque case est centrée sur Bowser tel qu'il
commence, ses pieds sur le bas de la case.

Les traits bleus sur les bords d'une case : en haut et en bas, le milieu de Bowser ; à gauche
et à droite, la hauteur du point où le jeu centrerait son image, 32 px au-dessus de ses pieds
(le milieu de Bowser debout), une proposition que l'extraction fixera. Le jeu dessine chaque
image centrée sur la position du joueur, et l'extraction calera les frames par les pieds
(ADR-0004) : debout, de profil ou de face, Bowser
mesure 62 px, de dos 68, ses piques au-dessus de la tête ; ses pieds ne bougent pas quand il se
tourne, sa tête si. 00 le montre, avec les deux autres calages possibles (D-0109).

Le rythme est celui de l'aperçu, pas celui du jeu ; dans 05, chaque direction fait sa brasse
dans le même temps, quel que soit son nombre de frames.

Il n'y a plus de 04 : la réception qu'il montrait est la fin du saut, réunie à 08 (D-0107).
Les transitions de chaque action depuis et vers la pose debout : `transitions.md`.

## 00 — Debout, se tourne sur place (h, hd, d, bd, b, bg, g, hg) : calé par les pieds, par le haut de la tête, par le milieu de sa hauteur

![Debout, se tourne sur place (h, hd, d, bd, b, bg, g, hg) : calé par les pieds, par le haut de la tête, par le milieu de sa hauteur](00-calage.gif)

## 01 — Marche, dans les huit directions

![Marche, dans les huit directions](01-marche.gif)

## 02 — Debout, immobile, dans les huit directions (une image chacune)

![Debout, immobile, dans les huit directions (une image chacune)](02-debout.gif)

## 03 — Debout, respire sur place, dans les huit directions

![Debout, respire sur place, dans les huit directions](03-respire.gif)

## 05 — Nage la brasse, dans les huit directions

![Nage la brasse, dans les huit directions](05-nage.gif)

## 06 — Coup de poing, huit directions, de deux façons : à gauche glissé (arme, frappe, tient le poing en glissant en avant, revient), à droite sur place (arme, frappe, tient, revient)

![Coup de poing, huit directions, de deux façons : à gauche glissé (arme, frappe, tient le poing en glissant en avant, revient), à droite sur place (arme, frappe, tient, revient)](06-coup-de-poing.gif)

## 07 — Souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, revient) ; avant et après le souffle, des frames d'autres actions ; les flammes manquent

![Souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, revient) ; avant et après le souffle, des frames d'autres actions ; les flammes manquent](07-souffle-de-feu.gif)

## 08 — S'accroupit, saute bras levés, retombe accroupi, fléchit plusieurs fois sur ses jambes, puis se redresse, huit directions

![S'accroupit, saute bras levés, retombe accroupi, fléchit plusieurs fois sur ses jambes, puis se redresse, huit directions](08-saute.gif)

## 09 — Rentre dans sa carapace, glisse, puis en ressort, huit directions ; rentrer est ressortir joué à l'envers

![Rentre dans sa carapace, glisse, puis en ressort, huit directions ; rentrer est ressortir joué à l'envers](09-carapace.gif)

## 10 — La carapace seule, qui culbute en l'air, huit séries

![La carapace seule, qui culbute en l'air, huit séries](10-carapace-culbute.gif)

## 11 — Rit, la tête renversée, gueule grande ouverte : de face (en portant d'abord les mains à son visage, et en gloussant derrière), à droite, à gauche

![Rit, la tête renversée, gueule grande ouverte : de face (en portant d'abord les mains à son visage, et en gloussant derrière), à droite, à gauche](11-rit.gif)

## 12 — Bras en l'air, tombe à plat ventre, puis reste étendu (de face)

![Bras en l'air, tombe à plat ventre, puis reste étendu (de face)](12-tombe-a-plat-ventre.gif)

## 13 — Se retourne, sort un livre rouge, le feuillette, le lit, puis le range

![Se retourne, sort un livre rouge, le feuillette, le lit, puis le range](13-livre.gif)

## 14 — Se tourne vers nous et lève le poing, puis l'agite

![Se tourne vers nous et lève le poing, puis l'agite](14-leve-le-poing.gif)

## 15 — S'assoit par terre, de face, puis reste assis (trois versions) ; la première se relève ensuite

![S'assoit par terre, de face, puis reste assis (trois versions) ; la première se relève ensuite](15-s-assoit.gif)

## 16 — Roulé en boule à pics, roule sur lui-même, sept séries

![Roulé en boule à pics, roule sur lui-même, sept séries](16-boule-a-pics.gif)

## 17 — Culbute en l'air, roulé sur lui-même, dans les huit directions

![Culbute en l'air, roulé sur lui-même, dans les huit directions](17-culbute.gif)

## 18 — Tombe du ciel, vu de dessus, en agitant les bras, et s'écrase à plat

![Tombe du ciel, vu de dessus, en agitant les bras, et s'écrase à plat](18-tombe-du-ciel.gif)

## 19 — Étendu à plat ventre, se relève (de face, deux versions)

![Étendu à plat ventre, se relève (de face, deux versions)](19-se-releve.gif)

## 20 — De profil, se met en position, puis pousse devant lui, à droite et à gauche

![De profil, se met en position, puis pousse devant lui, à droite et à gauche](20-pousse.gif)

## 21 — Rugit tête levée, de profil, à droite et à gauche

![Rugit tête levée, de profil, à droite et à gauche](21-rugit-de-profil.gif)

## 22 — Se couvre de feuilles comme un buisson, guette caché dedans, puis en surgit bras levés, rugit vers le ciel, et baisse la tête vers nous (de face)

![Se couvre de feuilles comme un buisson, guette caché dedans, puis en surgit bras levés, rugit vers le ciel, et baisse la tête vers nous (de face)](22-buisson.gif)

## 23 — Étendu à plat ventre, se roule en boule, puis culbute

![Étendu à plat ventre, se roule en boule, puis culbute](23-se-met-en-boule.gif)

## 24 — Aplati à plat ventre, vu de dos, agite bras et jambes (deux versions)

![Aplati à plat ventre, vu de dos, agite bras et jambes (deux versions)](24-aplati.gif)

## 25 — Étendu à plat ventre, de face : agite les bras gueule ouverte, ou remue la tête, ou lève un bras en l'air et le tient, la gueule qui s'ouvre

![Étendu à plat ventre, de face : agite les bras gueule ouverte, ou remue la tête, ou lève un bras en l'air et le tient, la gueule qui s'ouvre](25-etendu-se-debat.gif)

## 26 — Serre les poings, en garde, dans quatre directions ; de trois quarts aussi (bd), deux versions, et une où il serre les dents, puis rejette la tête en arrière, un poing devant le visage

![Serre les poings, en garde, dans quatre directions ; de trois quarts aussi (bd), deux versions, et une où il serre les dents, puis rejette la tête en arrière, un poing devant le visage](26-poings-serres.gif)

## 27 — De profil, s'accroupit et saute, à droite et à gauche ; la retombée est l'élan joué à l'envers

![De profil, s'accroupit et saute, à droite et à gauche ; la retombée est l'élan joué à l'envers](27-saute-de-profil.gif)

## 28 — Tient une boule brune contre lui, la porte à sa bouche et l'avale (de face)

![Tient une boule brune contre lui, la porte à sa bouche et l'avale (de face)](28-avale-une-boule.gif)

## 29 — Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)

![Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)](29-avale-une-carapace.gif)

## 30 — De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche

![De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche](30-bouffees-de-profil.gif)

## 31 — Assis par terre, de face, pleure en se frottant les yeux avec les poings

![Assis par terre, de face, pleure en se frottant les yeux avec les poings](31-pleure.gif)

## 32 — De face, au milieu des flammes : rugit, puis referme la gueule ; ou rugit bras levés

![De face, au milieu des flammes : rugit, puis referme la gueule ; ou rugit bras levés](32-dans-les-flammes.gif)

## 33 — Joint les mains devant lui, l'air rusé, ricane, puis rit gueule ouverte (de face)

![Joint les mains devant lui, l'air rusé, ricane, puis rit gueule ouverte (de face)](33-joint-les-mains-et-ricane.gif)

## 34 — Bras croisés, hoche la tête, puis décroise les bras (de face, deux versions)

![Bras croisés, hoche la tête, puis décroise les bras (de face, deux versions)](34-bras-croises.gif)

## 35 — Agite les poings l'un après l'autre en criant (de face)

![Agite les poings l'un après l'autre en criant (de face)](35-agite-les-poings.gif)

## 36 — Se tourne et tend le bras sur le côté, puis le garde tendu : de face, et de dos (de trois quarts, hg)

![Se tourne et tend le bras sur le côté, puis le garde tendu : de face, et de dos (de trois quarts, hg)](36-tend-le-bras.gif)

## 37 — Ouvre la gueule de plus en plus grand et rugit, puis la referme (de face)

![Ouvre la gueule de plus en plus grand et rugit, puis la referme (de face)](37-ouvre-grand-la-gueule.gif)

## 38 — Rugit accroupi, griffes en avant, dans quatre directions ; de face aussi longuement, puis se redresse ; de profil aussi la gueule entrouverte, puis grande ouverte

![Rugit accroupi, griffes en avant, dans quatre directions ; de face aussi longuement, puis se redresse ; de profil aussi la gueule entrouverte, puis grande ouverte](38-rugit-accroupi.gif)

## 39 — Porte les mains à ses joues, puis crie, les mains sur les joues (de face)

![Porte les mains à ses joues, puis crie, les mains sur les joues (de face)](39-mains-sur-les-joues.gif)

## 40 — Parle, la gueule qui s'ouvre et se ferme, dans quatre directions ; puis d'autres versions, de dos, de face et de trois quarts (bd)

![Parle, la gueule qui s'ouvre et se ferme, dans quatre directions ; puis d'autres versions, de dos, de face et de trois quarts (bd)](40-parle.gif)

## 41 — Assis par terre, de face : parle en agitant les bras, se gratte la tête, ouvre les mains, regarde autour de lui

![Assis par terre, de face : parle en agitant les bras, se gratte la tête, ouvre les mains, regarde autour de lui](41-assis-par-terre.gif)

## 42 — Se met en garde et enchaîne les coups de poing, dans quatre directions

![Se met en garde et enchaîne les coups de poing, dans quatre directions](42-boxe.gif)

## 43 — De profil : lève le poing au ciel, l'abaisse en criant, puis grince des dents, le poing serré, en tremblant de rage, à gauche et à droite ; puis d'autres façons de grincer des dents, de profil et de face

![De profil : lève le poing au ciel, l'abaisse en criant, puis grince des dents, le poing serré, en tremblant de rage, à gauche et à droite ; puis d'autres façons de grincer des dents, de profil et de face](43-poing-au-ciel-et-rage.gif)

## 44 — Grand coup de poing de profil : arme le poing derrière lui, frappe de bas en haut dans une traînée jaune, puis garde le poing levé en criant, à gauche et à droite

![Grand coup de poing de profil : arme le poing derrière lui, frappe de bas en haut dans une traînée jaune, puis garde le poing levé en criant, à gauche et à droite](44-grand-coup-de-poing.gif)

## 45 — De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi

![De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi](45-saute-sur-place.gif)

## 46 — Blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main

![Blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main](46-blesse.gif)

## 47 — Debout, de face, regarde à gauche et à droite

![Debout, de face, regarde à gauche et à droite](47-regarde-a-gauche-et-a-droite.gif)

## 48 — De face, crie, les mains devant lui, puis se tourne vers sa droite en criant, et crie de profil en se penchant en avant

![De face, crie, les mains devant lui, puis se tourne vers sa droite en criant, et crie de profil en se penchant en avant](48-se-tourne-et-crie.gif)

## 49 — De profil, crie en abattant le bras de haut en bas, la main ouverte, puis le relève : à gauche ; à droite, la remontée seule

![De profil, crie en abattant le bras de haut en bas, la main ouverte, puis le relève : à gauche ; à droite, la remontée seule](49-abat-le-bras.gif)

## 50 — Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte

![Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte](50-rugit-bras-ecartes.gif)

## 51 — Debout, de face : bâille, s'assoupit les yeux fermés, puis se réveille en sursaut, les yeux écarquillés

![Debout, de face : bâille, s'assoupit les yeux fermés, puis se réveille en sursaut, les yeux écarquillés](51-baille-et-s-assoupit.gif)

## 52 — De face, bras écartés, serre les dents en se gonflant, puis se tourne vers sa gauche en rugissant, et reste penché en avant, de profil

![De face, bras écartés, serre les dents en se gonflant, puis se tourne vers sa gauche en rugissant, et reste penché en avant, de profil](52-se-gonfle-et-se-tourne.gif)

## 53 — De profil, à plat ventre, se soulève, puis avance à quatre pattes, à gauche ; puis la même allure aux couleurs pâlies

![De profil, à plat ventre, se soulève, puis avance à quatre pattes, à gauche ; puis la même allure aux couleurs pâlies](53-a-quatre-pattes.gif)

## 54 — De face : sursaute, gueule grande ouverte et griffes levées, puis se ramasse, ferme les yeux, et finit avec un sourire en coin

![De face : sursaute, gueule grande ouverte et griffes levées, puis se ramasse, ferme les yeux, et finit avec un sourire en coin](54-sursaute-et-sourit.gif)

## 55 — Se débat de profil en criant, retombe assis par terre, s'effondre à quatre pattes, dents serrées, deux fois ; puis se redresse assis, détourne longuement la tête, et revient de face

![Se débat de profil en criant, retombe assis par terre, s'effondre à quatre pattes, dents serrées, deux fois ; puis se redresse assis, détourne longuement la tête, et revient de face](55-se-debat-et-s-effondre.gif)
