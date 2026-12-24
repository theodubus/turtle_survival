<!-- socle: couche=demandes zone=publique -->
# D-0172 — Approuver les fichiers protégés de la mise à jour du socle en version 0.5.0

> date : 2026-12-24

## Décision demandée

Approuver les 42 fichiers protégés que change la mise à jour du socle, de sa version 0.3.3 à sa version 0.5.0.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où le joueur survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks, ses skills.

**Le chantier.** Le 24 décembre au soir, tu as demandé une mise à jour du socle dans une session neuve, les travaux sur la planche 9 (Dark Bowser) reprenant après. L'installeur a été relancé depuis le dépôt public du socle, sur la branche de la pull request 54, la seule ouverte de l'agent, qui porte déjà ces travaux. Rien du jeu, des planches ni des aperçus ne change avec la mise à jour. Il reste à faire approuver ce que l'installeur a posé.

**La question.** Le moteur du socle, son verrou, ses skills et le workflow de la CI sont des fichiers protégés : seul l'humain les approuve, et la CI refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Des dix notes de version, une seule demande un geste. Ce qu'elles changent pour ce projet, le plus sensible d'abord :

- **le workflow de la CI** (`.github/workflows/socle.yml`) : au push, il ne se lance plus que sur `main` et pour une étiquette. La branche d'une pull request reste jugée à chaque push, une fois au lieu de deux ; une branche sans pull request ne l'est plus que par les hooks. C'était un des défauts notés ici ;
- **les défauts du socle** (la note qui demande un geste) : ils se notent maintenant au backlog, et une commande rend un lien vers une issue publique déjà remplie, que tu relis et envoies. Elle remplace la liste `docs/retours-socle.md`, tenue sur ta consigne du 4 décembre ; la liste reste tant que tu n'as pas levé cette consigne, ce que l'agent te demande à part, dans la conversation ;
- **la reprise d'une session** : une mise à jour du socle fusionnée pendant qu'une passation attend ne la bloque plus, sauf si le lot en cours a bougé. Autre défaut noté ici ;
- **les longues sessions** : à chaque commit, le hook dit à l'agent quand sa conversation est devenue chère, sans rien refuser ; une tâche qui regarde beaucoup d'images se confie à un sous-agent. Cela répond à ta question du 24 décembre sur les sessions qui enflent ;
- **ce qui te revient** : une action que tu ne peux pas encore faire est dite à part, avec ce qu'elle attend, et non plus comme à faire ;
- **la mise à jour elle-même** : ses étapes disent avec quel commit pousser ce qu'une note fait faire, et l'installeur résume les fichiers protégés en une ligne ;
- **un contrôle corrigé** : une apostrophe dans le commentaire d'un test ne fait plus passer une fonction testée pour sans test ;
- **sans effet ici** : le choix de la version d'Ubuntu de la CI, et le message d'une CI privée que GitHub ne lance pas.

Inchangés octet pour octet : ta politique d'autonomie, les garde-fous, l'adaptateur, les réglages de Claude Code et `CODEOWNERS`. Aucun adaptateur Python n'a été posé : rien à retirer, selon ta consigne du 30 novembre. `AGENTS.md`, qui n'est pas protégé, gagne une ligne sur les défauts du socle.

## Éléments cités

