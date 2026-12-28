<!-- socle: couche=decisions zone=publique -->
# ADR-0013 — Dark Bowser crache au rythme du classique : deux souffles, debout et en flottant, dont la gueule s'ouvre aux mêmes instants

> statut : acceptée · date : 2026-12-27 · lu : decisions@01a865a8

## Contexte

T-0105@1be228fc demande le souffle de feu de Dark Bowser dans `assets/dark_bowser`, en flottant et sur ses jambes, aux durées des aperçus 14 et 17 de la page des flammes, que l'humain a validés
(D-0187@40ba6953), et que les deux Bowser crachent aux mêmes instants (D-0180@15e97c41 : « dark bowser commence a cracher avant »).

Les deux ne vont pas ensemble sur ses jambes. L'aperçu 14 suit le rythme d'`assets/bowser` : la gueule s'ouvre à 1 360 ms. Le 17 fait durer 80 ms chacune des seize poses d'avant le feu, et crache à 1 280 ms.

Trois voies pour l'accorder au classique : étirer chaque pose de son geste, qui ne serait plus celui que l'humain a vu ; le laisser cracher 80 ms avant lui ; ou le laisser debout, immobile, 80 ms de plus avant de se cabrer.

## Décision

- **Deux animations**, `souffle_de_feu`, sur ses jambes, du nom de celle du classique, et `souffle_de_feu_en_flottant`, comme `coup_de_poing` et `coup_de_poing_en_flottant` (ADR-0012@b13ac0a7). Elles rejouent les images de ses deux cris, et `flotte` ;
  la feuille n'en gagne aucune.
- **Sur ses jambes**, le geste garde les 80 ms par pose de l'aperçu 17 ; seule sa pose debout, au départ, dure 320 ms au lieu de 240.
- **En flottant**, les durées de l'aperçu 14, à la milliseconde. L'aperçu le montre ensuite qui flotte, le temps que la boucle reparte : ce n'est pas dans le souffle, qui finit sur la première image de `flotte`, et `flotte` prend la suite.
- **Une seule fenêtre** pour les deux, dans `gueules.dark_bowser.ouverte` d'`assets/flammes` (ADR-0010@520026e5) : ouverte de 1 360 à 2 000 ms, dont les 320 dernières se répètent tant que le feu sort, quatre poses, au rythme de sa crête et de sa brume. Il
  finit son geste 560 ms après le feu, comme le classique.

## Conséquences

Les deux recettes se suivent : celle de Dark Bowser lit le souffle d'`assets/bowser`, celle des flammes relève la gueule dans les deux feuilles, et refuse que debout et en flottant diffèrent. Si le souffle du classique change, relancer les deux, dans cet ordre.
Les aperçus 13 et 14 se filment maintenant depuis `assets/` seul, et redonnent les mêmes GIF, à l'octet.

Quand il crache ce qu'il a aspiré (`aspire_et_souffle`, aperçu 11), `flammes.js` sait d'où sort le feu, pas quand : cette fenêtre-là n'est pas relevée.

Défaire : retirer `SOUFFLES` de la recette de Dark Bowser et `ouverte` de sa gueule ; aucune autre animation n'en dépend.
