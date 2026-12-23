<!-- socle: couche=backlog zone=publique -->
# T-0070 — La marche de Dark Bowser recolorée : ses dents et ses yeux, repris de ses propres têtes

> statut : fait · origine : D-0141 · besoin : B-0028 · lu : backlog@3216b875 · ref : ce commit

L'humain, sur l'essai (J-2026-12-22-AL, `sources/apercus/dark-bowser/recolorer.py`,
`essai-marche-recoloree.gif`), D-0141 : « dents mal faites et yeux mal coloriés, tu
as pourtant des versions de la tête originale dans toutes les directions dans les
autres images (en flottant, ou statique) pour t'inspirer et comparer (ou meme
reprendre) ». Seule la crinière y est prise à Dark Bowser ; le visage est celui du
classique, recoloré.

Où regarder : les têtes de Dark Bowser au museau beige, debout dans les huit
directions (`g23`), qui flotte en d, g et b (`g08a`, `g08b`, `g09`), au visage blanc
dans les huit (`g01`), de dos la vraie marche (`g24a`). La table de couleurs
s'apprend déjà des frames debout ; la tête entière de `g23` peut se poser comme la
crinière, en suivant celle du classique. Les autres défauts vus : des trous d'un
pixel dans la crinière en b, bd et bg, du bleu sur les piques.

L'humain, sur la version aux vraies têtes (D-0142) : « c'est mieux » ; de profil, « le bout du visage a un trait
un peu long » ; de trois quarts face, « des pixels qui débordent au niveau du menton ». Les deux corrigés
(J-2026-12-22-AQ).

L'humain, sur celle-ci (D-0144) : « c'est mieux, juste », de dos, « sa crête est plus fine dans la version originale » ; de
trois quarts face, « des pixels débordent encore un peu au niveau de sa mâchoire en bas ». Les deux corrigés
(J-2026-12-23-A).

L'humain, sur celle-ci (D-0146) : « c'est presque parfait » ; de trois quarts face, « un petit bout blanc qui dépasse de la
mâchoire sur 1 frame » : le fond, entre le ventre et le poing, corrigé ; de face, « son ventre rebondit en marchant, bug ou
c'est aussi le cas de bowser original ? » : aussi chez l'original, montré côte à côte (`essai-ventre-de-face.gif`, J-2026-12-23-D).

L'humain, sur celle-ci (D-0148) : « y'a encore le petit truc blanc qui depasse de la machoire, mais moins visible (gris foncé maintenant) » ; « ok pour le ventre c'était
pas un défaut ». À chercher, de trois quarts face : des pixels gris (74, 74, 74) dans l'avant-bras noir, à droite et juste sous le menton, images 1, 2, 9, 10 et 16, là où le
classique a le reflet et les clous du bracelet du fond ; et ce que `degager` et `ombre` y laissent. Les passer au noir du trait, puis comparer image par image.

Fait le même jour (J-2026-12-23-I) : sous la mâchoire, l'avant-bras du fond est noir, sans point gris (`noircir`, dans `recolorer.py`). En place sur la page ; attend que l'humain la revoie, avec
toute la page (D-0149).

L'humain, sur celle-ci (D-0151) : « toujours un bout gris, si tu n'arrives pas a l'identifier, je peux te donner la frame ». Pris pour ce bout : l'avant-bras du fond, tout
noir (41, 41, 41) depuis D-0148, un bloc carré à droite du menton, images 1, 2, 9, 10 et 16 ; il est maintenant bleu sombre, avec son trait (`ombrer`, dans `recolorer.py`). Si ce n'est pas
lui, lui demander la frame.

L'humain, sur celle-ci (D-0154) : « le trait noir de la jawline est un peu dégradé et pas assez large par endroit, et y'a toujours le bout gris qui dépasse ». Le trait est refermé, deux pixels sous la joue. Le bout,
cherché dans les versions du GIF où il est passé du blanc au gris foncé : images 11, 12 et 14, entre le ventre et le poing levé ; c'est maintenant l'avant-bras, bleu, d'un bord à l'autre (J-2026-12-23-Q). Si ce n'est
pas lui, l'humain le montre sur `essai-marche-seize-images.png`, par l'image et le carreau.

## Fait quand

- [x] dans les huit directions, image par image, les dents et les yeux de la marche recolorée sont ceux des têtes de Dark Bowser de la planche 9, comparés côte à côte ; l'œil ne clignote plus
- [x] l'aperçu, avec ses repères de centrage, est refait par le script du dépôt (C-0018@a033b804)
- [x] l'humain l'a revu et dit s'il le garde : « c'est parfait rien a redire, le bout gênant a disparu » (D-0155)
