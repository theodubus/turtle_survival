<!-- socle: couche=demandes zone=publique -->
# D-0232 — Approuver les fichiers protégés de la mise à jour du socle en version 0.8.1, et l'adaptateur qui lit les tests écrits en table

> date : 2027-01-02

## Décision demandée

Approuver les 37 fichiers protégés que change la mise à jour du socle, de sa version 0.7.0 à sa version 0.8.1, et la correction de quatre réglages dans l'adaptateur du projet, que cette version demande.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur, où le joueur survit à des vagues d'ennemis ; il se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks, ses skills.

**Le chantier.** Le 2 janvier, tu as demandé cette mise à jour, et rien d'autre dans la session ; l'installeur a été relancé depuis le dépôt public du socle. Rien du jeu, des aperçus ni des animations ne change. Tes choix sur la septième page des biomes se feront dans la session suivante.

**La question.** Le moteur du socle, son verrou, ses skills et l'adaptateur sont des fichiers protégés : toi seul les approuves, et la CI refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

**L'adaptateur** (`.socle/adapter.toml`) est le fichier qui dit au socle comment lire et lancer les tests du jeu. Le socle empêche l'agent de supprimer un test ou d'en changer le résultat attendu sans ton accord. Or il ne voyait pas les tests écrits en table, un même test joué sur plusieurs valeurs : le jeu en a 46, que l'agent aurait pu changer sans qu'un refus tombe. Il coupait aussi le nom d'un test à sa première apostrophe, le défaut que tu avais envoyé au socle fin décembre. Le moteur neuf corrige les deux, mais ce projet a son propre adaptateur, que l'installeur ne touche pas : il faut y reporter quatre réglages (`function`, `table`, `strings`, `ignore_reason`), recopiés de celui du socle. Avec eux, le socle lit 775 tests et fonctions de test au lieu de 718.

Ce que les 18 notes de version changent d'autre ici, le plus sensible d'abord :

- **l'envoi sur GitHub** : si un commit se glisse pendant la vérification, l'envoi est refusé, au lieu de partir sans avoir été jugé ;
- **la mesure hebdomadaire des tests par mutation** : elle ne compte plus deux fois un rapport resté dans une copie de travail, et un fichier sans rien à mesurer ne la fait plus échouer ;
- **la fin de tour** ne prend plus le nom d'un test pour une branche à supprimer, et « reprends » archive aussi une session d'avant qui t'attendait ;
- **un fichier neuf, non protégé**, les règles de GitHub qui protègent `main`, prêtes à importer : elle l'est déjà, tu n'as rien à en faire.

Le plafond de la semaine passe de 75 à 80 % par défaut ; sans effet ici, ta politique dit 85.

Inchangés octet pour octet : ta politique, les garde-fous, les réglages de Claude Code, la CI, `CODEOWNERS` et `AGENTS.md`. Aucun adaptateur Python n'a été posé : rien à retirer, selon ta consigne du 30 novembre.

## Éléments cités

