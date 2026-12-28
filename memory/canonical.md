<!-- socle: couche=canonique zone=publique -->
# Mémoire canonique

L'état vérifié du projet : un fait par entrée, avec son statut et sa preuve.
Un fait ne change qu'avec une référence de preuve nouvelle ; réfuté, il est
barré et conservé. Lue à chaque session : elle reste sous son budget, et ce
qui n'a plus à être lu à chaque fois s'archive dans le journal.

## F-0001 — Le dépôt a un README

> statut : mesuré · preuve : fichier:README.md · source : audit d'initialisation · date : 2026-11-30

## F-0002 — Le but du projet : faire évoluer Turtle Survival, sous tests

> statut : validé · validation : D-0009 · source : J-2026-11-30-F · date : 2026-11-30

Faire évoluer Turtle Survival, un jeu de survie pour navigateur en
JavaScript pur, jouable sur ordinateur et mobile : corriger ses bugs,
ajouter des fonctionnalités et régler son équilibre, sous tests.

## F-0003 — Toute la mémoire du projet est publique

> statut : validé · validation : D-0009 · source : J-2026-11-30-F · date : 2026-11-30

Aucune mémoire privée : le dépôt est public, sous licence MIT.

## F-0004 — La politique d'autonomie par défaut est gardée, la fusion par l'agent en attente de la mise à jour du socle

> statut : validé · validation : D-0008 · source : J-2026-11-30-F · date : 2026-11-30

L'humain garde la politique d'autonomie par défaut ; il autorise l'agent à
fusionner ses pull requests, ce que les hooks du socle refusent encore, en
attendant la mise à jour qui le permettra (D-0008, C-0004@fa1a07ae).

## F-0005 — Le travail se livre par une branche de développement, une seule pull request ouverte à la fois

> statut : validé · validation : D-0009 · source : J-2026-11-30-F · date : 2026-11-30

Chaque lot fini s'ajoute à la pull request ouverte de la branche de
développement ; pas de pull request par tâche.

## F-0006 — Les contraintes du projet : licence MIT, dépendances de développement seulement, navigateurs d'ordinateur et de mobile, aucun délai

> statut : validé · validation : D-0009 · source : J-2026-11-30-F · date : 2026-11-30

La licence MIT ; des dépendances de développement seulement, le jeu servi
tel quel, sans construction (D-0004) ; les navigateurs d'ordinateur et de
mobile ; aucun délai.

## F-0007 — Le jeu est gratuit, publié sur GitHub Pages pour l'humain et ses amis, sans visée commerciale ; ses sprites tirés de jeux existants restent

> statut : validé · validation : D-0035 · source : J-2026-12-02-AQ · date : 2026-12-02

Le jeu n'a pas d'autre destination que GitHub Pages, gratuit, pour
l'humain et ses amis : aucune visée commerciale, aucune diffusion plus
large. Les sprites qui reprennent des personnages de jeux existants
restent donc, sans besoin pour les remplacer (D-0035).

## F-0008 — Le joueur du jeu est Bowser, et ses animations sont des frames de la planche 11

> statut : mesuré · preuve : commit:df6ce831aad6ebb6785922e72c7e756fe8a6060b

L'humain le dit (« bowser est le player actuel », J-2026-12-09-E), et les
frames le montrent : `assets/player` (huit directions, l'image 0 debout,
les images 1 à 16 la marche) redit au pixel près, couleurs comprises, la
pose debout `b001_09` et la marche `b001_01` à `b001_08` de la planche 11,
`sources/planches/bowser-overworld.png` ; `assets/player_up` y est la
carapace qui glisse puis dont il ressort (`b097_01`, `b100_06`…),
`assets/player_death` des frames de `b169_01` et `b166_01`. Mesuré par
comparaison des frames rognées, J-2026-12-09-E.

## F-0009 — Dans l'application GitHub, une page d'aperçus clignote quand un long texte précède ses animations ; une introduction courte y remédie

> statut : validé · validation : D-0126 · source : J-2026-12-13-M · date : 2026-12-28

L'humain ouvre les pages d'aperçus dans l'application GitHub. Celle de la planche 11, puis celle de Mario (J-2026-12-28-P), s'y coupaient d'un trou ou clignotaient en
défilant. Remède : une introduction de 450 caractères au plus, et tout le texte commun dans un `explications.md` à côté. La cause exacte n'est pas connue ; ni le texte seul ni les animations seules ne clignotent.
