<!-- socle: couche=backlog zone=publique -->
# T-0131 — L'eau se montre en aperçu : sa surface animée, sa rive et ses remous, avec Bowser qui y entre, y nage et en sort

> statut : fait · origine : J-2026-12-29-E · besoin : B-0051 · lu : backlog@a7c84806 · ref : J-2026-12-30-O

Un aperçu, avant tout code du jeu : une surface qui s'anime et se répète sans couture, une rive qui va avec l'herbe d'`assets/ground.jpeg` et son écume, l'éclaboussure à l'entrée et à la sortie, les remous autour de ce qui nage. Bowser y entre, y nage et en sort, dans les huit directions (`nage_entre_et_sort`), au rythme validé. Calculée ou en images, l'agent choisit et l'écrit en décision.

Une page par sujet, sur une branche `proto/`, tant que l'humain n'a pas validé (C-0028@de354b41) ; ses GIF sortent d'un script du dépôt (C-0018@a033b804). L'introduction de la page est courte (F-0009@0c9142a8).

**Ses retours sur les six premiers jets**, tous faits le 29 décembre, dans l'ordre : D-0209@cd104f13, D-0210@1ec5d161, D-0214@3808c2bb, D-0215@79830724, D-0216@83b5e7c7, D-0218@5818b9c5 (les deux eaux), D-0219@a7333b2c (la répartition du profond, ADR-0018). Ce qu'ils ont changé est au journal, de J-2026-12-29-J à J-2026-12-29-AC ; les réglages font foi dans `scenes.js`.

**Ses retours sur le septième jet** (D-0220@5f1e8114) : « pas obligé de s'arrêter aussi longtemps avant le saut (mario et bowser) », « pour bowser la sortie : pas obligé de resté figé aussi longtemps apres le saut », « la rivière j'aimerais que davantage soit en eau profonde », ou des tracés à proposer. **Fait au huitième jet** (J-2026-12-29-AF) : les pauses coupées, la rivière montrée profonde sur 61 % au lieu de 39, et l'aperçu 11, des rivières à choisir, par lettre (`RIVIERES`, dans `scenes.js`). Il peut en garder plusieurs ; son choix s'écrit en ADR, qui complète ADR-0018, et les autres rivières s'enlèvent avec les réglages qu'elles seules lisent.

**Une rivière de plus** (D-0221@c3be93ec), avec un croquis : « utilise les certains bords de tournant pour faire du peu profond (et profond ailleurs) », « avec ou sans sable dans le tournant avant l'eau peu profonde puis profonde ». Fait (J-2026-12-29-AG) : G, sans sable, et H, avec, dans l'aperçu 11 ; H en taille réelle dans le 12.

**Ses retours sur le huitième jet** (D-0222@f3e97625), faits au neuvième (J-2026-12-29-AK) : 03 et 04 synchronisés ; B, D et E retirées, C étendue, la plage de H refaite, et une rivière aux virages plus doux.

**Ses retours sur le neuvième jet** (D-0223@6861fad2), avec un croquis, faits au dixième (J-2026-12-30-B) : E retirée, F devient E, les aperçus 13 et 14 deviennent 12 et 13 ; l'eau peu profonde de D et E longe la rive du virage au lieu de la coiffer ; les sauts de sortie sont plus bas, pas ceux de l'entrée.

**Son croquis**, à garder pour juger la suite : deux fois la même rive, un trait clair qui fait une bosse, et au-dessus, en bleu, la limite du peu profond. Barré de rouge : une cloche haute et étroite, plantée sur le sommet de la bosse, qui retombe presque à pic sur la rive. Coché de vert : une bande qui longe la rive, part de bien avant la bosse et finit bien après, à peu près à la même distance d'elle partout, et la rejoint en pente douce, environ six fois plus longue que haute.

**Son retour sur le dixième jet** (D-0224@1216539a) : des rivières tirées au hasard, qui combinent les détails de A à E, « de la riviere normale de temps en temps », et sans l'endroit de A où l'on traverse sans nager. Fait au onzième (J-2026-12-30-D, ADR-0019) : aperçus 11 et 12. Il n'a rien dit alors des sauts de sortie ni de D et E refaites.

