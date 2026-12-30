<!-- socle: couche=backlog zone=publique -->
# T-0135 — Des biomes proposés à l'humain, leurs couleurs, leur paysage et leurs éléments, qu'il choisisse

> statut : ouvert · origine : J-2026-12-30-L · besoin : B-0056 · lu : backlog@37c981c3

Des propositions, avant tout code du jeu, sur une page d'une branche `proto/` (C-0028@de354b41), à l'introduction courte (F-0009@0c9142a8). Pour chaque biome : son sol et ses couleurs, ses éléments, l'eau qu'on y trouve, et ce qu'il pourrait changer à la partie, dit comme une idée. Il a nommé les marécages, et la plage avec la mer ; en proposer d'autres.

Dire aussi ce que chacun demande : calculé comme l'eau, ou des images à créer. Et montrer un passage d'un biome à un autre.

**Fait** (J-2026-12-30-P) : aperçus 1 à 7, sur `proto/biomes`. Il répond par numéro ; reste son choix.

**Son retour** sur la première version : « j'aime bien les idées mais je trouve ça un peu chargé visuellement ». Refaits plus calmes (J-2026-12-30-R), avec un aperçu 14, la prairie d'aujourd'hui à côté d'une plus calme : un choix de plus.

**Son deuxième retour** (C-0033) : trop d'éléments qu'il n'a pas demandés, et dont l'interaction ne se voit pas. Troisième version (J-2026-12-30-T) : huit éléments, l'eau comprise, au lieu d'une trentaine, chacun avec son aperçu d'interaction, de 1a à 5b, que joue `regles.js` ; la prairie est en 14A et 14B, avec un lac, des Mario et la boule. À savoir pour la spécification : le souffle de feu n'est pas dans le jeu, et rien ne brûle sans lui.

**Son troisième retour** (J-2026-12-30-V) : d'accord avec les idées des biomes, « mais pas encore avec certains choix visuels ou d'effets » ; il veut des variantes pour chacun, d'autres biomes si l'idée est bonne, et une prairie libre de ne pas s'inspirer de celle d'aujourd'hui. Quatrième version : quatre aspects et quatre règles par biome, les arbres face à la boule et au feu, 14C à 14F, et les biomes 15 à 17. Pour la spécification : espacer les obstacles d'au moins 90 px, sinon des Mario s'y coincent.

**Ses choix** (D-0229@aa455fe4) : 3A, 4A et 4D, 14C ; la vase 1, le cactus 3, la glace 1. Plage, volcan, 15 et 16 retirés ; 17 gardée, « review plus détaillée plus tard ». Cinquième version (J-2026-12-30-X), renumérotée : restent à choisir le marécage (1E à 1H) et sa boue, la façon de montrer la piqûre, les neiges, la force de la glace, la forêt, les arbres, le passage. À savoir : un aperçu ne montre d'un dégât que ce que le jeu montre, la barre de vie, ou le propose comme un ajout.

## Fait quand

- [x] la page montre les marécages, la plage et la mer, et au moins trois autres biomes, chacun à la taille du jeu
- [x] un passage de l'un à l'autre s'y voit
- [x] un script du dépôt refait la page
- [x] chaque élément montre son interaction, à pied, en boule, au feu et avec les Mario
- [x] chaque biome a des variantes de son aspect et de ses effets, vues en mouvement
- [ ] l'humain a choisi les éléments, les biomes et la prairie qu'il garde
