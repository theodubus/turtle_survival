<!-- socle: couche=backlog zone=publique -->
# T-0056 — Le goomba du magikoopa glisse, saute plus haut, décolle bien plus vite et atterrit un peu plus vite ; la chenille plus rapide en colère

> statut : fait · origine : J-2026-12-04-O · besoin : B-0037 · lu : backlog@b0020b08 · ref : ce commit

Un commit : dans `outils/scenes.py`, le saut du goomba dont la place suit
le temps, monté à 80 pixels en 400 ms puis retombé en 700, le sol de la
scène descendu pour qu'il ne sorte pas par le haut ; dans `settings.js`,
la cadence de la chenille en colère de 80 à 60 ms, que la scène reprend ;
les GIF refaits.

## Fait quand

- [x] le magikoopa et la chenille refaits, la cage et le koopa identiques à l'octet, aucune image de moins de 40 ms (le test des scènes)
- [x] la scène reprend de `settings.js` la cadence de la chenille en colère, plus rapide qu'avant (le test des scènes)
- [x] aucun sprite en l'air ne sort par le haut ni par le bas (le contrôle des débordements du script)
