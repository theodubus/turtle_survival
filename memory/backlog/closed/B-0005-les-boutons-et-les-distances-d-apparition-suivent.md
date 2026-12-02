<!-- socle: couche=backlog zone=publique -->
# B-0005 — Les boutons et les distances d'apparition suivent le redimensionnement de la fenêtre

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : J-2026-12-02-AI

Plusieurs dimensions sont calculées une seule fois, au chargement, à partir
de la taille du canvas : les zones cliquables des boutons (`pause.js`,
`menu.js`, `player.js` pour le bouton Reload) et les distances
d'apparition des ennemis (`elements.js`, lignes 55 à 70). Après un
redimensionnement de la fenêtre ou une rotation du téléphone, le canvas
change de taille mais pas elles : les clics tombent à côté des boutons. Le
bouton pause est même dessiné à une position recalculée, mais sa zone
cliquable reste l'ancienne. Enfin, le redimensionnement n'est écouté qu'une
fois la partie lancée (`game.js`, ligne 242), pas dans le menu.

Constat de lecture du code, non reproduit en partie.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] après un redimensionnement de la fenêtre ou une rotation, dans le menu comme en partie, chaque bouton répond au clic là où il est dessiné
- [x] les ennemis et les objets apparaissent à des distances adaptées à la nouvelle taille
