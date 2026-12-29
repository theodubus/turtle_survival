<!-- socle: couche=backlog zone=publique -->
# B-0051 — L'eau entre dans le jeu, et Bowser comme les Mario y nagent

> statut : ouvert · origine : J-2026-12-29-E · lu : backlog@a7c84806

L'humain choisit l'eau pour commencer les fonctionnalités, « (puis les marins et bowser qui nage) » (D-0207@3099694c). Les marins sont les Mario : l'agent le lui a dit, et il a répondu en parlant de la nage de Mario (D-0208@110588a4).

Ce qui existe, regardé le 29 décembre :

- **Bowser** : `nage` et `nage_entre_et_sort`, dans les huit directions, validées, dans `assets/bowser` ; l'eau n'y est pas dessinée ;
- **Mario** : sa nage est l'animation nommée `court` dans `assets/mario`, dans les huit directions, dit l'humain (D-0208@110588a4) ; image par image, c'est bien une brasse : le corps couché, les deux bras qui partent ensemble en avant puis s'ouvrent, les jambes qui battent. L'agent l'avait prise pour une course. Rien ne montre l'entrée ni la sortie : son saut, `saute`, les fait ;
- **l'eau** : aucune image. Les teintes de l'eau de la planche sont dans `jets.js`, calculée au pixel, sans image (ADR-0015) ; le sol du jeu est une image qui se répète, `assets/ground.jpeg`.

Rien à chercher : l'agent crée l'eau, et les deux nages existent.

Demandé le 29 décembre, sa réponse attendue avant tout code du jeu (l'intention seulement) :

1. la forme : des lacs semés au hasard sur la carte (conseillé), une rivière, ou les deux. Il veut des lacs plus gros, « sinon pas d'intérêt », et voir ce que donnent des rivières (D-0209@cd104f13) : à lui redemander une fois montrées ;
2. ce que l'eau change à la partie : un refuge où Bowser nage plus vite que les Mario (conseillé), un danger où il est plus lent, ou un simple décor qu'on traverse ;
3. dans l'eau, les Mario touchent-ils Bowser comme à terre (conseillé), et que devient la boule à pics de l'étoile.

## Satisfait quand

- [ ] l'humain a validé l'aspect de l'eau, de sa rive, et des nages de Bowser et de Mario, vues en mouvement
- [ ] dans une partie, sur ordinateur et sur mobile, il y a de l'eau, telle que l'humain l'a conçue
- [ ] Bowser et les Mario y entrent, y nagent et en sortent, chacun par ses animations
