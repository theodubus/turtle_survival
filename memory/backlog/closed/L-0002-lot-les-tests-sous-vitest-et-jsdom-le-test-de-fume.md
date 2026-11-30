<!-- socle: couche=backlog zone=publique -->
# L-0002 — Lot — les tests sous vitest et jsdom, le test de fumée, l'adaptateur

> statut : fait · origine : J-2026-11-30-M · lu : backlog@c4cd3a28 · après : L-0001, T-0002, T-0003, T-0004 · utilisation-début : 23 %, 3 % · ref : ce commit · utilisation-fin : 75 %, 10 %

Le deuxième lot de JA-0001 : l'outillage de test du projet, de bout en
bout. T-0002 pose le lanceur (`package.json`, son verrou, vitest, jsdom,
la configuration, le fichier de préparation et ses deux bouchons, le test
qui charge le jeu) ; T-0003 y ajoute Playwright et le test de fumée ;
T-0004 fait suivre l'adaptateur protégé aux deux, en une seule relance de
l'installeur et une seule demande (D-0006@2d6a7231). Les trois touchent
les mêmes fichiers (`package.json`, son verrou, le dossier des tests) et
se relisent ensemble ; l'adaptateur changé en fait un lot à revue
adversariale. T-0004 se termine sur une demande à l'humain.

## Revues

### Passe 1 — 2026-11-30

Commits : c6be53d..c9f4de4

- Ouvre : rien
