# Aperçus de la planche 11, le Bowser classique

Faits par `apercus.py` (L-0033, T-0066), hors de `assets/` : ce que la planche permet de faire,
une action par GIF, ses directions dedans. La page ne montre que ce qui est peut-être encore à
retravailler (C-0022) ; validés, leurs GIF restent dans ce dossier : [00](00-calage.gif) (D-0110), [07](07-saute.gif) (D-0114), [10](10-rit.gif) (D-0122), [11](11-tombe-a-plat-ventre.gif) (D-0119), [12](12-livre.gif) (D-0119), [13](13-leve-le-poing.gif) (D-0119), [14](14-boule-a-pics.gif) (D-0114), [16](16-tombe-du-ciel.gif) (D-0119), [17](17-se-releve.gif) (D-0119), [21](21-avale-une-boule.gif) (D-0121), [24](24-pleure.gif) (D-0120), [25](25-joint-les-mains-et-ricane.gif) (D-0120), [26](26-bras-croises.gif) (D-0120), [27](27-tend-le-bras.gif) (D-0120), [28](28-parle.gif) (D-0121), [29](29-boxe.gif) (D-0121), [31](31-grand-coup-de-poing.gif) (D-0120), [32](32-saute-sur-place.gif) (D-0121), [33](33-blesse.gif) (D-0121), [34](34-regarde-a-gauche-et-a-droite.gif) (D-0120), [35](35-se-tourne-et-crie.gif) (D-0121), [37](37-se-gonfle-et-se-tourne.gif) (D-0122).

**Les transitions.** Sous chaque aperçu, un tableau disposé comme la grille de ses cases (le GIF
passe à la ligne celles qui ne tiennent pas dans 720 px, en 30 et 36) : dans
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

Le rythme est celui de l'aperçu, pas celui du jeu. Dans 04, chaque coup de bras dure 400 ms,
dans toutes les directions, ses frames à parts égales (D-0119) : de dos, les deux bras font leur
coup ensemble, 400 ms pour sortir et 400 pour rentrer, leurs poses extrêmes tenues deux frames
(D-0120) ; ailleurs, un bras puis l'autre : la brasse dure 800 ms partout ; de face, 50 ms par
frame, le rythme validé en D-0114 ; de profil, 100 ms. En bd et bg, la frame 6 de la planche, le
bras de devant au plus loin derrière lui, est tenue deux frames, 80 ms : jouée une seule, 60 ms,
elle passait comme un éclair, le glitch d'une frame que l'humain y voyait (D-0121, D-0122). Dans
06, les huit cases durent le temps de la plus longue, et reviennent ensemble à la pose debout :
leurs frames vont de 80 à 100 ms (D-0119). Aucune image du GIF ne dure moins de 20 ms : les
navigateurs jouent à 100 ms une image de 10 ms (D-0116).

En 05, en g et bg, les pieds restent sur le sol pendant tout le coup ; en 07 bis, l'envol et le
haut du saut partent du sol, et seul l'aperçu les soulève ; en 20, la dernière case (tête rejetée)
se cale par ses pieds, que la planche décale de 15 px pendant qu'il rejette la tête (D-0120,
D-0121) ; en 29,
après la garde et le premier coup, les coups reprennent leur cycle sans repasser par la garde
(D-0120).

