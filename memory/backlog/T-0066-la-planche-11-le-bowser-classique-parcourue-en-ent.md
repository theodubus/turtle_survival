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

Trois tours de l'humain sur les aperçus, chacun une demande de
correction, ni exhaustive ni une validation, leur texte exact dans sa
décision : D-0107 (le premier jet ; traité, J-2026-12-09-C), D-0109 (le
centrage, la nage, les coups de poing, les carapaces, les transitions
neutres ; traité, J-2026-12-09-H), D-0110 (la page qui dit les
transitions, C-0020 ; la nage de face ; le glissé qui dérive ; traité,
J-2026-12-09-N). Validés : 00 (le calage), 10 (les carapaces qui ne se
déplacent plus) ; 07, sa transition vers la pose neutre. Le joueur du
jeu est Bowser (F-0008).

## Les retours de l'humain, troisième tour (D-0111)

Le 10 décembre, le texte exact dans D-0111@5ab73d10 ; à régler par une
nouvelle session (J-2026-12-10-A), chaque point avec sa réponse à
l'humain, puis les aperçus remontrés. 07 n'y est pas commenté.

- **5, la nage** : des cases non centrées sur les repères bleus (h trop à
  gauche, b trop à droite) ; et le bras qui rentre en une frame, vu en b,
  l'est aussi en bg et bd.
- **6, glissé** : Bowser bouge encore pendant le poing (le haut qui
  descend, bd qui monte), même s'il finit à sa place ; **sur place** : le
  coup est bref, le bras revient tout de suite.
- **8** : une version bis où il reste plus longtemps en l'air.
- **10** : stable mais pas tout à fait centré ; beaucoup trop bas.
- **11** : retirer g et d, sans rapport avec b ; une version bis de b où,
  juste avant de manger, il mange un champignon (une animation de la
  planche).
- **14** : trop rapide : images trop vite, ou images manquantes ?
- **16** : un décalage de pixels dans certaines directions, ou un calage
  qui fait bouger la boule.
- **23** : pas une animation, des morceaux mêlés : une frame à plat ventre,
  puis il se roule, sans transition.
- **24** et **32** : à supprimer.
- **27** : la même que 8 ? **35** : la même que 1 ? À comparer, et le dire.
- **28** et **29** : un calage qui fait bouger Bowser de gauche à droite.
- **30** : g et d pas alignés l'un sur l'autre.

## Fait quand

- [x] un relevé au journal décrit la planche : ses actions, et pour chacune ses morceaux, ses frames et ses directions, et ce que Dark Bowser n'a pas (J-2026-12-05-F, J-2026-12-08-F à -H, J-2026-12-08-J)
- [ ] une recette d'aperçu découpe la planche sans couper de sprite ; un test le montre
- [ ] un script du dépôt fait un GIF par action, complet, ses directions dedans, son titre vérifié frame par frame, commité à côté de lui
- [ ] l'humain a vu les aperçus et dit qu'ils correspondent à leur titre
