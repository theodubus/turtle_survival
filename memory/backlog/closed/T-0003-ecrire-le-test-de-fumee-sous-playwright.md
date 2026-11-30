<!-- socle: couche=backlog zone=publique -->
# T-0003 — Écrire le test de fumée sous Playwright

> statut : fait · origine : J-2026-11-30-D · besoin : B-0014 · lu : backlog@6c497773 · après : T-0002 · ref : ce commit

Un commit : Playwright en dépendance de développement, un script npm qui
lance le test de fumée, et le test. Il sert les fichiers du dépôt sans
serveur, en interceptant les requêtes du navigateur, charge le jeu dans
Chromium sans écran, clique sur Play, laisse jouer cinq secondes, et échoue
sur toute erreur de la console ou de la page (D-0006@2d6a7231). Il ne fait
pas partie de `npm test` : vitest ne le lance pas. Sa place en CI vient de
T-0004.

## Fait quand

- [x] le script npm du test de fumée passe sur le jeu tel qu'il est
- [x] il échoue quand une erreur est injectée dans la boucle de jeu, puis passe une fois l'erreur retirée
- [x] `npm test` ne le lance pas
