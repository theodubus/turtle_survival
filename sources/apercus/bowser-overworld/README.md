# Aperçus de la planche 11, le Bowser classique

Faits par `apercus.py` (L-0033, T-0066), hors de `assets/` : ce que la planche permet de faire,
une action par GIF, ses directions dedans. La page ne montre que ce qui est peut-être encore à
retravailler (C-0022) ; validés, leurs GIF restent dans ce dossier : [00](00-calage.gif) (D-0110), [07](07-saute.gif) (D-0114), [11](11-tombe-a-plat-ventre.gif) (D-0119), [12](12-livre.gif) (D-0119), [13](13-leve-le-poing.gif) (D-0119), [15](15-boule-a-pics.gif) (D-0114), [17](17-tombe-du-ciel.gif) (D-0119), [18](18-se-releve.gif) (D-0119).

**Les transitions.** Sous chaque aperçu, un tableau disposé comme la grille de ses cases (le GIF
passe à la ligne celles qui ne tiennent pas dans 720 px, en 20, 29, 31 et 38) : dans
chacune, son nom, puis comment elle part de la pose neutre (debout, ou qui respire) et comment
elle y revient, avec les seules images de la planche (C-0020) : 🟢 **directe** ;
🟡 **un saut d'une frame**, une pose debout qui en diffère par la gueule, un bras,
une flexion ; 🔴 **impossible avec les images de la planche**, une autre posture, aucune transition n'existe sur
la planche : il faut des frames prises ailleurs ou créées. Une boucle se juge par sa frame la plus
proche de la pose neutre, par où l'on y entre et l'on en sort : ses deux couleurs sont les mêmes.
Une mesure, faite par `transitions.py`, dont `transitions.md` donne le détail, case par case.

Sous chaque case du GIF, sa direction et les rangées de la recette `possibilites.json` qu'elle
joue. Chaque case est centrée sur le centre des pixels pleins de Bowser, sa masse, et non sur le
milieu de sa boîte, qu'un bras tendu élargit : dans une action, Bowser tel qu'il commence ; dans
une boucle, en moyenne sur toutes ses frames. En 10, 21 et 22, où il tient quelque chose devant
lui, la case est centrée sur ses pieds : l'objet ne compte pas (D-0114). Ses pieds sont sur le bas
de la case, sauf en 09, où la carapace qui culbute en l'air est centrée en hauteur sur le repère
du centre.

Un aperçu ne dépasse pas 720 px de large, pour que la page ne le réduise pas : son titre et ses
légendes se plient, ses cases passent à la ligne ; en 05, le coup de poing sur place est sous le
glissé (D-0114).

Les traits bleus sur les bords d'une case : en haut et en bas, le milieu de Bowser ; à gauche
et à droite, la hauteur du point où le jeu centrerait son image, 32 px au-dessus de ses pieds
(le milieu de Bowser debout), une proposition que l'extraction fixera. Le jeu dessine chaque
image centrée sur la position du joueur, et l'extraction calera les frames par les pieds
(ADR-0004) : debout, de profil ou de face, Bowser mesure 62 px, de dos 68, ses piques au-dessus
de la tête ; ses pieds ne bougent pas quand il se tourne, sa tête si. 00, validé, le montre, avec
les deux autres calages possibles (D-0109).

Le rythme est celui de l'aperçu, pas celui du jeu. Dans 04, chaque direction fait sa brasse
en 800 ms, sauf h, d et g, en 600 : aucune frame n'y reste plus de 100 ms (D-0117). Dans 04 bis,
chaque coup de bras dure 400 ms, dans toutes les directions, ses frames à parts égales (D-0119) :
de dos, les deux bras font leur coup ensemble, et la brasse dure 400 ms ; ailleurs, un bras puis
l'autre, 800 ms ; de face, 50 ms par frame, le rythme validé en D-0114 ; de profil, 100 ms. Dans
06, les huit cases durent le temps de la plus longue, et reviennent ensemble à la pose debout :
leurs frames vont de 80 à 100 ms (D-0119). Aucune image du GIF ne dure moins de 20 ms : les
navigateurs jouent à 100 ms une image de 10 ms (D-0116).

En 05, en g et bg, les pieds restent sur le sol pendant tout le coup ; en 07 bis, l'envol et le
haut du saut partent du sol, et seul l'aperçu les soulève ; en 26, Bowser se cale par le centre de
sa masse, la planche le décalant à mesure qu'il décroise les bras (D-0116) ; en 27, par ses pieds,
la planche le décalant à mesure qu'il tend le bras (D-0117). Dans 14, une case qui boucle se
répète autant de fois qu'elle tient dans la plus longue, puis tient sa dernière image ; ses
transitions sont jugées comme celles d'une boucle.

