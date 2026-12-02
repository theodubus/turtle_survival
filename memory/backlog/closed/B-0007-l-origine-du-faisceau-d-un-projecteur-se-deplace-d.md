<!-- socle: couche=backlog zone=publique -->
# B-0007 — L'origine du faisceau d'un projecteur se déplace dans le bon repère, à vitesse fixe

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : ce commit

Dans `projecteur.js` (ligne 232), le rapprochement de l'origine du faisceau
d'un projecteur compare une position à l'écran (`x_ori`) à une position
dans le monde (`projecteur.x`), alors que la ligne suivante compare bien les
deux à l'écran. L'origine peut alors cesser de suivre le projecteur, ou
trembler d'un demi-pixel. De plus, elle avance de 0,5 px par image, quelle
que soit la cadence : deux fois plus vite sur un écran à 120 Hz qu'à 60 Hz.

Constat de lecture du code, non reproduit en partie.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] l'origine du faisceau suit la position du projecteur à l'écran, sans tremblement
- [x] sa vitesse est la même quelle que soit la fréquence de l'écran
