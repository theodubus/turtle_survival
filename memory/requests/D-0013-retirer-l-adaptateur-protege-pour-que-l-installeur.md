<!-- socle: couche=demandes zone=publique -->
# D-0013 — Retirer l'adaptateur protégé pour que l'installeur, relancé une fois, pose celui qui suit les tests, et approuver d'avance les trois fichiers protégés qu'il posera

> date : 2026-11-30

## Décision demandée

Tu supprimes toi-même l'adaptateur `.socle/adapter.toml` sur la branche, puis l'agent relance une fois l'installeur avec l'adaptateur proposé, et ta validation approuve d'avance les trois fichiers protégés qu'il posera, aux empreintes ci-dessous.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript sans dépendance, publié sur GitHub Pages : une tortue survit à des vagues d'ennemis. Le socle y tient la mémoire du travail, les contrôles de chaque commit et la CI.

**Le chantier.** Le premier jalon pose les fichiers de base du projet, dont ses tests. Le 30 novembre, tu as choisi vitest sous jsdom, en dépendances de développement seulement ; le jeu chargé sous deux bouchons, par `game.js` ; un test de fumée qui joue cinq secondes dans Chromium, en CI et en étape lente ; et un seul changement d'adaptateur, par une seule relance de l'installeur et une seule demande. Les tests et le test de fumée sont écrits et passent ; reste à les brancher sur le socle et sur la CI.

**La question.** L'installeur, relancé avec l'adaptateur nouveau, n'a rien remplacé : il garde l'adaptateur que le projet a adapté, et dit que, sur un projet équipé, le changement se propose à l'humain, l'adaptateur étant protégé. L'agent n'écrit jamais un fichier protégé : il faut un geste de toi.

L'adaptateur est le fichier protégé qui dit au socle comment lancer les tests du projet, comment reconnaître un test, et quelles étapes la CI ajoute. Celui d'aujourd'hui déclare les tests absents. Le proposé lance vitest (`npx vitest run`) à chaque fin de tour, avant chaque push et en CI ; rejoue par vitest le test d'un correctif sur le commit d'avant ; ajoute une étape lente, le test de fumée (`npm run test:fumee`), que lancent `verify` complet et la CI mais pas `verify --fast` ; ajoute à la CI Node 22, `npm ci`, puis le Chromium de Playwright avec ses bibliothèques. La mutation reste absente (Stryker reste en réserve) ; les règles qui reconnaissent un test et son assertion ne changent pas.

Cette première relance n'a changé qu'une ligne du verrou du moteur, celle de l'adaptateur Python retiré le 30 novembre ; l'agent l'a remise à son état commité. Elle n'a posé aucun adaptateur Python.

## Éléments cités

- T-0004@891c2b8a — la tâche qui change l'adaptateur en une fois, par l'installeur relancé et une demande
- B-0018@1ee7b622 — le besoin : l'adaptateur suit les tests, avec vitest, la régression rejouée et le test de fumée en CI
- D-0006@2d6a7231 — ta décision du 30 novembre : le test de fumée en CI, en étape lente, et l'adaptateur changé en une fois
- B-0015@1e710c15 — la mutation par Stryker, gardée en réserve : la mutation reste absente de l'adaptateur
- C-0007@028bcd81 — ta consigne : retirer l'adaptateur Python que l'installeur pose à tort, à chaque relance
- .socle/adapter.toml sha256:d74eb85c1dcda551
- .github/workflows/socle.yml sha256:199a1e9fba5a610c
- .socle/engine.lock sha256:cff922c4f7a06f30

## Où regarder

- L'adaptateur proposé, que la relance posera octet pour octet : LIEN-ADAPTATEUR — vérifier les deux commandes de tests, les trois étapes de CI (`ci_setup`), l'étape `fumee` sans `fast`, et la mutation absente.
- L'adaptateur actuel, à supprimer sur la branche : https://github.com/theodubus/turtle_survival/blob/ccr-7a04459e-udq30d/.socle/adapter.toml — menu « … » en haut à droite du fichier, « Delete file », puis commiter directement sur la branche `ccr-7a04459e-udq30d`.
- Les deux tests : LIEN-CHARGEMENT (le jeu chargé sous jsdom, dix images du menu sans erreur) et LIEN-FUMEE (Play cliqué, cinq secondes de partie, aucune erreur de la console).
- La CI : la relance insère trois étapes après « Suite du projet » dans `.github/workflows/socle.yml` : `actions/setup-node@v5` en Node 22, `npm ci`, puis `npx playwright install --with-deps chromium`, ces deux dernières seulement quand `package.json` existe. Le verrou perd la ligne de l'adaptateur Python et gagne celles de l'adaptateur et du workflow.

## Options

- **Supprimer, puis relancer** (recommandé) : un commit de ta part sur GitHub, une minute. Risque : entre ta suppression et le commit de l'agent, la CI de la branche échoue, faute d'adaptateur ; si une empreinte diffère à la relance, rien ne se commite et une demande nouvelle la remplace. Réversible : avant la fusion, en annulant les commits ; après, par une autre relance.
- **Garder l'adaptateur actuel** : aucun effort. Les tests ne tournent qu'à la main, par npm ; ni la fin de tour, ni la CI, ni la régression d'un correctif ne les lancent. Réversible à tout moment, par une demande nouvelle.

## Conséquences

- Si tu valides : tu supprimes le fichier, puis tu réponds. L'agent récupère ton commit, relance l'installeur une fois avec l'adaptateur proposé, vérifie les trois empreintes, retire `docs/adaptateur-propose.toml`, devenu l'adaptateur, lance `verify`, commite et pousse. La CI de GitHub installe Node, les dépendances et Chromium, puis lance vitest et le test de fumée ; le lot se clôt, et l'agent fusionne la pull request quand elle est verte.
- Si tu refuses : l'adaptateur reste tel quel, `docs/adaptateur-propose.toml` est retiré, T-0004 et le besoin restent ouverts, et le lot se clôt sans eux.
- Sans réponse : la pull request de la branche reste ouverte et non fusionnée ; l'agent ne touche pas à l'adaptateur.

## Recommandation

Supprimer, puis relancer. Vérifié, sur un clone jetable dont l'adaptateur était retiré : la relance pose l'adaptateur proposé octet pour octet, et deux relances donnent les trois mêmes empreintes ; `verify --fast` y lance vitest et passe ; `verify` y lance aussi le test de fumée et passe ; seul le contrôle des fichiers protégés échoue, en attente de cette validation. `npx playwright install --with-deps chromium` passe en sept secondes dans une session cloud. Supposé : la CI de GitHub installe Chromium et ses bibliothèques comme une session cloud ; cela ne se vérifie que sur GitHub, après le commit.

## Réponses possibles

- `valider` — tu as supprimé `.socle/adapter.toml` sur la branche ; l'agent relance l'installeur une fois, et commite les trois fichiers aux empreintes citées.
- `refuser` — l'adaptateur reste tel quel ; les tests ne tournent qu'à la main.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
