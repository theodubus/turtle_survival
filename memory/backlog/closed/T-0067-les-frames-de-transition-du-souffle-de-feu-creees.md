<!-- socle: couche=backlog zone=publique -->
# T-0067 — Les frames de transition du souffle de feu créées : de la pose debout au souffle, et du souffle à la pose debout, dans les huit directions (D-0109)

> statut : fait · origine : J-2026-12-09-F · besoin : B-0028 · après : T-0066 · lu : backlog@49cc34ce · ref : D-0140

L'humain, sur l'aperçu 07 (D-0109) : « Ok crées les frames ». La planche
n'a pas de quoi relier le souffle de feu à la pose debout : son début
(`b017_01` à `b017_08`) ne part pas de la pose debout, et son retour
(`b017_17` à `b017_24`, 2 frames en d et g, 4 ailleurs) s'arrête avant
elle ; la recherche par vignettes sur toute la planche ne trouve rien qui
les complète (J-2026-12-09-C). Les frames qui manquent se créent, à partir
des frames de la planche (la pose debout `b001_09`, la respiration `b061`,
le début et la fin du souffle), d'abord dans l'aperçu 07, puis, une fois
validées, dans l'outil par un module de création que la recette nomme
(ADR-0008@2fdf3b74). Ce que l'inventaire de T-0066 (les transitions vers
et depuis la pose neutre, action par action) trouvera d'autre à créer
s'ajoute ici ou dans une tâche sœur.

Le 9 décembre, J-2026-12-09-H : avant de créer, une recherche sur toutes
les frames de la planche trouve, dans chaque direction, des frames d'autres
actions entre la pose debout et le souffle (parler, rugir, respirer, serrer
les poings) ; 07 va maintenant de la pose debout à la pose debout avec
elles, nommées dans sa légende. Aucune frame créée : l'humain dit si ces
raccords suffisent, ou s'il faut en dessiner.

Le 9 décembre, D-0110 (J-2026-12-09-L) : « ok pour la transition vers
neutre mais on a toujours le problème où apres avoir fini de cracher du
feu il se resdresse direct sur certaines directions (ex g/d), tu devais
pas créer des frames par rapport à ce problème ? ». Les raccords d'autres
actions gardent la transition vers la pose neutre ; reste à créer les
frames où Bowser se redresse après le souffle, en d et g d'abord
(`b017_19`, 2 frames, puis `b043_01#2` : le corps penché se relève d'un
coup), puis dans chaque direction où ce saut se voit (le film de chaque
case, frame après frame) : un entre-deux composé de morceaux des frames de
la planche, comme les frames créées du magikoopa (ADR-0008), marqué dans la
légende.

Fait le 9 décembre, J-2026-12-09-N : deux frames créées en d (g, son
miroir) et en b, la fin du retour étirée de 2 puis de 4 px, ses jambes qui
se déplient (`CREEES`, `etirer`) ; ailleurs, la fin du retour est déjà à
2 px au plus de la hauteur de la frame qui suit. Le souffle calé par les
pieds, ou par le centre des pixels pleins de trois quarts. Validé par
l'humain le 10 décembre (D-0112, J-2026-12-10-D) ; leur module dans
l'outil vient avec l'extraction (ADR-0008).

