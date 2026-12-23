<!-- socle: couche=decisions zone=publique -->
# ADR-0009 — Les images d'un personnage aux animations nombreuses tiennent sur une feuille, chacune une fois, et une table nomme ses animations

> statut : acceptée · date : 2026-12-23 · lu : decisions@d6a50bad

## Contexte

L'humain veut les 40 animations de la planche 11, le Bowser classique, dans `assets/` (D-0145@b9ac2128) : 169 séries, ses
directions ou ses versions. Il veut toutes les jouer facilement et les reconnaître, même quand deux se redisent, et une même
image stockée une seule fois (C-0024@42c57b2b).

Un dossier par animation et un fichier par frame (ADR-0002@033b2f58) ne le permet pas : deux animations qui partagent une image l'auraient
chacune. Mesuré sur les aperçus validés : 3 806 poses pour 1 063 images différentes, une image et son miroir comptés pour une. Un
fichier par image ferait aussi un millier de requêtes au chargement d'une page. Et un nom de fichier `<direction>_<n>` ne
dit ni où l'image se pose ni combien de temps elle dure, que l'humain a validés image par image : la nage, le souffle et le
saut ont des durées inégales.

La tâche T-0068@1d4062c8 prévoyait aussi un module JavaScript qui refasse les frames créées, comme pour le magikoopa
(ADR-0008@2fdf3b74). Ce module existait parce que le prototype en Python devait disparaître. Ici `apercus.py` reste : il fait les
aperçus validés, que C-0018@a033b804 demande de pouvoir refaire. Un second code du même calcul serait à tenir égal au premier
pour rien : 44 images seulement ne sont pas telles quelles sur la planche.

## Décision

- **Une feuille et une table par personnage** : `assets/bowser/images.png`, toutes ses images, chacune une fois, son miroir
  compris ; `assets/bowser/animations.json`, leurs rectangles, puis chaque animation par son nom, le numéro de son aperçu, son
  titre et ses séries.
- **Une série** est une suite de poses, `[image, x, y, ms]`, suivies de 1 si l'image se retourne : `x` et `y`, le coin de
  l'image compté depuis le point au sol, au milieu du personnage. Ce point est sous
  les pieds de la première image, ou de la dernière quand il commence couché, et une image que deux séries partagent est au
  même endroit dans les deux au départ : elles s'enchaînent sans que Bowser saute, comme dans ADR-0004@b5a4e860, sans cadre commun à remplir
  de vide. Ce qui commence en l'air ou roulé en boule garde la place de son aperçu. `boucle` dit si elle recommence. Une série qui est le retournement d'une autre la nomme (`miroir`) ; une direction de gauche que
  l'aperçu validé place autrement que la droite garde ses poses, l'image restant partagée.
- **Les noms** : l'action, comme son aperçu ; la série, sa direction (`bd`), sa version (`version_1`), ou les deux
  (`sur_place_bd`), comme les états d'ADR-0003@527e8df5 ; `seule` quand il n'y en a qu'une.
- **La recette**, `sources/planches/bowser-overworld.json`, a la même forme, ses rectangles pris sur la planche, ou sur
  `bowser-overworld-atelier.png` pour les images créées, retouchées ou séparées d'une voisine. `recette.py` écrit les deux depuis
  `apercus.py` ; `outils/feuille.js`, que l'outil appelle pour une recette qui a un `personnage`, en fait la feuille et la table.
- **`animations.js`**, à la racine avec les modules du jeu, les joue par leur nom : `chargerPersonnage`, `dessinerAnimation`,
  `poseA`. Le jeu ne s'en sert pas encore : à quoi chaque animation servira se décide après (C-0023@cd2e5885).

## Conséquences

La page charge deux fichiers, 0,9 Mo, au lieu d'un millier. Un test rejoue les 40 animations par leur nom et les compare, image par image,
place, couleur et durée, aux GIF que l'humain a validés. `outils/jouer.html` les montre toutes. Une image ne se regarde plus seule dans un
dossier : c'est la page, ou la table, qui dit laquelle est laquelle.

`assets/player`, `player_up` et `player_death` gardent leurs frames, qui redisent des images de la feuille (F-0008@44b37ef0) : le jeu les
charge. Elles s'en iront quand il jouera la feuille. Les autres planches gardent leurs dossiers ; la planche 9 aura le choix.

Défaire : la table dit tout ce qu'il faut pour réécrire un dossier par animation.
