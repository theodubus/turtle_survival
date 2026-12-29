<!-- socle: couche=backlog zone=publique -->
# B-0051 — L'eau entre dans le jeu, et Bowser comme les Mario y nagent

> statut : ouvert · origine : J-2026-12-29-E · lu : backlog@a7c84806

L'humain choisit l'eau pour commencer les fonctionnalités, « (puis les marins et bowser qui nage) » (D-0207@3099694c). L'agent lit « les Mario et Bowser qui nagent » ; à lui confirmer dès le premier message.

Ce qui existe, regardé le 29 décembre :

- **Bowser** : `nage` et `nage_entre_et_sort`, dans les huit directions, validées, dans `assets/bowser` ; l'eau n'y est pas dessinée ;
- **Mario** : aucune pose de nage dans `assets/mario`, ni sur ses deux planches (`mario-overworld.png`, `mario-luigi-overworld.png`), relues en entier ;
- **l'eau** : aucune image. Les teintes de l'eau de la planche sont dans `jets.js`, calculée au pixel, sans image (ADR-0015) ; le sol du jeu est une image qui se répète, `assets/ground.jpeg`.

Dit à l'humain : rien à chercher pour l'eau, l'agent la crée ; pour Mario, des poses créées, ou une planche où il nage si l'humain en trouve une.

À lui demander, avant tout code du jeu (l'intention seulement) :

1. la forme : des lacs semés au hasard sur la carte (conseillé), une rivière, ou les deux ;
2. ce que l'eau change à la partie : un refuge où Bowser nage plus vite que les Mario (conseillé), un danger où il est plus lent, ou un simple décor qu'on traverse ;
3. dans l'eau, les Mario touchent-ils Bowser comme à terre (conseillé), et que devient la boule à pics de l'étoile.

## Satisfait quand

- [ ] l'humain a validé l'aspect de l'eau, de sa rive, et des nages de Bowser et de Mario, vues en mouvement
- [ ] dans une partie, sur ordinateur et sur mobile, il y a de l'eau, telle que l'humain l'a conçue
- [ ] Bowser et les Mario y entrent, y nagent et en sortent, chacun par ses animations
