<!-- socle: couche=backlog zone=publique -->
# B-0012 — Les corrections sans effet sur le jeu de la première analyse intégrées

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : ce commit

Avant l'installation du socle, une première analyse du code a corrigé sept
erreurs sans effet sur le jeu. Elles vivent sur la branche
ccr-30553fdd-xcu3cm, que l'humain demande de ne ni modifier ni supprimer
(C-0003@7d0126e7), et dont la tête est
commit:935b16110e9e50f5ed8826f1b9a1635fdd859681. La branche part de
commit:93b2fa6 et ne porte que ce commit, « Nettoyer des erreurs de code
sans changer le comportement du jeu » ; chacune des sept corrections est
donc dans commit:935b161 :

1. `player.js` et `game.js` : les `console.log(frame)` de débogage retirés ;
   le bug : l'écran de fin écrit un message dans la console à chaque image,
   environ soixante par seconde, sans fin.
2. `player.js` : la barre d'invincibilité et de vitesse lit ses durées dans
   `settings.js` ; le bug : 10 et 15 secondes y sont écrites en dur, et la
   barre deviendrait fausse si ces réglages changeaient.
3. `player.js` et `input.js` : `!player.currentImage == 0` devient
   `player.currentImage !== 0` ; le bug : le test ne tient que par le
   hasard de la priorité des opérateurs.
4. `player.js` : `pendingHp` remis à 0 une fois les points de vie du repas
   ajoutés ; le bug : la valeur restait après le repas, sans effet
   aujourd'hui.
5. `elements.js` : les identifiants des minuteries d'apparition retirés une
   fois exécutés ; le bug : leur liste grossit pendant toute la partie hors
   du mode fantôme, une petite fuite de mémoire.
6. `game.js`, `elements.js`, `projecteur.js` : deux `if/else` aux branches
   identiques et un calcul de distance fait sur une cible encore indéfinie
   supprimés ; le bug : du code mort, qui trompe la lecture.
7. `utils.js` : le commentaire de `getRandomPointInCircle` corrigé ; le
   bug : il parle de racine carrée, alors que l'exposant 0,3 biaise
   volontairement les points vers le bord du cercle.

Rapprochées des autres besoins de JA-0002 : aucune ne corrige un bug qu'ils
décrivent. La cinquième touche la fonction que B-0010 changera
(`waveEnemy`, dans `elements.js`) : elles s'intègrent ensemble, pour ne pas
réécrire deux fois la gestion des minuteries.

Ces corrections ont été jouées sans erreur dans un navigateur sans
interface, mais n'ont pas été relues sous le socle. Rien ne s'intègre avant
que l'agent les ait réexpliquées à l'humain, qu'ils les aient reconfirmées
ensemble, et que l'humain l'ait validé (C-0001@4df9d44b).

Bilan, à la clôture de L-0011 : les corrections 1, 2, 3, 4 et 6 sont
intégrées par T-0024 ; la n° 5 n'a plus d'objet, T-0023 retirant la liste
des minuteries qu'elle vidait ; la n° 7 est sortie des bugs par l'humain
(D-0028@c60f8cb1).

## Satisfait quand

- [x] chacune des sept corrections est intégrée à la branche par défaut, ou écartée par l'humain
- [x] la partie se joue comme avant, de la mise en route à l'écran de fin
