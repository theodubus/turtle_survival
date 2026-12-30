<!-- socle: couche=backlog zone=publique -->
# T-0137 — Une rivière se crée à l'avance et en arrière-plan, et le dessin de l'eau s'étale sur plusieurs images du jeu

> statut : ouvert · origine : J-2026-12-30-L · besoin : B-0051 · après : T-0131 · lu : backlog@37c981c3

« pense a le rendre plus léger comme on a dit » (D-0228@4ab0c519). Le dessin est déjà léger, 7 ms par image (ADR-0022@575114fb). Reste la création : 0,7 s par écran de rivière sur un ordinateur, environ 2 s au téléphone simulé, qui figeraient le jeu si elle se faisait pendant une partie. Les lacs aussi : 0,3 s pour un grand.

- créer lacs et rivières à l'avance, hors du fil du jeu (un Web Worker, que GitHub Pages sert comme le reste) ;
- calculer de même les 40 images du motif, 0,4 s en tout ;
- étaler le dessin d'une image d'eau, qui change toutes les 80 ms, sur les images du jeu entre deux.

**Vu en allégeant les biomes** (J-2026-12-30-R) :

- créer une étendue d'eau, d'une forme quelconque, passe surtout par ses distances à la rive : `distanceA`, dans `sources/apercus/biomes/eaux.js`, garde maintenant ses tableaux d'une ligne à l'autre ;
- les sols des biomes se dessinent avec `document.createElement` (`toile`, dans `dessin.js`) : dans un Web Worker, il faudra un `OffscreenCanvas` ;
- `mesurer.mjs`, au même endroit, mesure une scène dans Chromium, processeur ralenti ou non.

## Fait quand

- [ ] créer un écran de rivière ne bloque jamais une image du jeu, mesuré dans Chromium, processeur ralenti quatre fois
- [ ] dessiner l'eau prend au plus 4 ms par image du jeu, mesuré de même
- [ ] l'humain l'a essayée sur son téléphone, sans ralentissement
