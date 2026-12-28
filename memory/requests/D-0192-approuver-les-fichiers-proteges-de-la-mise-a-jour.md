<!-- socle: couche=demandes zone=publique -->
# D-0192 — Approuver les fichiers protégés de la mise à jour du socle en version 0.6.0

> date : 2026-12-28

## Décision demandée

Approuver les 31 fichiers protégés que change la mise à jour du socle, de sa version 0.5.0 à sa version 0.6.0.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où le joueur survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks, ses skills.

**Le chantier.** Le 28 décembre au matin, tu as demandé de mettre à jour le socle, juste après avoir envoyé au dépôt du socle le défaut sur l'annonce des nouvelles versions. L'installeur a été relancé depuis le dépôt public du socle. Rien du jeu, des planches ni des aperçus ne change. Il reste à faire approuver ce que l'installeur a posé.

**La question.** Le moteur du socle, son verrou et ses skills sont des fichiers protégés : seul l'humain les approuve, et la CI refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Des treize notes de version, trois demandent un geste. Ce qu'elles changent pour ce projet, le plus sensible d'abord :

- **la fusion par l'agent** (la note demande de te le dire) : ta politique permet déjà à l'agent de fusionner ses pull requests. Jusqu'ici, en session cloud, Claude Code jugeait encore chaque fusion et la refusait parfois. Avec cette version, le hook du socle l'autorise à sa place : Claude Code ne vérifie plus lui-même cette fusion. Le hook ne le fait que pour cette commande exacte, seule dans son appel, sur un commit que la session a poussé, et quand GitHub dit tous les contrôles de ce commit finis et réussis ; au moindre doute, Claude Code juge comme avant. Pour reprendre la main, il suffit de remettre la fusion à l'humain dans `.socle/policy.toml` ;
- **la fusion pendant que le travail continue** : l'agent peut fusionner le commit que la CI a jugé, même s'il en a déjà un de plus en local ;
- **tes paroles qui ne valent que pour une session** : elles s'écrivent au chantier actif et partent avec la session, au lieu de rester en consigne. Une consigne en vigueur ici pourrait être dans ce cas ; l'agent te pose la question à part, dans la conversation ;
- **les défauts du socle** : le dépôt du socle marque ceux qu'il a reçus, et l'agent ne te redemande plus si tu les as envoyés. Celui de ce matin y est déjà marqué reçu ;
- **les branches gardées** : une branche que le backlog dit gardée ne te revient plus à chaque démarrage. Aucune n'est dans ce cas ici ;
- **des corrections** : l'index des décisions se lit en entier quel que soit leur nombre, une passation déjà fusionnée ne se dit plus caduque, et une consigne rangée au journal garde son empreinte ;
- **sans effet ici** : des corrections pour Kotlin, Java, C# et Rust, et pour un fichier d'instructions abîmé.

Le défaut que tu as envoyé ce matin n'est pas corrigé par cette version : l'annonce d'une nouvelle version y suit encore la même règle.

Inchangés octet pour octet : ta politique d'autonomie, les garde-fous, l'adaptateur, les réglages de Claude Code, la CI et `CODEOWNERS`. Aucun adaptateur Python n'a été posé : rien à retirer, selon ta consigne du 30 novembre. `AGENTS.md`, qui n'est pas protégé, gagne quatre lignes du socle ; il dépassait alors de 80 octets sa taille maximale, et l'agent a raccourci d'autant la description du jeu, sans en retirer d'information utile.

## Éléments cités

