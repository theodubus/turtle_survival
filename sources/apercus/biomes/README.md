# Les biomes, et les bouts d'une rivière

Troisième version. Rien n'est dans le jeu. Chaque biome n'a plus que deux ou trois éléments, et chacun a son aperçu, en quatre cases : à pied, en boule, au feu, et les Mario. Le feu est le souffle de Bowser, qui n'est pas encore dans le jeu. La prairie que tu voulais mieux voir : 14A et 14B.

## 1. Le marécage

![1. Le marécage](01-marecage.gif)

Reste : l'arbre mort (1c), les joncs (1b), la vase (1a), et l'étang, qui suit la règle de l'eau que tu as déjà validée.

### 1a. La vase

![1a. La vase](01a-vase.gif)

Une seule règle : la moitié de la vitesse, pour tout le monde.

### 1b. Les joncs

![1b. Les joncs](01b-joncs.gif)

Ils ne gênent personne et s'écartent au passage : le seul élément qui ne sert qu'à habiller. On en trouve aussi au bord des rivières.

### 1c. Les arbres : arbre mort, palmier, sapin, grand arbre

![1c. Les arbres : arbre mort, palmier, sapin, grand arbre](01c-arbres.gif)

La même règle pour les quatre arbres, un par case. Brûlé ou cassé, il ne revient pas.

## 2. La plage et la mer

![2. La plage et la mer](02-plage.gif)

Reste : le palmier (1c) et la mer, qui suit la règle de l'eau. Les vagues ne poussent personne.

## 3. Le désert et son oasis

![3. Le désert et son oasis](03-desert.gif)

Reste : le cactus (3a), le palmier (1c), et l'oasis, de l'eau comme ailleurs.

### 3a. Le cactus

![3a. Le cactus](03a-cactus.gif)

Comme un arbre, mais il pique : un point de vie, puis un autre si l'on reste contre lui une seconde. Les Mario ne s'y piquent pas.

## 4. La neige et le lac gelé

![4. La neige et le lac gelé](04-neige.gif)

Reste : le sapin (1c) et la glace (4a). Le trou d'eau est parti.

### 4a. La glace

![4a. La glace](04a-glace.gif)

On met presque une seconde à changer de direction.

## 5. La terre volcanique et la rivière de lave

![5. La terre volcanique et la rivière de lave](05-volcan.gif)

Reste : le rocher (5b) et la lave (5a). La braise entre les plaques n'est qu'un dessin du sol : on marche dessus sans rien perdre.

### 5a. La lave

![5a. La lave](05a-lave.gif)

Elle blesse comme le contact d'un Mario : un point, puis un autre à chaque seconde. Les Mario, qui vont tout droit vers toi, y disparaissent : elle peut donc te servir d'arme. À toi de dire si c'est trop.

### 5b. Le rocher

![5b. Le rocher](05b-rocher.gif)

Le plus simple : il ne craint rien. Le même dans la prairie.

## 6. La forêt sombre

![6. La forêt sombre](06-foret.gif)

Reste : le grand arbre (1c), qui cache celui qui passe derrière, et le ruisseau, qui suit la règle des rivières.

## 7. D'un biome à l'autre : la prairie, le désert, la terre volcanique

![7. D'un biome à l'autre : la prairie, le désert, la terre volcanique](07-passage.gif)

Bowser va ici deux fois plus vite que dans le jeu, et chaque biome est bien plus petit qu'il ne le serait.

## 8. Deux débuts de rivière : A, une source sous un rocher ; B, un petit lac

![8. Deux débuts de rivière : A, une source sous un rocher ; B, un petit lac](08-debuts.gif)

A : l'eau sort d'un rocher creux, qu'on contourne. B : elle sourd au fond d'un petit lac, qui déborde.

## 9. Une fin : elle s'élargit dans un lac

![9. Une fin : elle s'élargit dans un lac](09-fin-lac.gif)

Le courant s'éteint peu à peu, et la surface devient calme.

## 10. Une fin : elle se jette dans la mer

![10. Une fin : elle se jette dans la mer](10-fin-mer.gif)

Elle ne va qu'avec la plage (2).

## 11. Une fin : elle se perd dans un marécage

![11. Une fin : elle se perd dans un marécage](11-fin-marecage.gif)

Elle se divise en trois bras, verdit, et s'arrête dans des mares. Elle ne va qu'avec le marécage (1).

## 12. Une fin : elle tombe dans un gouffre

![12. Une fin : elle tombe dans un gouffre](12-fin-gouffre.gif)

Celle dont l'interaction serait la plus lourde : il faudrait décider ce qui arrive à qui tombe. Je l'écarterais, sauf si elle te plaît.

## 14A. La prairie, sur le sol d'aujourd'hui

![14A. La prairie, sur le sol d'aujourd'hui](14a-prairie-daujourdhui.gif)

Bowser marche, a pied dans l'eau claire, nage dans la foncée, prend l'étoile, et revient en boule : elle roule, puis flotte. Quatre Mario le suivent, par l'herbe et à la nage ; la boule en touche trois, qui disparaissent.

## 14B. La même prairie, sur le sol plus calme

![14B. La même prairie, sur le sol plus calme](14b-prairie-calme.gif)

Tout est pareil, à l'image près, sauf le sol.

## Ce que j'ai retiré

Aucun n'avait d'interaction simple, ou elle aurait été une fonctionnalité de plus : champignons, nénuphars, lucioles et bulles ; parasol, crabe, étoile de mer et rocher dans la mer ; colonnes, crâne, buisson qui roule et petit cactus ; bonhomme de neige, cristaux, flocons et trou dans la glace ; volcan, geyser, croûtes sur la lave et arbre brûlé ; fougères, yeux, visage de l'arbre et obscurité de la forêt ; fleurs et souche.

## Est-ce lourd ?

Tout tient en quatre réglages d'obstacle (on le contourne, la boule le casse, il brûle, il pique) et trois de sol (il freine, il fait glisser, il blesse). Les calculer pour 70 Mario et 30 éléments prend moins de 0,2 ms par image du jeu, processeur ralenti quatre fois, à peu près un téléphone ; une image en dure 16. Il manque au jeu le souffle de feu, commandé par le joueur : c'est lui le plus gros travail, et sans lui, les cases « Au feu » n'existent pas.

## À toi de juger

1. **Les éléments** : lesquels gardes-tu, de 1a à 5b ? Ceux que tu retires partent de tous les biomes.
2. **Les biomes** : lesquels, de 1 à 6, et le passage (7) ?
3. **Les rivières** : un début (8A ou 8B), une ou plusieurs fins (9 à 12), ou bien **13, elle ne finit jamais**, le plus simple ?
4. **La prairie** : 14A ou 14B ?
