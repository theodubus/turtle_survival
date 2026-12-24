<!-- socle: couche=demandes zone=publique -->
# D-0164 — Approuver les fichiers protégés de la mise à jour du socle en version 0.3.3

> date : 2026-12-24

## Décision demandée

Approuver les 66 fichiers protégés que change la mise à jour du socle, de sa version 0.3.0 à sa version 0.3.3.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où le joueur survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks, ses skills.

**Le chantier.** Le 24 décembre, tu as demandé que cette session mette à jour le socle, avant tes retours sur la page d'aperçus de la planche 9 (Dark Bowser), qui viennent après. L'installeur a été relancé depuis le dépôt public du socle, sur une branche neuve partie de `main` ; rien du jeu ni des planches n'y change. Il reste à faire approuver ce que l'installeur a posé, puis à fusionner.

**La question.** Le moteur du socle, son verrou, ses skills, les réglages de Claude Code et le workflow de la CI sont des fichiers protégés : seul l'humain les approuve, et la CI refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Les 19 notes de version ne demandent aucun geste. Ce qu'elles changent pour ce projet, le plus sensible d'abord :

- **les réglages de Claude Code** (`.claude/settings.json`) : la commande par laquelle l'agent fusionne ses pull requests, dans ce dépôt seulement, y est autorisée d'avance, pour que le mode automatique ne te la redemande pas. Ta politique permet déjà cette fusion ; le hook du socle juge toujours la pull request et son dernier commit ;
- **la fusion automatique de GitHub** : là où ta politique permet la fusion, l'agent peut aussi l'armer, et GitHub fusionne quand les contrôles exigés sont verts ;
- **le workflow de la CI** (`.github/workflows/socle.yml`) : un push plus récent annule les exécutions du précédent, sauf sur `main` ; l'auto-test du socle ne se rejoue que si le moteur a changé, et sur `main` ; l'étape de la mémoire privée, jamais utilisée ici, est retirée ;
- **la mémoire privée**, que ce projet n'a jamais utilisée, est retirée, avec son skill : une bonne part des lignes supprimées. La mémoire de ce projet est toute publique, rien n'y change ;
- **les correctifs** : le hook avant envoi vérifie avant le push qu'un correctif livre un test qui échoue sans lui, ce que seule la CI jugeait ;
- **la fin de tour et les mises à jour** : un échec déjà dit ne bloque plus chaque tour suivant, et une mise à jour jamais poussée peut se défaire ; deux défauts notés ici le 22 décembre ;
- **les sessions** : celle qui a passé la main est archivée plus sûrement, et une session se nomme dès sa première action ;
- **sans effet ici** : une copie publique du code pour la CI d'un projet privé (un module nouveau de 749 lignes, inactif sans réglage de ta part), et la lecture des tests en Kotlin.

Inchangés octet pour octet : la politique d'autonomie, les garde-fous, l'adaptateur et `CODEOWNERS`. Aucun adaptateur Python n'a été posé : rien à retirer, selon ta consigne du 30 novembre. `AGENTS.md`, qui n'est pas protégé, perd ses lignes sur la mémoire privée.

## Éléments cités

