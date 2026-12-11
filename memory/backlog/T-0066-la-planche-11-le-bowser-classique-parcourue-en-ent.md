<!-- socle: couche=backlog zone=publique -->
# T-0066 — La planche 11, le Bowser classique, parcourue en entier : ses actions complètes, chacune en un aperçu animé avec ses directions (C-0019@7975822a, D-0102)

> statut : ouvert · origine : J-2026-12-05-E · besoin : B-0028 · lu : backlog@15dac5c6

L'humain (D-0102) : une nouvelle session « prendra la planche de bowser
classique et comme ici ira voir un peu partout dans la planche pour voir
ce qu'elle peut faire ». La planche 11, `sources/planches/bowser-overworld.png`
(9343 × 6569, fond transparent, « Playable Characters - Bowser
(Overworld) »), la plus grande des onze. Le travail est celui de la
planche 9, appris à ses dépens (J-2026-12-05-C, J-2026-12-05-D) : la
parcourir en entier, rangée par rangée, frame par frame ; retrouver les
morceaux de chaque action même loin l'un de l'autre (un début, un
milieu, une fin) ; puis un aperçu animé par action, complet, ses
directions dans un seul GIF, titré par ce qu'il fait (C-0019@7975822a),
fait par un script du dépôt (C-0018@a033b804) depuis une recette
d'aperçu qui ne coupe aucun sprite, comme `sources/apercus/dark-bowser/`.
Noter ce que le Bowser classique a et que Dark Bowser n'a pas (une
direction, une action), pour les frames à créer en recolorant.
Aucune extraction dans `assets/` avant la réponse de l'humain
(C-0014@ff8d2779).

## Les tours de retours déjà traités

Sept tours de l'humain sur les aperçus, chacun une demande de correction,
ni exhaustive ni une validation, leur texte exact dans sa décision, leur
traitement au journal : D-0107 (J-2026-12-09-C), D-0109 (J-2026-12-09-H),
D-0110 (J-2026-12-09-N), D-0111@5ab73d10 (J-2026-12-10-C), D-0114
(J-2026-12-10-I), D-0115@7d1d4cc2 (J-2026-12-10-L, -N), D-0116@df11f59b
(J-2026-12-10-P, sa revue comprise), D-0117@2a5d5a81 (J-2026-12-11-A). Les numéros d'aperçu changent à chaque
renumérotation ; la correspondance est dans J-2026-12-10-L et -P. Validés :
00 (le calage), les carapaces qui ne se déplacent plus, 07 et sa transition
vers la pose neutre (D-0111) ; 05 b, 06, 07, 08 et 08 bis, 11 et 11 bis, 16
(D-0114, numéros d'alors). Le joueur du jeu est Bowser (F-0008).

## Les retours de l'humain, septième tour (D-0117)

Traités en J-2026-12-11-A, numéros inchangés : 04, h, d et g à 100 ms par
frame (leur brasse en 600 ms, les autres en 800) ; 14 sans le ventre sans
tête (`b027`) ; 30, b calé par les pieds. 04 refait nager h, d et g plus
vite que les autres (D-0109) : 04 bis, la même nage, toutes les directions
en 600 ms, est à côté, et l'humain choisit (D-0118). Les aperçus refaits
attendent son regard ; les autres ne sont ni validés ni repris.

## Fait quand

- [x] un relevé au journal décrit la planche : ses actions, et pour chacune ses morceaux, ses frames et ses directions, et ce que Dark Bowser n'a pas (J-2026-12-05-F, J-2026-12-08-F à -H, J-2026-12-08-J)
- [ ] une recette d'aperçu découpe la planche sans couper de sprite ; un test le montre
- [ ] un script du dépôt fait un GIF par action, complet, ses directions dedans, son titre vérifié frame par frame, commité à côté de lui
- [ ] l'humain a vu les aperçus et dit qu'ils correspondent à leur titre
