<!-- socle: couche=backlog zone=publique -->
# B-0028 — La bibliothèque d'assets s'enrichit des frames extraites des sprites que l'humain donne, et leurs animations se regardent avec lui

> statut : ouvert · origine : J-2026-12-02-AQ · lu : backlog@17e5c3af

Avant de penser aux fonctionnalités de JA-0003, l'humain veut enrichir la
bibliothèque d'assets du jeu (D-0036). Son protocole : il donne des planches
de sprites dont certaines frames sont à extraire ; l'agent les extrait, par
un outil construit pour le faire proprement si c'est pertinent ; puis ils
regardent ensemble les animations que ces frames produisent ; enfin, ils
décident des fonctionnalités qui s'en serviraient.

Les assets du jeu suivent une convention : un dossier par animation sous
`assets/`, une image par frame, nommée `<direction>_<n>.png` pour une
animation qui a des directions (`h`, `hg`, `hd`, `b`, `bg`, `bd`, `g`, `d`),
`<n>.png` sinon. Le relevé des assets que le jeu ne charge pas encore est
au journal (J-2026-12-02-AP).

Les tâches se découpent à la première planche reçue, sa disposition (une
grille régulière, ou des sprites épars sur un fond uni) décidant de l'outil.

Les onze planches que l'humain a données sont dans `sources/planches/`
(J-2026-12-02-AR). Elles se traitent une à une, selon C-0014 : la
réafficher, demander à l'humain ce qu'il veut en extraire, extraire,
lui montrer l'animation, la lui faire valider.

## Satisfait quand

- [ ] chaque planche que l'humain donne a ses frames extraites et rangées dans `assets/` selon la convention du jeu, chacune détourée sur un fond transparent et calée sur les autres frames de son animation
- [ ] chaque animation extraite a été montrée à l'humain en mouvement, et il a dit lesquelles garder
- [ ] l'humain dit la bibliothèque assez riche pour passer aux fonctionnalités
