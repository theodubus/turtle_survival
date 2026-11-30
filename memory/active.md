<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

JA-0001, lot L-0002, mené par la session programmée (chaîne 1). Faits :
T-0002 (vitest, jsdom, les deux bouchons, le test qui charge le jeu ;
J-2026-11-30-N) et T-0003 (le test de fumée sous Playwright ;
J-2026-11-30-O), B-0016 clos. T-0004 attend D-0013 : l'installeur garde
l'adaptateur adapté du projet, et seul l'humain peut le retirer
(J-2026-11-30-P). L'adaptateur proposé est dans `docs/adaptateur-propose.toml`.
B-0020 (le lecteur de tests du socle et les fixtures de Playwright) va à
l'humain, comme B-0019.

## Prochaines étapes

1. La revue adversariale du lot, en cours ; ses bloquants corrigés.
2. Pousser le lot, ouvrir la pull request, donner les permaliens dans
   D-0013, la faire relire à froid (elle passe la moitié de son budget),
   puis la pousser et en donner le lien.
3. À la réponse : si `valider`, récupérer le commit de l'humain qui
   supprime l'adaptateur, relancer une fois l'installeur avec
   `--adapter docs/adaptateur-propose.toml`, vérifier les trois empreintes
   de D-0013, retirer l'adaptateur Python s'il en pose un
   (C-0007@028bcd81), retirer `docs/adaptateur-propose.toml`, `verify`,
   commiter, pousser, attendre la CI, clore T-0004, B-0018, B-0014 et le
   lot, fusionner. Si `refuser` : retirer le fichier proposé, clore le lot
   sans T-0004.
