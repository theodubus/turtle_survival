<!-- socle: couche=backlog zone=publique -->
# T-0021 — En mode fantôme, la nourriture garde ses proportions et son rythme d'animation

> statut : fait · origine : J-2026-12-02-M · besoin : B-0008 · lu : backlog@20572e96 · ref : ce commit

Un commit : `elements.js` réserve aux ennemis l'allongement et la vitesse
d'animation des ennemis verts du mode fantôme ; la réduction de taille
commune à toutes les entités reste (D-0027@6f5ee863).

## Fait quand

- [x] en mode fantôme, la nourriture se dessine aux proportions qu'elle a hors de ce mode : un test, qui échoue avant
- [x] en mode fantôme, la nourriture s'anime à son propre rythme, les ennemis verts au leur : un test, qui échoue avant