Les aperçus sont numérotés à la suite (D-0115, C-0021) ; 07 bis est une version de 07, et garde
son numéro. 04 est l'ancien 04 bis (D-0118, D-0122) ; 19 bis, la dernière case de l'ancien 19
calée par ses pieds, a pris sa place (D-0121), puis l'ancien 19 s'est séparé en deux, 19 et 20,
les suivants décalés d'un numéro (D-0122). Retirés : la réception, la fin du saut, réunie à
07 (D-0107) ; deux poses sans lien (`b139_01`, à plat ventre, puis roulé en boule) et la marche de
face de 01 redite (`b015_01`, frame pour frame, au contour près) (D-0111) ; et à la demande de
l'humain, deux aperçus en D-0111, le saut bras tendu vers le haut en D-0114, les mains sur les
joues en D-0115 ; en D-0119, rugit tête levée de profil, le buisson et étendu, se débat, et la
case de dos de 27 (hg) ; en D-0120, les Bowser gros (l'ancien 14 : la planche n'a pas de Bowser
gros qui marche), rugit accroupi, abat le bras, sursaute et sourit, et dans 28 toutes les cases
sauf `b053_02` ; en D-0122, la première nage, où chaque direction faisait sa brasse en 800 ms,
sauf d et g, en 600. L'ancien 10 bis est la case de droite de 10 (D-0119). 38 et 39 séparent la
chute de l'étalé par terre, qui ouvre 39 (D-0116).

Des frames créées, qui ne sont pas sur la planche, et que la légende de leur case nomme : en 04,
la brasse de face (b), et en bd et bg, le bras du fond à mi-chemin, quand il sort et quand il
rentre, et le bras de devant qui avance et revient en trois frames au lieu d'une, dix de leurs
pixels retouchés (D-0120) ; en hd et hg, le bras qui se lève et redescend en trois frames, et en
d et g, le bras du fond qui sort et rentre en deux (D-0119) ; en 06, Bowser
qui se redresse après le souffle (d, b, g).

## 01 — Marche, dans les huit directions

<img src="01-marche.gif?v=e7117034" alt="Marche, dans les huit directions">

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟢 | **h**<br>🟢 → 🟢 | **hd**<br>🟢 → 🟢 |
| **g**<br>🟢 → 🟢 |   | **d**<br>🟢 → 🟢 |
| **bg**<br>🟡 → 🟡 | **b**<br>🟢 → 🟢 | **bd**<br>🟡 → 🟡 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 02 — Debout, immobile, dans les huit directions (une image chacune)

<img src="02-debout.gif?v=71d65fdb" alt="Debout, immobile, dans les huit directions (une image chacune)">

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟢 | **h**<br>🟢 → 🟢 | **hd**<br>🟢 → 🟢 |
| **g**<br>🟢 → 🟢 |   | **d**<br>🟢 → 🟢 |
| **bg**<br>🟢 → 🟢 | **b**<br>🟢 → 🟢 | **bd**<br>🟢 → 🟢 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 03 — Debout, respire sur place, dans les huit directions

<img src="03-respire.gif?v=5c4bf730" alt="Debout, respire sur place, dans les huit directions">

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟢 | **h**<br>🟢 → 🟢 | **hd**<br>🟢 → 🟢 |
| **g**<br>🟢 → 🟢 |   | **d**<br>🟢 → 🟢 |
| **bg**<br>🟢 → 🟢 | **b**<br>🟢 → 🟢 | **bd**<br>🟢 → 🟢 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 04 — Nage la brasse, dans les huit directions, chaque coup de bras dans le même temps

<img src="04-nage.gif?v=de0fc1f5" alt="Nage la brasse, dans les huit directions, chaque coup de bras dans le même temps">

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🔴 → 🔴 | **h**<br>🟡 → 🟡 | **hd**<br>🔴 → 🔴 |
| **g**<br>🔴 → 🔴 |   | **d**<br>🔴 → 🔴 |
| **bg**<br>🟡 → 🟡 | **b**<br>🟡 → 🟡 | **bd**<br>🟡 → 🟡 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent
- des frames créées dans l'action même, qui ne sont pas sur la planche et ne font aucune de ces transitions, marquées dans la légende (hd, d, bd, b, bg, g, hg)

## 05 — Coup de poing, huit directions, de deux façons : en haut glissé (arme, frappe, tient le poing en glissant en avant, revient), en bas sur place (arme, frappe, tient, revient)

<img src="05-coup-de-poing.gif?v=39906dfc" alt="Coup de poing, huit directions, de deux façons : en haut glissé (arme, frappe, tient le poing en glissant en avant, revient), en bas sur place (arme, frappe, tient, revient)">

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

