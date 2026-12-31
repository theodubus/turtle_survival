<!-- socle: couche=backlog zone=publique -->
# B-0058 — Ce qui brûle au souffle de feu : l'arbre brûle et l'on passe, règle 1, et l'aspect d'un objet en feu est revalidé par l'humain

> statut : bloqué · origine : J-2026-12-31-D · lu : backlog@e6f16ac5

« Arbre feu 1, (pour le moment pas de feu, le brûlage d'arbre viendra quand on implementera le feu, et je devrais revalider l'aspect d'un objet en train de brûler) » (D-0231@bd71294f).

**Attend** : le souffle de feu dans une partie ; il n'y est pas, seules ses animations sont prêtes. D'ici là, rien ne brûle dans les biomes.

Ce qui existe : la règle 1, le feu consume l'arbre et l'on passe, jouée par `sources/apercus/biomes/regles.js` (`brule`, `defait`, `flamber`), visible dans l'aperçu 1c. Les autres éléments qui y brûlent, cactus et joncs, sont à lui remontrer avec elle.

## Satisfait quand

- [ ] l'humain a validé l'aspect d'un objet qui brûle, le souffle de feu dans le jeu
- [ ] dans une partie, le souffle de feu brûle un arbre, et l'on passe où il était
