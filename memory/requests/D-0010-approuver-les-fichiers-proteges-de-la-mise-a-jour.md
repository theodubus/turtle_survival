<!-- socle: couche=demandes zone=publique -->
# D-0010 — Approuver les fichiers protégés de la mise à jour du socle 0.2.0 (note 2026-11-30-a)

> date : 2026-11-30

## Décision demandée

Approuver les onze fichiers protégés que la mise à jour du socle, pour sa note de version 2026-11-30-a, change dans ce dépôt.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où une tortue survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks.

**Le chantier.** Le 30 novembre, tu as dit que l'agent fusionnerait lui-même ses pull requests, en attendant une mise à jour du socle qui le permette : ses hooks refusaient alors toute fusion faute du serveur GitHub dans la session. Tu as demandé cette mise à jour aujourd'hui, depuis le dépôt public du socle, sans l'ajouter à la session. L'installeur a recopié le moteur ; il reste à faire approuver ce qu'il change, puis à passer la porte de la CI.

**La question.** Le moteur du socle, son verrou et ses skills sont des fichiers protégés : seul l'humain les approuve, et le contrôle `protege.fichiers` refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

La mise à jour n'apporte qu'une note de version, 2026-11-30-a, qui dit « À faire : rien ». Sous une politique qui permet la fusion à l'agent, le hook de l'agent laisse désormais passer `gh api -X PUT repos/<propriétaire>/<dépôt>/pulls/<n>/merge -f sha=<tête>` à trois conditions : le dépôt de l'origine du clone, écrit en toutes lettres ; un seul champ `sha`, égal en entier au commit de tête ; ce commit poussé par ce clone. `gh pr merge`, tout autre `PUT`, `PATCH` ou `DELETE` par `gh api`, et toute fusion sous une politique qui ne la permet pas restent refusés. Les onze fichiers : le hook (`hooks.py`, 97 lignes changées), ses messages anglais, l'auto-test du socle, les notes de version et l'aide (en français et en anglais), le skill `socle-batch` (sa copie et ses deux gabarits) et le verrou du moteur, qui en porte l'empreinte. La version reste 0.2.0.

Rien d'autre ne change : la politique d'autonomie, l'adaptateur, les garde-fous, `CODEOWNERS`, la section du socle d'`AGENTS.md` et les réglages de Claude Code sont identiques octet pour octet à leur version d'avant. La ligne `tools` de la section `[irreversible]` de la politique, qui seule permettrait la fusion à l'agent, reste en commentaire : approuver ces fichiers ne lui permet donc pas encore de fusionner, et décommenter cette ligne te revient à toi seul.

Un fichier est écarté : l'installeur a aussi posé `.socle/adapters/python.toml`, un adaptateur Python, parce que sa détection a compté les fichiers Python de son propre moteur, le jeu n'en ayant aucun. L'agent l'a retiré avant tout commit ; il n'est pas dans cette demande.

## Éléments cités

- C-0004@fa1a07ae — ta consigne : l'agent fusionne lui-même ses pull requests, dès que les hooks du socle le permettent.
- C-0006@53ae512e — ta consigne : la pull request de cette mise à jour, tu la fusionnes toi-même après le compte rendu.
- .claude/skills/socle-batch/SKILL.md sha256:e355c751c1050564
- .socle/engine.lock sha256:27971fc91746cccc
- .socle/engine/socle/CHANGES.en.md sha256:22efc25209e9a580
- .socle/engine/socle/CHANGES.md sha256:668beaa309fa4555
- .socle/engine/socle/HELP.en.md sha256:e859b56b6acbc755
- .socle/engine/socle/HELP.md sha256:a808d44e93706e36
- .socle/engine/socle/hooks.py sha256:94b9aad0eca18705
- .socle/engine/socle/messages_en.py sha256:0aa78449ffca4fe3
- .socle/engine/socle/selftest.py sha256:c507b1ffa6c3a89e
- .socle/engine/socle/templates/skills/socle-batch/SKILL.en.md sha256:cd62277d43878b04
- .socle/engine/socle/templates/skills/socle-batch/SKILL.md sha256:e355c751c1050564

## Où regarder

- La comparaison de la branche avec `main`, où les onze fichiers se lisent une fois poussés : https://github.com/theodubus/turtle_survival/compare/main...ccr-7a04459e-udq30d — vérifier que seuls le moteur, son verrou et le skill `socle-batch` changent, et rien de la politique, de l'adaptateur ni des garde-fous.
- La note de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/ccr-7a04459e-udq30d/.socle/engine/socle/CHANGES.md — vérifier qu'elle dit ce que tu attends de la fusion par `gh api`.
- Le hook, `.socle/engine/socle/hooks.py`, les fonctions `fusion_permise` et `fusion_par_l_api` : https://github.com/theodubus/turtle_survival/blob/ccr-7a04459e-udq30d/.socle/engine/socle/hooks.py — vérifier les trois conditions, et que la fusion reste refusée quand la ligne `tools` est commentée.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les onze fichiers entrent dans la pull request, la porte `python3 .socle/socle ci` peut passer, et tu fusionnes. Effort : la lecture du diff, 230 lignes ajoutées et 13 retirées. Risque : faible, le changement n'ouvre la fusion que sous une politique qui la permet, ce qui n'est pas le cas ici. Réversible : une mise à jour ultérieure, ou un retour du commit.
- **Refuser** : le moteur reste celui d'avant ; la pull request ne passe pas la porte, et l'agent n'en pousse rien de plus. Effort nul ; la fusion par `gh api` reste impossible à l'agent même si tu décommentes la ligne `tools`. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse, lance la porte et te donne sa durée ; il ne fusionne pas, tu fusionnes. Pour que l'agent fusionne ensuite lui-même, il te restera à décommenter la ligne `tools` de la politique.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, et la pull request ne porte plus que la mémoire.
- Sans réponse : la pull request reste ouverte, rouge sur `protege.fichiers`, et l'agent continue le reste du backlog sur cette même branche.

## Recommandation

Valider. Vérifié : le diff ne touche que les onze fichiers listés ; la politique, l'adaptateur et les garde-fous sont identiques octet pour octet ; l'installeur ne demande rien pour cette note ; le contrôle `protege.fichiers` est le seul en échec. Supposé : que le moteur nouveau passe l'auto-test et la porte, que l'agent lancera après ta réponse.

## Réponses possibles

- `valider` — les onze fichiers sont approuvés ; l'agent consigne, lance la porte, et tu fusionnes.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
