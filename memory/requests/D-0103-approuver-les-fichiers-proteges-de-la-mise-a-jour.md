<!-- socle: couche=demandes zone=publique -->
# D-0103 — Approuver les fichiers protégés de la mise à jour du socle 0.2.0 du 8 décembre (notes 2026-12-05-a à 2026-12-07-p)

> date : 2026-12-08

## Décision demandée

Approuver les 38 fichiers protégés que la mise à jour du socle du 8 décembre, pour ses 28 notes de version de 2026-12-05-a à 2026-12-07-p, change dans ce dépôt.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où une tortue survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks.

**Le chantier.** Tu as demandé aujourd'hui, en même temps que la reprise de la session programmée du 5 décembre, de mettre à jour le socle depuis son dépôt public, sans l'ajouter à la session. L'installeur, relancé sans adaptateur ni propriétaire, a recopié le moteur ; la version reste 0.2.0. Il reste à faire approuver ce qu'il change, puis à passer la porte de la CI.

**La question.** Le moteur du socle, son verrou, ses skills et les réglages de Claude Code sont des fichiers protégés : seul l'humain les approuve, et le contrôle `protege.fichiers` refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Ce qui change, en bref (le détail de chaque note est en tête de `CHANGES.md`) :

- les réglages de Claude Code (`.claude/settings.json`) reçoivent, pour six modèles à un million de jetons, une fenêtre de compactage automatique entière (`autoCompactWindow` à 1000000) ; rien d'autre n'y bouge, et l'installeur n'a nommé aucune fenêtre réglée par le projet (note 2026-12-07-p) ;
- la reprise suit les étapes numérotées de sa garde, et ses réveils se retirent quand le tour finit en t'attendant ;
- l'état dit l'absence de lot en cours, le besoin de chaque tâche prête, un jalon sans rien de prêt ;
- le coût d'un lot à cheval sur deux fenêtres se dit inconnu ; la session enchaîne les lots selon leur taille ;
- plusieurs refus à tort des contrôles et des hooks sont levés (lignes en `#` d'un message de commit, documentation d'un test, jalons nommés en prose).

