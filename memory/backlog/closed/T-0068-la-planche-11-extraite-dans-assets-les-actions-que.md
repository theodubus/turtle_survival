<!-- socle: couche=backlog zone=publique -->
# T-0068 — La planche 11 extraite dans assets/ : les actions que l'humain garde, chacune par une recette, ses frames créées par un module de création

> statut : fait · origine : J-2026-12-22-AH · besoin : B-0028 · après : T-0069 · lu : backlog@29a9dce8 · ref : D-0149

Les 41 aperçus de la planche 11, `sources/planches/bowser-overworld.png`, sont
validés (T-0066, D-0140) ; aucune de leurs frames n'est encore dans `assets/`,
hors celles que le jeu avait déjà (F-0008@44b37ef0 : la marche, debout, la
carapace, la mort). Reste à extraire les actions que l'humain garde (T-0069),
par l'outil (ADR-0002@033b2f58) : une recette à côté de la planche, calée par
les pieds (ADR-0004@b5a4e860 ; le point du centre proposé dans les aperçus,
32 px au-dessus d'eux), les directions miroir non stockées.

Les frames créées des aperçus gardés entrent dans l'outil par un module que la
recette nomme (ADR-0008@2fdf3b74), porté d'`apercus.py`
(`sources/apercus/bowser-overworld/`) et comparé à lui pixel à pixel : le bras
et la main de la nage (04 : `entre`, `tourner_main`, `retoucher`), les raccords
et le visage du souffle (06 : `souffle_h`, `souffle_d`, `souffle_bd`,
`souffle_b`, et les rangées retouchées de b, `retouchees`), la sortie de
carapace de face (08 : `carapace_b`). Les sprites joints que la recette
d'aperçu prend pour une seule frame (`JOINTES`, `EMPILEES`) s'y séparent aussi.
Rien n'entre dans `assets/` avant la réponse de l'humain (C-0014@ff8d2779).

Deux animations peuvent partager des images, 21 et 10 par exemple : chacune garde son nom et se joue seule, et une même
image ne se stocke qu'une fois (C-0024@42c57b2b, D-0143). L'outil écrit aujourd'hui un fichier par frame de chaque animation :
la façon de les partager est à concevoir ici, d'abord. La recette d'aperçu découpe 5 057 frames, dont 2 022 différentes,
miroirs compris (J-2026-12-23-A).

Le 23 décembre, l'humain les veut toutes les 40 (D-0145). Elles tiennent sur une feuille, nommées par une table
(ADR-0009) ; les images créées viennent d'une petite planche qu'écrit `recette.py` depuis `apercus.py`, et non d'un module porté en
JavaScript : ce second code n'aurait servi qu'à redire le premier.

## Fait quand

- [x] la recette de la planche 11 redonne à l'octet ce qui est versé dans `assets/`, chaque image serrée dans son rectangle ; un test le montre
- [x] les images créées sont celles des aperçus validés : chaque animation, jouée par son nom, redonne son aperçu image par image ; un test le montre
- [x] chaque animation extraite se joue par son nom, et aucune image n'est stockée deux fois, au pixel près ; un test le montre (C-0024@42c57b2b)
- [x] la galerie montre chaque animation extraite, et l'humain les a vues et validées (D-0149) (C-0014@ff8d2779)
