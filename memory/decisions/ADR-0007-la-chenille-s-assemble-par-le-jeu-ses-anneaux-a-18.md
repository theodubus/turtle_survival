<!-- socle: couche=decisions zone=publique -->
# ADR-0007 — La chenille s'assemble par le jeu, ses anneaux à 18 px l'un de l'autre le long du chemin ; elle remplace ADR-0006

> statut : acceptee · date : 2026-12-03 · lu : decisions@0a8a9c35

## Contexte

La planche 8 donne des morceaux, pas une chenille : une tête et quatre
anneaux, en huit directions de huit images de marche chacun
(J-2026-12-02-BO@d9a4b8ff), et la chenille rouge de profil seulement.
L'humain a validé, essai par essai, la façon de les assembler
(D-0051@e8ce0eaf à D-0057@8bbec4ff, J-2026-12-02-BS@5a7259c3 à
J-2026-12-03-D@65a360bc), et veut que les sessions qui la mettront dans le
jeu sachent la refaire : le rythme, la tête, l'onde, la colère, l'écart
des anneaux. Les essais sont dans `sources/apercus/wiggler/` ; font foi
la marche à 18 px de `16-ecarts-profil.gif` et
`17-ecarts-huit-directions.gif` (colonne de droite), la chenille rouge de
`11-chenille-rouge-huit-directions.gif`, et la colère de
`14-chenille-s-enerve-huit-directions.gif` et
`15-chenille-s-enerve-en-virage.gif`, dont seul l'écart change. Les
cadres et les appuis suivent ADR-0004@b5a4e860.

Elle remplace ADR-0006@b0a7f409, dont elle ne change que l'écart des
anneaux : 13 px avant, 18 px ici. Montrés côte à côte, l'humain
a choisi 18 (D-0057@8bbec4ff), l'écart des GIF de profil sur lesquels il
avait jugé la tête, l'onde et la marche, et le plus proche de l'image de
Superstar Saga + Bowser's Minions (18 à 22 px entre les centres des
anneaux, à l'échelle de la planche, le corps y étant en perspective).

## Décision

Rien d'assemblé n'est stocké : le jeu pose chaque morceau à chaque
image. Les valeurs vivent dans `settings.js`, `entities.wiggler` ; un test
les confronte aux sprites (`tests/planches.test.js`, « l'assemblage de la
chenille »). Les longueurs se comptent en pixels des frames, toutes dans
le cadre 60 × 51 dont l'appui est en (30, 50), au milieu, sous les pieds.

- **Les morceaux** : la tête, `wiggler_tete` (`wiggler_tete_rouge` en
  colère), puis les anneaux `wiggler_anneau_1` à `_4`
  (`wiggler_anneau_rouge_1` à `_4`), toujours dans cet ordre ; chaque
  frame se pose par son appui.
- **Le chemin** : la tête avance ; le jeu garde le chemin qu'elle a suivi,
  et pose l'anneau k à `ecarts[k - 1]` pixels derrière elle le long de ce
  chemin (abscisse curviligne : 17, 35, 53, 71), dans toutes les
  directions, de profil compris : 18 pixels d'un anneau au suivant. Le
  premier anneau entre de quelques pixels dans la nuque, et deux anneaux
  voisins se recouvrent (une boule fait 26 pixels).
- **La direction** : chaque morceau prend celle de sa propre tangente, la
  plus proche des huit (secteurs de 45° centrés sur `h`, `hd`, `d`…). En
  virage, les morceaux ont donc des directions différentes.
- **La tête ne touche pas le sol** : elle se dessine `leveeTete` (17)
  pixels plus haut que son appui ; son bas tombe au niveau du bas des
  boules des anneaux, comme sur l'image de Superstar Saga + Bowser's
  Minions, du même dessin que la planche.
- **Le rythme (la marche A, D-0055@d354d804)** : une image toutes les
  `cadence.calme` (140) ms, `cadence.colere` (80) en colère, les durées de
  la marche de Super Mario World. À chaque image, tous les morceaux
  changent d'image et la chenille avance de `pas` (3,5) pixels, d'un coup :
  la foulée de ses pieds, qui restent ainsi posés entre deux images. Ni
  mouvement continu entre deux images (les pieds glissent, la chenille
  rebondit : B et C, J-2026-12-03-B@0624211b), ni morceaux qui avancent chacun à son
  tour (le corps se déforme sans cesse : D, J-2026-12-03-C@0323e966).
- **L'onde, de la tête vers la queue** : la tête montre l'image de marche
  n, l'anneau k l'image n − `retard[k]` (2, 3, 4, 5) : la tête est opposée
  au premier anneau sur le rebond, puis chaque anneau a une image de
  retard sur le précédent. Les frames dessinent déjà un rebond (4 pixels
  pour la tête, 2 pour un anneau, deux fois par cycle) ; chaque anneau se
  lève en plus de `leveeAnneaux[i]` pixels sur son image i (3 en haut du
  rebond, 0 en bas). C'est l'onde de Super Mario World
  (J-2026-12-02-BT@a19f22d9).
- **L'ordre de dessin** : du plus haut au plus bas de l'écran ; un morceau
  ne couvre un morceau plus proche de la tête que s'il est plus bas de
  `ordre` (4) pixels par rang d'écart, sinon la tête passe devant (sur un
  chemin presque horizontal, le premier anneau la mangeait).
- **Retourner** : aucune frame retournée n'est nécessaire ; les huit
  directions sont toutes stockées.
- **S'énerver** (`colere`) : la chenille s'arrête `arret` (280) ms, les
  morceaux sur leur image 1 ; puis elle clignote, une étape toutes les
  `clignotement.duree` (60) ms, rouge quand `clignotement.rouge` vaut 1,
  chaque morceau décalé de ±`tremblement` pixel en x (les pairs d'un
  côté, les impairs de l'autre, le sens alterné à chaque étape ; la
  dernière étape est jaune) ; puis le saut de rage, en rouge, une étape
  toutes les `saut.duree` (50) ms, le morceau k levé de
  `saut.hauteurs[p - k]` à l'étape p (0 hors de la liste), jusqu'à ce que
  la queue retombe : 7 hauteurs + 5 morceaux − 1 = 11 étapes ; puis la
  marche en colère. Chaque morceau garde la direction où il se trouve : la
  colère ne change que les images, de même direction et de même appui (les
  anneaux et les têtes rouges construits ont les silhouettes des jaunes ;
  de profil, les vraies têtes en colère, un peu différentes) ; la chenille
  peut donc s'énerver en plein virage.
- **La chenille rouge** n'existe sur la planche que de profil ; les
  autres directions sont produites par l'outil des planches, section
  `derivees` de `sources/planches/wiggler.json` (T-0039@d85b46f5) : la palette
  jaune → rouge que la planche donne elle-même, les vraies têtes en colère
  en `d` et `g`, et un visage fâché dessiné en `bd`, `b`, `bg`.

## Conséquences

Pour mettre la chenille dans le jeu, lire `entities.wiggler` et cette
décision suffit : rien n'est à mesurer. Toute valeur qui change se
montre d'abord à l'humain sur un GIF, puis change dans `settings.js` ; le
test lie aux sprites la tête relevée, l'écart, le pas et l'onde, et
échoue s'ils ne vont plus ensemble. Pour défaire : retirer
`entities.wiggler`, son test et les dérivées de la recette ; les frames
extraites restent.
