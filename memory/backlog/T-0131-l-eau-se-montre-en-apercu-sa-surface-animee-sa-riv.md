<!-- socle: couche=backlog zone=publique -->
# T-0131 — L'eau se montre en aperçu : sa surface animée, sa rive et ses remous, avec Bowser qui y entre, y nage et en sort

> statut : ouvert · origine : J-2026-12-29-E · besoin : B-0051 · lu : backlog@a7c84806

Un aperçu, avant tout code du jeu : une surface qui s'anime et se répète sans couture, une rive qui va avec l'herbe d'`assets/ground.jpeg` et son écume, l'éclaboussure à l'entrée et à la sortie, les remous autour de ce qui nage. Bowser y entre, y nage et en sort, dans les huit directions (`nage_entre_et_sort`), au rythme validé. Calculée ou en images, l'agent choisit et l'écrit en décision.

Une page par sujet, sur une branche `proto/`, tant que l'humain n'a pas validé (C-0028@de354b41) ; ses GIF sortent d'un script du dépôt (C-0018@a033b804). L'introduction de la page est courte (F-0009@0c9142a8).

**Ses retours sur le premier jet** (D-0209@cd104f13), faits le 29 décembre sur `proto/eau`, à lui faire voir (J-2026-12-29-J) :

- « Lacs plus gros sinon pas d'intérêt » : celui de l'aperçu 02 fait 276 px de large (`rayon: 138`, dans `scenes.js`), moins de cinq secondes de nage ; ceux des aperçus 03 et 04 ne tiennent que deux ou trois brasses. Pour nager plus longtemps, Bowser rejoue `nage_entre_et_sort` de 1 280 à 2 880 ms, deux tours entiers de sa brasse ; Mario, `court`.
- « Montre rivières aussi ce que ca donne » : un aperçu de plus. `creerLac` ne trace que des contours fermés autour d'un milieu ; le reste (terre de la rive, distance, écume) part d'un masque quelconque.
- « Bowser saute un peu tôt pour sortir de l'eau » : il s'élance à 36 px du bord, les trois quarts de son saut au-dessus de l'eau (`BORD`, le même réglage pour l'entrée, dont il n'a rien dit). Regarder aussi la sortie de Mario, qui a la même règle.

**Ses retours sur le deuxième jet** (D-0210@1ec5d161), faits le 29 décembre sur `proto/eau` (J-2026-12-29-Q) :

- « J'ai l'impression qu'il est pas assez immergé » : la ligne d'eau de Bowser est à 21 px au-dessus de son point au sol (`ligne`, dans `NAGEURS` de `scenes.js`), pour un corps de 62 px ; la monter, son éclaboussure, ses ronds et sa sortie suivent (`aLaSurface`). À sa brasse, ses bras touchent l'eau. Regarder les huit directions, et ce que montrent l'entrée et la sortie au moment où la ligne apparaît.
- « Lacs : il y en aura de formes differentes ? » : oui, la forme se tire au hasard (`graine`) ; un aperçu de plus en montre plusieurs côte à côte, franchement différentes : aujourd'hui, `contourDe` ne fait que des ellipses cabossées.
- « bowser n'est pas affecté par le courant, c'est dommage » : dans la rivière, le courant l'emporte pendant qu'il nage, dans le sens du cours là où il est ; il ressort plus bas. Ses ronds dérivent aussi. La force du courant se règle avec les constantes (B-0052) ; l'aperçu en propose une, et la note la dit.

Il n'a rien dit contre la surface, la rive, la taille du lac ni la sortie ; ce n'est pas encore une validation.

**Ses retours sur le troisième jet** (D-0214@3808c2bb), à faire sur `proto/eau` :

- « Nage bowser j'ai l'impression qu'il est bien en haut, un tout petit peu trop immergé sur les côtés et carrément trop immergé devant » : l'immersion se règle par direction. Aujourd'hui, `enfonce: 34` vaut pour les huit (`NAGEURS`, dans `scenes.js`). Vers le haut, ne rien changer ; à gauche et à droite, un peu moins ; vers le bas, nettement moins, les deux diagonales du bas avec. De face, la ligne d'eau lui coupe la bouche. À essayer d'abord : 34, 31 et 24 px. `verifier.mjs` compare l'enfoncement à `enfonce` : le suivre.
- « Rivières j'ai l'impression que l'effet d'entraînement est juste vers la droite, et pas vraiment dans le sens de la rivière » : mesuré, le calcul suit bien le cours, mais la scène ne le montre pas. Bowser traverse vers le bas là où la rivière monte vers la droite : le courant le pousse de 44 à 51 px par seconde à droite, et de 18 à 31 px vers le haut, ce qui ne fait que ralentir sa nage. Il avance de 148 px à droite et de 112 px vers le bas, au lieu de 195. Le montrer là où le courant se voit : une traversée où la rivière descend, ou Bowser qui se laisse porter dans un virage, ou les deux.

