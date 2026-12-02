<!-- socle: couche=backlog zone=publique -->
# T-0014 — Examiner avec l'humain B-0003, B-0008 et B-0009, et trancher les questions de conception des bugs confirmés

> statut : fait · origine : J-2026-12-02-K · besoin : B-0024 · lu : backlog@a767e3a5 · ref : ce commit

L'humain a confirmé huit bugs dans sa réponse à D-0022 et veut regarder
« le reste » en détail avec l'agent avant de le confirmer ou de le réfuter :
B-0003 (sa question de conception), B-0008 et B-0009. Sa réponse ne tranche
pas les questions de conception de quatre bugs confirmés : B-0002 (les
lettres reconnues par leur caractère ou par leur position), B-0007 (la
source du faisceau à 30 ou à 60 px/s), B-0011 point h (le README et le
bouton Leaderboard), B-0012 correction n° 7 (l'exposant 0,3 voulu ou non).
Elles se posent dans la conversation ; chaque réponse se consigne en séance,
mot pour mot (skill `socle-request`). Aucun code ne change.

## Fait quand

- [x] B-0003, B-0008 et B-0009 sont chacun jugés par l'humain, vrai bug ou choix voulu, après l'examen qu'il demande, et sa décision est consignée
- [x] les questions de conception de B-0002, B-0003, B-0007, B-0011 (h) et B-0012 (n° 7) sont tranchées par l'humain et consignées
