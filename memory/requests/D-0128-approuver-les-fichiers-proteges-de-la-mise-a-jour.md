<!-- socle: couche=demandes zone=publique -->
# D-0128 — Approuver les fichiers protégés de la mise à jour du socle (notes 2026-12-14-a à 2026-12-15-e)

> date : 2026-12-16

## Décision demandée

Approuver les 40 fichiers protégés que la mise à jour du socle du 16 décembre, pour ses 16 notes de version de 2026-12-14-a à 2026-12-15-e, change dans ce dépôt.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où une tortue survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks.

**Le chantier.** Tu as demandé aujourd'hui de mettre à jour le socle depuis son dépôt public, sans l'ajouter à la session, dans une session qui ne fait que cela : le lot de la planche 11 reprendra plus tard. La pull request de ce lot étant encore ouverte, tu as choisi ce matin de faire la mise à jour depuis `main`, en une seconde pull request à côté d'elle. L'installeur, relancé sans adaptateur ni propriétaire, a recopié le moteur ; la version reste 0.2.0. Il reste à faire approuver ce qu'il change, puis à passer la porte de la CI.

**La question.** Le moteur du socle, son verrou et ses skills sont des fichiers protégés : seul l'humain les approuve, et le contrôle `protege.fichiers` refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Ce qui change, en bref (le détail de chaque note est en tête de `CHANGES.md`) :

- un skill de plus, `socle-update`, mène la mise à jour du socle : la prochaine se demande par « mets à jour le socle », sans prompt écrit pour le projet ;
- les sessions cloud se nomment par leur statut (▶️ en cours, ✋ à toi, ✅ fini, ⏳ programmée), leur heure, leur dépôt, leur lot et leur sujet, dès leur premier tour ; une reprise passe à ✅ les sessions finies du projet, et archive celles de sa chaîne de passations ; l'heure se lit dans le fuseau d'un réglage nouveau des garde-fous, `[sessions] timezone`, que l'agent règle à `Europe/Paris`, selon ta consigne sur les heures, dans un commit après celui du moteur ;
- la fin de tour dit quand une session neuve coûterait moins que continuer, et refuse un message écrit surtout dans une autre langue que le français ;
- une session créée par une passation programmée ne réveille plus sa créatrice pour lui rendre compte ;
- la demande qui approuve une mise à jour reçoit ses lignes d'empreinte d'une option, celle-ci comprise ;
- le hook avant push ne lance plus les tests du jeu quand ce qui part ne change que la mémoire ; l'état donne à supprimer une branche déjà fusionnée ; la garde accepte la reprise d'un clone en retard dont la passation a été réécrite ; un refus à tort du contrôle des liens est levé.

