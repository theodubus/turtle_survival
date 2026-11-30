<!-- socle: couche=demandes zone=publique -->
# D-0015 — Approuver les fichiers protégés de la mise à jour du socle 0.2.0 (notes 2026-11-30-b, -c et -d)

> date : 2026-11-30

## Décision demandée

Approuver les dix fichiers protégés que la mise à jour du socle, pour ses notes de version 2026-11-30-b, 2026-11-30-c et 2026-11-30-d, change dans ce dépôt.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où une tortue survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks.

**Le chantier.** Le 30 novembre, en équipant le jeu de ses tests (vitest et un test de fumée sous Playwright), l'agent a relevé trois défauts du socle lui-même, que tu as pris dans son dépôt public, et tu as voulu une mise à jour du socle qui les corrige avant le prochain lot. Tu l'as demandée aujourd'hui, depuis le dépôt public, sans l'ajouter à la session. L'installeur a recopié le moteur ; il reste à faire approuver ce qu'il change, puis à passer la porte de la CI.

**La question.** Le moteur du socle et son verrou sont des fichiers protégés : seul l'humain les approuve, et le contrôle `protege.fichiers` refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Les trois notes de version disent toutes « À faire : rien », et chacune corrige un des défauts relevés ici :

- 2026-11-30-b : sans manifeste reconnu (le jeu n'a pas de `package.json`), l'installeur concluait à Python sur les fichiers de son propre moteur, et posait un adaptateur Python ; il ne compte plus que les fichiers du projet. Cette fois, il a annoncé « adaptateur : javascript (détecté) » et n'a posé aucun adaptateur supplémentaire.
- 2026-11-30-c : le lecteur de tests prenait l'accolade de `async ({ page }) =>`, que Playwright exige, pour le début du corps du test, et le contrôle `tests.creux` refusait le test de fumée comme sans assertion. Il ne la prend plus.
- 2026-11-30-d : un adaptateur que le projet a adapté (l'adaptateur décrit au socle comment compiler et tester le projet) se remplace désormais par l'installeur relancé avec `--adapter`, sous une demande validée qui cite son empreinte, sans que tu supprimes le fichier à la main.

Les dix fichiers : l'installeur (150 lignes changées), le lecteur de tests (77), le contrôle des fichiers protégés (15), ses messages anglais, l'auto-test du socle (45 lignes ajoutées), les notes de version et l'aide (en français et en anglais), et le verrou du moteur, dont seule l'empreinte change. La version reste 0.2.0. En tout, 407 lignes ajoutées et 57 retirées.

La pull request ramène aussi le test de fumée à la forme habituelle de Playwright, ce que le correctif 2026-11-30-c permet : son corps n'est plus dans une fonction à part, et aucune valeur attendue ne change ; le contrôle `tests.attendus` en avertit, sans échouer.

Rien d'autre ne change : la politique d'autonomie, l'adaptateur, les garde-fous, `CODEOWNERS`, la section du socle d'`AGENTS.md`, les skills et les réglages de Claude Code sont identiques octet pour octet à leur version d'avant.

## Éléments cités

- B-0019@25b23f7e — le défaut de détection qui posait un adaptateur Python à chaque mise à jour.
- B-0020@5ad4c7f2 — le défaut du lecteur de tests sur les fixtures déstructurées de Playwright.
- B-0021@6daf3687 — l'absence de voie pour remplacer l'adaptateur adapté en session cloud.
- B-0022@5689a6e7 — ton attente : le socle mis à jour avant le prochain lot.
- C-0007@028bcd81 — ta consigne de retirer l'adaptateur Python posé à tort, jusqu'à ce correctif.
- .socle/engine.lock sha256:db9b3072bc1c6868
- .socle/engine/socle/CHANGES.en.md sha256:5199a3e20e6e51ea
- .socle/engine/socle/CHANGES.md sha256:571230ac55355589
- .socle/engine/socle/HELP.en.md sha256:aa4f4fc51819e61d
- .socle/engine/socle/HELP.md sha256:9a2b25b483aaadc2
- .socle/engine/socle/checks_ratchet.py sha256:b28537b03f38025c
- .socle/engine/socle/installer.py sha256:2e2e023491dc0a65
- .socle/engine/socle/messages_en.py sha256:b24c37717d3bc30a
- .socle/engine/socle/selftest.py sha256:235647e4bcd386f2
- .socle/engine/socle/tests_reader.py sha256:76bf4cd9dff54d15

## Où regarder

- La comparaison de la branche avec `main`, où les dix fichiers se lisent une fois poussés : https://github.com/theodubus/turtle_survival/compare/main...claude/dreamy-bardeen-1531sd — vérifier que seuls le moteur et son verrou changent sous `.socle/`, et rien de la politique, de l'adaptateur ni des garde-fous.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/dreamy-bardeen-1531sd/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as corrigé dans le dépôt du socle.
- L'aide, section « Remplacer l'adaptateur », dans `.socle/engine/socle/HELP.md` : https://github.com/theodubus/turtle_survival/blob/claude/dreamy-bardeen-1531sd/.socle/engine/socle/HELP.md — vérifier que la voie te convient pour un prochain changement d'adaptateur.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les dix fichiers entrent dans la pull request, la porte `python3 .socle/socle ci` peut passer, et tu fusionnes. Effort : la lecture du diff, 407 lignes ajoutées et 57 retirées, dont 110 de notes de version. Risque : faible, les trois changements desserrent des refus à tort ou ajoutent une voie sous ta validation. Réversible : une mise à jour ultérieure, ou un retour du commit.
- **Refuser** : le moteur reste celui d'avant ; la pull request ne passe pas la porte, et l'agent n'en pousse rien de plus. Effort nul ; les trois défauts restent, et l'adaptateur Python reviendrait à la prochaine mise à jour. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse, lance la porte et te donne sa durée ; il ne fusionne pas, tu fusionnes après son compte rendu.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, rouvre les trois besoins qu'il aura fermés, et la pull request ne porte plus que la mémoire et le test de fumée.
- Sans réponse : la pull request reste ouverte, rouge sur `protege.fichiers`, et le prochain lot attend, comme tu l'as voulu.

## Recommandation

Valider. Vérifié : le diff sous `.socle/` ne touche que les dix fichiers listés ; la politique, l'adaptateur et les garde-fous sont identiques octet pour octet ; l'installeur n'a posé aucun adaptateur Python ; le moteur d'avant refuse le test de fumée écrit à la forme habituelle de Playwright (« sans assertion »), le nouveau l'accepte, et ce test passe dans Chromium ; relancé sur une copie jetable du dépôt avec un autre adaptateur, l'installeur garde le fichier et dit l'empreinte à citer. Supposé : la seconde moitié de la voie de remplacement, l'adaptateur remplacé sous une demande validée, que seul l'auto-test du socle exerce, l'agent ne pouvant valider une demande à ta place.

## Réponses possibles

- `valider` — les dix fichiers sont approuvés ; l'agent consigne, lance la porte, et tu fusionnes.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
