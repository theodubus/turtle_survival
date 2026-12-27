# Aperçus de la planche 11 : les explications

Ce qui vaut pour tous les aperçus de [la page des aperçus](README.md).

Faits par `apercus.py` (L-0033, T-0066), hors de `assets/` : ce que la planche permet de faire,
une action par GIF, ses directions dedans. La page ne montre que ce qui est peut-être encore à
retravailler (C-0022) ; validés, leurs GIF restent dans ce dossier : [00](00-calage.gif) (D-0110), [01](01-marche.gif) (D-0135), [02](02-debout.gif) (D-0135), [03](03-respire.gif) (D-0135), [04](04-nage.gif) (D-0138), [04 bis](04bis-entre-et-sort-de-la-nage.gif) (D-0140), [05](05-coup-de-poing.gif) (D-0165), [06](06-souffle-de-feu.gif) (D-0140), [07](07-saute.gif) (D-0114), [07 bis](07bis-saute-plus-longtemps.gif) (D-0135), [08](08-carapace.gif) (D-0138), [09](09-carapace-culbute.gif) (D-0135), [10](10-rit.gif) (D-0122), [11](11-tombe-a-plat-ventre.gif) (D-0119), [12](12-livre.gif) (D-0119), [13](13-leve-le-poing.gif) (D-0119), [14](14-boule-a-pics.gif) (D-0114), [15](15-culbute.gif) (D-0135), [16](16-tombe-du-ciel.gif) (D-0119), [17](17-se-releve.gif) (D-0119), [18](18-pousse.gif) (D-0135), [19](19-poings-serres.gif) (D-0136), [20](20-tire-arc-boute.gif) (D-0135), [21](21-avale-une-boule.gif) (D-0121), [22](22-avale-une-carapace.gif) (D-0135), [23](23-bouffees-de-profil.gif) (D-0136), [24](24-pleure.gif) (D-0120), [25](25-joint-les-mains-et-ricane.gif) (D-0120), [26](26-bras-croises.gif) (D-0120), [27](27-tend-le-bras.gif) (D-0120), [28](28-parle.gif) (D-0121), [29](29-boxe.gif) (D-0121), [30](30-poing-au-ciel-et-rage.gif) (D-0137), [31](31-grand-coup-de-poing.gif) (D-0120), [32](32-saute-sur-place.gif) (D-0121), [33](33-blesse.gif) (D-0121), [34](34-regarde-a-gauche-et-a-droite.gif) (D-0120), [35](35-se-tourne-et-crie.gif) (D-0121), [36](36-rugit-bras-ecartes.gif) (D-0138), [37](37-se-gonfle-et-se-tourne.gif) (D-0122), [38](38-etale-se-redresse-et-boude.gif) (D-0138).

**Les transitions.** Sous chaque aperçu, un tableau disposé comme la grille de ses cases (le GIF
passe à la ligne celles qui ne tiennent pas dans 720 px, en 36) : dans
chacune, son nom, puis comment elle part de la pose neutre (debout, ou qui respire) et comment
elle y revient (C-0020, D-0138) : 🟢 **directe** ;
🟡 **en une image, un pas comme l'action en fait elle-même**, vers une pose debout qui en diffère par la gueule,
un bras, une flexion ; 🔵 **par des images de la planche prises à une autre action**, que
l'aperçu joue et que la légende nomme (D-0136) ; 🟣 **par des frames créées, que la planche n'a pas** : l'aperçu les
joue, la légende les nomme ; 🔴 **aucune, ni sur la planche, ni dans l'aperçu** : une autre
posture, à relier par des frames prises ailleurs ou créées. Une boucle se juge par sa frame la plus
proche de la pose neutre, par où l'on y entre et l'on en sort : ses deux couleurs sont les mêmes.
Une mesure, faite par `transitions.py`, dont `transitions.md` donne le détail, case par case.

Sous chaque case du GIF, sa direction et les rangées de la recette `possibilites.json` qu'elle
joue. Chaque case est centrée sur le centre des pixels pleins de Bowser, sa masse, et non sur le
milieu de sa boîte, qu'un bras tendu élargit : dans une action, Bowser tel qu'il commence ; dans
une boucle, en moyenne sur toutes ses frames. En 10, 21 et 22, où il tient quelque chose devant
lui, la case est centrée sur ses pieds : l'objet ne compte pas (D-0114). Ses pieds sont sur le bas
de la case, sauf en 05, centré en hauteur sur son corps debout, et en 09, où la carapace qui culbute en l'air l'est sur le repère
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
elle passait comme un éclair, le glitch d'une frame que l'humain y voyait (D-0121, D-0122) ; en hd et
hg, de même, la frame 2, le bras levé (D-0137). Dans
06, les huit cases durent le même temps, et reviennent ensemble à la pose debout (D-0119) ; elles ouvrent aussi
la gueule ensemble, à 1 360 ms, et la referment ensemble, à 1 840 (D-0186). Leurs frames vont de 60 à 100 ms, de 120 en
d et g quand la gueule se referme, où elles sont moins nombreuses. Aucune image du GIF ne dure moins de 20 ms : les
navigateurs jouent à 100 ms une image de 10 ms (D-0116).

