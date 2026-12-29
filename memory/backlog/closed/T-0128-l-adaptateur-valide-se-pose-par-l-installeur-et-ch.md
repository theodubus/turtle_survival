<!-- socle: couche=backlog zone=publique -->
# T-0128 — L'adaptateur validé se pose par l'installeur, et chaque module du jeu reçoit son plafond de mutants survivants, mesuré

> statut : fait · origine : J-2026-12-28-AL · besoin : B-0015 · après : T-0127 · lu : backlog@d75e925e · ref : ce commit

Une fois la demande de T-0127 validée : l'installeur, relancé avec l'adaptateur proposé, pose l'adaptateur et le workflow du balayage ; les plafonds se mesurent (`socle mutation-run --record`), et ne peuvent plus que baisser. Puis le balayage hebdomadaire se lance une fois à la main sur GitHub, pour voir qu'il va au bout.

À faire avant de mesurer, vu à la revue de T-0127 (J-2026-12-29-N) :

- `"timeoutMS": 60000` dans `stryker.config.json` : sur une machine chargée, le défaut de Stryker est trop court, et des survivants passent pour tués par le temps (`canvas.js` : 3 survivants au lieu de 50 pendant qu'une autre suite tourne). Les plafonds sortiraient trop bas, et le balayage hebdomadaire crierait à tort. Essayé sur `canvas.js` seul : les 50 reviennent ;
- ne rien lancer à côté de la mesure, et ne laisser aucune copie de travail avec un rapport : le socle additionne tous les `mutation.json` du dépôt ;
- les onze modules s'inscrivent sous `[mutation.caps]` en `pending = true`, l'installeur ne le fait pas (J-2026-12-29-M).

**Fait le 29 décembre** (J-2026-12-29-U) : l'adaptateur et le workflow posés, aux empreintes de D-0212, les copies à lire de `docs/` retirées, le délai réglé, les onze modules inscrits. **Reste** : la pull request 82 fusionnée, lancer le workflow à la main ; il mesure, imprime les plafonds, et ils se recopient sous `[mutation.caps]`.

**Mesuré** : l'exécution 52591388870, lancée à la main, a réussi le 29 décembre à 22 h 20 (heure de Paris), en 2 h 21 ; 1 335 survivants sur les onze modules, dont 405 dans `elements.js` et 240 dans `player.js`. Ses plafonds sont recopiés tels quels sous `[mutation.caps]`.

Écrire les tests qui tuent les survivants est un autre travail : B-0054.

## Fait quand

- [x] `socle mutation-run` rend son verdict sur les onze modules, chacun sous son plafond mesuré
- [x] le balayage hebdomadaire a tourné une fois sur GitHub, et réussi
