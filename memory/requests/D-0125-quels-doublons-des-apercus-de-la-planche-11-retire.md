<!-- socle: couche=demandes zone=publique -->
# D-0125 — Quels doublons des aperçus de la planche 11 retirer

> date : 2026-12-13

## Décision demandée

Parmi les animations qui se redisent dans les aperçus de la planche 11, lesquelles retirer.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages ; son
joueur devient Bowser, dont les animations viennent de planches de sprites : des images où une animation
est une suite de petites images, les frames.

**Le chantier.** La planche 11, le Bowser classique, est parcourue en entier : chaque action qu'elle permet
est montrée dans un aperçu, un GIF animé numéroté (00 à 39), toutes ses directions dedans, dans une case
chacune. Depuis le 9 décembre, l'humain les regarde tour par tour, en valide, en fait corriger ou
supprimer ; un aperçu validé reste dans le dépôt mais sort de la page des aperçus. Le 12 décembre, il a
demandé s'il y avait « pas mal d'animations en doubles, parfois dans la meme section parfois non » ; une
première mesure a été donnée, sans lien ni image. Le 13 décembre, il a répondu que sans lien, visuel ni
explication il lui était difficile de décider, et a demandé que la session suivante les lui montre.

**La question.** Les doublons sont remesurés sur les aperçus d'aujourd'hui (après la séparation de 19 en 19
et 20 et la renumérotation du même jour), chacun avec son lien, une image et ce qui se redit : il reste à
dire lesquels retirer avant l'extraction des frames pour le jeu.

La mesure, faite par un script du dépôt, `doublons.py` : chaque frame de la planche qu'une case joue est
comparée à celles de toutes les autres cases, de tous les aperçus, validés compris, au pixel, puis
« presque » (au moins 90 % des pixels pareils, à un pixel de décalage près), et en miroir. Ne comptent ni les
frames créées par l'agent, ni la pose debout et la respiration, que beaucoup d'actions partagent pour en
partir ou y revenir. 78 paires de cases se redisent ; 57 se redisent comme il faut et ne sont pas proposées
au retrait : une direction dessinée en miroir d'une autre dans la même action (la gauche et la droite, dont
le jeu a besoin), ou deux versions que l'humain a voulues l'une et l'autre (07 et 07 bis, le saut plus
long ; en 05, le coup de poing glissé et sur place, faits des mêmes images). Restent 21 paires, en neuf
groupes ; trois redisent une case entière :

1. **21 est tout entier dans 10.** 21 (avale une boule, validé le 13 décembre) : ses 26 frames se
   retrouvent toutes au début de la case de droite de 10 (« mange un champignon, puis rit », validé le
   même jour), qui joue les mêmes rangées de la planche (`b039_02`, `b039_03`) avant de rire ; 37 frames de
   10 les redisent, 35 au pixel. Le titre de 21 le dit déjà (« le début de la case de droite de 10 »).
2. **36, deux versions qui ne diffèrent que par leur contour.** 36 (rugit bras écartés, à retravailler) a
   deux versions de dos (`b055_01`, `b102_01`) et deux de face (`b055_02`, `b102_02`), quatre frames
   chacune, de même taille : environ 105 pixels sur 2 800 diffèrent, tous sur le bord. `b102` a le liseré
   gris de pixels qui borde les autres frames de la planche (36 à 41 % des pixels du bord, comme la pose
   debout et la respiration) ; `b055` n'en a aucun.
3. **Dans 10, « rit » est tout entier dans « mange un champignon, puis rit ».** Les 47 frames de la case de
   gauche sont la fin de celle de droite. L'humain a demandé, le 12 décembre, de réunir ces deux cases dans
   un même aperçu.

