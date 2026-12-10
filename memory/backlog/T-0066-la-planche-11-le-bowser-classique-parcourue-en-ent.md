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

Les numéros d'aperçu des sections jusqu'à D-0115 sont ceux d'avant la
renumérotation ; la correspondance est dans J-2026-12-10-L.

Quatre tours de l'humain sur les aperçus, chacun une demande de
correction, ni exhaustive ni une validation, leur texte exact dans sa
décision : D-0107 (le premier jet ; traité, J-2026-12-09-C), D-0109 (le
centrage, la nage, les coups de poing, les carapaces, les transitions
neutres ; traité, J-2026-12-09-H), D-0110 (la page qui dit les
transitions, C-0020 ; la nage de face ; le glissé qui dérive ; traité,
J-2026-12-09-N), D-0111@5ab73d10 (le centrage, la brasse de trois quarts
et de face, la tenue du poing, 08 bis, 11 bis, des calages, des aperçus
retirés ou comparés ; traité, J-2026-12-10-C ; en bd et bg, le bras qui
rentre en une frame reste : la planche n'a rien entre les deux).
Validés : 00 (le calage), 10 (les carapaces qui ne se déplacent plus) ;
07, sa transition vers la pose neutre. Le joueur du jeu est Bowser
(F-0008). Les aperçus refaits attendent l'avis de l'humain.

## Les retours de l'humain, quatrième tour (D-0114)

Le 10 décembre, le texte exact dans D-0114. Validés : 05 b (la brasse de
face en miroir), 06, 07, 08 et 08 bis, 11 et 11 bis, 16. Traités le même
jour (J-2026-12-10-I), les aperçus refaits attendent l'avis de l'humain :

- **la taille** : la page réduisait les GIF plus larges que sa colonne
  (06 avait 2202 px, 05 1146, à cause d'une légende) ; aucun ne dépasse
  plus 720 px : titres et légendes pliés, cases à la ligne, le coup de
  poing sur place sous le glissé ;
- **05, bd et bg** : une frame créée, le bras du fond à mi-chemin, jouée
  quand il sort et quand il rentre ; bg en est le miroir ;
- **14** : deux frames créées, le poing qui monte entre le demi-tour et
  le bras levé ;
- **16** : les 48 images d'`assets/boule` sont, au pixel, les frames de
  `b073_01` à `b073_04` ; les trois autres séries ne sont pas dans le
  jeu ; la légende le dit ;
- **27** : retiré ;
- **28** : centré sur ses pieds, et non sur la masse de tout ce que
  montre la case ; 11 bis et 29 de même.

## Les retours de l'humain, cinquième tour (D-0115)

Le 10 décembre, sur les aperçus refaits de D-0114, le texte exact dans
D-0115 ; traités le même jour par une session neuve (J-2026-12-10-L), les
aperçus refaits et renumérotés attendent l'avis de l'humain (14 est devenu
13, 15 est devenu 14, 49 est devenu 41, 55 est devenu 47 et 48) :

- **14** : le bras des deux frames créées « sort de nulle part » (le
  poing et l'avant-bras levés, glissés vers le bas, coupés au coude). Une
  frame propre demande un bras plié, coude écarté, que la planche n'a pas
  de face ; l'humain : « soit fais un truc propre soit revient a avant ».
  Chercher d'abord sur la planche une pose de face au poing à hauteur
  d'épaule dont emprunter le bras ; sinon, revenir à avant (14 sans frames
  créées, `leve_poing` et `BRAS_14` retirés) ;
- **15** : réunir dans ce GIF tous les Bowser gros, au ventre rond (en 15,
  `b133` et `b119`), y compris ceux d'autres aperçus (41 en a), pour les
  voir ensemble ;
- **39** : à retirer ;
- **49** : ses deux cases ne sont pas synchrones, et l'une a un léger
  défaut d'image : à trouver frame par frame ;
- **55** : deux animations sans rapport (`b151_01`, `b142_01`) : les
  séparer en deux aperçus, et pour chacun voir s'il ne redit pas déjà un
  autre ;
- **la numérotation** : renuméroter les aperçus pour que les numéros se
  suivent, sans trou ; un bis garde le numéro de l'aperçu dont il est une
  version (une lecture de l'agent, à dire à l'humain) ; la page,
  `transitions.json` et `transitions.md` refaits ; le journal dit l'ancien
  numéro de chacun.

## Les retours de l'humain, sixième tour (D-0116)

Le 10 décembre, sur les aperçus refaits de D-0115 et la passe 8 de la
revue (J-2026-12-10-L, -N), le texte exact dans D-0116@df11f59b, avec les
numéros d'avant la renumérotation de J-2026-12-10-P ; traités le même jour
par une session neuve (J-2026-12-10-P), les aperçus refaits et renumérotés
attendent l'avis de l'humain (31, 43 et 45 réunis à 14 ; 47 et 48 devenus
44 et 45) :

- **04, la nage** : en g et d, Bowser s'arrête à chaque fin de coup de bras
  (les autres directions, non) ; h est saccadé ;
- **05, le coup de poing** : le glissé est réglé ; mais en g et bg, au
  moment de donner le poing, il monte d'un coup de plusieurs pixels (ses
  pieds le montrent) ; pas du côté droit ;
- **07 bis, le saut tenu** : en hd, le saut est plus haut et bizarre ; pas
  en hg ;
- **14, les Bowser gros** : les réunir parmi ceux qui n'avaient pas déjà
  été supprimés. L'ancien 32, « dans les flammes » (`b010_01`, `b010_02`,
  `b022_02`), retiré à la demande de l'humain en D-0111, y était revenu
  (J-2026-12-10-N) : les cases dans les flammes en sortent. Les rangées
  jamais montrées (`b007_01`, `b066_02`, `b027`, `b119_03`, `b128`,
  `b133_04`) restent : aucun aperçu supprimé ne les avait ; une lecture de
  l'agent, à dire à l'humain ;
- **29, les bras croisés** : mal ancré, Bowser se déplace sur le côté
  pendant l'animation ;
- **31** (ouvre grand la gueule, `b109`), **43** (bâille et s'assoupit,
  `b117_01`) et **45** (à quatre pattes, `b107`, `b121`) : des Bowser
  gros, à réunir à 14 ;
- **47** : la séparation de l'ancien 55 est mal faite. `b151_01` a deux
  animations : un bout où il tombe, un bout où il est étalé par terre ; un
  bout de 47 va avec 48 (qui commence à quatre pattes, la pose où 47
  s'effondre) ;
- **la numérotation** : les aperçus réunis ou retirés ne laissent pas de
  trou (C-0021@ef0ae50d) ; la page, `transitions.json` et `transitions.md` refaits ;
  le journal dit l'ancien numéro de chacun.

## Fait quand

- [x] un relevé au journal décrit la planche : ses actions, et pour chacune ses morceaux, ses frames et ses directions, et ce que Dark Bowser n'a pas (J-2026-12-05-F, J-2026-12-08-F à -H, J-2026-12-08-J)
- [ ] une recette d'aperçu découpe la planche sans couper de sprite ; un test le montre
- [ ] un script du dépôt fait un GIF par action, complet, ses directions dedans, son titre vérifié frame par frame, commité à côté de lui
- [ ] l'humain a vu les aperçus et dit qu'ils correspondent à leur titre
