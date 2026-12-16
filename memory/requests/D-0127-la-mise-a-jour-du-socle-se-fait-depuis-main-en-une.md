<!-- socle: couche=demandes zone=publique -->
# D-0127 — La mise à jour du socle se fait depuis main, en une seconde pull request à côté de #33

> date : 2026-12-16 · forme : séance

## Question posée

La pull request #33 (L-0033, la planche 11, d'une autre session) est ouverte, et le travail a continué au-delà sur la branche de passation `claude/cool-thompson-vyoyco`, non reprise. Sur quelle branche faire la mise à jour du socle ?
- A (recommandée) : une branche neuve depuis `main` (`claude/magical-ride-335w2n`), et une seconde pull request, celle de la mise à jour, à côté de #33 ; la reprise de L-0033 fusionnera `main` dans sa branche (un conflit probable sur `memory/active.md`).
- B : tu fusionnes #33 d'abord, puis je pars de `main` ; #33 porte un L-0033 inachevé.
- C : la mise à jour sur la branche de #33 (`ccr-ee8a4715-9j0gcp`) ; elle n'arrive dans `main` qu'à la fin de L-0033.
Je fais la mise à jour sur une branche neuve depuis `main`, avec une seconde pull request à côté de #33 (option A) ?
