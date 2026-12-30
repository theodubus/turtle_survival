<!-- socle: couche=backlog zone=publique -->
# L-0046 — Lot de l'eau en aperçu : la surface, la rive, puis Mario qui nage

> statut : fait · origine : J-2026-12-29-E · après : T-0131, T-0132 · lu : backlog@a7c84806 · utilisation-début : 32 % @ 2026-12-29T14:30:00Z, 17 % @ 2027-01-03T20:00:00Z · ref : J-2026-12-30-O · utilisation-fin : 46 % @ 2026-12-30T15:30:00Z, 64 % @ 2027-01-04T02:00:00Z

Les deux tâches montrent la même eau, sur la même page d'aperçus, sur une branche `proto/` : rien du jeu ne change. Les questions d'intention de B-0051 se posent au premier message du lot, sans l'attendre : l'aspect de l'eau n'en dépend pas. L'entrée de l'eau dans le jeu fera un autre lot, une fois l'humain d'accord sur les deux.

T-0129 reste prête et n'attend rien de lui : elle se mène pendant qu'il regarde les aperçus.

## Revues

### Passe 1 — 2026-12-29

Commits : fdbc472..65799ca
- Bloquant : ADR-0016 décrit encore le premier jet (motif de 128 px, une seule hauteur d'eau par personnage, vitesses) ; corrigé, ADR-0017 la remplace (T-0131)
- Ouvre : rien

### Passe 2 — 2026-12-29

Commits : 3dbeb07..8ed00e6
- Ouvre : rien

### Passe 3 — 2026-12-29

Commits : 1b443195..bd87e6fd
- Bloquant : une poche d'eau comptée profonde sans se voir, dans l'anse du grand lac ; corrigé dans `eau.js`, et contrôlé (T-0131)
- Ouvre : rien

### Passe 4 — 2026-12-29

Commits : 0f66fa0..8b49aa0
- Ouvre : T-0134

### Passe 5 — 2026-12-30

Commits : 1dbc650e..597fd142
- Bloquant : le test de la boucle et du sens d'une rivière lisait un calcul que le dessin n'utilise plus ; corrigé, il juge l'image (T-0131)
- Bloquant : aucun test ne prouvait plus qu'une île a sa plage ; corrigé, son sable se compte (T-0131)
- Ouvre : rien
