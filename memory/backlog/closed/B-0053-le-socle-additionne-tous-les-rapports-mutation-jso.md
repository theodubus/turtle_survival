<!-- socle: couche=backlog zone=publique -->
# B-0053 — Le socle additionne tous les rapports mutation.json du dépôt, ceux des copies de travail comprises : les survivants comptent double

> statut : fait · origine : J-2026-12-29-N · pour : socle · lu : backlog@5b8872d0 · ref : ce commit

Le projet mesurait ses mutants avec l'adaptateur Stryker, dont le rapport est `reports/mutation/mutation.json`. Un sous-agent peut faire la même mesure dans sa copie isolée, sous `.claude/worktrees/`, et y laisser son rapport.

**Attendu** : `socle mutation-run` lit le seul rapport que la commande vient d'écrire.

**Observé**, en essayant la lecture du rapport sur une copie jetable : elle cherche tous les `mutation.json` du dépôt, copies de travail comprises, et les additionne, sans un message : 2 672 survivants au lieu de 1 336. Lu dans `lire_stryker`, du module `mutation` du moteur.

**Ce que ça coûte** : un `mutation-run --record` lancé à ce moment écrirait des plafonds deux fois trop hauts, donc un garde-fou qui ne garde plus rien, sans que rien ne le dise. Le remède, en attendant : retirer les copies de travail avant de mesurer.

Vu avec le socle 0.7.0.

## Satisfait quand

- [x] l'humain a envoyé l'issue
