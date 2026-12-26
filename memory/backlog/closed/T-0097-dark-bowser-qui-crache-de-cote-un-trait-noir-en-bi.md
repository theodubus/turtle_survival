<!-- socle: couche=backlog zone=publique -->
# T-0097 — Dark Bowser qui crache de côté : un trait noir en biais derrière la corne quand il lève la tête

> statut : fait · origine : J-2026-12-26-E · besoin : B-0028 · lu : backlog@b2090810 · ref : J-2026-12-26-E

L'humain, sur la page des flammes (D-0185) : « Il y a encore le trait noir derrière la corne sur certaines frames pour dark bowser ».

Quand il lève la tête, les images 7 à 13 de 09 et 16 (poses 8 à 13 du classique), un trait noir de deux pixels va en biais de la corne à la carapace, et coupe la tempe du cou. La tempe vient de la planche (g23), collée avec la crête ; quand la tête monte, elle découvre jusqu'au cou une bande que la crinière du classique occupait, et que `coiffer` laisse noire (`sources/apercus/dark-bowser/cri.py`). Aux mêmes images, une ligne presque noire, (49, 32, 24), double l'arrière brun de la corne ; et tant qu'il crache, images 16 à 23, une ligne grise, (49, 49, 49), en tient lieu. Sur la planche, debout, l'arrière de sa corne est brun, et seul son coin du bas est sombre. Le test de D-0184 ne voyait rien de tout cela : ces traits touchent la corne. Les autres directions, et l'aspiration, qui vient de la planche, n'ont rien.

## Fait quand

- [x] en 09 et 16, de profil, rien de noir derrière la corne que son coin du bas, ni entre la tempe et le cou, à toutes les images, et un test le vérifie
- [x] les aperçus qui se servent de ces images, 09 et 16 de la planche 9, 03 du combat, et ceux de la page des flammes, sont refaits
