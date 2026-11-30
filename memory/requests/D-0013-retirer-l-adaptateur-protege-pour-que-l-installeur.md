<!-- socle: couche=demandes zone=publique -->
# D-0013 — Retirer l'adaptateur protégé pour que l'installeur, relancé une fois, pose celui qui suit les tests, et approuver d'avance les trois fichiers protégés qu'il posera

> date : 2026-11-30

## Décision demandée

Tu supprimes toi-même l'adaptateur `.socle/adapter.toml` sur la branche, puis l'agent relance une fois l'installeur avec l'adaptateur proposé, et ta validation approuve d'avance les trois fichiers protégés qu'il posera, aux empreintes ci-dessous.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript, publié sur GitHub Pages : une tortue survit à des vagues d'ennemis. Le socle, l'outil installé dans le dépôt en novembre, y tient la mémoire du travail, les contrôles de chaque commit et la CI.

**Le chantier.** Le premier jalon pose les fichiers de base du projet, dont ses tests. Le 30 novembre, tu as choisi vitest sous jsdom (un lanceur de tests et un faux navigateur pour Node), en dépendances de développement seulement ; le jeu chargé sous deux bouchons (deux imitations de ce que jsdom n'a pas : les polices et le dessin sur le canvas), par `game.js` ; un test de fumée, une partie de cinq secondes dans Chromium sans écran, en CI et en étape lente ; et un seul changement d'adaptateur, par une seule relance de l'installeur et une seule demande. Les deux tests sont écrits et passent ; reste à les brancher sur le socle et sur la CI.

**La question.** L'installeur, relancé avec l'adaptateur nouveau, n'a rien remplacé : il garde l'adaptateur que le projet a adapté, et dit que, sur un projet déjà équipé du socle, le changement se propose à l'humain, l'adaptateur étant protégé. L'agent n'écrit jamais un fichier protégé, à la main ni par l'installeur s'il le refuse : il faut un geste de toi.

L'adaptateur est le fichier protégé qui dit au socle comment lancer les tests du projet, comment reconnaître un test, et quelles étapes la CI ajoute. Celui d'aujourd'hui déclare les tests absents. Le proposé a deux commandes de tests : `npx vitest run`, à la fin de chaque tour de travail de l'agent, avant chaque push et en CI ; et `npx vitest run <fichier>`, qui rejoue le test d'un correctif sur le commit d'avant, pour prouver qu'il y échouait. Il ajoute une étape lente, le test de fumée (`npm run test:fumee`), que lancent la vérification complète du socle et la CI, mais pas la vérification rapide de fin de tour. Il ajoute à la CI Node 22, l'installation des dépendances (`npm ci`), puis Chromium avec ses bibliothèques. La mutation (des défauts injectés exprès dans le code pour éprouver les tests) reste absente ; les règles qui reconnaissent un test et son assertion ne changent pas.

Cette première relance n'a rien posé : elle n'a changé qu'une ligne du verrou du moteur, que l'agent a remise à son état commité. La relance demandée ici est donc la seule qui change quelque chose, avec cette seule demande. La ligne en question cite un adaptateur Python que l'installeur avait posé à tort à la mise à jour du 30 novembre, le jeu n'ayant pas de Python, et que l'agent a retiré sur ta consigne ; le verrou le citait encore. La relance avec l'adaptateur nommé n'en pose aucun.

Les trois empreintes ci-dessous sont celles des fichiers tels que la relance les posera, mesurées sur deux copies jetables du dépôt, hors du dépôt, dont l'adaptateur était retiré.

## Éléments cités

- T-0004@891c2b8a — la tâche qui change l'adaptateur en une fois, par l'installeur relancé et une demande
- B-0018@1ee7b622 — le besoin : l'adaptateur suit les tests, avec vitest, la régression rejouée et le test de fumée en CI
- D-0006@2d6a7231 — ta décision du 30 novembre : le test de fumée en CI, en étape lente, et l'adaptateur changé en une fois
- B-0015@1e710c15 — la mutation par Stryker, gardée en réserve : la mutation reste absente de l'adaptateur
- C-0007@028bcd81 — ta consigne : retirer l'adaptateur Python que l'installeur pose à tort, à chaque relance
- .socle/adapter.toml sha256:d74eb85c1dcda551a8163a8d790034fa9679f489f2e64b29741bfeae8ebfbc2a
- .github/workflows/socle.yml sha256:199a1e9fba5a610ce72f06e74d39b40843cb04c04f68b181d2658168dbbd3e65
- .socle/engine.lock sha256:cff922c4f7a06f305b084e4bf07ad3276786dd74475a56d1472b6d10025089f6

## Où regarder

- L'adaptateur proposé, que la relance posera octet pour octet : https://github.com/theodubus/turtle_survival/blob/93ae4a30f8ea5de8e8b578358c2440bd3eafb46c/docs/adaptateur-propose.toml — vérifier les deux commandes de tests, les trois étapes de CI (`ci_setup`), l'étape `fumee` sans `fast` (lente), et la mutation absente.
- L'adaptateur actuel, à supprimer sur la branche de travail : https://github.com/theodubus/turtle_survival/blob/ccr-7a04459e-udq30d/.socle/adapter.toml — menu « … » en haut à droite du fichier, « Delete file », puis commiter directement sur cette branche.
- Les deux tests : https://github.com/theodubus/turtle_survival/blob/93ae4a30f8ea5de8e8b578358c2440bd3eafb46c/tests/chargement.test.js (le jeu chargé sous jsdom, dix images du menu sans erreur) et https://github.com/theodubus/turtle_survival/blob/93ae4a30f8ea5de8e8b578358c2440bd3eafb46c/tests/fumee.spec.js (Play cliqué, cinq secondes de partie, aucune erreur de la console).
- Le changement du workflow de CI, inséré après l'étape « Suite du projet » ; les deux dernières étapes ne tournent que si `package.json` existe, ce qui est le cas :

```yaml
      - uses: actions/setup-node@v5
        with:
          node-version: 22
      - name: Dépendances
        if: hashFiles('package.json') != ''
        run: npm ci
      - name: Chromium pour le test de fumée
        if: hashFiles('package.json') != ''
        run: npx playwright install --with-deps chromium
```

- Le changement du verrou, dans sa liste des fichiers protégés posés par l'installeur : la ligne de `.socle/adapters/python.toml` retirée, celles de `.github/workflows/socle.yml` et de `.socle/adapter.toml` ajoutées, chacune avec l'empreinte ci-dessus.

## Options

- **Supprimer, puis relancer** (recommandé) : un commit de ta part sur GitHub, une minute. Risque : entre ta suppression et le commit de l'agent, la CI de la branche échoue, faute d'adaptateur. Réversible avant la fusion : un « Revert » de ton commit sur GitHub remet l'ancien adaptateur ; l'agent ne peut pas le remettre, le fichier étant protégé.
- **Garder l'adaptateur actuel** : aucun effort. Les tests ne tournent qu'à la main, par npm ; ni la fin de tour, ni la CI, ni le rejeu d'un correctif ne les lancent. Réversible à tout moment, par une demande nouvelle.

## Conséquences

- Si tu valides : supprime d'abord le fichier, puis réponds dans la conversation de la session. L'agent vérifie que ta suppression est sur la branche (sinon il ne lance rien et te le dit), relance l'installeur une fois, vérifie les trois empreintes, retire `docs/adaptateur-propose.toml`, devenu l'adaptateur, lance la vérification complète, commite et pousse. La CI de GitHub installe Node, les dépendances et Chromium, puis lance vitest et le test de fumée ; le lot se clôt, et l'agent fusionne la pull request quand elle est verte. La fusion porte sur la branche par défaut les tests, l'adaptateur et la documentation ; le jeu publié ne change pas, aucun de ses fichiers n'étant touché, et ses dépendances de développement ne sont jamais chargées par le navigateur.
- Si une empreinte diffère, ou si la CI de GitHub n'installe pas Chromium : rien ne se fusionne ; l'agent pose une demande nouvelle, qui dit l'écart et le correctif (un fichier protégé de plus à approuver), et la branche reste sans adaptateur jusque-là, sauf si tu annules ta suppression.
- Si tu refuses : l'adaptateur reste tel quel (si tu l'as déjà supprimé, un « Revert » le remet), `docs/adaptateur-propose.toml` est retiré, T-0004 et le besoin restent ouverts, et le lot se clôt sans eux.
- Sans réponse : la pull request de la branche reste ouverte et non fusionnée ; l'agent ne touche pas à l'adaptateur.

## Recommandation

Supprimer, puis relancer. Vérifié, sur deux copies jetables dont l'adaptateur était retiré : la relance pose l'adaptateur proposé octet pour octet, et les deux relances donnent les trois mêmes empreintes ; la vérification rapide y lance vitest et passe ; la vérification complète y lance aussi le test de fumée et passe ; seul le contrôle des fichiers protégés échoue, en attente de cette validation. `npx playwright install --with-deps chromium` passe en sept secondes dans une session cloud. Supposé : la CI de GitHub installe Chromium et ses bibliothèques de même ; cela ne se vérifie que sur GitHub, après le commit.

## Réponses possibles

- `valider` — tu as supprimé `.socle/adapter.toml` sur la branche ; l'agent relance l'installeur une fois, et commite les trois fichiers aux empreintes citées.
- `refuser` — l'adaptateur reste tel quel ; les tests ne tournent qu'à la main.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