Les six autres groupes redisent une partie d'une case, une pose que deux actions partagent : 17 (se relève,
validé), ses deux versions partagent leur seconde moitié (21 frames) ; 07 et 07 bis en face, et 32 (saute
sur place, validé), l'accroupi avant et après le saut (10 frames) ; 33 (blessé, validé), la fin de « se
redresse » est la pose d'où partent ses autres cases (8 frames) ; 14 (boule à pics), 22 et 39, 08 et 09,
une à cinq frames.

## Éléments cités

- T-0066@a0fa8c51 — la tâche de la planche 11 : chaque action en un aperçu animé, que l'humain valide.
- D-0119@ceac5064 — les retours de l'humain du 12 décembre, dont la question des doublons et 10 réuni.
- D-0123@3c9285cf — la réponse de l'humain du 13 décembre : les doublons à montrer avec lien, visuel et explication.
- C-0022@803b3c10 — la consigne : un aperçu validé reste dans le dépôt mais sort de la page des aperçus.
- D-0110@cfcdebfc — le coup de poing glissé et sur place, faits des mêmes images, voulus par l'humain.
- D-0114@4ff4f24a — les retours de l'humain qui valident 07 et 07 bis, deux versions du saut.

## Où regarder

- La page des doublons, une section par groupe, chacune avec les liens des deux aperçus, une image (en
  haut, les frames redites de la première case ; en bas, sous chacune, la frame qui la redit) et les
  parts redites : [doublons/README.md](../../sources/apercus/bowser-overworld/doublons/README.md). Y
  vérifier les trois premiers groupes (images 01 à 05), et que les autres ne sont que des poses partagées.
- Les aperçus en cause : [10](../../sources/apercus/bowser-overworld/10-rit.gif),
  [21](../../sources/apercus/bowser-overworld/21-avale-une-boule.gif),
  [36](../../sources/apercus/bowser-overworld/36-rugit-bras-ecartes.gif).

## Options

- **La recommandation** : retirer 21, et dans 36 les deux cases `b055` (de dos et de face) ; garder le
  reste. Effort : un tour (la recette, les GIF, la renumérotation, la page). Risque faible : rien ne se
  perd, 10 garde toutes les frames de 21, et `b102` celles de `b055` au contour près. Réversible : les
  recettes et les GIF restent dans l'historique du dépôt.
- **Ne rien retirer** : aucun effort ; l'extraction dédoublonnera les frames, mais la page et la liste des
  actions gardent ces redites.
- **Retirer davantage** : en plus, la case « rit » de 10, une des deux versions de 17, ou une des poses
  partagées ; à dire par numéro et case. Même effort et même réversibilité ; le risque est de perdre une
  action jouable seule (« rit » sans le champignon, se relever de deux façons).

## Conséquences

- Si l'humain valide : 21 et les cases `b055` de 36 sont retirés de la recette, de la page et du dossier ;
  les aperçus suivants se renumérotent (22 devient 21, etc.), le journal donne l'ancien numéro de chacun ;
  36 garde ses deux versions de dos et de face en une.
- S'il refuse : rien n'est retiré ; la page des doublons reste pour l'extraction.
- Sans réponse : rien n'est retiré, les autres retours sur la planche 11 continuent ; l'extraction dans le
  jeu attend cette réponse.

## Recommandation

Retirer 21 et les cases `b055` de 36 ; garder le reste.

Vérifié (mesuré par `doublons.py`, images relues) : les 26 frames de 21 sont toutes dans 10 ; les
quatre frames de `b055` et de `b102` dans 36 ont la même taille et ne diffèrent que sur leur bord ; `b102`
a le liseré gris des autres frames de la planche, `b055` aucun ; les autres groupes redisent au plus 21
frames d'une case qui en a plus.

Supposé : que le liseré gris de `b102` raccorde mieux aux autres animations en jeu ; que « rit » seul et les
deux façons de se relever servent en jeu, ce que l'humain seul sait.

## Réponses possibles

- `valider` — 21 et les cases `b055` de 36 retirés, la renumérotation faite, la page refaite ; le reste gardé.
- `refuser` — rien n'est retiré.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
