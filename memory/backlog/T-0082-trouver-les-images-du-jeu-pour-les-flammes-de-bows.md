<!-- socle: couche=backlog zone=publique -->
# T-0082 — Trouver les images du jeu pour les flammes de Bowser et de Dark Bowser, en demandant l'accès aux sites qu'il faut

> statut : ouvert · origine : D-0169 · besoin : B-0028 · lu : backlog@8c0a89e7

L'humain (D-0169) : « j'ai pas directement retrouvé les assets du jeu pour faire les flammes de bowser et dark bowser, tu saurais chercher ? Tu peux me demander des accès proxy ». Le souffle de feu du classique
(06 de la planche 11) n'a pas ses flammes, et 08, 09 et 16 n'en ont pas non plus.

Par où commencer : les deux planches déjà là, `sources/planches/bowser-overworld.png` et `sources/planches/dark-bowser.png`, qu'il a peut-être regardées sans tout voir ; puis les autres planches de Bowser's Inside Story, et de son remake.
Déjà su : `www.spriters-resource.com` répond à un script par une page anti-robot, même quand le réseau le permet ; ne pas la contourner, mais donner à l'humain l'adresse exacte de la planche, qu'il télécharge lui-même.
`www.mariowiki.com` et `mario.wiki.gallery` se lisent, l'accès ouvert. Un hôte qui manque se demande par la carte d'approbation de l'environnement.

Fait (J-2026-12-24-N) : elles ne sont sur aucune planche du projet ; deux planches du site les ont, d'après ses pages, à télécharger par l'humain (T-0083).

L'humain a donné les deux planches (D-0171, J-2026-12-24-Q), et veut plus : « Tu pourras aussi voir comment les flammes donnent dans le vrai jeu pour qu'elles fassent réel ». Celles de Dark Bowser sont sur `sources/planches/dark-bowser-combat.png`, en bas à droite, à
leur taille : un rocher en feu, les flammes bleu nuit et gris, six images debout (vers x 1455, y 2880) et six couchées (y 3100) ; une boule de feu violette, quatre images (x 2025, y 3060 à 3310) ; des ronds de lumière bleus (y 2745). Celles de Bowser, des boules de feu
orange, sont sur `sources/planches/bowser-geant-reduite.webp`, trop petite pour s'extraire (T-0083). Les deux planches sont des combats, où les personnages sont plus grands que sur la carte.

Montré (J-2026-12-24-X) : `sources/apercus/dark-bowser-combat/README.md`. La boule violette de la planche est celle du vrai jeu, et celle de Bowser est le même dessin en orange, ses couleurs lues sur une capture ; leur vitesse, leur cadence et leur angle viennent d'une vidéo du combat final, image par image.

L'humain veut des variantes (D-0174) : vitesse, densité, direction, teintes, images de flammes. Montrées (J-2026-12-24-Y) dans `sources/apercus/flammes/README.md`, 07 à 14, avec les six aperçus du vrai jeu ; il choisit un mélange, ou une lettre par réglage, pour chaque Bowser. Son choix se montre ensuite dans les huit directions, puis s'extrait.

Ses choix (D-0175, J-2026-12-24-AA), à porter sur la page `sources/apercus/flammes/README.md` :
- vitesse (07), direction (09) et images (12) : A, le vrai jeu, partout ; ces trois aperçus n'ont plus rien à faire choisir, ils partent ;
- densité (08) : pas décidée ; n'y laisser que A et C ;
- teintes de Bowser (10) et de Dark Bowser (11) : pas décidées ; les laisser telles quelles ;
- mélanges (13 et 14) : n'y laisser que 1 et 5, le 5 sans flammes au sol après le souffle (`sol`), et donc sous un autre nom que « tapis de feu ».

Les aperçus qui restent se renumérotent (C-0021@ef0ae50d), et la page les montre tous (C-0025@2df96e2e). Il n'a choisi ni entre la densité A et C, ni les teintes, ni entre le vrai jeu et les mélanges 1 et 5 : la page le lui redemande.

La gueule qui se referme pendant le souffle : `SOUFFLE` de `flammes.py` répète un bloc dont la première image, 15, a la gueule à moitié ouverte. Ne répéter que 16 à 23, jouer 15 une seule fois avant, et refaire 02, 03, 05 et les variantes. Vérifier les huit directions des deux Bowser, image par image : seules d et b ont été regardées.

## Fait quand

- [x] un relevé dit, pour chacun des deux Bowser, où sont ses flammes, avec l'adresse de la planche, ou ce qui a été cherché sans succès
- [ ] ce qui se télécharge est montré à l'humain, qui dit quoi en extraire (C-0014@ff8d2779)
- [x] ce que les flammes font dans le vrai jeu est relevé (leur mouvement, leur rythme, d'où elles partent), avec la source, et sert à l'aperçu montré à l'humain (D-0171)
