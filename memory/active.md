<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

La mise à jour du socle, note 2026-11-30-a (J-2026-11-30-I), sur la branche
`ccr-7a04459e-udq30d`, pull request #7 : ses onze fichiers protégés sont
approuvés (D-0010@62ad4636, validée). L'humain décommente lui-même la ligne
`tools` de la politique sur cette branche (J-2026-11-30-J) ; ensuite :
récupérer son commit, poser la demande qui approuve la politique changée
(chemin et empreinte nouvelle), puis, sa réponse consignée, lancer la porte
`python3 .socle/socle ci` et en donner la durée. La pull request #7 ne se
fusionne que par l'humain (C-0006@53ae512e) ; une fois fusionnée, lever
C-0006 par D-0011@e2c7af7e.

JA-0001. Livré : `AGENTS.md` décrit le jeu (L-0001). Les questions de
départ sont répondues (J-2026-11-30-F).

## Prochaines étapes

Le prochain lot de JA-0001, à annoncer : T-0002 (vitest, jsdom, les deux
bouchons, le test qui charge le jeu), T-0003 (le test de fumée), T-0004
(l'adaptateur changé en une fois, une demande à faire valider).
