<!-- socle: couche=backlog zone=publique -->
# T-0128 — L'adaptateur validé se pose par l'installeur, et chaque module du jeu reçoit son plafond de mutants survivants, mesuré

> statut : ouvert · origine : J-2026-12-28-AL · besoin : B-0015 · après : T-0127 · lu : backlog@d75e925e

Une fois la demande de T-0127 validée : l'installeur, relancé avec l'adaptateur proposé, pose l'adaptateur et le workflow du balayage ; les plafonds se mesurent (`socle mutation-run --record`), et ne peuvent plus que baisser. Puis le balayage hebdomadaire se lance une fois à la main sur GitHub, pour voir qu'il va au bout.

Écrire les tests qui tuent les survivants est un autre travail : il se découpe après, sur les plafonds mesurés, les plus hauts d'abord.

## Fait quand

- [ ] `socle mutation-run` rend son verdict sur les onze modules, chacun sous son plafond mesuré
- [ ] le balayage hebdomadaire a tourné une fois sur GitHub, et réussi
