<!-- socle: couche=backlog zone=publique -->
# T-0064 — Les possibilités de la planche 9 montrées en mouvement : un aperçu animé par groupe, fait par un script du dépôt

> statut : fait · origine : J-2026-12-05-A · besoin : B-0028 · lu : backlog@5357e444 · ref : D-0187

L'humain, sur les vues de la planche 9 par groupes numérotés
(J-2026-12-04-AF) : « montré moi sous forme animée les differentes
possibilité qu'offre cette planche » (D-0101). Avant qu'il choisisse quoi
extraire (T-0062), chaque groupe se montre en mouvement : une recette
d'aperçu, `sources/apercus/dark-bowser/possibilites.json`, découpe chaque
rangée des groupes par l'outil (ADR-0002@033b2f58), hors de `assets/` ;
le script `sources/apercus/dark-bowser/apercus.py` en fait un GIF par
groupe, ses rangées côte à côte (à la suite pour les morceaux qui se
forment en particules), à côté de lui dans le
dépôt (C-0018@a033b804), comme les aperçus des planches d'avant. Le groupe
2, doublon exact du 1, n'en a pas. Le rythme est celui de l'aperçu, pas
celui du jeu.

## Le premier tour de retours, à traiter

D-0141, le 22 décembre, sur la page (J-2026-12-22-AL). Ses mots, par aperçu :

- **02** : « c'est envisageable de faire une version qui utilise tous les membres
  pour voir dark bowser entier se reconstituer ? » La planche donne la tête, le
  bras, la boule et la carapace en particules (`g04` à `g07`), et le corps entier au
  même visage blanc, qui flotte (`g01`) : la réponse lui est due, avec l'essai si
  c'est possible.
- **03** : « non centré (tu peux remettre les coches sur les appercus comme on
  faisait avec la planche 11) », et « le haut marche tandis que les autres flottent,
  c'est pas les memes appercus » : la marche de dos (`g24a`) à part de ce qui
  flotte (`g08a`, `g08b`, `g09`).
- **04** : « c'est pas un tour sur lui meme si ? J'ai l'impression que c'est juste 8
  images fixes de position neutre » : `g23` a bien une image par direction ; le
  titre et la forme sont à reprendre, comme 02 de la planche 11.
- **05** : « pas centré + idem que 3 haut a des jambes et pas les autres » : le coup
  de poing de dos, sur ses jambes (`g24b` à `g24d`), à part de ceux qui flottent.

Les coches sont les repères de centrage de `sources/apercus/bowser-overworld/apercus.py`
(les traits bleus, le calage des cases) : sur tous les aperçus de la page. Un aperçu
séparé en deux renumérote les suivants (C-0021@ef0ae50d). Il n'a rien dit de 01, ni
de 06 à 11 : ni validés, ni refusés.

## Le second tour de retours

D-0142, le même jour, sur la page refaite (J-2026-12-22-AQ) : une version de 02 bis « ou tout apparait sur
place directement », faite, 02 ter ; 06, « les poings ne sont pas synchronisés », corrigé. Rien sur les autres.

## Le troisième tour de retours

D-0144, le 23 décembre (J-2026-12-23-A) : 02 ter, « ils apparaissent en vue eclatée toujours et non directement a leur
bonne position », une version 2 faite, le ter gardé de côté ; 06, « le point bas part un tout petit peu avant les
autres », corrigé. Rien sur les autres.

## Le quatrième tour de retours

D-0146, le 23 décembre (J-2026-12-23-D) : 02 ter version 2, refusée, refaite des seules particules de la planche, posées d'emblée sur leur morceau ;
une version de dos pour 03 et 06, créée (`dos.py`) ; 06 de profil, la tête, dont les images sont maintenant où la planche les
met. Sur le bras « toujours devant » : la planche a les deux profils, en miroir exact. Rien sur les autres.

## Le cinquième tour de retours, traité

Fait le 23 décembre (J-2026-12-23-I, J-2026-12-23-K) : 02 bis, 02 quater, 03 et 06, refaits, sont sur la page ; 02 ter version 2 n'y est plus, et les trois tests ont changé
comme D-0150 le dit. L'humain a accepté les tests, pas encore les images : « je jugerai apres ».

