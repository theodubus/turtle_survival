<!-- socle: couche=backlog zone=publique -->
# B-0021 — Un projet équipé change son adaptateur adapté sans que l'humain ait à retirer le fichier à la main

> statut : fait · origine : J-2026-11-30-P · pour : humain · lu : backlog@ad8b7af5 · réserve : défaut du socle lui-même, que seul l'humain corrige dans son dépôt public · trié : L-0002 · ref : J-2026-11-30-AA

Pour T-0004, l'installeur a été relancé avec `--adapter <fichier>` sur ce
projet équipé ; il a gardé `.socle/adapter.toml`, adapté par le projet, et
dit : « sur un projet équipé, proposer le changement à l'humain par une
demande, l'adaptateur étant protégé ». Or l'aide de l'humain (section
« Démarrer » de `.socle/engine/socle/HELP.md`) dit que ce qui ne va pas se
corrige « en relançant l'installeur avec les bonnes options, un adaptateur
propre au projet se donnant par `--adapter <fichier.toml>` », et la
décision de l'humain sur ce chantier (D-0006@2d6a7231) avait prévu une
seule relance. En session cloud, l'humain n'a pas de terminal pour
`socle approve`, et l'agent n'écrit jamais un fichier protégé : la seule
voie trouvée est que l'humain supprime l'adaptateur sur GitHub, puis que
l'agent relance l'installeur (D-0013), avec une CI rouge entre les deux.

Mode d'emploi pour l'humain : dans le dépôt public du socle
(https://github.com/theodubus/socle), donner une voie pour remplacer un
adaptateur adapté sur un projet équipé, en session cloud, sans geste
manuel sur le fichier protégé (par exemple l'installeur qui le remplace
quand une demande validée cite l'empreinte du fichier donné par
`--adapter`), ou accorder l'aide à ce que fait l'installeur ; puis fermer
ce besoin à la mise à jour qui l'apporte.

## Satisfait quand

- [x] sur un projet équipé, en session cloud, l'adaptateur adapté se remplace par une relance de l'installeur et une demande validée, sans que l'humain écrive ou supprime le fichier lui-même
