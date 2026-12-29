<!-- socle: couche=backlog zone=publique -->
# T-0127 — Stryker se prépare sur la logique du jeu : ses dépendances, sa configuration, l'adaptateur proposé et la demande qui le porte

> statut : ouvert · origine : J-2026-12-28-AL · besoin : B-0015 · après : T-0129 · lu : backlog@d75e925e

Deuxième suggestion de la revue de cap (J-2026-12-28-AK), retenue par l'humain (D-0203). Ce que l'agent peut faire seul, en un commit, puis ce qui lui revient, en demande.

L'humain veut la mise à jour du socle d'abord (D-0204) : la demande se pose après elle, ses empreintes relevées sous le moteur nouveau. Sa configuration est écrite et vérifiée, en correctif dans `passation/`, avec le brouillon de la demande, dont l'en-tête dit quoi refaire (J-2026-12-29-A). Reste aussi à voir `npx stryker run` aller au bout d'une traite, à faire relire la demande à froid, et à trancher si `modules` nomme les onze fichiers ou un motif, pour qu'un module nouveau ne redemande pas un accord.

**L'agent** : `@stryker-mutator/core` et `@stryker-mutator/vitest-runner`, 10.3.0, en dépendances de développement ; `stryker.config.json`, sur les onze modules de la logique du jeu (`game`, `player`, `elements`, `projecteur`, `utils`, `world`, `canvas`, `input`, `joystick`, `menu`, `pause`) ; dans `vitest.config.js`, deux projets, `jeu` et `images`, celui des tests qui lisent des planches ou des GIF. `npx vitest run` lance toujours les deux. `flammes.js`, `jets.js` et `animations.js` restent hors du balayage : leurs tests, ceux des images, prennent plusieurs secondes par mutant.

**La demande** : un adaptateur proposé, où la capacité `mutation` appelle Stryker, et le workflow hebdomadaire que l'installeur en tire ; les deux fichiers protégés, avec leurs empreintes, relevées sur une copie jetable du dépôt. Avec elle, un second choix : `verify --fast` ne lancerait que le projet `jeu`, 4 s au lieu de 52, les tests d'images passant en étape lente, que la CI garde.

Un piège : `AGENTS.md` est à neuf octets de son plafond, et l'installeur y ajoute une ligne sur le workflow ; la partie du projet se resserre d'abord.

## Fait quand

- [ ] `npx stryker run` va au bout sur les onze modules et écrit son rapport ; `npx vitest run` lance toujours tous les tests, et `--project jeu` les seuls tests du jeu
- [ ] la demande est posée et poussée, avec l'adaptateur proposé à lire, les empreintes des fichiers protégés et les chiffres mesurés, module par module