Pour 03, la cause n'était pas celle écrite plus bas : `ralentir` jouait les trois autres directions deux fois moins vite, la case créée étant prise pour un morceau « vite ».

Ce qui était demandé, D-0148, le 23 décembre. 06 de dos, « c'est bien ». Le reste :

- **à retirer** : 02 ter version 2, avec son code et son test (`en 02 ter, version 2, les particules des morceaux, celles de la planche, naissent à leur place (D-0146)`), et
  les deux premières cases de 02 bis ;
- **une version de plus, entre 02 ter et 02 bis** : « ça se genere en s'assemblant comme le 2 ter », « de tous les côtés comme le 3e du 2 bis ». Les
  particules de chaque morceau (`g04` à `g07`) se forment pendant qu'il va de son écart (`MEMBRES`) à sa place, dans `reconstituer`. La dérive verticale des
  particules de la planche s'ôte en posant chaque dessin sur son morceau : `sur_place` et la façon « directe » le font déjà, à garder pour elle.
- **03 de dos** : « il a un mouvement plus rapide en respirant ». Il a sept images de 80 ms comme les autres, mais la tête y descend pendant que les bras montent :
  mesurer ce qui bouge d'une image à l'autre dans les quatre directions, et l'accorder.
- **06 de profil** : « il ouvre et ferme très vite la bouche apres sont coup de poing ça fait bizarre c'est normal ? » C'est sur la planche : `g12c` et `g13c`, 12 à 14,
  la gueule presque fermée, grande ouverte, à demi ouverte, puis la pose neutre, fermée, 80 ms chacune. À adoucir, en retouchant la gueule, et à lui montrer.
- L'autre profil du bon bras : T-0072. 07 dans les huit directions : T-0073.

## Le sixième tour de retours, traité

D-0151, le 23 décembre (J-2026-12-23-L). 02, 02 bis et 02 ter supprimés ; 02 quater devient 02 et se disperse comme il s'est formé ; 03 de dos, la carapace bouge ; 06, voir T-0072.
D-0152 validée, tous sont sur la page (J-2026-12-23-O), et les quatre tests ont changé. Il donnera son retour sur la page complète.

## Le septième tour de retours, traité

D-0154, le 23 décembre (J-2026-12-23-Q). 03 a ses quatre directions de trois quarts, créées (`biais.py`). 06, voir T-0072 ; 07, T-0073 ; la marche, T-0070.

## Le huitième tour de retours, traité

D-0155, le 23 décembre (J-2026-12-23-S). De face, 05 était 5 px trop bas, corrigé, 07 et 11 aussi ; 03 descend de 2 px. 13 enchaînait deux animations de la planche, la culbute (`g17b`) et la boule (`g19a`) : 13 et 14
désormais, la petite boule passe en 15. 06, voir T-0072 ; 07, T-0073 ; l'essai, T-0070, clos. 06 et 07, D-0156 validée, sont à leur place (J-2026-12-23-V).

## Le neuvième tour de retours

D-0157, le 23 décembre (J-2026-12-23-V) : 06, voir T-0072 ; 13, la boule dans les huit directions, T-0075. Rien sur les autres.

## Le onzième tour de retours

D-0160, le 23 décembre (J-2026-12-23-AB), traité. 03, « il y a des pixels parasites dans l'espace vide entre le bras et le corps pour les 4 versions diagonales » ; 06, voir T-0072 ; 08 et 09, T-0077 ; 15, T-0078.

Le 27 décembre, il valide la page (D-0187, J-2026-12-27-B).

## Fait quand

- [x] les cellules de la recette d'aperçu ne coupent aucun sprite, et chaque pixel des groupes tombe dans une seule ; un test le montre
- [x] les GIF, refaits par le script depuis la recette, sont commités à côté de lui : un par action, chacun une animation complète, du début à la fin, ses directions dedans, son titre vérifié frame par frame (C-0019, J-2026-12-05-C) ; repris pour 03, 04 et 05 (D-0141, J-2026-12-22-AO)
- [x] les cinquièmes retours (D-0148) sont traités par le script, et un test vérifie chacun de ceux qui changent un GIF
- [x] les pixels parasites de 03 (D-0160) sont partis, un test le montre
- [x] l'humain a vu les aperçus en mouvement et dit qu'ils correspondent à leur titre
