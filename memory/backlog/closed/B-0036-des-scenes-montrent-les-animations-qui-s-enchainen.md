<!-- socle: couche=backlog zone=publique -->
# B-0036 — Des scènes montrent les animations qui s'enchaînent, sur une page à part de la galerie

> statut : fait · origine : J-2026-12-04-G · lu : backlog@1f5679c0 · ref : ce commit

Ce que l'humain demande (J-2026-12-04-G) :

« Aussi j'aimerais un autre fichier markdown qui affiche les animations
plus complète (exemple la cage qui casse puis goombas se séparent, un
sorcier magikoopa qui marche, attaque un goomba (qui s'enflame, décolle en
parabole, et s'écrase en bouffée contre le sol) puis s'envole (avec
plusieurs directions de vols), une chenille qui se promène puis s'énerve
(et va plus vite une fois énervée), une tortue qui marche, rentre dans sa
carapace, tourne puis rebondit contre des goombats qui s'approchent (et
les fait disparaître à l'impact avec effet bouffée)) »

La galerie (B-0034) montre chaque animation seule ; celle-ci montre des
scènes où elles s'enchaînent, comme le jeu les jouera. Les quatre scènes
sont décrites par l'humain ; les choix qui restent (la mise en place, les
distances, les durées que rien ne fixe) sont réversibles, l'agent les
fait.

## Spécification

- **Où** : un dossier `scenes/` à la racine, à part de `galerie/`, qui ne
  contient que les scènes : un GIF par scène, la page `scenes/README.md`,
  et le manifeste `scenes/scenes.json`. La page de la galerie la cite.
- **D'où** : un script, `outils/scenes.py` (Python et Pillow, comme la
  galerie), qui compose les scènes avec les seules frames de `assets/` :
  il les pose, les déplace, les retourne comme le jeu le fera (ADR-0004,
  ADR-0008), sans dessiner de pixel à lui, hors le sol et les ombres.
- **Les scènes** :
  1. **la cage des goombas** : la cage fermée, qui se tord, casse, puis les
     goombas libres qui se dispersent dans plusieurs directions ;
  2. **le magikoopa** : il marche, s'arrête et attaque au feu un goomba
     qui approche ; la boule de feu part au tir et le touche ; le goomba
     s'enflamme, décolle en parabole et s'écrase au sol dans une bouffée ;
     puis le magikoopa monte sur son balai et s'envole, en changeant
     plusieurs fois de direction ;
  3. **la chenille** : elle se promène au calme, assemblée comme le jeu la
     posera (ADR-0007, `settings.js`), s'énerve (l'arrêt, le clignotement,
     le saut de rage), puis repart en colère, plus vite ;
  4. **le koopa** : il marche, rentre dans sa carapace, la carapace tourne
     puis file, rebondit contre des goombas qui s'approchent, chacun
     disparaissant à l'impact dans une bouffée.
- **Les rythmes** : ceux de `settings.js` quand il les fixe (la chenille,
  les attaques et les projectiles du magikoopa), sinon ceux des aperçus
  validés.
- **À jour** : le manifeste garde, pour chaque scène, l'empreinte des
  animations de `assets/` qu'elle emploie ; un test la recalcule et
  échoue sur une animation changée depuis, en disant de relancer le
  script, et vérifie que la page montre chaque scène.

## Satisfait quand

- [x] les quatre scènes que l'humain a décrites se regardent en mouvement sur une page du dépôt, lisible sur GitHub sans rien installer
- [x] elles ne sont faites que des animations de `assets/`, et un contrôle dit quand l'une a changé depuis la scène
- [x] l'humain les a vues, et ce qu'il a demandé d'y changer est fait
