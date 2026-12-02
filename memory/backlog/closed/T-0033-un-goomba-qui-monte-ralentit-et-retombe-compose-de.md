<!-- socle: couche=backlog zone=publique -->
# T-0033 — Un goomba qui monte, ralentit et retombe, composé des goombas des rangées 1 à 4 de la planche 4, montré à l'humain

> statut : fait · origine : J-2026-12-02-BD · besoin : B-0028 · lu : backlog@b0020b08 · ref : ce commit

Ce que l'humain demande encore de la planche 4 (D-0044) : « en utilisant
des frames goombas des lignes 1, 2, 3, 4, essaye de me faire une
animation de goomba qui part vert le haut, ralentis, puis retombe
(haut->bas droit ou parabole) ». Un essai, composé des sprites des
rangées 1 à 4 (la tempête, le goomba qui marche, immobile, de face) posés
le long d'une trajectoire où la vitesse décroît en montant et croît en
retombant ; montré en aperçu hors du dépôt, en ligne droite et en
parabole.

L'humain a précisé (D-0045) que son saut était celui des « 1 2 3 4 de
feu », les goombas en feu des rangées 5 à 8 : les variantes embrasées
s'ajoutent aux sauts sans feu, gardés pour l'instant.

Puis (D-0046) : le saut embrasé avec la bouffée blanche, et un saut
complet, le goomba normal de face de la planche 1 qui prend feu, décolle
et se pose ; à la fin, des GIF de toutes les animations du lot, pour sa
revue.

L'humain garde tout (D-0047). Les sauts ne se figent pas en frames : le
jeu déplacera le goomba et enchaînera ses animations (ADR-0004). Ce qui se
garde, ce sont leurs sprites : la tempête, les goombas sans feu de la
planche 4, et les goombas de face de la planche 1 dans la famille du
goomba en feu ; le second critère est récrit en conséquence
(J-2026-12-02-BG).

## Fait quand

- [x] l'humain a vu en mouvement le goomba qui monte, ralentit et retombe, sans feu, embrasé, avec la bouffée blanche, et depuis le goomba normal de la planche 1, en ligne droite et en parabole, et dit ce qu'il en garde
- [x] les sprites des sauts qu'il garde sont dans `assets/`, versés par la recette de la planche 4, et un test montre qu'elle les redonne à l'octet ; l'enchaînement des sauts est décrit pour le jeu (ADR-0004)
