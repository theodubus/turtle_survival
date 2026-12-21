<!-- socle: couche=demandes zone=publique -->
# D-0130 — Approuver les fichiers protégés de la mise à jour du socle 0.2.0 (notes jusqu'au 21 décembre)

> date : 2026-12-21

## Décision demandée

Approuver les 51 fichiers protégés que la mise à jour du socle du 22 décembre (heure de Paris), pour ses 38 notes de version de 2026-12-16-a à 2026-12-21-o, change dans ce dépôt.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où le joueur survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt : sa mémoire, ses contrôles, ses hooks, ses skills.

**Le chantier.** Le 21 décembre, tu as demandé que la session suivante mette à jour le socle, et que la suite des travaux (le lot de la planche 11, le Bowser classique, en aperçus animés) vienne après. Cette session, programmée, ne fait que cela : l'installeur, relancé depuis le dépôt public du socle sans adaptateur ni propriétaire, a recopié le moteur ; la version reste 0.2.0, sa dernière note passe du 15 au 21 décembre. Il reste à faire approuver ce qu'il change, puis à passer la porte de la CI.

**La question.** Le moteur du socle, son verrou, ses skills et les réglages de Claude Code sont des fichiers protégés : seul l'humain les approuve, et le contrôle `protege.fichiers` refuse la pull request tant qu'une demande validée ne cite pas chacun avec son empreinte nouvelle.

Ce qui change, en bref (le détail de chaque note est en tête de `CHANGES.md`) :