<img src="06-souffle-de-feu.gif?v=2df4b369" alt="Souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, revient) ; avant et après le souffle, des frames d&#x27;autres actions ; les flammes manquent">

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟡 → 🟢 | **h**<br>🟡 → 🟡 | **hd**<br>🟡 → 🟢 |
| **g**<br>🔴 → 🔴 |   | **d**<br>🔴 → 🔴 |
| **bg**<br>🔴 → 🟡 | **b**<br>🔴 → 🔴 | **bd**<br>🔴 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient
- l'aperçu fait ces transitions d'images empruntées à d'autres actions, nommées dans la légende de chaque case (h, hd, d, bd, b, bg, g, hg)
- et de frames créées, qui ne sont pas sur la planche, marquées dans la légende (d, b, g)

## 07 bis — Le même saut, huit directions, plus longtemps en l'air : l'envol et le haut du saut tenus, Bowser soulevé par l'aperçu

<img src="07bis-saute-plus-longtemps.gif?v=7a57a555" alt="Le même saut, huit directions, plus longtemps en l&#x27;air : l&#x27;envol et le haut du saut tenus, Bowser soulevé par l&#x27;aperçu">

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟡 | **h**<br>🟡 → 🟢 | **hd**<br>🟢 → 🟡 |
| **g**<br>🟡 → 🟡 |   | **d**<br>🟡 → 🟡 |
| **bg**<br>🟡 → 🟡 | **b**<br>🟡 → 🟡 | **bd**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 08 — Rentre dans sa carapace, glisse, puis en ressort, huit directions ; rentrer est ressortir joué à l'envers

<img src="08-carapace.gif?v=a7b9487a" alt="Rentre dans sa carapace, glisse, puis en ressort, huit directions ; rentrer est ressortir joué à l&#x27;envers">

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🟢 → 🟢 | **h**<br>🟡 → 🟡 | **hd**<br>🟢 → 🟢 |
| **g**<br>🟡 → 🟡 |   | **d**<br>🟡 → 🟡 |
| **bg**<br>🟡 → 🟡 | **b**<br>🔴 → 🔴 | **bd**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient
- l'entrée n'est pas sur la planche : c'est la sortie jouée à l'envers (h, hd, d, bd, b, bg, g, hg)

## 09 — La carapace seule, qui culbute en l'air, huit séries

<img src="09-carapace-culbute.gif?v=ef1ebae3" alt="La carapace seule, qui culbute en l&#x27;air, huit séries">

|   |   |   |   |
|:-:|:-:|:-:|:-:|
| **b042_09**<br>🔴 → 🔴 | **b042_10**<br>🔴 → 🔴 | **b042_11**<br>🔴 → 🔴 | **b042_12**<br>🔴 → 🔴 |
| **b042_13**<br>🔴 → 🔴 | **b042_14**<br>🔴 → 🔴 | **b042_15**<br>🔴 → 🔴 | **b042_16**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 15 — Culbute en l'air, roulé sur lui-même, dans les huit directions

<img src="15-culbute.gif?v=097876a7" alt="Culbute en l&#x27;air, roulé sur lui-même, dans les huit directions">

|   |   |   |
|:-:|:-:|:-:|
| **hg**<br>🔴 → 🔴 | **h**<br>🔴 → 🔴 | **hd**<br>🔴 → 🔴 |
| **g**<br>🔴 → 🔴 |   | **d**<br>🔴 → 🔴 |
| **bg**<br>🔴 → 🔴 | **b**<br>🔴 → 🔴 | **bd**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 18 — De profil, se met en position, puis pousse devant lui, à droite et à gauche

<img src="18-pousse.gif?v=d7778770" alt="De profil, se met en position, puis pousse devant lui, à droite et à gauche">

|   |   |
|:-:|:-:|
| **d**<br>🟡 → 🟡 | **g**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 19 — Énervé, serre les poings et les dents, dans quatre directions

<img src="19-poings-serres.gif?v=117d14a4" alt="Énervé, serre les poings et les dents, dans quatre directions">

