<!-- socle: couche=decisions zone=publique -->
# ADR-0003 — Les états d'une animation se nomment comme ses directions : un champ etats de la recette donne des frames <état>_<n>.png

> statut : acceptee · date : 2026-12-02 · lu : decisions@4130fe1d

## Contexte

L'humain veut la cage des goombas en trois animations, une par état de la
cage (fermée, tordue, cassée), indépendantes de la position des goombas,
pour qu'un jeu puisse passer de `tordue_3` à `tordue_4`, ou à `cassee_4`
selon une action (D-0040@03c31f62). Les trois rangées de la planche gardent
les goombas dans les mêmes poses à la même colonne : la frame n d'un état
répond à la frame n des autres. Passer de l'un à l'autre en cours de route
demande que les trois états aient le même cadre, ce qu'un calage commun
donne, et que trois animations calées chacune de leur côté ne donneraient
pas. ADR-0002@033b2f58 ne prévoit que des directions.

## Décision

Une recette peut donner à une animation un champ `etats`, la liste de ses
états dans l'ordre des frames, comme `directions` : les frames se partagent
entre eux et se nomment `<état>_<n>.png`, dans le dossier de l'animation, et
toutes se calent ensemble. Une animation a des directions ou des états, pas
les deux : l'outil refuse. Les noms d'états s'écrivent sans accent, comme
des noms de fichiers. La cage des goombas : `goomba_cage`, états `fermee`,
`tordue`, `cassee`, de 14 frames chacun.

## Conséquences

Le dossier d'une animation à états suit la même forme que celui d'une
animation à directions, que le jeu sait déjà charger. Défaire : retirer le
champ et renommer les frames.