En 05, chaque image est où la planche la met, sur la grille de 115 × 81 px où elle range tout le coup : un
pied reste posé pendant que l'autre fait un pas ; en b et bd, où il n'y a pas de pas et où ses deux
pieds glissaient, celui qui le porte est tenu en place. Il y est centré en hauteur sur son corps debout, et non par
ses pieds : de face, plus ramassé, il paraissait trop bas (D-0155). En 07 bis, l'envol et le
haut du saut partent du sol, et seul l'aperçu les soulève ; en 20, la dernière case (tête rejetée)
se cale par ses pieds, que la planche décale de 15 px pendant qu'il rejette la tête (D-0120,
D-0121) ; en 30, chaque case se cale par les griffes du pied de devant, que la planche fait glisser
(D-0136) ; en 08, il s'accroupit et se redresse avec le début du saut de 07, que la planche dessine
dans la même pose (D-0136), sauf de face quand il se redresse (D-0138) ; en 06, de dos, il se cale par
ses pieds, et non par le bout de sa queue, qui bouge (D-0137), et de trois quarts par son pied de
devant, et non par sa masse, qui faisait glisser ses pieds quand il se penche (D-0138) ; en 29,
après la garde et le premier coup, les coups reprennent leur cycle sans repasser par la garde
(D-0120).

Les aperçus sont numérotés à la suite (D-0115, C-0021) ; 07 bis est une version de 07, et garde
son numéro ; 04 bis, la nage de 04 reliée à la pose debout par le saut de 07 bis, avec les seules images
de la planche, hors les frames créées de la brasse (D-0138, D-0140) ; 08 bis, une autre sortie
de face, a pris la place de la sienne dans 08 (D-0137, D-0138). 04 est l'ancien 04 bis (D-0118, D-0122) ; 19 bis, la dernière case de l'ancien 19
calée par ses pieds, a pris sa place (D-0121), puis l'ancien 19 s'est séparé en deux, 19 et 20,
les suivants décalés d'un numéro (D-0122). Retirés : la réception, la fin du saut, réunie à
07 (D-0107) ; deux poses sans lien (`b139_01`, à plat ventre, puis roulé en boule) et la marche de
face de 01 redite (`b015_01`, frame pour frame, au contour près) (D-0111) ; et à la demande de
l'humain, deux aperçus en D-0111, le saut bras tendu vers le haut en D-0114, les mains sur les
joues en D-0115 ; en D-0119, rugit tête levée de profil, le buisson et étendu, se débat, et la
case de dos de 27 (hg) ; en D-0120, les Bowser gros (l'ancien 14 : la planche n'a pas de Bowser
gros qui marche), rugit accroupi, abat le bras, sursaute et sourit, et dans 28 toutes les cases
sauf `b053_02` ; en D-0122, la première nage, où chaque direction faisait sa brasse en 800 ms,
sauf d et g, en 600. L'ancien 10 bis est la case de droite de 10 (D-0119). Retirés aussi, en
D-0133 : la chute (l'ancien 38) et l'assis aux dents serrées (l'ancien 40) ; 38 est l'ancien 39.

Des frames créées, qui ne sont pas sur la planche, et que la légende de leur case nomme : en 04,
la brasse de face (b), et en bd et bg, le bras du fond à mi-chemin, quand il sort et quand il
rentre, et le bras de devant qui avance et revient en trois frames au lieu d'une, dix de leurs
pixels retouchés (D-0120) ; en hd et hg, la main qui tourne autour du bras pour se lever et
redescendre, deux frames entre la main baissée et la main levée (D-0137), et en
d et g, le bras du fond qui sort et rentre en deux (D-0119). En 06 (D-0133), en bd et bg,
la tête, les bras, puis les mains passent l'un après l'autre de la pose debout au souffle, et
l'inverse après, son pied du fond écarté de 1 ou 2 px, pour qu'il n'aille ni ne vienne (D-0138) ; en d et g, après le souffle, la carapace qui tourne en trois fois, et non d'un
coup ; en h, une frame à mi-chemin de la pose debout (D-0137). En b (D-0137), la gueule ouverte est
celle de la planche ; la planche y dessine un autre visage que debout (un museau lisse, sans
narines, les yeux blancs), et l'on passe de l'un à l'autre en trois fois, par une tête de la
planche entre les deux (`b071_05`, 15), puis par la tête du souffle au museau de
celle-là. Pendant le souffle, la crête garde le même dessin, et la tête et la carapace montent sans redescendre
quand il se redresse : des rangées de la planche retouchées, un pixel de jambes en plus ou en moins.
Deux frames créées au milieu, quand il se jette en avant et quand il referme la gueule (D-0134).
En 08, de face, trois frames où il se redresse les bras le long du corps (D-0137, D-0138).
