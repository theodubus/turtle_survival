<!-- socle: couche=decisions zone=publique -->
# ADR-0006 — La chenille s'assemble par le jeu, un seul jeu d'écarts le long du chemin, de profil compris ; elle remplace ADR-0005

> statut : remplacee · date : 2026-12-03 · lu : decisions@8f87180d · remplacee-par : ADR-0007@7975a05f

## Contexte

Sur la planche 8, pas de chenille entière : une tête et quatre anneaux,
chacun en huit directions et huit images de marche
(J-2026-12-02-BO@d9a4b8ff) ; la chenille rouge, de profil seulement.
Essai après essai, l'humain a validé une façon d'assembler ces morceaux
(D-0051@e8ce0eaf à D-0056@87f5e0cf, J-2026-12-02-BS@5a7259c3 à
J-2026-12-03-D@65a360bc), et veut que les sessions qui l'implémenteront
dans le jeu sachent la refaire : le rythme, la place de la tête, l'onde,
la colère. Les essais sont gardés dans `sources/apercus/wiggler/` ; font
foi la marche de `7-chenille-huit-directions-tete-onde.gif`, la chenille
rouge de `11-chenille-rouge-huit-directions.gif`, et la colère de
`14-chenille-s-enerve-huit-directions.gif` et
`15-chenille-s-enerve-en-virage.gif`. Cadres et appuis : ADR-0004@b5a4e860.

Elle remplace ADR-0005@d668c529, qui disait la même chose sans dire que
les écarts des GIF de profil étaient abandonnés ; la relecture du lot
l'a relevé (J-2026-12-03-G@29d4f2d4). Une décision poussée ne se réécrit
pas : celle-ci reprend la précédente, corrigée.

## Décision

Le dépôt ne stocke aucune chenille assemblée : à chaque image, le jeu
pose lui-même chaque morceau. Ses valeurs : `settings.js`,
`entities.wiggler`, qu'un test confronte aux sprites
(`tests/planches.test.js`, « l'assemblage de la chenille »). Longueurs en
pixels des frames, toutes dans le cadre 60 × 51, l'appui en (30, 50),
sous les pieds, au milieu.

- **Les morceaux** : la tête, `wiggler_tete` (`wiggler_tete_rouge` en
  colère), puis les anneaux `wiggler_anneau_1` à `_4`
  (`wiggler_anneau_rouge_1` à `_4`), toujours dans cet ordre ; chaque
  frame se pose par son appui.
- **Le chemin** : la tête avance ; le jeu garde le chemin qu'elle a suivi,
  et pose l'anneau k à `ecarts[k - 1]` pixels derrière elle le long de ce
  chemin (abscisse curviligne : 14, 27, 40, 53), dans toutes les
  directions, de profil compris. Ce sont les écarts des GIF 7, 11, 14 et
  15. Les GIF de profil 4, 6, 9, 10 et 13, sur lesquels l'humain a jugé
  la tête, l'onde et la marche A, espaçaient les anneaux de 18 pixels
  (17, 35, 53, 71) : cet espacement n'est pas repris, pour qu'un seul jeu
  d'écarts vaille sur un chemin, où la direction change d'un morceau à
  l'autre. Revenir aux 18 pixels ne change que `ecarts`.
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

Qui implémente la chenille lit `entities.wiggler` et cette décision : il
n'a rien à mesurer. Une valeur qui change se montre d'abord à l'humain
sur un GIF, puis se change dans `settings.js` ; le test, qui lie aux
sprites la tête relevée, le pas et l'onde, échoue s'ils se séparent. Pour
défaire : retirer `entities.wiggler`, son test et les dérivées de la
recette ; les frames extraites restent.
