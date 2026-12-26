<!-- socle: couche=backlog zone=publique -->
# T-0093 — Dark Bowser qui crache de côté : un petit truc gigote derrière sa tête, des pixels bizarres derrière sa corne quand il la lève, et le bas de son corps qui bouge trop vite au début

> statut : fait · origine : J-2026-12-25-R · besoin : B-0028 · après : D-0183 · lu : backlog@37766dd8 · ref : J-2026-12-26-D

L'humain, sur Dark Bowser qui crache du feu de côté (D-0182) : « un petit truc gigote a l'arrière de la tete quand il crache du feu » ; « derrière sa corne/oreille y'a des pixels bizarre a certains moments de l'animation en levant la tête » ; « le bas de son corps glitch et bouge très vite au debut de l'animation ».

Où chercher, vu en agrandissant, sans en être sûr :

- **derrière la tête** : tant qu'il crache, deux images alternent, et 18 pixels y changent, de 16 à 23 px derrière l'œil, là où la crête touche le rebord gris refait par `epauler` (`sources/apercus/dark-bowser/cri.py`, T-0090). La tête et la carapace n'y bougent pas du même pixel ;
- **derrière la corne** : quand il se cabre (les poses 8 à 15 du classique), un ou deux pixels beiges restent à gauche de sa corne, sur la tempe bleue, sans doute un bord de la corne du classique que `coiffer` garde ;
- **le bas du corps** : la brume et ses gouttes changent à chaque pose, et `rythme` (`sources/apercus/flammes/extraites.py`, T-0086) coupe des poses en deux, 40 ms au lieu de 80 (18 et 19). Regarder aussi le raccord entre lui qui flotte et la première image du geste, et 09, qui n'a pas ce rythme : dire laquelle des deux causes c'est.

Une image agrandie avant et après, dans la direction `d`, puis le GIF à sa vitesse : ces défauts se voient en mouvement.

Corrigé et testé (J-2026-12-25-T, J-2026-12-25-V). Le test du rythme et les aperçus de la page des flammes attendent avec elle l'accord de l'humain (D-0183).

## Fait quand

- [x] tant qu'il crache, rien ne bouge derrière sa tête que ce qui bouge chez le Bowser classique au même endroit, et un test le vérifie
- [x] de profil, aucun pixel d'une autre couleur ne traîne derrière sa corne, à aucune image, et un test le vérifie
- [x] au début du geste, le bas de son corps change au même rythme que quand il flotte (03), sans saut, et un test le vérifie
- [x] les aperçus qui se servent de ces images, sur la page de la planche 9 et sur celle des flammes, sont refaits
