<!-- socle: couche=demandes zone=publique -->
# D-0205 — Approuver les fichiers protégés de la mise à jour du socle en version 0.7.0

> date : 2026-12-29

## Décision demandée

Approuver les 37 fichiers protégés que change la mise à jour du socle, de sa version 0.6.0 à sa version 0.7.0.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où le joueur survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks, ses skills.

**Le chantier.** Le 28 décembre, tu as fixé l'ordre : la fusion de Mario, la mise à jour du socle, puis seulement la suite des travaux. Mario est fusionné. Le 29 décembre au matin, tu as demandé cette mise à jour, et l'installeur a été relancé depuis le dépôt public du socle. Rien du jeu, des planches ni des animations ne change. Il reste à faire approuver ce que l'installeur a posé.

**La question.** Le moteur du socle, son verrou et ses skills sont des fichiers protégés : seul l'humain les approuve, et la CI refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Ce que les sept notes de version changent pour ce projet, le plus sensible d'abord :

- **la fusion par l'agent** : depuis la version précédente, le hook du socle autorise l'agent à fusionner sa pull request quand GitHub dit tous les contrôles réussis. Un contrôle sauté ne le retient plus, si au moins un autre a réussi ; un échec, une annulation ou un contrôle en cours le retiennent toujours. Sans effet ici aujourd'hui : la CI de ce dépôt n'a qu'un contrôle par pull request, jamais sauté. Quand le hook n'autorise pas, il dit maintenant à l'agent pourquoi ;
- **les nouvelles versions du socle** : elles se disent dans chaque récap, juste avant « Pour toi », jusqu'à ce que tu lances la mise à jour ou que tu l'écartes. C'est le défaut que tu avais envoyé le 28 décembre au matin ;
- **les sessions restées ouvertes** : une session ouverte pour autre chose dit ce que devient la session d'avant, au lieu de la laisser ouverte sans un mot. C'est l'autre défaut noté ce jour-là. La reprise retrouve aussi les sessions finies de ce projet derrière celles de tes autres projets ;
- **les défauts du socle** déjà reçus : la fin de tour refuse que l'agent te les redemande ;
- **le travail de l'agent** : quand une décision te revient, il mène d'abord ce qui n'en dépend pas, au lieu de s'arrêter aussitôt ;
- **la revue de cap**, qui juge de temps en temps si le travail va vers le but du projet : elle compte aussi les lots ouverts pendant la précédente ;
- **la documentation** : le guide ne garde que tes gestes à toi ; le reste passe dans deux textes neufs, le fonctionnement et la référence. C'est l'essentiel du diff.

Une seule note demande un geste, vérifier les renvois du projet au guide : il n'y en a qu'un hors du socle, dans ta politique, vers « La fusion par l'agent », et ce titre y est toujours.

Inchangés octet pour octet : ta politique d'autonomie, les garde-fous, l'adaptateur, les réglages de Claude Code, la CI et `CODEOWNERS`. Aucun adaptateur Python n'a été posé : rien à retirer, selon ta consigne du 30 novembre. `AGENTS.md`, qui n'est pas protégé, change de quelques lignes : elles disent le nouveau « travail de l'agent » décrit plus haut.

## Éléments cités

