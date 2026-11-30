<!-- socle: couche=backlog zone=publique -->
# B-0019 — Une mise à jour du socle sans --adapter ne pose pas d'adaptateur Python dans ce projet sans Python

> statut : fait · origine : J-2026-11-30-I · pour : humain · lu : backlog@e0673a4c · réserve : défaut du socle lui-même, que seul l'humain corrige dans son dépôt public · trié : L-0001 · ref : J-2026-11-30-AA

À la mise à jour du 30 novembre (note 2026-11-30-a), l'installeur, relancé
sans `--adapter`, a annoncé « adaptateur : javascript, python (détecté) »
et posé un adaptateur `python.toml` dans le dossier des adaptateurs
supplémentaires du socle, alors que le jeu n'a aucun fichier
Python. La cause, dans `detecter_adaptateur` de
`.socle/engine/socle/installer.py` : sans fichier marqueur (le jeu n'a pas
de `package.json`), elle cherche un `.py` parmi tous les fichiers du dépôt
(`outils.fichiers_courants`), ceux du moteur sous `.socle/` compris, quand
`_fichiers_du_projet` les écarte ailleurs. L'agent a retiré le fichier
avant tout commit ; il reviendra à chaque mise à jour sans `--adapter`.

Mode d'emploi pour l'humain : corriger la détection dans le dépôt public
du socle (https://github.com/theodubus/socle), pour qu'elle écarte les
fichiers du socle et de `.claude/` comme `_fichiers_du_projet` ; puis
fermer ce besoin à la mise à jour suivante.

Bloqué : le défaut est pris côté socle, sous son propre numéro, et corrigé
à la reprise du socle (J-2026-11-30-J). Ce besoin attend la mise à jour du
socle qui apporte ce correctif ; d'ici là, chaque mise à jour retire
l'adaptateur Python posé, sans toucher au moteur (C-0007@028bcd81).

## Satisfait quand

- [x] l'installeur du socle, relancé sur ce dépôt sans `--adapter`, n'annonce que l'adaptateur `javascript` et ne pose aucun adaptateur supplémentaire