|   |   |   |   |
|:-:|:-:|:-:|:-:|
| **h**<br>🟡 → 🟡 | **d**<br>🔴 → 🔴 | **b**<br>🔴 → 🔴 | **g**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 20 — Tire quelque chose vers lui, arc-bouté, de trois quarts (bd) : les dents serrées, les yeux plissés, puis en rejetant la tête en arrière

<img src="20-tire-arc-boute.gif?v=865efb65" alt="Tire quelque chose vers lui, arc-bouté, de trois quarts (bd) : les dents serrées, les yeux plissés, puis en rejetant la tête en arrière">

|   |   |   |
|:-:|:-:|:-:|
| **dents serrées · bd**<br>🔴 → 🔴 | **yeux plissés · bd**<br>🔴 → 🔴 | **tête rejetée · bd**<br>🔴 → 🔴 |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 22 — Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)

<img src="22-avale-une-carapace.gif?v=5cf879c1" alt="Sort une carapace verte, la tient, la porte à sa bouche et l&#x27;avale (de face)">

|   |
|:-:|
| **b143_02 b143_03 b143_04**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 23 — De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche

<img src="23-bouffees-de-profil.gif?v=374506d1" alt="De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche">

|   |   |
|:-:|:-:|
| **d**<br>🟡 → 🟡 | **g**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 30 — De profil : lève le poing au ciel, l'abaisse en criant, puis grince des dents, le poing serré, en tremblant de rage, à gauche et à droite ; puis d'autres façons de grincer des dents, de profil et de face

<img src="30-poing-au-ciel-et-rage.gif?v=59fba215" alt="De profil : lève le poing au ciel, l&#x27;abaisse en criant, puis grince des dents, le poing serré, en tremblant de rage, à gauche et à droite ; puis d&#x27;autres façons de grincer des dents, de profil et de face">

|   |   |   |   |   |
|:-:|:-:|:-:|:-:|:-:|
| **g · b074_05 b079_01 b074_01 b074_02**<br>🔴 → 🔴 | **d · b111_02 b116_01 b111_02 b108_01 b108_02**<br>🔴 → 🔴 |   |   |   |
| **g · b074_03**<br>🔴 → 🔴 | **g · b074_04**<br>🔴 → 🔴 | **d · b111_01**<br>🔴 → 🔴 | **d · b112_01**<br>🔴 → 🔴 | **b**<br>🟡 → 🟡 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 36 — Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte

<img src="36-rugit-bras-ecartes.gif?v=f33b90fa" alt="Accroupi, bras écartés, rugit, la gueule qui s&#x27;ouvre grand : de dos et de face, deux versions ; puis de face, la gueule grande ouverte">

|   |   |   |   |
|:-:|:-:|:-:|:-:|
| **h · b055_01**<br>🔴 → 🔴 | **b · b055_02**<br>🔴 → 🔴 | **h · b102_01**<br>🔴 → 🔴 | **b · b102_02**<br>🔴 → 🔴 |
| **b · b167_01**<br>🔴 → 🔴 |   |   |   |

- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux couleurs jugent

## 38 — De profil, se débat en tombant, en criant : à gauche, puis retombe assis par terre ; à droite (la planche n'a pas sa chute assise)

<img src="38-se-debat-en-tombant.gif?v=6fe761a6" alt="De profil, se débat en tombant, en criant : à gauche, puis retombe assis par terre ; à droite (la planche n&#x27;a pas sa chute assise)">

|   |   |
|:-:|:-:|
| **g**<br>🔴 → 🔴 | **d**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient

## 39 — Étalé par terre, de face, se soulève et se redresse assis, les poings au sol, détourne longuement la tête, puis revient de face

<img src="39-etale-se-redresse-et-boude.gif?v=189e77f4" alt="Étalé par terre, de face, se soulève et se redresse assis, les poings au sol, détourne longuement la tête, puis revient de face">

|   |
|:-:|
| **b151_01, 19 à 27**<br>🔴 → 🔴 |

- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle y revient
