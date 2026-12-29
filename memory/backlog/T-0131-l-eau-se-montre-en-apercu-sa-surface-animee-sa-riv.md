<!-- socle: couche=backlog zone=publique -->
# T-0131 — L'eau se montre en aperçu : sa surface animée, sa rive et ses remous, avec Bowser qui y entre, y nage et en sort

> statut : ouvert · origine : J-2026-12-29-E · besoin : B-0051 · lu : backlog@a7c84806

Un aperçu, avant tout code du jeu : une surface qui s'anime et se répète sans couture, une rive qui va avec l'herbe d'`assets/ground.jpeg` et son écume, l'éclaboussure à l'entrée et à la sortie, les remous autour de ce qui nage. Bowser y entre, y nage et en sort, dans les huit directions (`nage_entre_et_sort`), au rythme validé. Calculée ou en images, l'agent choisit et l'écrit en décision.

Une page par sujet, sur une branche `proto/`, tant que l'humain n'a pas validé (C-0028@de354b41) ; ses GIF sortent d'un script du dépôt (C-0018@a033b804). L'introduction de la page est courte (F-0009@0c9142a8).

**Ses retours sur les six premiers jets**, tous faits le 29 décembre, dans l'ordre : D-0209@cd104f13, D-0210@1ec5d161, D-0214@3808c2bb, D-0215@79830724, D-0216@83b5e7c7, D-0218@5818b9c5 (les deux eaux), D-0219@a7333b2c (la répartition du profond, ADR-0018). Ce qu'ils ont changé est au journal, de J-2026-12-29-J à J-2026-12-29-AC ; les réglages font foi dans `scenes.js`.

**Ses retours sur le septième jet** (D-0220@5f1e8114) : « pas obligé de s'arrêter aussi longtemps avant le saut (mario et bowser) », « pour bowser la sortie : pas obligé de resté figé aussi longtemps apres le saut », « la rivière j'aimerais que davantage soit en eau profonde », ou des tracés à proposer. **Fait au huitième jet** (J-2026-12-29-AF) : les pauses coupées, la rivière montrée profonde sur 61 % au lieu de 39, et l'aperçu 11, des rivières à choisir, par lettre (`RIVIERES`, dans `scenes.js`). Il peut en garder plusieurs ; son choix s'écrit en ADR, qui complète ADR-0018, et les autres rivières s'enlèvent avec les réglages qu'elles seules lisent.

**Une rivière de plus** (D-0221@c3be93ec), avec un croquis : « utilise les certains bords de tournant pour faire du peu profond (et profond ailleurs) », « avec ou sans sable dans le tournant avant l'eau peu profonde puis profonde ». Fait (J-2026-12-29-AG) : G, sans sable, et H, avec, dans l'aperçu 11 ; H en taille réelle dans le 12.

**Ses retours sur le huitième jet** (D-0222@f3e97625), **faits au neuvième** (J-2026-12-29-AK) ; les lettres sont celles du huitième :

- « 3 : ne sont pas sync », « 4 : non plus » : les huit directions ne sautent pas au même instant. Mesuré : Bowser quitte le sol entre 880 et 1 470 ms selon la direction, Mario entre 790 et 1 370, parce que chacun marche plus ou moins longtemps avant l'eau profonde (`parLeMilieu`, `nageDe`). La nage dure pareil pour toutes : que chacun parte de façon à sauter au même instant, et ils sortiront ensemble ; `verifier.mjs` le contrôle ;
- « Rivieres : oublie les variantes B, D, et E » : elles s'enlèvent, avec les réglages qu'elles seules lisent (`fosses` pour E). Les lettres se suivent alors, comme les numéros (C-0021@ef0ae50d) ; la page dit l'ancienne lettre de chacune. Il n'a rien dit de A, F ni G : ni gardées ni écartées, à lui redemander ;
- « C : j'aime bien l'idee, on peut etendre le concept » : un peu plus large, des poches peu profondes de formes différentes (elles sont toutes des ellipses, `bancs`), et « de temps en temps » de petites îles. Elles ne sont pas `ile`, qui partage la rivière en deux bras : une poche dont le milieu sort de l'eau, comme le haut-fond autour de l'île du grand lac ;
- « H : la position du sable fait pas naturel, soit trop loin soit il faudrait tester sur une riviere moins courbée » : montrer les deux, le sable moins avancé dans la rivière et moins remonté sur les côtés du virage, et la même plage sur une rivière moins courbée. L'agent lit « trop loin » comme trop avancé dans l'eau ; le dire dans la note, qu'il corrige.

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
- [ ] l'humain a choisi sa rivière, ou ses rivières, et une ADR le dit
- [ ] l'humain l'a validé
