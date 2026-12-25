<!-- socle: couche=backlog zone=publique -->
# T-0090 — Dark Bowser qui crache du feu : ses cheveux et sa carapace se chevauchent mal, et son nez semble déformé

> statut : fait · origine : J-2026-12-25-L · besoin : B-0028 · lu : backlog@d7eb1446 · ref : J-2026-12-25-N

L'humain, sur la page des flammes (D-0180) : « j'ai l'impression qu'il a une petite déformation au niveau du nez en crachant du feu mais je suis pas sur » ; « Il a aussi un problème au niveau du chevauchement des cheveux avec carapace en crachant du feu et ça je suis sûr, à corriger ».

Les frames viennent de `sources/apercus/dark-bowser/cri.py`, qui repeint le souffle du classique : elles servent aussi aux aperçus 09 et 16 de la planche 9, à refaire avec elles (C-0025@2df96e2e). Vu en agrandissant une image de 15 et de 16 à côté l'une de l'autre, sans rien mesurer :

- **les cheveux**, de profil : la crête noire tombe droit devant la carapace et coupe sa pique du haut, sans trait entre les deux ; chez le classique, la mèche du fond passe sur la carapace, avec son trait. De trois quarts face, une bande brune reste au pied de la crête, sans doute un reste de la crinière rouge. À regarder aussi de dos. Voir `coiffer` ;
- **le nez** : de profil, son contour semble celui du classique. L'humain n'est pas sûr : le comparer, image par image, au classique et aux nez de la planche 9, puis lui dire ce qu'il en est, défaut ou non.

## Fait quand

- [x] dans les huit directions, tant qu'il crache, la crête et la carapace ne se coupent plus l'une l'autre, un trait les sépare, et un test le vérifie
- [x] le nez est comparé à celui du classique et à ceux de la planche 9, corrigé s'il est déformé, et l'humain sait ce qui a été trouvé
- [x] les aperçus qui se servent de ces frames, sur la page de la planche 9 et sur celle des flammes, sont refaits