- `.claude/skills/socle-batch/SKILL.md` sha256:3785d6f712897846
- `.claude/skills/socle-update/SKILL.md` sha256:f27a809f7763292a
- `.github/workflows/socle.yml` sha256:3e29de0fc3413898
- `.socle/engine.lock` sha256:96b1da50af613294
- `.socle/engine/socle/CHANGES.en.md` sha256:c57bbd93399cc61b
- `.socle/engine/socle/CHANGES.md` sha256:378c59d45eef3ae4
- `.socle/engine/socle/FORMAT.md` sha256:6fd8b0f0e79851eb
- `.socle/engine/socle/HELP.en.md` sha256:7cb76f0ce3be4d3b
- `.socle/engine/socle/HELP.md` sha256:e93cfbcb70d908e3
- `.socle/engine/socle/__init__.py` sha256:7ebd3589400f0ac4
- `.socle/engine/socle/adapters/README.md` sha256:0eeed68ea0d2f67e
- `.socle/engine/socle/checks_memory.py` sha256:990978faabca2f24
- `.socle/engine/socle/checks_ratchet.py` sha256:e0da06a33d098876
- `.socle/engine/socle/cli.py` sha256:e0afe552d5769385
- `.socle/engine/socle/consumption.py` sha256:ded0791d3b4a7d40
- `.socle/engine/socle/defects.py` sha256:072e0b7cf36a6f92
- `.socle/engine/socle/handoff.py` sha256:a7d4761e3a2d2fb3
- `.socle/engine/socle/hooks.py` sha256:22c57a01b4473c96
- `.socle/engine/socle/human.py` sha256:72f153a3a7f2fb7f
- `.socle/engine/socle/installer.py` sha256:361e2b6fc1ca56e5
- `.socle/engine/socle/language.py` sha256:3447422b765c97f5
- `.socle/engine/socle/memory.py` sha256:fe68a6f35e2cb397
- `.socle/engine/socle/messages_en.py` sha256:f5540cf2392eb24b
- `.socle/engine/socle/public_copy.py` sha256:85df12330265ef8d
- `.socle/engine/socle/report.py` sha256:b6d19b7721f5cb83
- `.socle/engine/socle/roadmap.py` sha256:ab40f5823cc49eb7
- `.socle/engine/socle/selftest.py` sha256:58304e670114adae
- `.socle/engine/socle/state.py` sha256:18336183383ca7ad
- `.socle/engine/socle/templates/AGENTS.en.md` sha256:2f2fa0aad888a7f7
- `.socle/engine/socle/templates/AGENTS.md` sha256:d16379c44bc9edb0
- `.socle/engine/socle/templates/handoff-steps.en.md` sha256:11e15879f01702b6
- `.socle/engine/socle/templates/handoff-steps.md` sha256:dbf4f2d3511e2237
- `.socle/engine/socle/templates/skills/socle-batch/SKILL.en.md` sha256:6df480ef257f3ee7
- `.socle/engine/socle/templates/skills/socle-batch/SKILL.md` sha256:3785d6f712897846
- `.socle/engine/socle/templates/skills/socle-update/SKILL.en.md` sha256:cce5aa0b26fa906c
- `.socle/engine/socle/templates/skills/socle-update/SKILL.md` sha256:f27a809f7763292a
- `.socle/engine/socle/templates/socle-with-copy.en.yml` sha256:1c77ca12f273ea61
- `.socle/engine/socle/templates/socle-with-copy.yml` sha256:fc09f111cc949621
- `.socle/engine/socle/templates/socle.en.yml` sha256:4799104846fc8533
- `.socle/engine/socle/templates/socle.yml` sha256:81068a4aab296a72
- `.socle/engine/socle/tests_reader.py` sha256:113ea9fbf94989e6
- `.socle/engine/socle/utils.py` sha256:78897a2a2b9bd5cc

## Où regarder

- Les fichiers de la pull request 54 : https://github.com/theodubus/turtle_survival/pull/54/files — vérifier `.github/workflows/socle.yml` (le déclenchement au push, et lui seul) ; sous `.socle/`, que seuls changent le moteur et son verrou. Elle porte aussi les travaux de la planche 9, que cette demande ne concerne pas.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/focused-dirac-ef44gh/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 42 fichiers entrent dans la pull request, dont la CI peut passer. Effort : la lecture du diff, 1 276 lignes ajoutées et 165 retirées, dont 199 de notes de version en deux langues. Risque : faible ; rien ne touche au jeu, à ta politique ni aux garde-fous. Réversible : un retour du commit, ou une mise à jour ultérieure.
- **Refuser** : le moteur reste en 0.3.3. Effort nul ; les corrections ci-dessus manquent. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse et lance la porte complète du socle. Les travaux de la planche 9 reprennent ensuite, dans la même pull request, que l'agent fusionne une fois sa CI verte, selon ta consigne.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, et ne garde que la mémoire.
- Sans réponse : la CI de la pull request 54 reste rouge sur les seuls fichiers protégés, et elle ne peut pas être fusionnée, travaux de la planche 9 compris.

## Recommandation

Valider. Vérifié : le moteur posé est identique, fichier par fichier, à celui du dépôt public en 0.5.0 ; les fichiers dits inchangés le sont ; avec ce moteur, la porte rapide du socle, tests du jeu compris, ne refuse que l'approbation demandée ici. Supposé : le reste du comportement nouveau, que seul l'auto-test du socle exerce, lancé par la porte complète et par la CI.

## Réponses possibles

- `valider` — les 42 fichiers sont approuvés ; l'agent consigne, lance la porte complète, puis les travaux reprennent.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
