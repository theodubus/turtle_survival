<!-- socle: couche=backlog zone=publique -->
# T-0131 — L'eau se montre en aperçu : sa surface animée, sa rive et ses remous, avec Bowser qui y entre, y nage et en sort

> statut : ouvert · origine : J-2026-12-29-E · besoin : B-0051 · lu : backlog@a7c84806

Un aperçu, avant tout code du jeu : une surface qui s'anime et se répète sans couture, une rive qui va avec l'herbe d'`assets/ground.jpeg` et son écume, l'éclaboussure à l'entrée et à la sortie, les remous autour de ce qui nage. Bowser y entre, y nage et en sort, dans les huit directions (`nage_entre_et_sort`), au rythme validé. Calculée ou en images, l'agent choisit et l'écrit en décision.

Une page par sujet, sur une branche `proto/`, tant que l'humain n'a pas validé (C-0028@de354b41) ; ses GIF sortent d'un script du dépôt (C-0018@a033b804). L'introduction de la page est courte (F-0009@0c9142a8).

**Ses retours sur les six premiers jets**, tous faits le 29 décembre, dans l'ordre : D-0209@cd104f13, D-0210@1ec5d161, D-0214@3808c2bb, D-0215@79830724, D-0216@83b5e7c7, D-0218@5818b9c5 (les deux eaux), D-0219@a7333b2c (la répartition du profond, ADR-0018). Ce qu'ils ont changé est au journal, de J-2026-12-29-J à J-2026-12-29-AC ; les réglages font foi dans `scenes.js`.

**Ses retours sur le septième jet** (D-0220@5f1e8114) : « pas obligé de s'arrêter aussi longtemps avant le saut (mario et bowser) », « pour bowser la sortie : pas obligé de resté figé aussi longtemps apres le saut », « la rivière j'aimerais que davantage soit en eau profonde », ou des tracés à proposer. **Fait au huitième jet** (J-2026-12-29-AF) : les pauses coupées, la rivière montrée profonde sur 61 % au lieu de 39, et l'aperçu 11, des rivières à choisir, par lettre (`RIVIERES`, dans `scenes.js`). Il peut en garder plusieurs ; son choix s'écrit en ADR, qui complète ADR-0018, et les autres rivières s'enlèvent avec les réglages qu'elles seules lisent.

**Une rivière de plus** (D-0221@c3be93ec), avec un croquis : « utilise les certains bords de tournant pour faire du peu profond (et profond ailleurs) », « avec ou sans sable dans le tournant avant l'eau peu profonde puis profonde ». Fait (J-2026-12-29-AG) : G, sans sable, et H, avec, dans l'aperçu 11 ; H en taille réelle dans le 12.

**Ses retours sur le huitième jet** (D-0222@f3e97625), faits au neuvième (J-2026-12-29-AK) : 03 et 04 synchronisés ; B, D et E retirées, C étendue, la plage de H refaite, et une rivière aux virages plus doux.

**Ses retours sur le neuvième jet** (D-0223@6861fad2), à faire sur `proto/eau`, le dixième ; les lettres sont celles du neuvième :

- « E oublie » : la rivière E s'enlève, avec son aperçu, le 12, et son trajet (`sable`, dans `PLAGES`). F devient E ; les aperçus 13 et 14 deviennent 12 et 13 (C-0021@ef0ae50d). `ADR-0018` se complétera à son choix ;
- « Problème de D et F est de ne pas assez épouser le virage, j'illustre ça dans la photo ». **Son croquis**, deux fois la même rive, un trait clair qui fait une bosse, et au-dessus, en bleu, la limite du peu profond. Barré de rouge : une cloche haute et étroite, plantée sur le sommet de la bosse, qui retombe presque à pic sur la rive ; elle monte deux fois et demie plus haut que la bosse. Coché de vert : une bande qui longe la rive, part de bien avant la bosse et finit bien après, à peu près à la même distance d'elle partout, et la rejoint en pente douce. Mesuré le long de la rive intérieure du premier virage : le peu profond passe de 20 à 112 px puis revient à 15, en 320 px de rive pour D, en 380 pour F, sable compris. Il est donc trois à quatre fois plus long que haut ; sur le croquis coché, environ six fois. Cause : `plages` donne une cloche (`enCloche`) comptée depuis le milieu de la rivière, qui se resserre du côté intérieur. À essayer : bien moins large (60 à 70 px au lieu de 112), bien plus long, comptée en distance à la rive, avec un plateau et des bouts qui s'effilent ; le sable de F suit la même règle, plus mince que le peu profond. `verifier.mjs` contrôle alors la forme, et non la moitié de la largeur comme aujourd'hui ;
- « les deux personnages sautent un peu haut en sortant de l'eau » : baisser le saut de sortie, pas celui de l'entrée, dont il ne dit rien. Mesuré : les pieds montent à 17 px pour Bowser et à 24 pour Mario, autant qu'à l'entrée, alors qu'il sort de 20 à 30 px plus bas que le sol. La hauteur vient des images de l'animation : l'aperçu la réduit à l'affichage, sans toucher aux animations d'`assets/`, qui restent jouables entières (C-0024@42c57b2b).

Il n'a rien reproché à A, B ni C, ni à la synchronisation de 03 et 04 ; il ne les a pas validées non plus.

`apercus.py <sortie> 03 09` ne refait que ces GIF, puis toute la page, en quatre minutes environ quand tout est refait ; `verifier.mjs fonds` ne lance que cette partie.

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
- [ ] E n'y est plus ; dans D et F, l'eau peu profonde et le sable longent la rive du virage, comme sur son croquis coché
- [ ] Bowser et Mario sortent de l'eau d'un saut plus bas, dans tous les aperçus
- [ ] l'humain a choisi sa rivière, ou ses rivières, et une ADR le dit
- [ ] l'humain l'a validé
