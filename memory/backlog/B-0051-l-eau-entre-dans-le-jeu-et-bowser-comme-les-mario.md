<!-- socle: couche=backlog zone=publique -->
# B-0051 — L'eau entre dans le jeu, et Bowser comme les Mario y nagent

> statut : ouvert · origine : J-2026-12-29-E · lu : backlog@a7c84806

L'humain choisit l'eau pour commencer les fonctionnalités, « (puis les marins et bowser qui nage) » (D-0207@3099694c). Les marins sont les Mario : l'agent le lui a dit, et il a répondu en parlant de la nage de Mario (D-0208@110588a4).

Ce qui existe, regardé le 29 décembre :

- **Bowser** : `nage` et `nage_entre_et_sort`, dans les huit directions, validées, dans `assets/bowser` ; l'eau n'y est pas dessinée ;
- **Mario** : sa nage est l'animation `nage` d'`assets/mario`, dans les huit directions, d'abord appelée `court`, dit l'humain (D-0208@110588a4, D-0211@451d4d30) ; image par image, c'est bien une brasse : le corps couché, les deux bras qui partent ensemble en avant puis s'ouvrent, les jambes qui battent. L'agent l'avait prise pour une course. Rien ne montre l'entrée ni la sortie : son saut, `saute`, les fait ;
- **l'eau** : aucune image. Les teintes de l'eau de la planche sont dans `jets.js`, calculée au pixel, sans image (ADR-0015) ; le sol du jeu est une image qui se répète, `assets/ground.jpeg`.

Rien à chercher : l'agent crée l'eau, et les deux nages existent.

Pour que l'eau reste légère dans une partie, une rivière se crée à l'avance et en arrière-plan, le dessin d'une image d'eau s'étale sur plusieurs images du jeu, et le tout se mesure sur un vrai téléphone (ADR-0022).

Demandé le 29 décembre, et répondu le même jour (D-0210@1ec5d161) :

1. la forme : des lacs et des rivières, « les deux » ; des lacs gros, « sinon pas d'intérêt » (D-0209@cd104f13), de formes différentes ;
2. ce que l'eau change à la partie, vitesses comprises : « a decider au moment des constantes », en JA-0004 (B-0052) ; d'ici là, des valeurs provisoires, réunies dans `settings.js` (choix de l'agent) ;
3. le courant d'une rivière emporte Bowser ; les Mario y font des dégâts comme à terre ; la boule à pics de l'étoile se juge sur propositions (T-0133).

## Satisfait quand

- [x] l'humain a validé l'aspect de l'eau, de sa rive, et des nages de Bowser et de Mario, vues en mouvement
- [ ] dans une partie, sur ordinateur et sur mobile, il y a de l'eau, telle que l'humain l'a conçue
- [ ] Bowser et les Mario y entrent, y nagent et en sortent, chacun par ses animations
- [ ] l'eau ne ralentit pas une partie, mesuré sur un vrai téléphone : la rivière se crée à l'avance et en arrière-plan, et le dessin de l'eau s'étale sur plusieurs images
