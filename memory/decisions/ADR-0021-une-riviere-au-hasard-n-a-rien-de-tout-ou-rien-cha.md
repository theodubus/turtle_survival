<!-- socle: couche=decisions zone=publique -->
# ADR-0021 — Une rivière au hasard n'a rien de tout ou rien : chaque détail a une force, plusieurs se mêlent autour de foyers espacés, et de petites traces restent entre eux ; remplace ADR-0019 et ADR-0020

> statut : acceptée · date : 2026-12-30 · lu : decisions@11a11b84

## Contexte

L'humain trouve la rivière du douzième jet « très "soit tout soit rien" » : un endroit très marqué ou une rivière ordinaire, une seule sorte de détail à la fois, et une île à deux bras peu naturelle. « Souvent les vraies rivières c'est pas aussi tranché et séparé que ça » (D-0226@789b8a23).
ADR-0019@bf67ca51 enchaînait des morceaux d'une seule sorte ; ADR-0020@0b60ae67 les séparait par de la rivière calme, profonde d'une rive à l'autre.

## Décision

`riviereAuHasard`, dans `eau.js`, ne tire plus de morceaux :

- **Partout, des traces** : une largeur qui varie, un peu d'eau claire à l'intérieur des virages, un liseré le long d'une rive, une anse, un petit banc, et un fond qui n'est plat nulle part.
- **Des foyers**, un tous les 1 200 à 2 600 px de cours (`FOYERS`), renforcent ces détails autour d'eux, plus ou moins : chacun a une force de 0,3 à 1, un thème, et un ou deux autres qui s'y ajoutent, plus faibles. Les cinq thèmes passent avant qu'un seul ne revienne. L'écartement demandé dans D-0225@7b3745a8 reste, à peu près.
- **Une île** est ronde en amont et effilée en aval, avec une langue d'eau claire dans sa traîne, et quelquefois un îlot. La rivière s'ouvre peu à peu autour d'elle. Le petit bras est plus étroit et plus ou moins comblé, de tout clair à surtout profond ; le grand reste profond.
- **On nage toujours d'une rive à l'autre** : rien ne se pose qui ne laisse 70 px à qui nage (`LIBRE`), sauf contre une île, dont le grand bras est fait pour cela. La voie contourne le reste.

Repris d'ADR-0019 et d'ADR-0020 : pas de gué, le même hasard rend la même rivière, et six îles sur dix à peu près ont une plage.

Écarté : adoucir seulement les bouts des anciens morceaux, qui seraient restés un par un.

## Conséquences

Mesuré sur la longue rivière montrée, une coupe tous les 25 px : la part de la longueur où l'eau claire fait moins de 12 % de la largeur passe de 72 à 40 %, et celle où elle en fait de 12 à 30 %, de 11 à 38 %.
`verifier.mjs` juge huit passages de trois écrans et cent tirages : les forces, le mélange autour des foyers, les bras des îles, la voie, et qu'on ne traverse jamais à pied.
Les écartements, les tailles et les forces se régleront avec les autres constantes (B-0052@5196e0db).

La rivière des aperçus 05, 07, 08 et 10 (`RIVIERE`) garde l'ancien fond, au chenal d'ADR-0018@bef5a3d2 : ces aperçus sont validés, ou à juger pour autre chose.

Défaire : reprendre `riviereAuHasard` et `creerRiviere` d'avant ce commit.