- `.claude/skills/socle-batch/SKILL.md` sha256:7c81c137b2188cd9
- `.claude/skills/socle-request/SKILL.md` sha256:59f5708231508fa0
- `.socle/engine.lock` sha256:b42377923b742f65
- `.socle/engine/socle/CHANGES.en.md` sha256:2771ab50825fe01c
- `.socle/engine/socle/CHANGES.md` sha256:db109328b7e659ca
- `.socle/engine/socle/FORMAT.md` sha256:80244669249896fe
- `.socle/engine/socle/HELP.en.md` sha256:8cdf017484fa2840
- `.socle/engine/socle/HELP.md` sha256:bd9d707be50b3112
- `.socle/engine/socle/__init__.py` sha256:db100fe262885809
- `.socle/engine/socle/adapters/README.md` sha256:cd8bb2dd01e79629
- `.socle/engine/socle/branches.py` sha256:ecda5b3dfaada832
- `.socle/engine/socle/checks_memory.py` sha256:d447bc8d7a80716a
- `.socle/engine/socle/cli.py` sha256:b9d9de7a44e4c017
- `.socle/engine/socle/config.py` sha256:1a133d58b96accdf
- `.socle/engine/socle/defects.py` sha256:b319302566a8f23a
- `.socle/engine/socle/handoff.py` sha256:5195aa4048fedf48
- `.socle/engine/socle/hooks.py` sha256:90e6fb45f98bc349
- `.socle/engine/socle/human.py` sha256:0b998ab46da9eb58
- `.socle/engine/socle/installer.py` sha256:cd42438e5b6060bc
- `.socle/engine/socle/memory.py` sha256:c30901225ad3eaf6
- `.socle/engine/socle/messages_en.py` sha256:59a3148db70560df
- `.socle/engine/socle/selftest.py` sha256:7a1c080ac26e0ac9
- `.socle/engine/socle/state.py` sha256:75e9a77b8db244d7
- `.socle/engine/socle/templates/AGENTS.en.md` sha256:231b8a8adb1d186a
- `.socle/engine/socle/templates/AGENTS.md` sha256:cba4431d455d486a
- `.socle/engine/socle/templates/skills/socle-batch/SKILL.en.md` sha256:9944806e3881688c
- `.socle/engine/socle/templates/skills/socle-batch/SKILL.md` sha256:7c81c137b2188cd9
- `.socle/engine/socle/templates/skills/socle-request/SKILL.en.md` sha256:d223b8bb0243c2bf
- `.socle/engine/socle/templates/skills/socle-request/SKILL.md` sha256:59f5708231508fa0
- `.socle/engine/socle/tests_reader.py` sha256:d8e7f246181b8285
- `.socle/engine/socle/versions.py` sha256:7044a04f0f7acc7c

## Où regarder

- Les fichiers changés, sur la branche de la mise à jour : https://github.com/theodubus/turtle_survival/compare/main...claude/inspiring-davinci-5qy7ok — vérifier que, sous `.socle/`, seuls changent le moteur et son verrou, et que la politique n'y est pas ; pour la fusion par l'agent, lire la fonction `fusion_autorisee` de `.socle/engine/socle/hooks.py`.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/inspiring-davinci-5qy7ok/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 31 fichiers entrent dans la pull request, dont la CI peut passer. Effort : la lecture du diff, 1 022 lignes ajoutées et 173 retirées, dont 218 de notes de version en deux langues. Risque : faible ; rien ne touche au jeu, à ta politique ni aux garde-fous, et la fusion autorisée par le hook ne vaut que CI verte. Réversible : un retour du commit, ou une mise à jour ultérieure.
- **Refuser** : le moteur reste en 0.5.0. Effort nul ; les corrections ci-dessus manquent, et une fusion par l'agent peut encore être refusée par Claude Code. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse, lance la porte complète du socle, puis fusionne la pull request une fois sa CI verte, selon ta consigne.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, et ne garde que la mémoire.
- Sans réponse : la CI de la pull request reste rouge sur les seuls fichiers protégés, et elle ne peut pas être fusionnée.

## Recommandation

Valider. Vérifié : le moteur posé est identique, fichier par fichier, à celui du dépôt public en 0.6.0 ; les fichiers dits inchangés le sont ; avec ce moteur, les 587 tests du jeu, le test de fumée et l'auto-test du socle passent, et ses contrôles ne refusent que l'approbation demandée ici. Supposé : que le hook autorise bien une vraie fusion en session cloud, ce que la fusion de cette pull request montrera la première fois.

## Réponses possibles

- `valider` — les 31 fichiers sont approuvés ; l'agent consigne, lance la porte complète, puis fusionne une fois la CI verte.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
