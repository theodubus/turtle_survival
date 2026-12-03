<!-- socle: couche=demandes zone=publique -->
# D-0078 — Koopa : les aperçus 5 à 7 et les animations validés, et la liste d'animations attendue du premier test du koopa (5 → 12) ; les directions retournées non stockées

> date : 2026-12-03 · forme : séance · sujet : sources/apercus/koopa/7-marche-rentre-tourne-vite.gif

## Question posée

1. Les aperçus 5, 6 et 7 (la rentrée, la carapace qui tourne puis vite, en vert, rouge et bleu, les reflets rouges et bleus de la carapace créés ; l'enchaînement marche, rentre, tourne, tourne vite) : tu valides, ou il faut changer quelque chose ? Si tu valides, je mets les frames dans assets/.
2. Le test « la recette donne la marche en trois couleurs, cinq directions de 8 frames, la rentrée en bd de 5 frames et la carapace de 12, dans le cadre koopa » (tests/planches.test.js) : sa liste d'animations attendue passe de 5 (koopa_vert, koopa_rouge, koopa_bleu, koopa_vert_rentre, koopa_vert_carapace) à 12 (les mêmes, plus koopa_vert_carapace_vite et koopa_rouge_ / koopa_bleu_ suivis de rentre, carapace et carapace_vite), parce que tu as demandé la carapace qui tourne vite et le rouge et le bleu. Le reste du test ne bouge pas. Un « oui » me suffit pour commiter.
Et, sur les directions : bg, g et hg sont au pixel près les retournements de bd, d et hd ; les stocker ferait 24 fichiers en double par couleur. Si tu préfères stocker les 8 quand même, dis-le.
