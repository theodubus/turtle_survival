<!-- socle: couche=backlog zone=publique -->
# B-0002 — Une touche relâchée ne reste jamais enfoncée, avec Shift, Verr. Maj ou hors de la fenêtre

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : ce commit

Dans `input.js` (lignes 126 et 131), l'état des touches est indexé par
`e.key`, le caractère produit. Relâcher `d` pendant que Shift ou Verr. Maj
est actif envoie `D` : `d` reste noté enfoncé, et la tortue avance seule
jusqu'à un nouvel appui. De même, une touche tenue pendant un changement de
fenêtre (Alt+Tab) ne reçoit jamais son relâchement. Et avec Verr. Maj
actif, ZQSD ne répond pas du tout.

Constaté par des événements simulés (appui `d`, relâchement `D`) : la
tortue continue d'avancer.

Pour le reproduire : tenir `d`, appuyer sur Shift, relâcher `d`.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] relâcher une touche de déplacement arrête son mouvement, quel que soit l'état de Shift ou de Verr. Maj
- [x] quitter la fenêtre du jeu pendant un appui n'y laisse aucune touche enfoncée
- [x] ZQSD déplace la tortue avec Verr. Maj actif
