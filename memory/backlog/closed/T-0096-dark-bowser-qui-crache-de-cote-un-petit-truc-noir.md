<!-- socle: couche=backlog zone=publique -->
# T-0096 — Dark Bowser qui crache de côté : un petit truc noir sous la corne par moments, et un mini artefact à la queue

> statut : fait · origine : J-2026-12-26-A · besoin : B-0028 · lu : backlog@4e3ef138 · ref : J-2026-12-26-C

L'humain, sur l'aperçu 14 ou 10, vers la droite, une photo entourée à l'appui (D-0184) : « encore un petit truc noir qui apparaît sous la corne ponctuellement, et aussi un mini artefact au niveau de la queue ». La photo le montre quand il referme la gueule, les poses 22 à 24 du classique : un rond sur le cou, entre le rebord gris de la carapace et la joue, sous la corne ; l'autre sur le bord gauche de la goutte sombre, là où elle rejoint la brume.

Où chercher, vu en agrandissant (`jeu.corps(("dark", "d"))`, images comptées depuis 0) :

- **sous la corne** : le cou n'est pas d'un seul bleu. L'ombre du classique, un vert presque noir, y devient (16, 24, 49), qui se lit comme du noir : de 11 à 21 pixels selon l'image, et le compte saute d'une image à l'autre (15 puis 20 aux images 5 et 6 ; 16 et 18 à tour de rôle tant qu'il crache). S'y ajoutent, entre la tempe et le cou, un ou deux pixels du noir de la crête, (32, 32, 32) ou (41, 41, 41), et sous la corne un trait gris sombre, son bord rouge chez le classique. Sur la planche, quand il flotte (`g08a`, 1 et 4), la tempe et le cou se suivent sans noir. C'est `coiffer` et `peindre`, `sources/apercus/dark-bowser/cri.py` ;
- **à la queue** : des images 15 à 25, un ergot d'un ou deux pixels dépasse à gauche de la goutte, trois rangées au-dessus de la brume : le bord va de -20 à -22, puis revient à -18. C'est le haut de la pointe de brume, que `dos.brume` prolonge en s'élargissant et que `PENCHE` décale, plus large là que le ventre que `en_vol` pose devant (`VENTRE_EN_VOL`, `SOUS_LA_CARAPACE`).

La corne et la nuque ont déjà leurs tests (`tests/defauts.test.js`, D-0182) : ils ne regardaient ni sous la corne, ni le bord de la goutte. Montrer une image agrandie, avant et après.

## Fait quand

- [x] en 09 et 16, de profil, aucun pixel noir ni presque noir n'est isolé sous la corne, entre la tempe, le cou et la joue, à aucune image, et un test le vérifie
- [x] en 09, de profil, le bord gauche du bas de son corps descend sans ergot jusqu'à la brume, à toutes les images, et un test le vérifie
- [x] les aperçus qui se servent de ces images, 09 et 16 de la planche 9, 03 du combat, et ceux de la page des flammes, sont refaits