- `.claude/settings.json` sha256:987d1441a157ea2b
- `.claude/skills/socle-handoff/SKILL.md` sha256:47a12a8bf74902a6
- `.claude/skills/socle-private-memory/SKILL.md` supprimé
- `.claude/skills/socle-update/SKILL.md` sha256:0c4dc5fbf9ec16d1
- `.github/workflows/socle.yml` sha256:c7bbb820bb47e2a2
- `.socle/engine.lock` sha256:035cfb9bdb7a2371
- `.socle/engine/socle/CHANGES.en.md` sha256:c2c5e3bb25309c0c
- `.socle/engine/socle/CHANGES.md` sha256:2cd5613df0541f27
- `.socle/engine/socle/FORMAT.md` sha256:ae76d22609e87526
- `.socle/engine/socle/HELP.en.md` sha256:4cb9a95537c7abbe
- `.socle/engine/socle/HELP.md` sha256:119c83a18b76d1dc
- `.socle/engine/socle/__init__.py` sha256:8e797e821f47d914
- `.socle/engine/socle/adapters/README.md` sha256:d71be4bbebfb9704
- `.socle/engine/socle/archive.py` sha256:2e01fa6c2ebbdda2
- `.socle/engine/socle/checks_docs.py` sha256:984f482277d5eb87
- `.socle/engine/socle/checks_memory.py` sha256:759ed484193c3458
- `.socle/engine/socle/checks_ratchet.py` sha256:6596886a7bfed7cc
- `.socle/engine/socle/checks_tests.py` sha256:231eb51f5777b4f8
- `.socle/engine/socle/cli.py` sha256:e39d9e344af41766
- `.socle/engine/socle/config.py` sha256:8ceefae3a8a015b2
- `.socle/engine/socle/context.py` sha256:6a7749aa46d38970
- `.socle/engine/socle/direction.py` sha256:31b2158188abf3a6
- `.socle/engine/socle/fingerprint.py` sha256:41cd824ccd22116a
- `.socle/engine/socle/handoff.py` sha256:800f66ad0d25e2f3
- `.socle/engine/socle/hooks.py` sha256:7b5a2624551448e6
- `.socle/engine/socle/identifiers.py` sha256:e6b150d28ed408c4
- `.socle/engine/socle/initialization.py` sha256:e7fa92446274fcd0
- `.socle/engine/socle/installer.py` sha256:364f8e703d268eaf
- `.socle/engine/socle/language.py` sha256:009abb572313eae2
- `.socle/engine/socle/links.py` sha256:b39d16dcc70af9bb
- `.socle/engine/socle/memory.py` sha256:07c8668eab48a560
- `.socle/engine/socle/messages_en.py` sha256:bf1da0c4e5741903
- `.socle/engine/socle/migration.py` sha256:b55a722361a39881
- `.socle/engine/socle/move.py` supprimé
- `.socle/engine/socle/mutation.py` sha256:c79d04998e3b1c27
- `.socle/engine/socle/private.py` sha256:116ab6955849de50
- `.socle/engine/socle/private_setup.py` supprimé
- `.socle/engine/socle/public_copy.py` sha256:3b813a1995ec6fe8
- `.socle/engine/socle/readings.py` sha256:ffc87417c2d124ef
- `.socle/engine/socle/requests.py` sha256:63156dcced7a2a6b
- `.socle/engine/socle/review.py` sha256:e8bee275cb6a32e2
- `.socle/engine/socle/selftest.py` sha256:5f2f87976e4fc6e2
- `.socle/engine/socle/sessions.py` sha256:119b824b937b1b31
- `.socle/engine/socle/state.py` sha256:0b2cf842b668384d
- `.socle/engine/socle/templates/AGENTS.en.md` sha256:9d88c9658e464aa9
- `.socle/engine/socle/templates/AGENTS.md` sha256:73bbd83d129d2418
- `.socle/engine/socle/templates/guardrails.en.toml` sha256:f3e12d6f8e2797a9
- `.socle/engine/socle/templates/guardrails.toml` sha256:afe2daf5ad759b01
- `.socle/engine/socle/templates/handoff-steps.en.md` sha256:d1be0b8753cfba27
- `.socle/engine/socle/templates/handoff-steps.md` sha256:0171af7fdec815a8
- `.socle/engine/socle/templates/policy.en.toml` sha256:880dbdc89ace186e
- `.socle/engine/socle/templates/policy.toml` sha256:db6250f637ef6dd7
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.en.md` sha256:163cc8e1a48bfe26
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.md` sha256:47a12a8bf74902a6
- `.socle/engine/socle/templates/skills/socle-private-memory/SKILL.en.md` supprimé
- `.socle/engine/socle/templates/skills/socle-private-memory/SKILL.md` supprimé
- `.socle/engine/socle/templates/skills/socle-update/SKILL.en.md` sha256:afa4168855a7be0b
- `.socle/engine/socle/templates/skills/socle-update/SKILL.md` sha256:0c4dc5fbf9ec16d1
- `.socle/engine/socle/templates/socle-copy.en.yml` sha256:3d7da0a740ee9fa0
- `.socle/engine/socle/templates/socle-copy.yml` sha256:a56c1d23e524daf6
- `.socle/engine/socle/templates/socle-with-copy.en.yml` sha256:c17c111b4f12f1a4
- `.socle/engine/socle/templates/socle-with-copy.yml` sha256:9266ada950c9b6b7
- `.socle/engine/socle/templates/socle.en.yml` sha256:f3b7a3f3e1a0fdfe
- `.socle/engine/socle/templates/socle.yml` sha256:6ee25e634804d5f5
- `.socle/engine/socle/tests_reader.py` sha256:76feea2f0cce4cd2
- `.socle/engine/socle/utils.py` sha256:3ae185df3a30ee96

## Où regarder

- Tout ce que la branche change : https://github.com/theodubus/turtle_survival/compare/main...claude/keen-lamport-mbmuho — vérifier `.claude/settings.json` (une autorisation ajoutée, et elle seule) et `.github/workflows/socle.yml` ; sous `.socle/`, que seuls changent le moteur et son verrou.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/keen-lamport-mbmuho/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 66 fichiers entrent dans la pull request, dont la CI peut passer. Effort : la lecture du diff, 3 722 lignes ajoutées et 3 200 retirées, dont 469 de notes de version en deux langues. Risque : faible ; rien ne touche au jeu, à ta politique ni aux garde-fous. Réversible : un retour du commit, ou une mise à jour ultérieure.
- **Refuser** : le moteur reste en 0.3.0. Effort nul ; les corrections ci-dessus manquent. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse, lance la porte complète du socle, puis fusionne lui-même la pull request une fois sa CI verte, selon ta consigne.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, et ne garde que la mémoire.
- Sans réponse : la pull request reste ouverte, sa CI rouge sur les seuls fichiers protégés ; tes retours sur la planche 9 peuvent être traités sans elle.

## Recommandation

Valider. Vérifié : le moteur posé est identique, fichier par fichier, à celui du dépôt public en 0.3.3 ; les fichiers dits inchangés le sont ; avec ce moteur, la porte rapide du socle, tests du jeu compris, ne refuse que l'approbation demandée ici ; l'état se lit sans rien de coupé. Supposé : le reste du comportement nouveau, que seul l'auto-test du socle exerce, lancé par la porte complète et par la CI.

## Réponses possibles

- `valider` — les 66 fichiers sont approuvés ; l'agent consigne, lance la porte, puis fusionne.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