Les 38 fichiers : 15 modules du moteur (`handoff.py` 272 lignes ajoutées, l'auto-test 192, les autres moins de 100 chacun), ses gabarits (dont deux nouveaux, les étapes de la reprise en français et en anglais), les notes de version, l'aide et le format, trois skills posés dans `.claude/skills/`, les réglages de Claude Code et le verrou. En tout, 2 249 lignes ajoutées et 340 retirées, `AGENTS.md` compris, qui n'est pas protégé : sa section du socle, régénérée, dit en tête la langue de travail.

Inchangés octet pour octet : la politique d'autonomie, l'adaptateur, les garde-fous, `CODEOWNERS` et le workflow de la CI. L'installeur montre l'écart entre ta politique et son gabarit sans l'appliquer : ta ligne `tools` décommentée, et le réglage nouveau `[handoff] week_ceiling`, en commentaire.

La pull request porte aussi les commits de la session programmée du 5 décembre, faits depuis la dernière fusion : les lots de la planche 9 (de côté, sur ta décision du 5 décembre) et celui de la planche 11, en cours, avec le sprite `player_fantome` du jeu remplacé, comme tu l'as tranché le 5 décembre.

## Éléments cités

- B-0019@a2cd3302 — le défaut qui posait un adaptateur Python, clos le 30 novembre ; toujours corrigé ici.
- B-0020@318c907a — le défaut du lecteur de tests sur Playwright, clos le 30 novembre ; toujours corrigé.
- B-0021@bbf39b2e — la voie pour remplacer l'adaptateur adapté, close le 30 novembre ; toujours décrite.
- L-0033@215ce959 — le lot en cours de la planche 11, dont la pull request porte les commits.
- D-0015@fce7ea87 — la demande de la mise à jour précédente du socle, validée le 30 novembre.
- .claude/settings.json sha256:b26e62fc86d3db2f
- .claude/skills/socle-batch/SKILL.md sha256:eb36e6f5caed1641
- .claude/skills/socle-handoff/SKILL.md sha256:bfc61b661358b394
- .claude/skills/socle-resume/SKILL.md sha256:6a36493a0bb86cd8
- .socle/engine.lock sha256:894b6faf134aa994
- .socle/engine/socle/CHANGES.en.md sha256:8c6bb4700b1c310b
- .socle/engine/socle/CHANGES.md sha256:2bd290240a9a26fa
- .socle/engine/socle/FORMAT.md sha256:d0b65f7a80bbc1ab
- .socle/engine/socle/HELP.en.md sha256:ad293c5d73102ba7
- .socle/engine/socle/HELP.md sha256:0f9cd03784cf92e4
- .socle/engine/socle/archive.py sha256:53c842a3a77728a7
- .socle/engine/socle/checks_docs.py sha256:2ca60578bf4dd4ed
- .socle/engine/socle/checks_tests.py sha256:8266387dc9130290
- .socle/engine/socle/cli.py sha256:363daf7da9392888
- .socle/engine/socle/consumption.py sha256:d3253c5c9fa4c925
- .socle/engine/socle/handoff.py sha256:5ef4bd90be4e52bc
- .socle/engine/socle/hooks.py sha256:eb6f4763642134c7
- .socle/engine/socle/installer.py sha256:d35296a1700b2f0d
- .socle/engine/socle/language.py sha256:9ee1a21dab4e7f4c
- .socle/engine/socle/memory.py sha256:14d12a65c83ad7c1
- .socle/engine/socle/messages_en.py sha256:a8726bfd5477d7d7
- .socle/engine/socle/review.py sha256:bafe849ed5edc569
- .socle/engine/socle/roadmap.py sha256:d3b93c851d112e68
- .socle/engine/socle/selftest.py sha256:bf3e7a5ca8ca21c3
- .socle/engine/socle/state.py sha256:51282efd05fb659d
- .socle/engine/socle/templates/AGENTS.en.md sha256:fe5119308876212d
- .socle/engine/socle/templates/AGENTS.md sha256:36ee304002122f5b
- .socle/engine/socle/templates/handoff-steps.en.md sha256:2015970c7d9f479f
- .socle/engine/socle/templates/handoff-steps.md sha256:ee22fa052936ef57
- .socle/engine/socle/templates/policy.en.toml sha256:e707ee4ae9ca320a
- .socle/engine/socle/templates/policy.toml sha256:8ab3130e3d8fb845
- .socle/engine/socle/templates/settings.json sha256:ed71a93af6a87885
- .socle/engine/socle/templates/skills/socle-batch/SKILL.en.md sha256:b9d740fb257b3d14
- .socle/engine/socle/templates/skills/socle-batch/SKILL.md sha256:eb36e6f5caed1641
- .socle/engine/socle/templates/skills/socle-handoff/SKILL.en.md sha256:2fa0307b4606935e
- .socle/engine/socle/templates/skills/socle-handoff/SKILL.md sha256:bfc61b661358b394
- .socle/engine/socle/templates/skills/socle-resume/SKILL.en.md sha256:28dc2f9e826243ce
- .socle/engine/socle/templates/skills/socle-resume/SKILL.md sha256:6a36493a0bb86cd8

## Où regarder

- La comparaison de la branche avec `main`, où les 38 fichiers se lisent une fois poussés : https://github.com/theodubus/turtle_survival/compare/main...ccr-de6bf392-p87buw — vérifier que sous `.socle/` seuls le moteur et son verrou changent, rien de la politique, de l'adaptateur ni des garde-fous, et que `.claude/settings.json` ne gagne que le bloc `modelSettings`.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/ccr-de6bf392-p87buw/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 38 fichiers entrent dans la pull request, la porte `python3 .socle/socle ci` peut passer, et tu fusionnes. Effort : la lecture du diff, dont 383 lignes de notes de version. Risque : faible, les changements desserrent des refus à tort, précisent la reprise et les réveils, et ne touchent ni au jeu ni à ta politique. Réversible : une mise à jour ultérieure, ou un retour du commit.
- **Refuser** : le moteur reste celui d'avant ; la pull request ne passe pas la porte. Effort nul ; les refus à tort et la fenêtre de compactage à 400 000 jetons restent. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse, lance la porte et te donne sa durée ; il ne fusionne pas, tu fusionnes après son compte rendu.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, qui ne porte plus que la mémoire et le travail des planches.
- Sans réponse : la pull request reste ouverte, rouge sur `protege.fichiers`, et le lot de la planche 11 attend.

## Recommandation

Valider. Vérifié : le diff sous `.socle/` ne touche que le moteur et son verrou ; la politique, l'adaptateur et les garde-fous sont identiques octet pour octet ; l'installeur a annoncé « adaptateur : javascript (détecté) » sans poser d'adaptateur Python ; avec le moteur nouveau, les tests du jeu (vitest) passent et `tests.creux` accepte le test de fumée écrit à la forme de Playwright ; l'état fait 8 856 octets, sans ligne « !! coupé ». Supposé : le reste du comportement nouveau, que seul l'auto-test du socle exerce, lancé par la porte.

## Réponses possibles

- `valider` — les 38 fichiers sont approuvés ; l'agent consigne, lance la porte, et tu fusionnes.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
