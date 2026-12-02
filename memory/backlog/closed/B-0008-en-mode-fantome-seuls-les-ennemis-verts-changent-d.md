<!-- socle: couche=backlog zone=publique -->
# B-0008 — En mode fantôme, seuls les ennemis verts changent de taille et de vitesse d'animation

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : ce commit

En mode fantôme, deux réglages prévus pour les ennemis verts touchent
d'autres entités, dans `elements.js` :

- ligne 489 : l'allongement en hauteur s'applique à toute entité dont la
  hauteur n'est pas standard, donc aussi à la nourriture, qui apparaît
  étirée ;
- ligne 535 : la vitesse d'animation des ennemis verts s'applique aussi à la
  nourriture et au fantôme.

Constat de lecture du code, non reproduit en partie.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] en mode fantôme, la nourriture garde les proportions qu'elle a hors de ce mode
- [x] en mode fantôme, seuls les ennemis verts prennent la vitesse d'animation qui leur est propre