Les 40 fichiers : 14 modules du moteur (dont un nouveau, `sessions.py`, 215 lignes ; `hooks.py` et `messages_en.py`, environ 160 et 200 lignes changées ; les autres, moins de 130), 16 gabarits (les cinq skills en deux langues, la section du socle d'`AGENTS.md`, les garde-fous, les étapes de la reprise), les notes de version et l'aide en deux langues, cinq skills posés dans `.claude/skills/` (dont `socle-update`, nouveau) et le verrou. En tout, 1 805 lignes ajoutées et 188 retirées, `AGENTS.md` compris, qui n'est pas protégé : sa section du socle, régénérée, nomme le skill nouveau.

Inchangés octet pour octet : la politique d'autonomie, l'adaptateur, les garde-fous (jusqu'au commit du fuseau), les réglages de Claude Code, `CODEOWNERS` et le workflow de la CI. L'installeur dit que l'écart entre ta politique et son gabarit est celui qu'il a montré à la mise à jour précédente : rien de nouveau, rien d'écrit.

Cette pull request ne porte que la mise à jour et sa mémoire ; celle de la planche 11 reste ouverte telle quelle. Quand le lot de la planche 11 reprendra, sa branche fusionnera `main`, avec un conflit probable sur le chantier actif de la mémoire, que la reprise résoudra.

## Éléments cités

- `.claude/skills/socle-batch/SKILL.md` sha256:d338191916c19ab8
- `.claude/skills/socle-handoff/SKILL.md` sha256:65931c31cc316e82
- `.claude/skills/socle-request/SKILL.md` sha256:b8ad465c8f8c3801
- `.claude/skills/socle-resume/SKILL.md` sha256:efa032342b1a6d9b
- `.claude/skills/socle-update/SKILL.md` sha256:2b0e05998029d5d6
- `.socle/engine.lock` sha256:b9b8d929072ec074
- `.socle/engine/socle/CHANGES.en.md` sha256:b1987e588ca27bd2
- `.socle/engine/socle/CHANGES.md` sha256:a572e63e4bef5b3b
- `.socle/engine/socle/HELP.en.md` sha256:1b4629a763f6817f
- `.socle/engine/socle/HELP.md` sha256:d6bd899470e8f1c6
- `.socle/engine/socle/branches.py` sha256:33412c2276b6507c
- `.socle/engine/socle/checks_memory.py` sha256:fbbf2985b521bbc9
- `.socle/engine/socle/checks_ratchet.py` sha256:eb245aa2ba4a0543
- `.socle/engine/socle/cli.py` sha256:072ccc583ae04827
- `.socle/engine/socle/consumption.py` sha256:3666d71ee29b14f0
- `.socle/engine/socle/handoff.py` sha256:ce35072dcebc0a86
- `.socle/engine/socle/hooks.py` sha256:cf27062654d5c975
- `.socle/engine/socle/human.py` sha256:28c9c666e85eec8b
- `.socle/engine/socle/installer.py` sha256:6912f659ca3d65fb
- `.socle/engine/socle/messages_en.py` sha256:ba85d84387d36d60
- `.socle/engine/socle/selftest.py` sha256:e455372d8cb52cc2
- `.socle/engine/socle/sessions.py` sha256:d4bf8b118a5d7931
- `.socle/engine/socle/state.py` sha256:2fc0d0573c900ab9
- `.socle/engine/socle/templates/AGENTS.en.md` sha256:6b354adb8732b44f
- `.socle/engine/socle/templates/AGENTS.md` sha256:5ce17d8a22905acb
- `.socle/engine/socle/templates/guardrails.en.toml` sha256:aae1e652e46e54ab
- `.socle/engine/socle/templates/guardrails.toml` sha256:19190d71c595ff58
- `.socle/engine/socle/templates/handoff-steps.en.md` sha256:14c85f79f1c9ab68
- `.socle/engine/socle/templates/handoff-steps.md` sha256:66c60069d8954371
- `.socle/engine/socle/templates/skills/socle-batch/SKILL.en.md` sha256:f1e365c8905579bf
- `.socle/engine/socle/templates/skills/socle-batch/SKILL.md` sha256:d338191916c19ab8
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.en.md` sha256:b6ac1497cbc07bdb
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.md` sha256:65931c31cc316e82
- `.socle/engine/socle/templates/skills/socle-request/SKILL.en.md` sha256:d6b666fc57407a7b
- `.socle/engine/socle/templates/skills/socle-request/SKILL.md` sha256:b8ad465c8f8c3801
- `.socle/engine/socle/templates/skills/socle-resume/SKILL.en.md` sha256:af2e278c659b9f86
- `.socle/engine/socle/templates/skills/socle-resume/SKILL.md` sha256:efa032342b1a6d9b
- `.socle/engine/socle/templates/skills/socle-update/SKILL.en.md` sha256:bedf7418c502c354
- `.socle/engine/socle/templates/skills/socle-update/SKILL.md` sha256:2b0e05998029d5d6
- `.socle/engine/socle/verification.py` sha256:1f76035a16cffb4d
- D-0127@06cb294e — ta décision de ce matin : la mise à jour depuis `main`, en une seconde pull request à côté de celle de la planche 11.
- D-0103@c319c634 — la demande de la mise à jour précédente du socle, validée par toi le 8 décembre.
- C-0008@a7e827ef — ta consigne : les heures se disent à l'heure de Paris ; d'où le fuseau `Europe/Paris` des garde-fous.
- L-0033@215ce959 — le lot en cours de la planche 11, le Bowser classique, que cette mise à jour laisse de côté.
- theodubus/turtle_survival#33 — la pull request ouverte du lot de la planche 11, laissée telle quelle.

## Où regarder

- La comparaison de la branche avec `main`, où les 40 fichiers se lisent une fois poussés : https://github.com/theodubus/turtle_survival/compare/main...claude/magical-ride-335w2n — vérifier que sous `.socle/` seuls le moteur et son verrou changent, puis, dans un commit à part, la seule section `[sessions]` des garde-fous ; rien de la politique, de l'adaptateur, des réglages de Claude Code, de `CODEOWNERS` ni du workflow.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/magical-ride-335w2n/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle, de 2026-12-15-e à 2026-12-14-a.
- La pull request de la planche 11, laissée ouverte : https://github.com/theodubus/turtle_survival/pull/33
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 40 fichiers entrent dans la pull request, la porte `python3 .socle/socle ci` peut passer, et tu fusionnes. Effort : la lecture du diff, dont 462 lignes de notes de version en deux langues. Risque : faible, les changements nomment les sessions, desserrent des refus à tort et allègent le hook avant push ; ils ne touchent ni au jeu ni à ta politique. Réversible : une mise à jour ultérieure, ou un retour du commit.
- **Refuser** : le moteur reste celui d'avant ; la pull request ne passe pas la porte. Effort nul ; le skill de mise à jour, le nom des sessions et les refus levés manquent. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse, lance la porte et te donne sa durée ; il ne fusionne pas, tu fusionnes après son compte rendu.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, qui ne porte plus que la mémoire, et sa pull request se ferme.
- Sans réponse : la pull request reste ouverte, rouge sur `protege.fichiers` ; le lot de la planche 11 n'en dépend pas.

## Recommandation

Valider. Vérifié : le diff sous `.socle/` ne touche que le moteur et son verrou ; la politique, l'adaptateur et les garde-fous sont identiques octet pour octet ; l'installeur a annoncé « adaptateur : javascript (détecté) » sans poser d'adaptateur Python ; avec le moteur nouveau, les tests du jeu (vitest) passent ; l'état se lit sans ligne « !! coupé ». Supposé : le reste du comportement nouveau, que seul l'auto-test du socle exerce, lancé par la porte.

## Réponses possibles

- `valider` — les 40 fichiers sont approuvés ; l'agent consigne, lance la porte, et tu fusionnes.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