**Son retour sur le onzième jet** (D-0225@7b3745a8) : de petites plages à certaines îles, des détails moins serrés ; « Je valide les lacs et les nages, la on regarde juste les formes des rivières ». Fait au douzième (J-2026-12-30-F, ADR-0020) : aperçus 11 à 13. La page ne montre plus que ce qui reste à juger (C-0022@803b3c10).

**Son retour sur le douzième jet** (D-0226@789b8a23) : une rivière « très "soit tout soit rien" », un seul détail à la fois, l'île aux deux bras à rendre plus naturelle, et le poids de l'eau pour le processeur. Fait au treizième (J-2026-12-30-H, ADR-0021, ADR-0022) : aperçus 11 à 13.

**Son retour sur le treizième jet** (D-0227@74e927a0) : « Les rendus sont beaucoup mieux », et deux doutes. Les îles vont-elles avec les plages : non, mesuré, le hasard des exemples. Les élargissements avec les poches peu profondes : presque, et c'est séparé au quatorzième (J-2026-12-30-J), aperçus 11 à 13.

**Validées** (D-0228@4ab0c519) : « Je valide les formes des rivières et la boule à pics ». Relue ensuite, une seule fois (C-0032@a69cf124, J-2026-12-30-O).

`apercus.py <sortie> 03 09` ne refait que ces GIF, puis toute la page, en deux minutes environ quand tout est refait . Les vérifications sont dans `tests/eau.test.js` et ses quatre voisins, `tests/eau-lacs.test.js`, `tests/eau-traversees.test.js`, `tests/eau-rivieres.test.js` et `tests/eau-tirage.test.js`.

## Fait quand

- [x] l'aperçu montre l'eau, sa rive, et Bowser qui y entre, y nage et en sort dans les huit directions
- [x] il montre des lacs nettement plus gros, une rivière, et Bowser qui s'élance plus près du bord pour sortir
- [x] un script du dépôt le refait, et un autre vérifie que la surface se répète sans couture, dans l'espace et dans le temps
- [x] Bowser y nage plus immergé, le courant d'une rivière l'emporte, et plusieurs formes de lacs se voient
- [x] Bowser est moins immergé de face, un peu moins de côté, pareil de dos, et on le voit suivre les virages de la rivière
- [x] il est un peu moins enfoncé de côté, un peu plus dans les diagonales du bas, et un aperçu le montre nager avec, contre et en travers du courant
- [x] une ADR à jour remplace ADR-0016 : ADR-0017
- [x] de dos et de face, il sort de l'eau d'un rien de plus
- [x] deux eaux se voient, peu profonde et profonde, par zones, dans un lac et dans une rivière, et Bowser qui y a pied, puis nage
- [x] le profond et le peu profond sont répartis comme dans une vraie rivière et un vrai lac
- [x] tous les aperçus montrent les deux eaux, et une ADR les dit
- [x] Bowser et Mario sautent presque sans s'arrêter, et Bowser repart de même une fois ressorti
- [x] la rivière est nettement plus profonde, et d'autres tracés se proposent, côte à côte
- [x] une rivière a du peu profond à l'intérieur de certains virages et du profond ailleurs, sans sable et avec
- [x] les huit directions sautent et ressortent ensemble, dans les aperçus 03 et 04
- [x] B, D et E n'y sont plus ; C est plus large, ses poches ont des formes différentes, et de petites îles s'y voient ; la plage de H est refaite, et se voit aussi sur une rivière moins courbée
- [x] E n'y est plus ; dans D et F, l'eau peu profonde et le sable longent la rive du virage, comme sur son croquis coché
- [x] Bowser et Mario sortent de l'eau d'un saut plus bas, dans tous les aperçus
- [x] l'humain a choisi sa rivière, ou ses rivières, et une ADR le dit : toutes, combinées au hasard, ADR-0019
- [x] une rivière se tire au hasard, combine les détails de A à E, avec de la rivière ordinaire entre eux, et ne se traverse jamais à pied
- [x] l'humain a validé les lacs et les nages
- [x] certaines îles ont une petite plage, et les détails d'une rivière sont espacés comme dans le jeu
- [x] une rivière n'est plus « soit tout soit rien » : ses détails ont toutes les forces, plusieurs se mêlent, et l'île aux deux bras est plus naturelle
- [x] le coût de l'eau pour le processeur est mesuré, et dit à l'humain
- [x] une rivière s'élargit avec de grandes poches peu profondes ou sans elles, et en a aussi sans s'élargir
- [x] l'humain a validé les formes des rivières
