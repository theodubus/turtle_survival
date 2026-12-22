<!-- socle: couche=demandes zone=publique -->
# D-0139 — Approuver les fichiers protégés de la mise à jour du socle 0.2.0 (notes du 22 décembre), et tolérer une ligne de gabarit déjà poussée

> date : 2026-12-22

## Décision demandée

Approuver les 24 fichiers protégés que change la mise à jour du socle du 22 décembre au soir (ses huit notes de version de 2026-12-22-a à 2026-12-22-h), et tolérer un seul constat d'un contrôle nouveau, une ligne de gabarit restée dans une entrée du journal déjà poussée (la clé `adoption.warn_only` des garde-fous).

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où le joueur survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks, ses skills.

**Le chantier.** Tu as demandé « Mets à jour le socle ». La mise à jour précédente, que tu as approuvée ce matin, s'arrêtait aux notes du 21 décembre ; elle est, comme les aperçus de la planche 11 (le Bowser classique), sur des branches pas encore fusionnées dans `main`. Celle-ci part donc de la dernière de ces branches, et non de `main`, où elle aurait refait la précédente. L'installeur a recopié le moteur ; il reste à faire approuver ce qu'il change. Le lot de la planche 11 n'avance pas ici : il attend toujours tes retours.

**La question.** Le moteur du socle, son verrou et ses skills sont des fichiers protégés : seul l'humain les approuve, et la CI refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle. Et un garde-fou assoupli, même pour un seul constat, demande aussi ton accord.

Ce que changent les huit notes ; aucune ne demande de geste :

- **la mémoire** : une entrée nouvelle laissée au gabarit, vide, est refusée (le contrôle `memoire.gabarit`) ; il en a trouvé deux ici, voir plus bas ;
- **tes mots « manuel » et « auto »** : dits une fois, ils ne valent que pour cette fois, sans changer le mode de passation d'une session à l'autre ;
- **les pull requests** : l'agent corrige lui-même le titre et la description de la sienne, rien d'autre ; la commande qui supprime les branches de l'agent laisse celle d'où part une pull request pas encore fusionnée, le défaut noté ce matin dans `docs/retours-socle.md` ;
- **les sessions finies** : une session ouverte sans passation, ou une reprise programmée, archive aussi celles qui restaient dans ta liste ;
- **les garde-fous** : un assouplissement se pousse sous sa demande en attente, la CI restant rouge jusqu'à ta réponse ; les hooks git jugent avec les garde-fous de ce qui part, et non ceux du dossier de travail.

**La ligne tolérée.** Le contrôle nouveau a trouvé deux entrées du journal, du 22 décembre, où l'agent a poussé par erreur la ligne « <ce qui s'est passé, avec ses références> ». Aucune parole de toi n'y est perdue : le texte de l'une est dans l'entrée suivante, celui de l'autre juste sous la ligne. La première se corrige par un ajout à sa fin. La seconde, non : la ligne y est suivie du texte, et le journal n'accepte d'ajout qu'à la fin d'une entrée déjà poussée. La CI refuse l'entrée telle quelle, le contrôle d'avant push refuse sa correction. Le réglage ajouté à `.socle/guardrails.toml` tolère ce constat-là, écrit mot pour mot ; toute autre entrée laissée vide reste refusée. Il ne sert plus une fois l'entrée dans `main` : l'agent le retire alors.

Inchangés octet pour octet : la politique d'autonomie, l'adaptateur, `CODEOWNERS`, le workflow de la CI, les réglages de Claude Code et `AGENTS.md`. Aucun adaptateur Python n'a été posé : rien à retirer, selon ta consigne du 30 novembre.

## Éléments cités