Les aperçus sont numérotés à la suite (D-0115, C-0021) ; 04 bis et 07 bis sont des versions de 04
et 07, et gardent leur numéro. Retirés : la réception, la fin du saut, réunie à 07 (D-0107) ; deux
poses sans lien (`b139_01`, à plat ventre, puis roulé en boule) et la marche de face de 01 redite
(`b015_01`, frame pour frame, au contour près) (D-0111) ; et à la demande de l'humain, deux
aperçus en D-0111, le saut bras tendu vers le haut en D-0114, les mains sur les joues en D-0115,
le ventre seul, sans tête, de 14 (`b027`) en D-0117 ; en D-0119, les anciens 20 (rugit tête levée,
de profil), 21 (le buisson) et 22 (étendu, se débat), et la case de dos de 27 (hg). L'ancien 10 bis
est la case de droite de 10 (D-0119). 14 réunit les Bowser gros de la planche, parmi ceux des
aperçus que l'humain n'a pas fait retirer : ceux de l'ancien aperçu « assis par terre » (D-0115),
et ceux de « ouvre grand la gueule », « bâille et s'assoupit » et « à quatre pattes » (D-0116) ;
dans les flammes, retiré en D-0111, il n'y est plus. 41 et 42 séparent la chute de l'étalé par
terre, qui ouvre 42 (D-0116).

Des frames créées, qui ne sont pas sur la planche, et que la légende de leur case nomme : en 04 et
04 bis, la brasse de face (b), et en bd et bg, le bras du fond à mi-chemin, quand il sort et quand
il rentre, et le bras de devant qui avance et revient en trois frames au lieu d'une ; en 04 bis
aussi, en hd et hg, le bras qui se lève et redescend en trois frames, et en d et g, le bras du
fond qui sort et rentre en deux (D-0119) ; en 06, Bowser qui se redresse après le souffle (d, b,
g). En 37, la droite est le miroir de la gauche : la planche n'en a que la remontée, au pixel le
miroir de celle de gauche, et la décale d'un pixel par frame (D-0115).

## 01 — Marche, dans les huit directions

