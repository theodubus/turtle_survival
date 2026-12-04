<!-- socle: couche=backlog zone=publique -->
# L-0030 — Lot — la planche 7 : les blocs de brique qui se cassent et le bloc « ? » activé

> statut : fait · origine : J-2026-12-04-V · lu : backlog@67b88430 · après : L-0029, T-0058, T-0059, T-0060 · utilisation-début : 29 %, 50 % · ref : ce commit · utilisation-fin : 20 %, 57 %

La planche 7, `sources/planches/blocks.png`, traitée à la demande de
l'humain (D-0094@f8e3c77c), selon C-0014@ff8d2779 : les éléments extraits
(T-0058), puis les deux animations créées depuis eux, la casse des blocs
de brique (T-0059) et l'activation du bloc « ? » (T-0060). Une même
recette, un même module de création (ADR-0008@2fdf3b74), un même script
d'aperçus (C-0018@a033b804). Fichiers : la recette `blocks.json` sous
`sources/planches/`, le module `blocs.js` sous `outils/creations/`,
`outils/planches.js` qui le nomme, `tests/planches.test.js`, le dossier
`blocs` sous `sources/apercus/`, puis, après validation, les dossiers des
nouvelles animations sous `assets/` et la galerie.

## Revues

### Passe 1 — 2026-12-04

Commits : 1248af1..a7c9958
- Bloquant : pour la casse sans herbe, le test des couleurs ne prouvait pas qu'aucune frame ne redessine la brique (ses couleurs sont celles de ses débris) ; corrigé par un test qui recompose chaque frame à l'octet depuis les débris et leur vol
- Ouvre : rien

Relecteur sans contexte (Claude Opus 5.5) : un bloquant, corrigé ; rien au backlog ; huit constats écartés (J-2026-12-04-AB).
