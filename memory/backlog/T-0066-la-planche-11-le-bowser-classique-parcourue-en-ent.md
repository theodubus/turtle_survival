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

Dix tours de l'humain sur les aperçus, chacun une demande de correction,
ni exhaustive ni une validation, leur texte exact dans sa décision, leur
traitement au journal : D-0107 (J-2026-12-09-C), D-0109 (J-2026-12-09-H),
D-0110 (J-2026-12-09-N), D-0111@5ab73d10 (J-2026-12-10-C), D-0114
(J-2026-12-10-I), D-0115@7d1d4cc2 (J-2026-12-10-L, -N), D-0116@df11f59b
(J-2026-12-10-P, sa revue comprise), D-0117@2a5d5a81 (J-2026-12-11-A, -B),
D-0119@ceac5064 (J-2026-12-12-B), D-0120 (J-2026-12-12-C), D-0121 (J-2026-12-13-A,
-B), D-0122 (J-2026-12-13-C, à traiter). Les numéros d'aperçu changent à chaque
renumérotation ; la correspondance est dans J-2026-12-10-L, -P et J-2026-12-12-B, -C. Validés :
00 (le calage), les carapaces qui ne se déplacent plus, 07 et sa transition
vers la pose neutre (D-0111) ; 05 b, 06, 07, 08 et 08 bis, 11 et 11 bis, 16
(D-0114, numéros d'alors) ; 11, 12, 13, 17 et 18 (D-0119, numéros de
J-2026-12-10-P), qui sortent de la page (C-0022@803b3c10) ; 23 à 26, 30, 33
(D-0120) et 20, 27, 28, 31, 32, 34 (D-0121), numéros d'aujourd'hui, hors de la
page de même. Le joueur du jeu est Bowser (F-0008).

## Les huitième et dixième tours, traités

Le huitième tour (D-0119@ceac5064), ses points et leurs réponses, est
archivé dans J-2026-12-12-B ; le dixième (D-0121), dans J-2026-12-13-A, et
son traitement dans J-2026-12-13-B : la frame 6 de bd et bg tenue deux
frames, 19 bis réuni à 19, 20, 27, 28, 31, 32, 34 hors de la page.

## Les retours de l'humain, onzième tour (D-0122)

Le 13 décembre au soir, sur les aperçus de J-2026-12-13-B (numéros d'alors),
le texte exact dans D-0122 ; à régler par une session neuve, chaque point
avec sa réponse à l'humain, puis les aperçus refaits et remontrés :

- **04 et 04 bis** : « bug corrigé » (la frame 6 de bd et bg tenue deux
  frames), « on retient 4 bis » (D-0118 répondue `valider`) : 04 supprimé, sa
  recette et son GIF ; 04 bis renommé 04, et gardé dans la page « pour le
  moment » ;
- **10 et 36** : validés, gardés dans le dépôt, retirés de la page
  (C-0022@803b3c10) ;
- **19** : « deux groupes : bowser énervé dand 4 directions, et bowser qui
  tire un truc, tu peux séparer en deux » ; les cases h, d, b, g
  (`b021_01` à `b021_04`) d'un côté, les cases bd (`b124_01`, `b125_01`,
  `b131_01` calée par les pieds) de l'autre, à vérifier frame par frame avant
  de les titrer ;
- **la renumérotation** (C-0021@ef0ae50d) : 04 bis devient 04, 19 se
  sépare en deux, les suivants se décalent ; le journal dit l'ancien numéro
  de chacun ; la page, `transitions.json` et `transitions.md` refaits.
- **les doublons** (D-0123 : « sans lien ni visuel ou explication c'est
  compliqué pour moi de décider, tu peux aussi faire traiter ça par la
  session suivante ») : la question de D-0119, que J-2026-12-12-B a mesurée ;
  les remesurer sur les aperçus d'aujourd'hui, puis les montrer à l'humain,
  chacun avec son lien, un visuel (les cases ou les frames redites côte à
  côte) et ce qui les redit, pour qu'il dise lesquels retirer.

## Fait quand

- [x] un relevé au journal décrit la planche : ses actions, et pour chacune ses morceaux, ses frames et ses directions, et ce que Dark Bowser n'a pas (J-2026-12-05-F, J-2026-12-08-F à -H, J-2026-12-08-J)
- [ ] une recette d'aperçu découpe la planche sans couper de sprite ; un test le montre
- [ ] un script du dépôt fait un GIF par action, complet, ses directions dedans, son titre vérifié frame par frame, commité à côté de lui
- [ ] l'humain a vu les aperçus et dit qu'ils correspondent à leur titre