Il n'a rien dit contre la surface, le grand lac, les formes de lacs, l'entrée ni la sortie ; ce n'est pas encore une validation.

**Ses retours sur le quatrième jet** (D-0215@79830724), à faire sur `proto/eau` :

- « Bowser côté : un tout petit peu moins enfoncé (qq px) » : à gauche et à droite, 31 px aujourd'hui (`enfonce`, dans `scenes.js`) ; 28 à essayer d'abord ;
- « Côté bas : un tout petit peu plus enfoncé » : l'agent lit les deux diagonales du bas (`bg`, `bd`), 24 px aujourd'hui, 26 à essayer, et laisse la face (`b`) à 24. Lui dire cette lecture dans la note de l'aperçu 03, qu'il corrige s'il parlait aussi de la face. À 28, l'eau couvre un bout de la langue, et `verifier.mjs` refuse ;
- « s'il nage pendant la traversée, la vitesse/direction de la rivière se combine avec sa nage ? » : oui, `route` additionne déjà les deux à chaque instant, et l'agent le lui a dit : 112 px par seconde dans le sens du courant, 4 à contre-courant, en biais sinon. Aucun aperçu ne le montre : en ajouter un, dans la même rivière, où il nage avec le courant, contre lui et en travers. Le jeu fera pareil ; la force du courant reste à régler (B-0052).

Il n'a rien dit contre le dos, la rivière ni Bowser qui s'y laisse porter ; ce n'est pas encore une validation.

**Le cinquième jet** (J-2026-12-29-W) les fait tous les trois ; l'aperçu de plus est le 09.

**Ses retours sur le cinquième jet** (D-0216@83b5e7c7), faits au sixième (J-2026-12-29-Y) : « Bowser : haut et bas : un tout petit peu plus haut », 2 px de moins sous l'eau, de dos et de face ; et une question sur l'aperçu 09, où sa vitesse avec le courant est la même vers le bas et sur le côté. Rien contre Mario, le courant, la rivière ni les lacs ; ce n'est pas encore une validation.

**À corriger avant la fusion de la pull request 82**, vu à la revue de L-0046, corrigé au cinquième jet :

- ADR-0016 décrit encore le premier jet. L'eau y est la même, ses chiffres non : le motif fait 256 px et non 128 (`TUILE`), l'enfoncement se règle par direction, et le motif se calcule en 4,5 s, un lac de 138 px de rayon en 10 ms, un de 400 px en 42. Une ADR la remplace, le choix ne changeant pas ;
- `verifier.mjs` : la boule n'y est contrôlée que sèche sur l'herbe, jamais mouillée dans l'eau ; `lac.demi` n'existe plus, donc « hors de l'eau » n'y est pas contrôlé ; l'enfoncement de Bowser ne l'est que de face et en diagonale du bas.

## Fait quand

- [x] l'aperçu montre l'eau, sa rive, et Bowser qui y entre, y nage et en sort dans les huit directions
- [x] il montre des lacs nettement plus gros, une rivière, et Bowser qui s'élance plus près du bord pour sortir
- [x] un script du dépôt le refait, et un autre vérifie que la surface se répète sans couture, dans l'espace et dans le temps
- [x] Bowser y nage plus immergé, le courant d'une rivière l'emporte, et plusieurs formes de lacs se voient
- [x] Bowser est moins immergé de face, un peu moins de côté, pareil de dos, et on le voit suivre les virages de la rivière
- [x] il est un peu moins enfoncé de côté, un peu plus dans les diagonales du bas, et un aperçu le montre nager avec, contre et en travers du courant
- [x] une ADR à jour remplace ADR-0016 : ADR-0017
- [x] de dos et de face, il sort de l'eau d'un rien de plus
- [ ] l'humain l'a validé