- **la revue de cap**, un skill nouveau (`socle-direction-review`) : tous les cinq lots clos, un relecteur sans contexte juge si le travail va vers le but du projet, et te rend au plus trois suggestions, preuves à l'appui, que tu retiens ou écartes. Aucune n'ayant été tenue, l'état la dit déjà due (30 lots clos) : l'agent la tiendra à la clôture du lot de la planche 11, avant d'annoncer le suivant ;
- **les réglages de Claude Code** (`.claude/settings.json`) : la fenêtre de compactage d'un million de jetons vaut aussi pour Opus 5.6 et Sonnet 5.6, et pour tout modèle à venir par une clé générale ; sans cela, une session sous Opus 5.6 compacterait vers 380 000 jetons ;
- **les passations et les reprises** : une session qui reprend sur la branche d'une autre ouvre sa propre pull request, qui porte celle de l'autre, et la fusionne quand la politique le lui permet (c'est le cas ici) ; la reprise archive aussi les sessions finies du projet hors de sa chaîne ; avant de finir un tour sur l'attente de ta réponse, la session prépare sa passation ; un départ programmé prend l'heure que tu demandes ;
- **la mémoire** : l'état prévient quand la mémoire canonique ou les consignes approchent de leur budget, avant le refus ; un commit gardé par une étiquette `cite/*` de l'origine est retrouvé, là où le premier commit de cette session a été refusé à tort ;
- **les demandes** : un fichier protégé que tu commites toi-même sur une branche à toi (l'éditeur web de GitHub en ouvre une) entre par une demande qui le lit sur cette branche ;
- **le reste** : la feuille de route collée défile sur un téléphone ; le hook refuse une attente lancée au premier plan.

Les 51 fichiers : 19 modules du moteur (dont un nouveau, `direction.py`, 525 lignes, pour la revue de cap ; `hooks.py` et `messages_en.py`, environ 300 lignes changées chacun ; les autres, moins de 175), 19 gabarits (les skills en deux langues, la section du socle d'`AGENTS.md`, les garde-fous, la politique, les réglages, les étapes de la reprise), les notes de version, le format et l'aide en deux langues, le guide des adaptateurs, cinq skills posés dans `.claude/skills/` (dont `socle-direction-review`, nouveau), les réglages de Claude Code et le verrou. En tout, 4 016 lignes ajoutées et 472 retirées hors de la mémoire, dont 1 043 de notes de version, et `AGENTS.md`, qui n'est pas protégé : sa section du socle, régénérée.

Inchangés octet pour octet : la politique d'autonomie, l'adaptateur, les garde-fous, `CODEOWNERS` et le workflow de la CI. L'installeur montre l'écart entre ta politique et son gabarit : ta ligne qui permet la fusion à l'agent, et, nouveau, des commentaires et un réglage commenté, `[handoff] week_ceiling` (le plafond d'utilisation de la semaine qui fait reculer un départ programmé, 75 % sans réglage) ; il n'écrit rien, la politique est à toi. Il signale aussi un réglage des garde-fous absent, `[direction_review] every_batches`, le rythme de la revue de cap : sans lui, le rythme est de 5 lots, et l'agent ne le déclare pas. Il n'a posé aucun adaptateur Python : rien à retirer, selon ta consigne du 30 novembre.

La pull request : celle du lot de la planche 11 (#33) reste ouverte sur une branche où aucune session ne pousse. Cette branche-ci la contient entière, avec `main`. L'agent ouvre donc la pull request de cette branche, comme le veut la note du 20 décembre sur la reprise : sa fusion fusionne aussi #33, que GitHub tient alors pour fusionnée.

## Éléments cités

- `.claude/settings.json` sha256:3112c99c4bb71274
- `.claude/skills/socle-batch/SKILL.md` sha256:5b8a0f85e16dfe94
- `.claude/skills/socle-direction-review/SKILL.md` sha256:2331440bd2566078
- `.claude/skills/socle-handoff/SKILL.md` sha256:d55780836cceae44
- `.claude/skills/socle-request/SKILL.md` sha256:8ab3177dcaa1b642
- `.claude/skills/socle-update/SKILL.md` sha256:4bcb4befbbb2ee70
- `.socle/engine.lock` sha256:912a7bd3c0cf6afc
- `.socle/engine/socle/CHANGES.en.md` sha256:8d0079d64ef0ed55
- `.socle/engine/socle/CHANGES.md` sha256:8ffc245207776d0e
- `.socle/engine/socle/FORMAT.md` sha256:d0a86ef2ebb519ff
- `.socle/engine/socle/HELP.en.md` sha256:bdf81d758f66daba
- `.socle/engine/socle/HELP.md` sha256:204c7f7a5ed183b6
- `.socle/engine/socle/adapters/README.md` sha256:ad64f9881e76bed3
- `.socle/engine/socle/checks_ratchet.py` sha256:c7f5740ea648d7b5
- `.socle/engine/socle/cli.py` sha256:4f0a49969d27907c
- `.socle/engine/socle/config.py` sha256:276b67027dc05aa7
- `.socle/engine/socle/direction.py` sha256:fae27fdb0d5e6bc9
- `.socle/engine/socle/handoff.py` sha256:24d31a8c50bcbf48
- `.socle/engine/socle/hooks.py` sha256:164c256dbd777f04
- `.socle/engine/socle/human.py` sha256:eb429415ca128362
- `.socle/engine/socle/installer.py` sha256:e31fabccdee61260
- `.socle/engine/socle/language.py` sha256:8f79256fec95a5df
- `.socle/engine/socle/links.py` sha256:9da081095aaed1b2
- `.socle/engine/socle/memory.py` sha256:be33500a291dc960
- `.socle/engine/socle/messages_en.py` sha256:f9142c67b7828efc
- `.socle/engine/socle/requests.py` sha256:219ba72a01cd9daa
- `.socle/engine/socle/roadmap.py` sha256:2c5c6858980be25d
- `.socle/engine/socle/selftest.py` sha256:bf60907bb5fab49b
- `.socle/engine/socle/sessions.py` sha256:fa3521a754b98327
- `.socle/engine/socle/state.py` sha256:8063881dca0ef4c3
- `.socle/engine/socle/templates/AGENTS.en.md` sha256:47790d82c0a51ddc
- `.socle/engine/socle/templates/AGENTS.md` sha256:36c6e8305e7a65b0
- `.socle/engine/socle/templates/guardrails.en.toml` sha256:d5d83b97fac2eb96
- `.socle/engine/socle/templates/guardrails.toml` sha256:31591e6e0b5bbe01
- `.socle/engine/socle/templates/handoff-steps.en.md` sha256:8891d84b56971e74
- `.socle/engine/socle/templates/handoff-steps.md` sha256:29b6516a08d7c7c5
- `.socle/engine/socle/templates/policy.en.toml` sha256:a1b5bfbe6c6267a0
- `.socle/engine/socle/templates/policy.toml` sha256:1a4829594e29590e
- `.socle/engine/socle/templates/settings.json` sha256:00fbc70d2b18f8f9
- `.socle/engine/socle/templates/skills/socle-batch/SKILL.en.md` sha256:194ce4f548468c1f
- `.socle/engine/socle/templates/skills/socle-batch/SKILL.md` sha256:5b8a0f85e16dfe94
- `.socle/engine/socle/templates/skills/socle-direction-review/SKILL.en.md` sha256:f05bbb020491bab2
- `.socle/engine/socle/templates/skills/socle-direction-review/SKILL.md` sha256:2331440bd2566078
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.en.md` sha256:8227e9c44dfdf309
- `.socle/engine/socle/templates/skills/socle-handoff/SKILL.md` sha256:d55780836cceae44
- `.socle/engine/socle/templates/skills/socle-request/SKILL.en.md` sha256:32dc48a2bcc65858
- `.socle/engine/socle/templates/skills/socle-request/SKILL.md` sha256:8ab3177dcaa1b642
- `.socle/engine/socle/templates/skills/socle-update/SKILL.en.md` sha256:e20b419fdb91f2fc
- `.socle/engine/socle/templates/skills/socle-update/SKILL.md` sha256:4bcb4befbbb2ee70
- `.socle/engine/socle/tests_reader.py` sha256:bdc0c9693e4ae135
- `.socle/engine/socle/utils.py` sha256:e410b25cc101bda1
- La pull request #33 : celle du lot de la planche 11, ouverte sur la branche `ccr-ee8a4715-9j0gcp`, que cette branche contient entière.

## Où regarder

- Ce que cette demande et la mise à jour ajoutent à la branche, depuis son dernier commit avant elles : https://github.com/theodubus/turtle_survival/compare/84f2ec9d8d68f6a867a941c9d3dbc098486240c2...claude/magical-ride-335w2n — vérifier que sous `.socle/` seuls le moteur et son verrou changent, sous `.claude/` les skills et la fenêtre de compactage des réglages ; rien de la politique, de l'adaptateur, des garde-fous, de `CODEOWNERS` ni du workflow.
- Les notes de version, en tête de `.socle/engine/socle/CHANGES.md` : https://github.com/theodubus/turtle_survival/blob/claude/magical-ride-335w2n/.socle/engine/socle/CHANGES.md — vérifier qu'elles disent ce que tu as changé dans le dépôt du socle, de 2026-12-21-o à 2026-12-16-a.
- La pull request du lot de la planche 11, que celle de cette branche contient : https://github.com/theodubus/turtle_survival/pull/33
- La source, le dépôt public du socle : https://github.com/theodubus/socle

## Options

- **Approuver** : les 51 fichiers entrent dans la pull request, la porte `python3 .socle/socle ci` peut passer. Effort : la lecture du diff, dont 1 043 lignes de notes de version en deux langues. Risque : faible ; les changements ajoutent la revue de cap, élargissent la fenêtre de compactage, règlent les reprises et lèvent des refus à tort ; ils ne touchent ni au jeu ni à ta politique. Réversible : une mise à jour ultérieure, ou un retour du commit.
- **Refuser** : le moteur reste celui du 15 décembre ; la pull request ne passe pas la porte. Effort nul ; la revue de cap, la fenêtre de compactage d'Opus 5.6 et les refus levés manquent. Réversible : refaire la mise à jour plus tard.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, la pousse et lance la porte. La fusion de la pull request suit ta consigne, l'agent la fusionne lui-même, mais attend aussi ta réponse à la demande sur les doublons des aperçus de la planche 11, qui porte sur son contenu ; tu peux aussi la fusionner toi-même avant.
- Si tu refuses : l'agent retire les fichiers de la mise à jour de la branche, qui garde le lot de la planche 11 et la mémoire.
- Sans réponse : la pull request reste ouverte, rouge sur `protege.fichiers` ; le lot de la planche 11 continue dans une session suivante, sans en dépendre.

## Recommandation

Valider. Vérifié : le diff sous `.socle/` ne touche que le moteur et son verrou ; la politique, l'adaptateur, les garde-fous, `CODEOWNERS` et le workflow sont identiques octet pour octet ; l'installeur a annoncé « adaptateur : javascript (détecté) » sans poser d'adaptateur Python ; avec le moteur nouveau, les tests du jeu (vitest) passent ; l'état se lit sans ligne « !! coupé ». Supposé : le reste du comportement nouveau, que seul l'auto-test du socle exerce, lancé par la porte.

## Réponses possibles

- `valider` — les 51 fichiers sont approuvés ; l'agent consigne, lance la porte, et la pull request se fusionne selon ta consigne.
- `refuser` — la mise à jour est retirée de la branche.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
