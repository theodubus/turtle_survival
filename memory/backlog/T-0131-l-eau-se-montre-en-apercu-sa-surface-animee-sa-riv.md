<!-- socle: couche=backlog zone=publique -->
# T-0131 — L'eau se montre en aperçu : sa surface animée, sa rive et ses remous, avec Bowser qui y entre, y nage et en sort

> statut : ouvert · origine : J-2026-12-29-E · besoin : B-0051 · lu : backlog@a7c84806

Un aperçu, avant tout code du jeu : une surface qui s'anime et se répète sans couture, une rive qui va avec l'herbe d'`assets/ground.jpeg` et son écume, l'éclaboussure à l'entrée et à la sortie, les remous autour de ce qui nage. Bowser y entre, y nage et en sort, dans les huit directions (`nage_entre_et_sort`), au rythme validé. Calculée ou en images, l'agent choisit et l'écrit en décision.

Une page par sujet, sur une branche `proto/`, tant que l'humain n'a pas validé (C-0028@de354b41) ; ses GIF sortent d'un script du dépôt (C-0018@a033b804). L'introduction de la page est courte (F-0009@0c9142a8).

**Ses retours sur les deux premiers jets**, faits le 29 décembre : des lacs plus gros, une rivière, une sortie moins tôt (D-0209@cd104f13, J-2026-12-29-J) ; Bowser plus immergé, plusieurs formes de lacs, le courant qui l'emporte (D-0210@1ec5d161, J-2026-12-29-Q).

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

**Deux eaux** (D-0218@5818b9c5) : « Eaux et eaux profondes (valable en rivière ou en lacs, avec des zones profondes et des zones non profondes) ». Premier jet, aperçus 08 et 09 (J-2026-12-29-AA). À lui faire dire : l'aspect ; Bowser qui marche là où il a pied ; le courant qui n'emporte qu'en eau profonde. Accepté, refaire avec les deux eaux les aperçus 02 à 07, Mario compris, et écrire l'ADR.

**Sa réponse aux deux eaux** (D-0219@a7333b2c) : « oui, refais les autres aperçus avec les deux eaux, Mario compris », et « revoir la répartition ». Au septième jet, dans cet ordre :

1. **La rivière, plus réaliste** (`fondDe`, dans `creerRiviere`). Aujourd'hui, un trou par virage, aux bouts pointus, et un gué à chaque passage d'un virage à l'autre. À essayer : un chenal continu qui passe d'une rive extérieure à l'autre, profond et serré contre elle dans le virage ; une plage large et peu profonde à l'intérieur ; moins de fond entre deux virages, sans que ce soit toujours un gué.
2. **Les lacs, de vraies zones peu profondes là où elles sont naturelles** (`fondDuLac`). Aujourd'hui, une bande de largeur presque égale partout, et un haut-fond rond. À essayer : large dans les anses, au bout des bras, au passage étroit entre deux bassins et autour de l'île, mince là où la rive avance ; un petit lac parfois sans profond. `creerLacDe`, les six familles, n'a pas encore de fond.
3. **Les aperçus 02 à 07** avec les deux eaux (C-0025@2df96e2e). Le 02 ferait double emploi avec le 08 : n'en garder qu'un, et renuméroter (C-0021@ef0ae50d). Pour 03, il saute depuis la peu profonde ; pour 05 et 07, il marche au gué et n'est porté que dans le profond : `seLaisserPorter` et `nagerDansLeCourant` le font nager d'une rive à l'autre.

`apercus.py <sortie> 03 09` ne refait que ces GIF, puis toute la page ; un GIF de rivière prend une minute environ.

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
- [x] deux eaux se voient, peu profonde et profonde, par zones, dans un lac et dans une rivière, et Bowser qui y a pied, puis nage
- [ ] le profond et le peu profond sont répartis comme dans une vraie rivière et un vrai lac
- [ ] tous les aperçus montrent les deux eaux, et une ADR les dit
- [ ] l'humain l'a validé