![Marche, dans les huit directions](01-marche.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟢 | **h**<br>🟢 → 🟢 | **hd**<br>🟢 → 🟢 |
| **g**<br>🟢 → 🟢 |   | **d**<br>🟢 → 🟢 |
| **bg**<br>🟡 → 🟡 | **b**<br>🟢 → 🟢 | **bd**<br>🟡 → 🟡 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 02 — Debout, immobile, dans les huit directions (une image chacune)

![Debout, immobile, dans les huit directions (une image chacune)](02-debout.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟢 | **h**<br>🟢 → 🟢 | **hd**<br>🟢 → 🟢 |
| **g**<br>🟢 → 🟢 |   | **d**<br>🟢 → 🟢 |
| **bg**<br>🟢 → 🟢 | **b**<br>🟢 → 🟢 | **bd**<br>🟢 → 🟢 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 03 — Debout, respire sur place, dans les huit directions

![Debout, respire sur place, dans les huit directions](03-respire.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟢 | **h**<br>🟢 → 🟢 | **hd**<br>🟢 → 🟢 |
| **g**<br>🟢 → 🟢 |   | **d**<br>🟢 → 🟢 |
| **bg**<br>🟢 → 🟢 | **b**<br>🟢 → 🟢 | **bd**<br>🟢 → 🟢 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 04 — Nage la brasse, dans les huit directions

![Nage la brasse, dans les huit directions](04-nage.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🔴 → 🔴 | **h**<br>🟡 → 🟡 | **hd**<br>🔴 → 🔴 |
| **g**<br>🔴 → 🔴 |   | **d**<br>🔴 → 🔴 |
| **bg**<br>🟡 → 🟡 | **b**<br>🟡 → 🟡 | **bd**<br>🟡 → 🟡 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent
- des frames créées dans l'action même, qui ne sont pas sur la planche et ne font aucune de ces transitions, marquées dans la légende (bd, b, bg)

## 04 bis — Nage la brasse, dans les huit directions, chaque coup de bras dans le même temps

![Nage la brasse, dans les huit directions, chaque coup de bras dans le même temps](04bis-nage-meme-coup-de-bras.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🔴 → 🔴 | **h**<br>🟡 → 🟡 | **hd**<br>🔴 → 🔴 |
| **g**<br>🔴 → 🔴 |   | **d**<br>🔴 → 🔴 |
| **bg**<br>🟡 → 🟡 | **b**<br>🟡 → 🟡 | **bd**<br>🟡 → 🟡 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent
- des frames créées dans l'action même, qui ne sont pas sur la planche et ne font aucune de ces transitions, marquées dans la légende (hd, d, bd, b, bg, g, hg)

## 05 — Coup de poing, huit directions, de deux façons : en haut glissé (arme, frappe, tient le poing en glissant en avant, revient), en bas sur place (arme, frappe, tient, revient)

![Coup de poing, huit directions, de deux façons : en haut glissé (arme, frappe, tient le poing en glissant en avant, revient), en bas sur place (arme, frappe, tient, revient)](05-coup-de-poing.gif)

|   |   |   |
|:-:|:-:|:-:|
| **glissé · hg**<br>🔴 → 🟡 | **glissé · h**<br>🟡 → 🟡 | **glissé · hd**<br>🟡 → 🟡 |
| **glissé · g**<br>🟡 → 🟡 |   | **glissé · d**<br>🔴 → 🔴 |
| **glissé · bg**<br>🟡 → 🟡 | **glissé · b**<br>🟡 → 🟡 | **glissé · bd**<br>🟡 → 🟡 |
| **sur place · hg**<br>🔴 → 🟡 | **sur place · h**<br>🟡 → 🟡 | **sur place · hd**<br>🟡 → 🟡 |
| **sur place · g**<br>🟡 → 🟡 |   | **sur place · d**<br>🔴 → 🟡 |
| **sur place · bg**<br>🟡 → 🟡 | **sur place · b**<br>🟡 → 🟡 | **sur place · bd**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 06 — Souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, revient) ; avant et après le souffle, des frames d'autres actions ; les flammes manquent

![Souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, revient) ; avant et après le souffle, des frames d'autres actions ; les flammes manquent](06-souffle-de-feu.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟡 → 🟢 | **h**<br>🟡 → 🟡 | **hd**<br>🟡 → 🟢 |
| **g**<br>🔴 → 🔴 |   | **d**<br>🔴 → 🔴 |
| **bg**<br>🔴 → 🟡 | **b**<br>🔴 → 🔴 | **bd**<br>🔴 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient
- l'aperçu fait ces transitions d'images empruntées à d'autres actions, nommées dans la légende de chaque case (h, hd, d, bd, b, bg, g, hg)
- et de frames créées, qui ne sont pas sur la planche, marquées dans la légende (d, b, g)

## 07 bis — Le même saut, huit directions, plus longtemps en l'air : l'envol et le haut du saut tenus, Bowser soulevé par l'aperçu

![Le même saut, huit directions, plus longtemps en l'air : l'envol et le haut du saut tenus, Bowser soulevé par l'aperçu](07bis-saute-plus-longtemps.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟡 | **h**<br>🟡 → 🟢 | **hd**<br>🟢 → 🟡 |
| **g**<br>🟡 → 🟡 |   | **d**<br>🟡 → 🟡 |
| **bg**<br>🟡 → 🟡 | **b**<br>🟡 → 🟡 | **bd**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 08 — Rentre dans sa carapace, glisse, puis en ressort, huit directions ; rentrer est ressortir joué à l'envers

![Rentre dans sa carapace, glisse, puis en ressort, huit directions ; rentrer est ressortir joué à l'envers](08-carapace.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟢 | **h**<br>🟡 → 🟡 | **hd**<br>🟢 → 🟢 |
| **g**<br>🟡 → 🟡 |   | **d**<br>🟡 → 🟡 |
| **bg**<br>🟡 → 🟡 | **b**<br>🔴 → 🔴 | **bd**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient
- l'entrée n'est pas sur la planche : c'est la sortie jouée à l'envers (h, hd, d, bd, b, bg, g, hg)

## 09 — La carapace seule, qui culbute en l'air, huit séries

![La carapace seule, qui culbute en l'air, huit séries](09-carapace-culbute.gif)

|   |   |   |   |
|:-:|:-:|:-:|:-:|
| **b042_09**<br>🔴 → 🔴 | **b042_10**<br>🔴 → 🔴 | **b042_11**<br>🔴 → 🔴 | **b042_12**<br>🔴 → 🔴 |
| **b042_13**<br>🔴 → 🔴 | **b042_14**<br>🔴 → 🔴 | **b042_15**<br>🔴 → 🔴 | **b042_16**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 10 — Rit, de face : porte les mains à son visage, glousse derrière, puis rit la tête renversée, gueule grande ouverte ; à droite, mange d'abord un champignon et serre les poings

![Rit, de face : porte les mains à son visage, glousse derrière, puis rit la tête renversée, gueule grande ouverte ; à droite, mange d'abord un champignon et serre les poings](10-rit.gif)

|   |   |
|:-:|:-:|
| **rit**<br>🔴 → 🔴 | **mange un champignon, puis rit**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 14 — Bowser gros : assis par terre, s'assoit (trois versions, la première se relève ensuite), s'arrondit, se tasse, crie, parle, se gratte la tête, ouvre les mains, regarde autour de lui, cligne des yeux ; debout, ouvre grand la gueule, bâille et s'assoupit, les bras levés ; de profil, à quatre pattes

![Bowser gros : assis par terre, s'assoit (trois versions, la première se relève ensuite), s'arrondit, se tasse, crie, parle, se gratte la tête, ouvre les mains, regarde autour de lui, cligne des yeux ; debout, ouvre grand la gueule, bâille et s'assoupit, les bras levés ; de profil, à quatre pattes](14-gros.gif)

|   |   |   |
|:-:|:-:|:-:|
| **s'assoit puis se relève**<br>🟢 → 🟢 | **s'assoit · b133_01 b133_02**<br>🔴 → 🔴 | **s'assoit · b119_01 b119_02**<br>🟡 → 🔴 |
| **s'arrondit les poings au sol**<br>🔴 → 🔴 | **se tasse et ouvre la gueule (poings au sol)** ↻<br>🔴 → 🔴 | **crie les poings au sol** ↻<br>🔴 → 🔴 |
| **parle en agitant les bras** ↻<br>🔴 → 🔴 | **se gratte la tête** ↻<br>🔴 → 🔴 | **ouvre les mains** ↻<br>🔴 → 🔴 |
| **regarde autour de lui** ↻<br>🔴 → 🔴 | **crie** ↻<br>🔴 → 🔴 | **cligne des yeux** ↻<br>🔴 → 🔴 |
| **ouvre grand la gueule et rugit, puis la referme**<br>🟡 → 🟡 | **bâille, s'assoupit, se réveille en sursaut**<br>🟢 → 🔴 | **debout les bras levés (une image)**<br>🔴 → 🔴 |
| **g · à plat ventre, se soulève, avance à quatre pattes**<br>🔴 → 🟡 | **g · à quatre pattes, couleurs pâlies** ↻<br>🟡 → 🟡 |   |

- des actions, et des cases qui bouclent, marquées ↻, où l'on entre et dont on sort par leur frame la plus proche de la pose neutre

## 16 — Culbute en l'air, roulé sur lui-même, dans les huit directions

![Culbute en l'air, roulé sur lui-même, dans les huit directions](16-culbute.gif)

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🔴 → 🔴 | **h**<br>🔴 → 🔴 | **hd**<br>🔴 → 🔴 |
| **g**<br>🔴 → 🔴 |   | **d**<br>🔴 → 🔴 |
| **bg**<br>🔴 → 🔴 | **b**<br>🔴 → 🔴 | **bd**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 19 — De profil, se met en position, puis pousse devant lui, à droite et à gauche

![De profil, se met en position, puis pousse devant lui, à droite et à gauche](19-pousse.gif)

|   |   |
|:-:|:-:|
| **d**<br>🟡 → 🟡 | **g**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 20 — Serre les poings, en garde, dans quatre directions ; de trois quarts aussi (bd), deux versions, et une où il serre les dents, puis rejette la tête en arrière, un poing devant le visage

![Serre les poings, en garde, dans quatre directions ; de trois quarts aussi (bd), deux versions, et une où il serre les dents, puis rejette la tête en arrière, un poing devant le visage](20-poings-serres.gif)

|   |   |   |   |
|:-:|:-:|:-:|:-:|
| **h**<br>🟡 → 🟡 | **d**<br>🔴 → 🔴 | **b**<br>🔴 → 🔴 | **g**<br>🔴 → 🔴 |
| **bd · b124_01**<br>🔴 → 🔴 | **bd · b125_01**<br>🔴 → 🔴 | **bd · b131_01**<br>🔴 → 🔴 |   |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 21 — Tient un champignon contre lui, le porte à sa bouche et l'avale (de face) ; le début de la case de droite de 10

![Tient un champignon contre lui, le porte à sa bouche et l'avale (de face) ; le début de la case de droite de 10](21-avale-une-boule.gif)

|   |
|:-:|
| **b039_02 b039_03**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 22 — Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)

![Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)](22-avale-une-carapace.gif)

|   |
|:-:|
| **b143_02 b143_03 b143_04**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 23 — De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche

![De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche](23-bouffees-de-profil.gif)

|   |   |
|:-:|:-:|
| **d**<br>🟡 → 🟡 | **g**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 24 — Assis par terre, de face, pleure en se frottant les yeux avec les poings

![Assis par terre, de face, pleure en se frottant les yeux avec les poings](24-pleure.gif)

|   |
|:-:|
| **b142_03**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 25 — Joint les mains devant lui, l'air rusé, ricane, puis rit gueule ouverte (de face)

![Joint les mains devant lui, l'air rusé, ricane, puis rit gueule ouverte (de face)](25-joint-les-mains-et-ricane.gif)

|   |
|:-:|
| **b008_01 b008_02 b008_03 b008_04**<br>🟡 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 26 — Bras croisés, hoche la tête, puis décroise les bras (de face, deux versions)

![Bras croisés, hoche la tête, puis décroise les bras (de face, deux versions)](26-bras-croises.gif)

|   |   |
|:-:|:-:|
| **b012_01 b012_02**<br>🔴 → 🟡 | **b051_01 b050_01 b050_02**<br>🔴 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 27 — Se tourne et tend le bras sur le côté, puis le garde tendu (de face)

![Se tourne et tend le bras sur le côté, puis le garde tendu (de face)](27-tend-le-bras.gif)

|   |
|:-:|
| **b**<br>🟡 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 28 — Rugit accroupi, griffes en avant, dans quatre directions ; de face aussi longuement, puis se redresse ; de profil aussi la gueule entrouverte, puis grande ouverte

![Rugit accroupi, griffes en avant, dans quatre directions ; de face aussi longuement, puis se redresse ; de profil aussi la gueule entrouverte, puis grande ouverte](28-rugit-accroupi.gif)

|   |   |   |   |
|:-:|:-:|:-:|:-:|
| **h**<br>🟡 → 🟡 | **d · b044_01**<br>🔴 → 🔴 | **b · b035_02**<br>🔴 → 🔴 | **g · b044_02**<br>🔴 → 🔴 |
| **b · b162_01 b162_02**<br>🔴 → 🔴 | **d · b072_01 b072_02**<br>🔴 → 🔴 |   | **g · b072_03 b072_04**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 29 — Parle, la gueule qui s'ouvre et se ferme, dans quatre directions ; puis d'autres versions, de dos, de face et de trois quarts (bd)

![Parle, la gueule qui s'ouvre et se ferme, dans quatre directions ; puis d'autres versions, de dos, de face et de trois quarts (bd)](29-parle.gif)

|   |   |   |   |   |   |
|:-:|:-:|:-:|:-:|:-:|:-:|
| **h · b036_01**<br>🟡 → 🟡 | **d**<br>🟡 → 🟡 | **b · b036_02**<br>🟡 → 🟡 | **g**<br>🟡 → 🟡 |   |   |
| **h · b047_01**<br>🟡 → 🟡 | **b · b047_02**<br>🟡 → 🟡 | **b · b053_02**<br>🟡 → 🟡 | **b · b053_03**<br>🟡 → 🟡 | **b · b059_01**<br>🔴 → 🔴 | **bd**<br>🟡 → 🟡 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 30 — Se met en garde et enchaîne les coups de poing, dans quatre directions

![Se met en garde et enchaîne les coups de poing, dans quatre directions](30-boxe.gif)

|   |   |   |
|:-:|:-:|:-:|
|   | **h**<br>🟡 → 🟡 |   |
| **g**<br>🟡 → 🔴 |   | **d**<br>🟡 → 🔴 |
|   | **b**<br>🟡 → 🔴 |   |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 31 — De profil : lève le poing au ciel, l'abaisse en criant, puis grince des dents, le poing serré, en tremblant de rage, à gauche et à droite ; puis d'autres façons de grincer des dents, de profil et de face

![De profil : lève le poing au ciel, l'abaisse en criant, puis grince des dents, le poing serré, en tremblant de rage, à gauche et à droite ; puis d'autres façons de grincer des dents, de profil et de face](31-poing-au-ciel-et-rage.gif)

|   |   |   |   |   |
|:-:|:-:|:-:|:-:|:-:|
| **g · b074_05 b079_01 b074_01 b074_02**<br>🔴 → 🔴 | **d · b111_02 b116_01 b111_02 b108_01 b108_02**<br>🔴 → 🔴 |   |   |   |
| **g · b074_03**<br>🔴 → 🔴 | **g · b074_04**<br>🔴 → 🔴 | **d · b111_01**<br>🔴 → 🔴 | **d · b112_01**<br>🔴 → 🔴 | **b**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 32 — Grand coup de poing de profil : arme le poing derrière lui, frappe de bas en haut dans une traînée jaune, puis garde le poing levé en criant, à gauche et à droite

![Grand coup de poing de profil : arme le poing derrière lui, frappe de bas en haut dans une traînée jaune, puis garde le poing levé en criant, à gauche et à droite](32-grand-coup-de-poing.gif)

|   |   |
|:-:|:-:|
| **g**<br>🟡 → 🔴 | **d**<br>🟡 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 33 — De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi

![De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi](33-saute-sur-place.gif)

|   |
|:-:|
| **b176_01**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 34 — Blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main

![Blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main](34-blesse.gif)

|   |   |   |
|:-:|:-:|:-:|
| **se redresse**<br>🔴 → 🔴 | **crie**<br>🔴 → 🔴 | **parle**<br>🔴 → 🔴 |
| **regarde**<br>🔴 → 🔴 | **tourne la tête**<br>🔴 → 🔴 | **ouvre la main**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 35 — Debout, de face, regarde à gauche et à droite

![Debout, de face, regarde à gauche et à droite](35-regarde-a-gauche-et-a-droite.gif)

|   |
|:-:|
| **b137_01**<br>🟡 → 🟡 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 36 — De face, crie, les mains devant lui, puis se tourne vers sa droite en criant, et crie de profil en se penchant en avant

![De face, crie, les mains devant lui, puis se tourne vers sa droite en criant, et crie de profil en se penchant en avant](36-se-tourne-et-crie.gif)

|   |
|:-:|
| **d**<br>🔴 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 37 — De profil, crie en abattant le bras de haut en bas, la main ouverte, puis le relève, à gauche et à droite

![De profil, crie en abattant le bras de haut en bas, la main ouverte, puis le relève, à gauche et à droite](37-abat-le-bras.gif)

|   |   |
|:-:|:-:|
| **g**<br>🔴 → 🔴 | **d**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 38 — Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte

![Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte](38-rugit-bras-ecartes.gif)

|   |   |   |   |
|:-:|:-:|:-:|:-:|
| **h · b055_01**<br>🔴 → 🔴 | **b · b055_02**<br>🔴 → 🔴 | **h · b102_01**<br>🔴 → 🔴 | **b · b102_02**<br>🔴 → 🔴 |
| **b · b167_01**<br>🔴 → 🔴 |   |   |   |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 39 — De face, bras écartés, serre les dents en se gonflant, puis se tourne vers sa gauche en rugissant, et reste penché en avant, de profil

![De face, bras écartés, serre les dents en se gonflant, puis se tourne vers sa gauche en rugissant, et reste penché en avant, de profil](39-se-gonfle-et-se-tourne.gif)

|   |
|:-:|
| **g**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 40 — De face : sursaute, gueule grande ouverte et griffes levées, puis se ramasse, ferme les yeux, et finit avec un sourire en coin

![De face : sursaute, gueule grande ouverte et griffes levées, puis se ramasse, ferme les yeux, et finit avec un sourire en coin](40-sursaute-et-sourit.gif)

|   |
|:-:|
| **b164_01**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 41 — De profil, se débat en tombant, en criant : à gauche, puis retombe assis par terre ; à droite (la planche n'a pas sa chute assise)

![De profil, se débat en tombant, en criant : à gauche, puis retombe assis par terre ; à droite (la planche n'a pas sa chute assise)](41-se-debat-en-tombant.gif)

|   |   |
|:-:|:-:|
| **g**<br>🔴 → 🔴 | **d**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 42 — Étalé par terre, de face, se soulève et se redresse assis, les poings au sol, détourne longuement la tête, puis revient de face

![Étalé par terre, de face, se soulève et se redresse assis, les poings au sol, détourne longuement la tête, puis revient de face](42-etale-se-redresse-et-boude.gif)

|   |
|:-:|
| **b151_01, 19 à 27**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient
