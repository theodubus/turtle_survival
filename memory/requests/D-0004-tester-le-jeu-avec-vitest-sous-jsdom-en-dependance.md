<!-- socle: couche=demandes zone=publique -->
# D-0004 — Tester le jeu avec vitest sous jsdom, en dépendances de développement seulement

> date : 2026-11-30 · forme : séance

## Décision donnée

a. Les tests. Ma décision sur la manière de tester, à consigner comme une décision prise en séance, ce texte pour source :
   - vitest, avec jsdom comme environnement, en dépendances de développement seulement : un package.json privé avec un script test, et son package-lock.json ; le jeu reste servi tel quel, sans étape de build ; node_modules/ ignoré par git ;
   - jsdom fournit le DOM que les modules touchent dès leur chargement : chaque test pose le DOM minimal que le module attend, repris de index.html, avant de l'importer ;
   - les premiers tests : chaque module se charge sous jsdom ; puis la logique de jeu qui ne dépend pas de l'affichage (les calculs, les collisions, les constantes et les formules que JA-0004 réglera). Un module trop lié au DOM pour se tester se signale ; sa séparation va au backlog, hors de ce jalon ;
   - pourquoi : c'est l'outillage de l'adaptateur JavaScript que le socle maintient (vitest, npm ci, Node 22). Les contrôles du socle sur les tests (la régression, la fonction modifiée nommée par un test) remarchent, sans adaptateur maison à entretenir. Sans lanceur, chaque commit devrait dispenser par Dispense-test chaque fonction exportée qu'il touche.
   Si le code contredit ce choix (un module que jsdom ne peut pas charger, par exemple), dis-le-moi avant d'aller plus loin.
