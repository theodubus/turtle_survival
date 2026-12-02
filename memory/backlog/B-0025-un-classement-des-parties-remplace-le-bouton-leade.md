<!-- socle: couche=backlog zone=publique -->
# B-0025 — Un classement des parties remplace le bouton Leaderboard sans effet

> statut : ouvert · origine : J-2026-12-02-L · lu : backlog@4f55ab0a

Le bouton Leaderboard du menu n'écrit que dans la console du navigateur,
et le README promet un classement des parties de la session (B-0011, point
h). L'humain a choisi que le README annonce le classement « à venir » et que
le bouton reste, le classement devant venir plus tard : « A venir, ça fera
partie des features a ajouter plus tard » (D-0026@270503d3). Sa conception
(ce qu'il classe, ce qu'il garde, où) se pose avec l'humain, avec les
autres fonctionnalités de JA-0003.

À sa conception : sous 480 px de haut, la zone du bouton Leaderboard
chevauche celle de Play, et un clic sur Play, dans la zone commune,
déclenche aussi Leaderboard ; sans effet tant que Leaderboard n'écrit que
dans la console (revue de L-0012, J-2026-12-02-AH).

## Satisfait quand

- [ ] le bouton Leaderboard ouvre un classement des parties, tel que l'humain l'a conçu
- [ ] le README décrit ce classement tel qu'il est