Le 22 décembre, D-0132 : l'humain voit des « images bizarres quand bowser se
redresse », en b, bd, bg, d et g. Les deux frames créées et les raccords
d'après sont retirés de l'aperçu (06, l'ancien 07) ; la respiration, jouée à
l'envers, les remplace (J-2026-12-22-H). 06 n'a plus de frame créée, donc
aucun module à écrire dans l'outil pour lui, si l'humain valide.

Le même jour, D-0133 (J-2026-12-22-K) : l'humain voit encore des images sans
rapport en b, bd et bg, et la carapace qui bouge d'un coup en d et g. 06 a de
nouveau des frames créées, d'autres que celles de D-0112 : deux en d (g), trois
en b, trois en bd (bg ; J-2026-12-22-L), faites par `entre`, avec une rotation, et `assembler`
(`apercus.py`). À valider par l'humain ; validées, leur module entre dans
l'outil avec l'extraction (ADR-0008@2fdf3b74).

Le même jour, D-0134@b8c28007 : les frames créées de d (g) et de bd (bg) validées ; en
b, l'humain voit encore un changement d'image. Refait dans J-2026-12-22-O : sept
frames créées en b au lieu de trois, et la crête redressée sur onze frames de la
planche (`crete`, `apercus.py`). Validées, `crete` entre aussi dans l'outil avec
l'extraction (ADR-0008@2fdf3b74).

Le même jour, D-0135@bfcd0e5f : en b, « c'est mieux, mais il y a toujours un petit truc
bizarre avec la tête sur la toute fin dans les dernières frames ». Le
dernier passage, de la dernière frame créée à la pose debout, est mesuré : la crête, les
cornes et le menton y montaient de 3 px, la gueule et la carapace changeaient de dessin, les
yeux immobiles, en une image ; que ce soit ce qu'il voyait, il le dira. Refait dans J-2026-12-22-R : deux frames créées de plus en b
(neuf au lieu de sept), où la tête se relève par étapes, puis la gueule se referme. À
valider par l'humain.

Le même jour, D-0136@10f02ed6 : « 6 bas : y'a encore un changement de visage ». Il ne dit
pas à quelle image. Supposé, puis vérifié dans J-2026-12-22-V : le visage a deux dessins, celui du souffle et celui de la
pose debout. De même, D-0136 : les frames qui manquent à 08 pour revenir à la pose
neutre se créent, si la planche ne les a pas (T-0066).

Fait dans J-2026-12-22-V : la supposition vérifiée (deux têtes sur la planche). La tête de la pose
debout est posée au pixel sur les seize frames du souffle de b (`visage`, `apercus.py`), qui
remplace `crete` ; six frames créées au lieu de neuf, toutes avec elle. Validées, `visage` et
ces frames entrent dans l'outil avec l'extraction (ADR-0008@2fdf3b74). 08 n'a besoin d'aucune frame
créée : la planche a la suite de sa sortie, le début du saut (`b042`).

Le même jour, D-0137 : en b, la gueule ouverte « a une forme bizarre », la tête de la pose debout posée
sur tout le souffle ; et des « déplacements haut/bas vertical quand il se redresse », en b et en h. Refait dans
J-2026-12-22-Y : la gueule ouverte de la planche, le visage qui change en trois fois par une tête de la planche
(`b071_05#15`), `visage` retirée ; les hauteurs du retour sans redescente (`plier_sprite`), les pieds fixes de dos, et une
frame créée en h à la place de l'image où il parlait de dos. En b, cinq frames créées, et douze de la planche
retouchées. Validés, `retouchees` et ces frames entrent dans l'outil avec l'extraction (ADR-0008@2fdf3b74), comme
`tourner_main` (04) et, si l'humain la choisit, `carapace_b` (08 bis).

Le même jour, D-0138 : 06, « tu as réglé les problèmes dont je parlais je les considère réglés », sauf « du déplacement
latéral au niveau des pieds pour haut côté et bas côté ». Fait dans J-2026-12-22-AA : en hd, hg, bd et bg, Bowser se cale par son
pied de devant, et non par sa masse ; en bd (bg), le pied du fond des deux frames créées aux poings fermés est écarté
(`ecarter_pied`). `carapace_b`, choisie, entre dans l'outil avec l'extraction (ADR-0008@2fdf3b74).

## Fait quand

- [x] l'aperçu 07 va de la pose debout à la pose debout dans les huit directions, ses frames créées marquées dans la légende, fait par le script du dépôt (J-2026-12-09-N)
- [x] l'humain a vu l'aperçu 07 et validé les frames créées (D-0112 : « 07 ok pour les frames créées »)
- [x] l'humain a revu 06 et validé les frames créées de J-2026-12-22-K et -L en d, g, bd et bg, qui remplacent celles de D-0112 (D-0134)
- [x] l'humain a revu 06 en b et h et validé ses frames créées et retouchées de J-2026-12-22-Y, qui remplacent en b celles de J-2026-12-22-V (D-0137, D-0138)
- [x] l'humain a revu les pieds de 06 en hd, hg, bd et bg, et les deux frames créées de bd retouchées dans J-2026-12-22-AA (D-0138, D-0140)
- [x] 08 revient à la pose neutre dans les huit directions, par des frames de la planche ou créées, et l'humain l'a validé (D-0136, D-0137) ; en b, il a choisi entre les deux sorties de 08 bis (D-0138)
