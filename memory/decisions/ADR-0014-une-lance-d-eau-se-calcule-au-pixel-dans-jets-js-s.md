<!-- socle: couche=decisions zone=publique -->
# ADR-0014 — Une lance d'eau se calcule au pixel, dans jets.js, sans image, et son Mario est une animation à part

> statut : acceptée · date : 2026-12-28 · lu : decisions@769afa60

## Contexte

L'humain garde la lance d'eau de Mario (D-0200@735d12c3), et une animation gardée se joue par son nom (C-0024@42c57b2b ; T-0125@5e63bde2). Son aperçu, le 38, la calcule
par un script Python, `sources/apercus/mario/jets.py` : pour chaque pixel, à combien de la bouche il est le long du jet et en travers, donc sa couleur. Il n'a aucune image d'eau.

Les flammes ont le même problème, et ADR-0010@520026e5 le règle par douze images de boules. L'eau n'en a pas : ses contours sont francs, quatre teintes sans transparence, et une boule
qu'on tourne ou qu'on agrandit n'aurait plus les pixels de la planche.

L'autre voie : dérouler le jet en images. Un cycle ne se répète jamais, son étoile et ses bosses étant tirées au hasard ; une seconde à 25 images, dans les cinq directions que le miroir
ne donne pas, fait déjà 125 images d'environ 160 × 160 px, d'une seule portée et d'un seul angle, quand le duel les change à chaque instant.

## Décision

- **`jets.js`** calcule les pixels du jet à chaque instant : `jetA` les rend, `dessinerJet` les pose par un canvas à part, agrandis sans lissage. Il ne dépend que du temps et d'une graine,
  comme `flammes.js`, dont il prend le hasard.
- **Le réglage** de chaque jet, par son nom, est dans `JETS`, dans le module : sans image, il n'y a rien à ranger dans `assets/`.
- **Mario** est l'animation `crache_lance` d'`assets/mario` : celui de `gros_crache`, sans l'eau de la planche ; de face et de trois quarts face (`b`, `bd`, `bg`), elle reste, car elle lui cache la bouche, et la lance en part. `JETS.lance` dit quand l'eau sort et combien de temps il
  met à se vider. `boucheDe` dit d'où elle part, et si elle passe derrière lui.

## Conséquences

Un test rejoue l'aperçu validé avec les tirages de numpy, dans les huit directions, et le compare à son GIF : aucun pixel ne diffère. Les réglages sont écrits deux fois, dans
`jets.py` et dans `jets.js` ; ce test dit s'ils s'écartent.

Un jet coûte 1,6 ms de calcul par image dans une session cloud, 2,3 à la portée de 170 px du duel. Beaucoup de jets à la fois, sur un téléphone, seraient à mesurer. Le jeu ne s'en sert
pas encore (C-0023@cd2e5885).

Défaire : retirer `jets.js` et son test ; aucun autre module ne le lit.
