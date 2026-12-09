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

## Les retours de l'humain sur le premier jet (D-0107)

Le 9 décembre, sur les 55 aperçus (J-2026-12-08-N), le texte exact dans
D-0107 ; « ni exhaustifs », ni une validation : une demande de correction,
faite par une nouvelle session. À traiter, chaque question avec sa réponse
à l'humain :

- **Le centrage**, sur plusieurs planches : Bowser n'est pas toujours au
  centre de sa case. Dire si c'est l'affichage de l'aperçu ou un décalage
  des frames qui se verrait en jeu ; corriger ce qui vient de l'aperçu.
- **01 et 02**, la marche et debout : sont-elles identiques à celles des
  planches déjà extraites ? Les comparer.
- **04** : la boucle ne revient pas à la position de départ sans un saut :
  des frames manquent, ou le montage est faux.
- **05** : pas fluide, autrement qu'avant ; et ce n'est pas courir, c'est
  nager : le titre et le montage.
- **06** : le jeu a deux coups de poing, sur place et glissé (en avançant) :
  la planche a-t-elle des frames pour les deux, ou une seule animation ?
  Et certaines directions dérivent (h part du centre et va vers la gauche).
- **07** : un saut de frames entre la fin du souffle de feu et la pose
  normale (hg : la carapace se redresse d'un coup ; g : la gueule se ferme
  et se redresse en une seule frame).
- **09** : « regarde toi même les animations tu verras direct les
  problèmes ».
- **Les autres** : les retours ne sont pas exhaustifs ; chaque GIF se
  regarde animé, frame après frame, pas sur ses seules images clés, pour
  les mêmes défauts (sauts de frames, dérive, centrage, fluidité).

Traités le 9 décembre, J-2026-12-09-C : chaque question répondue à
l'humain, les défauts venus du montage corrigés (centrage des cases, 04
réuni à 08, 05 la nage, 06 les deux coups, 09 la carapace, les boucles
coupées) ; ceux de la planche dits (07, le glissement de 06). Reste
l'avis de l'humain sur les aperçus corrigés.

## Les retours de l'humain sur les aperçus corrigés (D-0109)

Le 9 décembre, le texte exact dans D-0109 ; à traiter par une nouvelle
session, chaque question avec sa réponse à l'humain. Le joueur du jeu est
Bowser, ses frames viennent de cette planche (F-0008).

- **1, 2 et beaucoup d'autres : le centrage haut et bas.** Les profils (g,
  d) semblent bas, ne touchant jamais le haut de la case, quand les autres
  directions le touchent. L'aperçu pose les pieds sur le bas de la case :
  est-ce optique, ou Bowser serait-il décentré en jeu ? `player.js` dessine
  chaque image centrée sur la position du joueur, à une taille fixe : dire
  comment les images actuelles (`assets/player`, 70 × 68) placent Bowser
  dans leur cadre selon la direction, ce que ferait l'extraction, et
  centrer l'aperçu comme le jeu centrera le joueur.
- **5, la nage** : encore saccadée ; des frames manquent-elles ? Certaines
  directions nagent plus vite que d'autres (6 à 10 frames par tour selon
  la direction, toutes au même rythme), et il y a des sauts d'image.
- **6, glissé** : à gauche et à droite, le retour à la pose du début est
  presque un saut (3 frames de retour sur la planche) : code, frames
  manquantes, ou autre ? **Sur place** : le retour n'est pas naturel ; les
  deux jeux de frames sont-ils bien distincts ? Déjà vu (J-2026-12-09-F) :
  la tenue l'est (2 frames contre 7), mais les retours `b016_41` à
  `b016_48` redisent au pixel la fin du retour du glissé pour h, hd, bd, bg
  et hg ; à vérifier pour d, b et g, et à dire à l'humain.
- **7** : créer les frames de transition, T-0067.
- **10** : certaines carapaces se déplacent en plus de tourner ; les
  recaler sur le corps, comme le glissé (`suit`).
- **Remarque générale : les transitions neutres.** Pour chaque aperçu,
  dire si la planche a la transition depuis la pose neutre (debout) avant
  l'action, et vers elle après ; l'humain en a besoin en jeu (« bowser
  neutre > crache du feu > neutre »). Un tableau, action par action, avant
  ou après, présente ou absente, avec les rangées qui la font.

Traités le 9 décembre, J-2026-12-09-H : chaque question répondue à
l'humain ; le centrage expliqué et montré (`00-calage`, les repères du point
où le jeu centrera Bowser) ; la nage, chaque brasse dans le même temps ; les
carapaces calées sur leur centre ; les coups de poing et les retours dits
(des frames manquent, rien du montage) ; le tableau des transitions,
`transitions.md`, fait par `transitions.py`. Reste l'avis de l'humain sur
les aperçus.

## Les retours de l'humain, deuxième tour (D-0110)

Le 9 décembre, le texte exact dans D-0110 ; à régler par une nouvelle
session (J-2026-12-09-L). 0 (le calage) et 10 (les carapaces) validés.

- **Le README** (C-0020) : pour chaque aperçu, dire quand sa transition
  depuis ou vers la pose neutre ne se fait pas avec les images de la
  planche, ou n'existe pas (`transitions.md` le mesure, la page des aperçus
  doit le dire), et quand elle est faite d'images empruntées ou créées.
- **5, la nage de face (b)** : un bras (à droite sur l'image) monte et
  descend lentement et reste en haut, l'autre redescend en une frame.
  Manque de frames ou montage ? La rangée `b004_05` est jouée en aller et
  retour (`1` à `6` puis `5` à `1`) : vérifier que c'est bien l'ordre de la
  planche, ou si chaque bras a sa moitié du mouvement (les frames 1 à 6
  pour l'un, d'autres pour l'autre), et regarder les autres directions.
- **6, le coup glissé** : dans certaines directions Bowser se déplace
  encore ; en hd, la pose neutre avant et après le coup n'est pas au même
  endroit. Le retour du glissé est calé frame à frame (`suit`) et dérive :
  le caler, comme le sur place, pour finir sur la pose du début
  (`retour`), et vérifier chaque direction, le sur place aussi.

## Fait quand

- [x] un relevé au journal décrit la planche : ses actions, et pour chacune ses morceaux, ses frames et ses directions, et ce que Dark Bowser n'a pas (J-2026-12-05-F, J-2026-12-08-F à -H, J-2026-12-08-J)
- [ ] une recette d'aperçu découpe la planche sans couper de sprite ; un test le montre
- [ ] un script du dépôt fait un GIF par action, complet, ses directions dedans, son titre vérifié frame par frame, commité à côté de lui
- [ ] l'humain a vu les aperçus et dit qu'ils correspondent à leur titre
