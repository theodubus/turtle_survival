<!-- socle: couche=decisions zone=publique -->
# ADR-0020 — Une rivière espace ses détails, un tous les deux écrans à peu près, et certaines îles ont une plage ; complète ADR-0019

> statut : abandonnée · date : 2026-12-30 · lu : decisions@16566225 · remplacée-par : ADR-0021@431be55f

## Contexte

L'humain demande de petites plages à certaines îles, et si les détails seront « aussi proches les unes des autres dans le vrai jeu » (D-0225@7b3745a8). Il avait déjà dit qu'il n'était « pas obligé » de les serrer (D-0224@1216539a) ; le tirage d'ADR-0019@bf67ca51 n'en tenait pas assez compte : un quart seulement de rivière ordinaire.

## Décision

- **L'écartement** : entre deux détails viennent de 700 à 2 100 px de rivière calme (`ENTRE_DEUX`, dans `eau.js`), en plusieurs virages plus ou moins vifs. Un détail se voit donc tous les deux écrans à peu près, et la rivière est ordinaire sur 73 % de sa longueur, mesuré sur soixante tirages. Cela remplace « un morceau calme suit un détail sur deux » ; le reste d'ADR-0019@bf67ca51 vaut toujours.
- **Les plages des îles** : six îles sur dix en ont une, d'un seul côté. Celle d'une longue île est du côté où l'on a pied, sur 90 à 150 px de part et d'autre de son milieu, et de 18 à 28 px de large ; celle d'une petite île est de n'importe quel côté, et de 12 à 17 px de large. Le sable s'ajoute au pied de l'herbe : l'île ne rétrécit pas, et l'eau claire l'entoure encore.

## Conséquences

L'écartement et la part d'îles à plage sont deux nombres, à régler avec les autres constantes (B-0052@5196e0db) ; c'est le jeu, à sa vitesse, qui dira s'ils sont bons.

Défaire : remettre `ENTRE_DEUX` plus bas ; retirer `plage` du tirage des îles.
