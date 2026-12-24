<!-- socle: couche=backlog zone=publique -->
# T-0081 — Les cheveux de Dark Bowser plus naturels en 08, 09 et 16 : sans bouger d'un coup quand le personnage, lui, ne bouge pas

> statut : ouvert · origine : D-0169 · besoin : B-0028 · lu : backlog@8c0a89e7

L'humain, sur « les deux versions de crache feu + 8 » (D-0169), 09, 16 et 08 : « la manière dont les cheveux bougent d'un coup avant/arrière genre c'est pas naturel y'a pas toujours d'inertie du personnage au moment ou les cheveux bougent, je
sais pas si la solution c'est de les faire bouger autrement ou pas les faire bouger du tout ». Le choix est laissé à l'agent.

Mesuré en 09 et 16, de profil : la pointe de la crête est 7 px derrière l'œil à la 4e image, 11 à la 5e, 16 de la 6e à la 27e, 11 à la 28e, puis elle est debout. Elle se couche donc en deux images, au départ du geste, et reste figée pendant que
le corps se cabre et se jette en avant (`TETES`, `cri.py`). En 08, la planche la couche d'elle-même d'une image à l'autre (`g15a`, 6 et 7), et deux images créées la relèvent à la fin (`relever`, `souffle.py`).

Deux voies : la crête fixe sur la tête, qui ne fait que la suivre ; ou l'inertie, en retard sur la vitesse de la tête, un peu à chaque image. Un test de D-0165 et D-0167 exige la crête couchée des images 6 à 27 : s'il est dans `main` d'ici là, une
demande le nomme avant de le changer.

## Fait quand

- [ ] en 08, 09 et 16, la crête ne bouge que si la tête ou le corps bouge, sans saut d'une image à l'autre ; un test le montre
- [ ] l'humain l'a vu et dit s'il le garde