- `.claude/skills/socle-handoff/SKILL.md` sha256:19994f63730dfe0a
- `.claude/skills/socle-update/SKILL.md` sha256:3123e42aa5c72341
- `.socle/engine.lock` sha256:8992b17d68ef1641
- `.socle/engine/socle/CHANGES.en.md` sha256:06a2264b05db191b
- `.socle/engine/socle/CHANGES.md` sha256:04d0ad41f946bafb
- `.socle/engine/socle/FORMAT.md` sha256:752baa88ee4d746b
- `.socle/engine/socle/HELP.en.md` sha256:692be07a4c588623
- `.socle/engine/socle/HELP.md` sha256:73658f0c0d7c72d6
- `.socle/engine/socle/branches.py` sha256:874c96ba22db08a1
- `.socle/engine/socle/checks_memory.py` sha256:9003cb3cdd23a70e
- `.socle/engine/socle/checks_ratchet.py` sha256:3ef7ff2ac4445a8d
- `.socle/engine/socle/cli.py` sha256:62755a593143a308
- `.socle/engine/socle/config.py` sha256:ea34ec2f605a490c
- `.socle/engine/socle/handoff.py` sha256:8010a1aeb5afa5b9
- `.socle/engine/socle/hooks.py` sha256:d2820ca745a5c48e
- `.socle/engine/socle/human.py` sha256:e5f48b7778ee8c33
- `.socle/engine/socle/messages_en.py` sha256:af8114d3109bb469
- `.socle/engine/socle/selftest.py` sha256:33c805c5435658ba
- `.socle/engine/socle/templates/handoff-steps.en.md` sha256:4b69d012834f8fb2
- `.socle/engine/socle/templates/handoff-steps.md` sha256:f466946a894ce75e
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.en.md` sha256:b7d0b21b7d4103bc
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.md` sha256:19994f63730dfe0a
- `.socle/engine/socle/templates/skills/socle-update/SKILL.en.md` sha256:8489a41d347aa4b8
- `.socle/engine/socle/templates/skills/socle-update/SKILL.md` sha256:3123e42aa5c72341
- `adoption.warn_only` : la clé des garde-fous qui passe un contrôle en avertissement ; ici `memoire.gabarit`, pour le seul constat que liste `[adoption.tolerated]`.

## Où regarder

- Ce que cette demande et la mise à jour ajoutent à la branche : https://github.com/theodubus/turtle_survival/compare/73f62719102871642352946436e56f3a4849a241...claude/peaceful-pasteur-na744u — vérifier que sous `.socle/` seuls changent le moteur, son verrou et, dans les garde-fous, la section `[adoption]` ; sous `.claude/`, deux skills.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/peaceful-pasteur-na744u/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle.
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 24 fichiers et la ligne tolérée entrent dans la pull request. Effort : la lecture du diff, 800 lignes ajoutées et 124 retirées, dont 209 de notes de version en deux langues. Risque : faible ; rien ne touche au jeu ni à ta politique, et la tolérance ne couvre qu'un constat. Réversible : un retour du commit, ou une mise à jour ultérieure.
- **Refuser** : le moteur reste celui du 21 décembre, et la tolérance n'a plus d'objet, le contrôle nouveau partant avec le reste. Effort nul ; les corrections ci-dessus manquent. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse et lance la porte complète du socle. La pull request attend ensuite, comme avant, ta réponse sur les doublons des aperçus de la planche 11 et la fin de ce lot, qu'elle contient ; l'agent la fusionne alors lui-même, selon ta consigne. Tu peux aussi la fusionner avant.
- Si tu refuses : l'agent retire les fichiers de la mise à jour et la tolérance de la branche, qui garde la planche 11 et la mémoire.
- Sans réponse : la pull request reste ouverte, sa CI rouge sur les seuls fichiers protégés et le garde-fou ; la planche 11 peut continuer sans elle.

## Recommandation

Valider. Vérifié : le moteur posé est identique, fichier par fichier, à celui du dépôt public ; la politique, l'adaptateur, `CODEOWNERS`, le workflow et les réglages de Claude Code n'ont pas changé ; avec le moteur nouveau, les tests du jeu (vitest) et l'essai dans le navigateur passent ; l'état se lit sans rien de coupé ; avec la tolérance, le contrôle nouveau passe contre `main`. Supposé : le reste du comportement nouveau, que seul l'auto-test du socle exerce, lancé par la porte.

## Réponses possibles

- `valider` — les 24 fichiers et la ligne tolérée sont approuvés ; l'agent consigne, puis lance la porte.
- `refuser` — la mise à jour et la tolérance sont retirées de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
