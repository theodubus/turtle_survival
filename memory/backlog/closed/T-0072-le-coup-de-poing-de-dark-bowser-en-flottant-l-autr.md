<!-- socle: couche=backlog zone=publique -->
# T-0072 — Le coup de poing de Dark Bowser en flottant, l'autre profil frappé du même bras : ses images créées

> statut : fait · origine : D-0148 · besoin : B-0028 · lu : backlog@dba7b43e · ref : D-0187

L'humain, sur 06 de profil : « tu peux créer des image pour faire l'autre côté avec le bon bras ? » La planche 9 n'a qu'un profil, l'autre en est le miroir
au pixel (`g12`, `g13`) : c'est donc le bras de devant qui frappe des deux côtés, le droit vers la droite, le gauche vers la gauche. À créer : un des deux profils, où le même
bras que de l'autre côté frappe, donc celui du fond. Lui montrer lequel des deux profils est gardé.

Corrigé en le faisant (J-2026-12-23-I) : le classique ne frappe pas du bras du fond des deux côtés, mais toujours du droit : celui de devant vers la droite, avec les mêmes
dessins que la planche 9, celui du fond vers la gauche. Le profil gardé est donc celui de droite (`g12`), et la gauche se crée depuis `b016_07` et `b016_15` (`poing.py`,
`profil.py`). De face, la planche 9 frappe du gauche. Sur la page depuis D-0150 ; l'humain la jugera.

Où regarder, écrit avant de le faire : le coup de poing de profil du classique frappe du bras du fond (`b016_27`, `b016_35`, `b016_43` vers la droite, `b016_31`, `b016_39`, `b016_47` vers
la gauche ; 05 de la planche 11, « sur place »). Recoloré (`recolorer.py`), sans ses jambes et sur la brume (`dos.py`, fait pour de dos), il donnerait
ces images. Le rythme et la place : les mêmes instants que les autres directions de 06 (tests D-0142, D-0144).

L'humain, sur 06 (D-0151) : vers la droite, le coude part « beaucoup en arrière avant de ranger son bras, c'est normal ? », et « le bas n'émet pas de particules pendant le poing » ; vers la
gauche, « les particules partent vers le [mot manquant] pendant le coup de poings alors qu'avec l'inertie ça fait bizarre », lu « vers le bas » : elles tombaient droit. Le coude est sur la
planche (`g12c`, 14) ; cette image laisse la place à la pose neutre. « Le bas » est
celui du corps, vers la droite (D-0153) : des gouttes de `g01:h` y restent derrière lui, le poing tendu ; vers la gauche, la brume penche derrière lui. De face, rien n'a changé. Sur la page (D-0152).

L'humain, sur 06 (D-0154) : les particules « ne sont pas pareilles », pas assez à droite, et à gauche elles « devraient suivre encore un peu davantage l'inertie ». Les mêmes gouttes des deux côtés, en miroir, plus nombreuses ;
à gauche, la traîne que la planche couche derrière lui à droite (J-2026-12-23-Q).

L'humain, sur 06 (D-0155) : « c'est tres bien, tu pourrais meme rajouter des particules qui prennent l'inertie pour "haut" [...] Tu pourrais aussi me faire les versions diagonales ? » Fait : en haut, la brume
s'étire vers le bas et laisse ses gouttes ; les quatre diagonales, depuis `b016_02` à `b016_16`, recolorées, sans leurs jambes (`diagonale.py`) ; g, d et b, identiques au pixel. D-0156 validée, il est à sa place (J-2026-12-23-V).

L'humain, sur 06 (D-0157), à reprendre : « haut : la trainée part en diagonale » ; « Hd et hg : il manque pas un bout de ventre au moment ou il lève le coude ? » ; « Bd : effet bizarre sous le
poing au moment de lever le poing avant le coup » ; « Bg : un artefact bizarre bleu sort du ventre juste avant de lever le poing » ; « Bg et bd : la trainée part sur le côté alors qu'elle devrait
davantage partir derrière, un peu cachée par le personnage lui meme ducoup ».

Fait (J-2026-12-23-W) : la brume tombe droit en haut ; le flanc est repeint en hd et hg ; plus de bout de jambe en bd et bg ; de trois quarts face, la traînée monte derrière lui. g, d et b, identiques au pixel.

L'humain, sur 06 (D-0159) : « hd : je sais pas si le ventre est trop gros ou si c'est qu'on devrait afficher un bout du ventre beige mais ça fait bizarre » ; « Meme effet sur hg mais en un peu moins prononcé » ; « Bg et bd :
quelques pixels parasites se glissent pendant l'animation au niveau de la mâchoire/visage » ; « Bg une partie du poing qui ne donne pas le coup disparait par moments ».

Fait (J-2026-12-23-Z) : il était trop gros, et non sans beige ; le flanc est fin, dans l'ombre du bras. Au visage, plus de bleu. L'autre poing garde tout son trait, et son bracelet, dans la pose neutre aussi (03). h et d, identiques au pixel ; b, au pixel ; g, à trois pixels près.

L'humain, sur 06 (D-0160) : « hd : une partie de son poing disparaît avant de donner le coup » ; « Bg bd : comme pour 3, quelques pixels parasites dans l'espace vide entre le bras et le corps ».

Fait (J-2026-12-23-AB) : ôter les jambes prenait aussi le dessous du poing, sur une image qui revient deux fois ; et, dans le vide, il restait des points et des bouts de trait de la jambe du fond. h, g, d et b, identiques au pixel.

L'humain, sur 06 (D-0161) : « Bd : quelques pixels parasites sous le poing pendant le coup ». Fait (J-2026-12-23-AD) : le liseré de la jambe entre le poing et le vide, un ressaut près du bracelet une image sur deux, et
des dents sous la traînée. g, d, h, hd, hg et b, identiques au pixel ; bg change de 12 pixels au plus par image, le dessous de sa traînée.

Le 27 décembre, il valide la page (D-0187, J-2026-12-27-B).

## Fait quand

- [x] dans 06, les deux profils frappent du même bras, aux mêmes instants que la face et le dos ; un test le montre
- [x] les cinq retours de D-0157 sur 06 sont traités, un test pour chacun
- [x] les quatre retours de D-0159 sur 06 sont traités, un test pour chacun
- [x] les deux retours de D-0160 sur 06 sont traités, un test pour chacun
- [x] le retour de D-0161 sur 06 est traité, un test le montre
- [x] l'humain l'a vu et dit s'il le garde
