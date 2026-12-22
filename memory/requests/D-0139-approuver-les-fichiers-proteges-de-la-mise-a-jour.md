<!-- socle: couche=demandes zone=publique -->
# D-0139 — Approuver les fichiers protégés de la mise à jour du socle en version 0.3.0

> date : 2026-12-22

## Décision demandée

Approuver les 28 fichiers protégés que change la mise à jour du socle, de sa version 0.2.0 (notes du 21 décembre) à sa version 0.3.0.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où le joueur survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks, ses skills.

**Le chantier.** Le 22 décembre, tu as demandé « Mets à jour le socle ». La mise à jour d'avant, que tu as approuvée le matin même, s'arrêtait aux notes du 21 décembre ; elle est, comme les aperçus de la planche 11 (le Bowser classique), sur des branches pas encore fusionnées dans `main`. Celle-ci part donc de la dernière de ces branches, et non de `main`. Une première tentative s'est arrêtée sur deux contrôles du socle qui se contredisaient ; tu as refusé de tolérer le constat dans ce projet, et corrigé le socle, publié en 0.3.0. L'installeur a été relancé avec elle ; il reste à faire approuver ce qu'il change. Le lot de la planche 11 n'avance pas ici : il attend toujours tes retours.

**La question.** Le moteur du socle, son verrou et ses skills sont des fichiers protégés : seul l'humain les approuve, et la CI refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Ce que changent les dix notes, de 2026-12-22-a à 2026-12-22-j :

- **la mémoire** : une entrée nouvelle laissée au gabarit, vide, est refusée ; ce gabarit peut se remplir ou se retirer même dans une entrée déjà poussée, tout autre texte restant en ajout seul. C'est la seule note qui demandait un geste, fait : la ligne de gabarit est retirée d'une entrée du journal du 22 décembre (une passation du lot de la planche 11), et elle seule ; l'autre entrée concernée avait reçu une ligne qui dit où est son texte ;
- **les versions** : le socle a des numéros de version, et l'état au démarrage dit quand la suivante vaut la peine, en lisant les étiquettes de son dépôt public ; un module nouveau, `versions.py`, 79 lignes ;
- **tes mots « manuel » et « auto »** : dits une fois, ils ne valent que pour cette fois, sans changer le mode de passation d'une session à l'autre ;
- **les pull requests** : l'agent corrige lui-même le titre et la description de la sienne, rien d'autre ; la commande qui supprime les branches de l'agent laisse celle d'où part une pull request pas encore fusionnée, un défaut noté le matin dans `docs/retours-socle.md` ;
- **les sessions finies** : une session ouverte sans passation, ou une reprise programmée, archive aussi celles qui restaient dans ta liste ;
- **les garde-fous** : un assouplissement se pousse sous sa demande en attente, la CI restant rouge jusqu'à ta réponse ; les hooks git jugent avec les garde-fous de ce qui part, et non ceux du dossier de travail.

Inchangés octet pour octet : la politique d'autonomie, les garde-fous (aucune tolérance ajoutée), l'adaptateur, `CODEOWNERS`, le workflow de la CI, les réglages de Claude Code et `AGENTS.md`. Aucun adaptateur Python n'a été posé : rien à retirer, selon ta consigne du 30 novembre.

## Éléments cités

- `.claude/skills/socle-handoff/SKILL.md` sha256:19994f63730dfe0a
- `.claude/skills/socle-update/SKILL.md` sha256:3123e42aa5c72341
- `.socle/engine.lock` sha256:bd1ff09a8c9ab939
- `.socle/engine/socle/CHANGES.en.md` sha256:33e78e817da31cbc
- `.socle/engine/socle/CHANGES.md` sha256:8a11988daaa5f3be
- `.socle/engine/socle/FORMAT.md` sha256:a96e2e45363f1fc0
- `.socle/engine/socle/HELP.en.md` sha256:6da0ad8958fe2cae
- `.socle/engine/socle/HELP.md` sha256:991ff7323f2f98ed
- `.socle/engine/socle/__init__.py` sha256:62fb3dddc9ad91d6
- `.socle/engine/socle/branches.py` sha256:874c96ba22db08a1
- `.socle/engine/socle/checks_memory.py` sha256:ba24b739df9b6a9c
- `.socle/engine/socle/checks_ratchet.py` sha256:3ef7ff2ac4445a8d
- `.socle/engine/socle/cli.py` sha256:62755a593143a308
- `.socle/engine/socle/config.py` sha256:ea34ec2f605a490c
- `.socle/engine/socle/handoff.py` sha256:8010a1aeb5afa5b9
- `.socle/engine/socle/hooks.py` sha256:d2820ca745a5c48e
- `.socle/engine/socle/human.py` sha256:e5f48b7778ee8c33
- `.socle/engine/socle/installer.py` sha256:a6024b7dcbcb9f24
- `.socle/engine/socle/messages_en.py` sha256:8c1895da2b50a79a
- `.socle/engine/socle/selftest.py` sha256:1edd83052cc010ac
- `.socle/engine/socle/state.py` sha256:2d2ec897e6ae86d8
- `.socle/engine/socle/templates/handoff-steps.en.md` sha256:4b69d012834f8fb2
- `.socle/engine/socle/templates/handoff-steps.md` sha256:f466946a894ce75e
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.en.md` sha256:b7d0b21b7d4103bc
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.md` sha256:19994f63730dfe0a
- `.socle/engine/socle/templates/skills/socle-update/SKILL.en.md` sha256:8489a41d347aa4b8
- `.socle/engine/socle/templates/skills/socle-update/SKILL.md` sha256:3123e42aa5c72341
- `.socle/engine/socle/versions.py` sha256:ccefb919e78e479a

## Où regarder

- Ce que cette demande et la mise à jour ajoutent à la branche : https://github.com/theodubus/turtle_survival/compare/73f62719102871642352946436e56f3a4849a241...claude/peaceful-pasteur-na744u — vérifier que sous `.socle/` seuls changent le moteur et son verrou, et sous `.claude/`, deux skills.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/peaceful-pasteur-na744u/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 28 fichiers entrent dans la pull request, dont la CI peut passer. Effort : la lecture du diff, 1 071 lignes ajoutées et 138 retirées, dont 288 de notes de version en deux langues. Risque : faible ; rien ne touche au jeu, à ta politique ni aux garde-fous. Réversible : un retour du commit, ou une mise à jour ultérieure.
- **Refuser** : le moteur reste celui du 21 décembre. Effort nul ; les corrections ci-dessus manquent. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse et lance la porte complète du socle. La pull request attend ensuite, comme avant, ta réponse sur les doublons des aperçus de la planche 11 et la fin de ce lot, qu'elle contient ; l'agent la fusionne alors lui-même, selon ta consigne. Tu peux aussi la fusionner avant.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, qui garde la planche 11 et la mémoire.
- Sans réponse : la pull request reste ouverte, sa CI rouge sur les seuls fichiers protégés ; la planche 11 peut continuer sans elle.

## Recommandation

Valider. Vérifié : le moteur posé est identique, fichier par fichier, à celui du dépôt public en 0.3.0 ; les fichiers dits inchangés le sont ; avec ce moteur, les tests du jeu (vitest) et l'essai dans le navigateur passent ; l'état se lit sans rien de coupé ; les deux contrôles qui se contredisaient passent, contre `main` comme contre la version déjà poussée. Supposé : le reste du comportement nouveau, que seul l'auto-test du socle exerce, lancé par la porte.

## Réponses possibles

- `valider` — les 28 fichiers sont approuvés ; l'agent consigne, puis lance la porte.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
