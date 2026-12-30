# Les biomes, et les bouts d'une rivière

Des propositions : rien n'est dans le jeu. Deuxième version, moins chargée : des sols presque unis, deux à trois fois moins d'éléments, une eau plus douce ([la première](https://github.com/theodubus/turtle_survival/blob/b36d57cd60a277a2c0a2811678a12464f7b1da25/sources/apercus/biomes/README.md)). Réponds par les numéros ; les trois questions sont tout en bas.

## 1. Le marécage

![1. Le marécage](01-marecage.gif)

De la mousse et de la vase, deux arbres morts, des massettes, un étang vert où Bowser patauge.

*Dans la partie* : la vase ralentirait tout le monde, toi comme les ennemis ; on pourrait s'en servir pour les semer.

## 2. La plage et la mer

![2. La plage et la mer](02-plage.gif)

Deux vagues montent sur le sable, l'une plus loin que l'autre, et le laissent mouillé. Deux palmiers, un parasol, un crabe.

*Dans la partie* : une grande vague pourrait repousser ce qui est au bord de l'eau, ennemis compris.

## 3. Le désert et son oasis

![3. Le désert et son oasis](03-desert.gif)

Du sable à peine ridé, deux cactus, deux colonnes en ruine, et une oasis.

*Dans la partie* : l'oasis serait le seul endroit où boire et reprendre de la vie ; les cactus blesseraient ceux qu'on y pousse.

## 4. La neige et le lac gelé

![4. La neige et le lac gelé](04-neige.gif)

Quatre sapins, un bonhomme de neige, et un lac gelé avec un trou d'eau. Bowser laisse des traces et se reflète sur la glace.

*Dans la partie* : sur la glace, tout glisserait ; elle pourrait se fendre sous les gros ennemis.

## 5. La terre volcanique et la rivière de lave

![5. La terre volcanique et la rivière de lave](05-volcan.gif)

De grandes plaques de roche, de la braise entre quelques-unes, un volcan, et une rivière de lave. Le geyser est celui que le jeu a déjà en images.

*Dans la partie* : la lave brûlerait au lieu de porter : on ne la passerait qu'en sautant, ou sur une croûte.

## 6. La forêt sombre

![6. La forêt sombre](06-foret.gif)

Quatre grands arbres, dont un qui a un visage, des champignons qui éclairent autour d'eux, un ruisseau.

*Dans la partie* : on ne verrait bien que près des lueurs ; les ennemis sortiraient de l'ombre.

## 7. D'un biome à l'autre : la prairie d'aujourd'hui, le désert, la terre volcanique

![7. D'un biome à l'autre : la prairie d'aujourd'hui, le désert, la terre volcanique](07-passage.gif)

La vue suit Bowser. L'herbe finit en touffes sur le sable, la roche finit plaque par plaque : ni ligne droite, ni fondu. Il va ici deux fois plus vite que dans le jeu, et chaque biome est bien plus petit qu'il ne le serait.

*Dans la partie* : on changerait de biome en marchant, sans coupure, et les vagues d'ennemis changeraient avec lui.

## 8. Deux débuts de rivière : A, une source sous un rocher ; B, un petit lac

![8. Deux débuts de rivière : A, une source sous un rocher ; B, un petit lac](08-debuts.gif)

À gauche (A), l'eau sort d'un rocher creux, en bouillonnant. À droite (B), elle sourd au fond d'un petit lac calme, qui déborde. Les deux grossissent en descendant.

*Dans la partie* : la source serait un endroit à trouver en remontant la rivière, avec peut-être quelque chose à y prendre.

## 9. Une fin : elle s'élargit dans un lac

![9. Une fin : elle s'élargit dans un lac](09-fin-lac.gif)

Le courant s'éteint peu à peu entre deux bancs de sable, et la surface devient calme.

*Dans la partie* : le courant te déposerait au large, en eau profonde.

## 10. Une fin : elle se jette dans la mer

![10. Une fin : elle se jette dans la mer](10-fin-mer.gif)

Elle traverse la plage et avance en langues bleues dans la mer. Elle ne va qu'avec le biome 2.

*Dans la partie* : le courant t'emporterait vers la mer, et les vagues te ramèneraient.

## 11. Une fin : elle se perd dans un marécage

![11. Une fin : elle se perd dans un marécage](11-fin-marecage.gif)

Elle se divise en trois bras, verdit, et s'arrête dans des mares. Elle ne va qu'avec le biome 1.

*Dans la partie* : le courant faiblirait, et l'on finirait à pied dans la vase.

## 12. Une fin : elle tombe dans un gouffre

![12. Une fin : elle tombe dans un gouffre](12-fin-gouffre.gif)

Le sol s'ouvre, et elle y tombe en cascade. Elle irait dans n'importe quel biome.

*Dans la partie* : le courant deviendrait un piège : trop près du bord, on tomberait, les ennemis aussi.

## 14. La prairie : celle d'aujourd'hui à gauche, une plus calme à droite

![14. La prairie : celle d'aujourd'hui à gauche, une plus calme à droite](14-prairie.gif)

À côté de biomes calmes, le sol d'aujourd'hui paraît chargé : c'est lui, maintenant, qui a le plus de détails. À droite, la même herbe et les mêmes dalles, redessinées comme les autres sols. Les aperçus 7 à 12 montrent celle de droite.

*Dans la partie* : rien, sinon que l'on distinguerait mieux ce qui bouge.

## Est-ce léger ?

Aucune image à créer ni à télécharger : tout se calcule. Mesuré dans Chromium, pour un écran de 1000 sur 600 :

| | première version | celle-ci |
| --- | --- | --- |
| préparer un sol, une fois | 0,5 s ; la roche, 2 s | 0,1 s ; la roche, 0,2 s |
| préparer tout l'écran, eau et éléments compris | 1,1 à 2,3 s | 0,4 à 0,7 s |
| puis dessiner une image, toutes les 80 ms | 6 à 19 ms | 6 à 14 ms, la mer en tête |

Sur un processeur quatre fois plus lent, à peu près un téléphone, tout prend quatre fois plus de temps, sur le même grand écran. Il reste donc à préparer l'eau d'avance, pendant que tu joues, pour que rien ne s'arrête : c'est prévu.

## Les trois choix

**Quels biomes garder ?** Les numéros de 1 à 6 qui te plaisent, ce que tu y changerais, et si le passage de l'un à l'autre (7) te va. Encore trop chargé, ou trop vide maintenant ? Dis lequel.

**Comment une rivière commence et finit ?** Un début, 8A ou 8B, et une ou plusieurs fins, de 9 à 12 : elles peuvent changer selon le biome. Ou bien **13, elle ne finit jamais** : elle continue toujours au-delà de l'écran, sans source ni fin, comme dans les aperçus de l'eau ; c'est le plus simple.

**Quelle prairie ?** Celle d'aujourd'hui, 14 à gauche, ou la plus calme, 14 à droite.