- `.claude/skills/socle-direction-review/SKILL.md` sha256:7c9436a070dbe0da
- `.claude/skills/socle-request/SKILL.md` sha256:d038dd232c4cbda7
- `.socle/engine.lock` sha256:78d473e14f48f16a
- `.socle/engine/socle/CHANGES.en.md` sha256:e97295ad69396121
- `.socle/engine/socle/CHANGES.md` sha256:2a686b2e844fd7a0
- `.socle/engine/socle/FORMAT.md` sha256:82bd19b1a3d65316
- `.socle/engine/socle/HELP.en.md` sha256:e0ead8d65fc5cd12
- `.socle/engine/socle/HELP.md` sha256:99de133a3fc5c646
- `.socle/engine/socle/HOW-IT-WORKS.en.md` sha256:c7e355ebb577214e
- `.socle/engine/socle/HOW-IT-WORKS.md` sha256:aeac620bc3f9d8b9
- `.socle/engine/socle/REFERENCE.en.md` sha256:e85742b20751da3a
- `.socle/engine/socle/REFERENCE.md` sha256:1e21d7b344037880
- `.socle/engine/socle/__init__.py` sha256:6008ce80b665154a
- `.socle/engine/socle/adapters/README.md` sha256:7be90470a8b8ecc6
- `.socle/engine/socle/checks_tests.py` sha256:1242bccbacb36a7e
- `.socle/engine/socle/cli.py` sha256:a2a65c9797492335
- `.socle/engine/socle/defects.py` sha256:96d1189eb517fdc5
- `.socle/engine/socle/direction.py` sha256:7ff6c3f343f21858
- `.socle/engine/socle/handoff.py` sha256:fb07543acd81a759
- `.socle/engine/socle/hooks.py` sha256:94a2e8926bacf1f3
- `.socle/engine/socle/installer.py` sha256:792175b843e25ddf
- `.socle/engine/socle/language.py` sha256:5d2f0a9d6012b6ea
- `.socle/engine/socle/memory.py` sha256:1d3233246c64f67c
- `.socle/engine/socle/messages_en.py` sha256:47933e8d8ac75e40
- `.socle/engine/socle/public_copy.py` sha256:4b9360c890be0f27
- `.socle/engine/socle/selftest.py` sha256:4a56c4195b4577ff
- `.socle/engine/socle/sessions.py` sha256:1229df88ced830a2
- `.socle/engine/socle/state.py` sha256:27671cea08079a03
- `.socle/engine/socle/templates/AGENTS.en.md` sha256:9476e50476f57fec
- `.socle/engine/socle/templates/AGENTS.md` sha256:db4429db27ff9473
- `.socle/engine/socle/templates/handoff-steps.en.md` sha256:6c4428fa1b61c652
- `.socle/engine/socle/templates/handoff-steps.md` sha256:5d6693daf99ba7a9
- `.socle/engine/socle/templates/skills/socle-direction-review/SKILL.en.md` sha256:ae64a0ca7bb02337
- `.socle/engine/socle/templates/skills/socle-direction-review/SKILL.md` sha256:7c9436a070dbe0da
- `.socle/engine/socle/templates/skills/socle-request/SKILL.en.md` sha256:a9abdf7ae4dc5320
- `.socle/engine/socle/templates/skills/socle-request/SKILL.md` sha256:d038dd232c4cbda7
- `.socle/engine/socle/versions.py` sha256:a89460a86f85f985

## Où regarder

- Les fichiers changés, sur la branche de la mise à jour : https://github.com/theodubus/turtle_survival/compare/main...claude/eager-ramanujan-w90xdk — vérifier que, sous `.socle/`, seuls changent le moteur et son verrou, et que la politique n'y est pas ; pour la fusion par l'agent, lire la fonction `controles_reussis` de `.socle/engine/socle/state.py`.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/eager-ramanujan-w90xdk/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 37 fichiers entrent dans la pull request, dont la CI peut passer. Effort : la lecture du diff, 4 335 lignes ajoutées et 2 296 retirées, dont 3 738 et 2 092 de documentation en deux langues ; le code du moteur en compte 535 et 164. Risque : faible ; rien ne touche au jeu, à ta politique ni aux garde-fous. Réversible : un retour du commit, ou une mise à jour ultérieure.
- **Refuser** : le moteur reste en 0.6.0. Effort nul ; les deux défauts du 28 décembre restent, et la suite des travaux, que tu veux après cette mise à jour, attend de savoir si elle peut partir sans elle. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse, lance la porte complète du socle, fusionne la pull request une fois sa CI verte, selon ta consigne, puis passe à la suite : seize tests du jeu à rendre indépendants de leur ordre, avant les tests par mutation.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, et ne garde que la mémoire.
- Sans réponse : la CI de la pull request reste rouge sur les seuls fichiers protégés, et elle ne peut pas être fusionnée.

## Recommandation

Valider. Vérifié : le moteur posé est identique, fichier par fichier, à celui du dépôt public en 0.7.0 ; les fichiers dits inchangés le sont ; avec ce moteur, les 695 tests du jeu, les trois tests de fumée et l'auto-test du socle passent, et ses contrôles ne refusent que l'approbation demandée ici. Supposé : que les nouveaux rappels de fin de tour se comportent bien en session cloud, ce que cette session et les suivantes montreront.

## Réponses possibles

- `valider` — les 37 fichiers sont approuvés ; l'agent consigne, lance la porte complète, puis fusionne une fois la CI verte.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