- `.socle/adapter.toml` sha256:984c36f350279b1d
- `.claude/skills/socle-handoff/SKILL.md` sha256:2d27b12990ff5f94
- `.socle/engine.lock` sha256:0dcfe4e41c48cf42
- `.socle/engine/socle/CHANGES.en.md` sha256:70f47ad4e5c7f15e
- `.socle/engine/socle/CHANGES.md` sha256:056869420841cc3b
- `.socle/engine/socle/FORMAT.md` sha256:ea70793d97109576
- `.socle/engine/socle/HELP.en.md` sha256:183d82f3645c0f46
- `.socle/engine/socle/HELP.md` sha256:c28cfe76bb9ef51b
- `.socle/engine/socle/HOW-IT-WORKS.en.md` sha256:22847188f3b8ae01
- `.socle/engine/socle/HOW-IT-WORKS.md` sha256:0f1c69e3775f83f5
- `.socle/engine/socle/REFERENCE.en.md` sha256:f40958c0516df925
- `.socle/engine/socle/REFERENCE.md` sha256:1283953051bdcde2
- `.socle/engine/socle/__init__.py` sha256:5082df6354874b0c
- `.socle/engine/socle/adapters/README.md` sha256:373d04a0a1b18a5c
- `.socle/engine/socle/adapters/javascript.toml` sha256:2d1e66d279db9e89
- `.socle/engine/socle/adapters/ruby.toml` sha256:37cb51aaff132e61
- `.socle/engine/socle/checks_memory.py` sha256:26c93a13e36dd181
- `.socle/engine/socle/checks_tests.py` sha256:c816cd7ab5782791
- `.socle/engine/socle/config.py` sha256:c4a025e49c6042ed
- `.socle/engine/socle/consumption.py` sha256:3f719ca1aecb085c
- `.socle/engine/socle/handoff.py` sha256:c3702ee453b86505
- `.socle/engine/socle/hooks.py` sha256:3a6bfe24b975fb2e
- `.socle/engine/socle/installer.py` sha256:e650f32989c92488
- `.socle/engine/socle/links.py` sha256:edb3734de5b07455
- `.socle/engine/socle/messages_en.py` sha256:ab4cd7be64ffdf8e
- `.socle/engine/socle/mutation.py` sha256:fcc921100bbc4022
- `.socle/engine/socle/public_copy.py` sha256:3cbc13317eea6e40
- `.socle/engine/socle/review.py` sha256:6d40a32902d52da3
- `.socle/engine/socle/roadmap.py` sha256:b92fdea34baf6e12
- `.socle/engine/socle/selftest.py` sha256:a195e5d143c346da
- `.socle/engine/socle/state.py` sha256:7c433f20eaaed1de
- `.socle/engine/socle/templates/policy.en.toml` sha256:aa94e2a5b6c5913d
- `.socle/engine/socle/templates/policy.toml` sha256:cc1367a940c00841
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.en.md` sha256:23278a87889b5014
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.md` sha256:2d27b12990ff5f94
- `.socle/engine/socle/tests_reader.py` sha256:a4e7b3ca9ee24756
- `.socle/engine/socle/utils.py` sha256:f3f4966473427f52
- `.socle/engine/socle/verification.py` sha256:7fb283b9d2ad234c

## Où regarder

- Les fichiers changés, sur la branche de la mise à jour : https://github.com/theodubus/turtle_survival/compare/main...claude/beautiful-edison-s3szz3 — vérifier que, sous `.socle/`, la politique et les garde-fous n'y sont pas.
- L'adaptateur proposé, posé tel quel si tu valides : https://github.com/theodubus/turtle_survival/blob/claude/beautiful-edison-s3szz3/docs/adaptateur-propose.toml — seule sa section `[tests]` change.
- Les notes de version, en tête du fichier : https://github.com/theodubus/turtle_survival/blob/claude/beautiful-edison-s3szz3/.socle/engine/socle/CHANGES.md
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 38 fichiers entrent, et la CI peut passer. Effort : la lecture du diff, 1 574 lignes ajoutées et 218 retirées, dont 500 et 64 de documentation. Risque : faible, rien ne touche au jeu. Réversible par un retour du commit.
- **Refuser** : le moteur reste en 0.7.0. Effort nul ; les tests en table restent sans garde. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, pose l'adaptateur par l'installeur, retire la copie proposée, puis fusionne la pull request une fois sa CI verte, selon ta consigne.
- Si tu refuses : l'agent retire ces fichiers de la branche, et ne garde que la mémoire.
- Sans réponse : la CI reste rouge sur les seuls fichiers protégés, et la pull request ne se fusionne pas. Tes choix sur les biomes n'en dépendent pas.

## Recommandation

Valider. Vérifié : le moteur posé est identique, fichier par fichier, à celui du dépôt public ; les 782 tests du jeu, les trois tests de fumée et l'auto-test du socle passent ; sur une copie avec l'adaptateur proposé, aucun contrôle ne refuse, hors cette approbation. Supposé : que le reste se comporte bien en session cloud, ce que les suivantes montreront.

## Réponses possibles

- `valider` — les 38 fichiers sont approuvés ; l'agent consigne, pose l'adaptateur, puis fusionne une fois la CI verte.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
