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
-B). Les numéros d'aperçu changent à chaque
renumérotation ; la correspondance est dans J-2026-12-10-L, -P et J-2026-12-12-B, -C. Validés :
00 (le calage), les carapaces qui ne se déplacent plus, 07 et sa transition
vers la pose neutre (D-0111) ; 05 b, 06, 07, 08 et 08 bis, 11 et 11 bis, 16
(D-0114, numéros d'alors) ; 11, 12, 13, 17 et 18 (D-0119, numéros de
J-2026-12-10-P), qui sortent de la page (C-0022@803b3c10) ; 23 à 26, 30, 33
(D-0120) et 20, 27, 28, 31, 32, 34 (D-0121), numéros d'aujourd'hui, hors de la
page de même. Le joueur du jeu est Bowser (F-0008).

## Les retours de l'humain, huitième tour (D-0119)

Le 12 décembre, sur les aperçus de J-2026-12-11-A et -B (04, 04 bis, 14,
30 refaits), le texte exact dans D-0119@ceac5064, numéros de
J-2026-12-10-P ; à régler par une session neuve (passation programmée),
chaque point avec sa réponse à l'humain, puis les aperçus refaits et
remontrés. Traités le 12 décembre, point par point, dans J-2026-12-12-B
(numéros d'après : 23 → 20, …, 45 → 42 ; 10 bis réuni à 10), la réponse sur
les doublons comprise ; reste que l'humain les regarde, et dise quels
doublons retirer :

- **04 et 04 bis, bd et bg** : « un bras qui revient en 1 seule frame »,
  demandé depuis plusieurs sessions ; créer des frames, ou faire comme pour
  b (le bras de l'autre côté qui refait la brasse en miroir, `nage_b`). Sur
  la planche (`b004_04`), le bras du fond sort de la frame 1 à la 4 et
  rentre de la 8 à la 1, d'un coup ; une seule frame créée (`nage_bd`,
  `entre`) les relie, à l'aller et au retour ;
- **04 bis contre 04** : « La 4 bis est mieux que la 4 mais ils ne nagent
  pas tous a la meme vitesse selon la direction (un coup de bras ne se fait
  pas dans la meme durée) ». Chaque case fait sa brasse en 600 ms, mais
  ses coups de bras n'y durent pas autant : en d et g, chaque bras sort une
  frame et rentre (200 ms), en hd et hg un bras sort une frame (A B A) et
  l'autre en cinq (C D E D C), en b chaque bras en huit frames. D-0118@e7240fa8
  reste en attente : ce texte n'y choisit aucune réponse ;
- **06** : les frames sans reproche ; « certains reviennent a la position
  neutre avant les autres, c'est le cas ? » Oui, mesuré le 12 décembre : les
  huit cases jouent ensemble à 80 ms par frame, de 27 frames (h, 2160 ms) à
  33 (bd et bg, 2640 ms) ; h finit 480 ms avant bd et bg, puis tient sa
  dernière image (réponse donnée à l'humain) ;
- **10 et 10 bis** : dans la même section, un seul bloc beige (un seul GIF) ;
- **11, 12, 13, 17, 18** : validés, gardés dans le dépôt, retirés de la page
  (C-0022@803b3c10) ;
- **20, 21, 22** : non validés, supprimés ; renuméroter (C-0021@ef0ae50d) ;
- **30** : supprimer la case hg ;
- **la page** : une façon plus visuelle de dire, pour chaque animation, ce
  qui est possible vers la pose neutre et depuis elle (C-0020@a5d68929) ;
- **les doublons** : « y'a pas mal d'animations en doubles, parfois dans la
  meme section parfois non, c'est le cas ? » À mesurer (les rangées et les
  frames redites, d'un aperçu à l'autre et dans un même aperçu), et à
  répondre à l'humain avant d'en retirer aucun.

## Les retours de l'humain, dixième tour (D-0121)

Le 13 décembre, sur les aperçus de J-2026-12-12-C (numéros d'alors), le texte
exact dans D-0121 ; à régler par une session neuve, chaque point avec sa
réponse à l'humain, puis les aperçus refaits et remontrés :

- **04 et 04 bis, bd et bg** : « le bras avant glitch une fois tout
  derrière (je parle pas du bug du manque de frame de quand ce bras passe
  devant, qui lui est réglé), le glitch ne dure qu'une frame » ; tout
  derrière, c'est le coup des frames 4 à 8 de `b004_04` (le bras de devant
  rejeté en arrière, la 6 au plus loin) : à chercher frame par frame, comme
  les pixels de J-2026-12-12-C, et sa frame créée `nage_bd` ;
- **19 bis** : la bonne version ; elle remplace dans 19 la case `b131_01`
  sans les pieds fixes, et 19 bis disparaît ;
- **20, 27, 28, 31, 32, 34** : validés, gardés dans le dépôt, retirés de la
  page (C-0022@803b3c10).

La différence entre 04 et 04 bis et le changement de session sont répondus
(J-2026-12-13-A). Traités le 13 décembre dans J-2026-12-13-B : la frame 6 de
bd et bg, seule pose « tout derrière » du bras de devant, jouée une frame (40
ms dans 04, 60 dans 04 bis), maintenant tenue deux frames, une lecture de
l'agent à confirmer par l'humain ; 19 bis réuni à 19 ; les six validés hors de
la page. Reste que l'humain les regarde.

## Fait quand

- [x] un relevé au journal décrit la planche : ses actions, et pour chacune ses morceaux, ses frames et ses directions, et ce que Dark Bowser n'a pas (J-2026-12-05-F, J-2026-12-08-F à -H, J-2026-12-08-J)
- [ ] une recette d'aperçu découpe la planche sans couper de sprite ; un test le montre
- [ ] un script du dépôt fait un GIF par action, complet, ses directions dedans, son titre vérifié frame par frame, commité à côté de lui
- [ ] l'humain a vu les aperçus et dit qu'ils correspondent à leur titre
