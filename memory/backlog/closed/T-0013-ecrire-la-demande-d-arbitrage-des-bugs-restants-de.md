<!-- socle: couche=backlog zone=publique -->
# T-0013 — Écrire la demande d'arbitrage des bugs restants de JA-0002 : comportement montré, avis, questions de conception, regroupements

> statut : fait · origine : J-2026-12-02-F · besoin : B-0024 · lu : backlog@4edea5e7 · ref : ce commit

Une demande (skill `socle-request`), commitée et poussée, son lien donné à
l'humain ; rien n'est corrigé. Pour chaque bug restant, comme pour B-0001 et
B-0003 (J-2026-12-02-A, J-2026-12-02-E) : son comportement mesuré dans le
jeu, dans Chromium sans écran (Playwright : les fichiers du dépôt servis
comme dans `tests/fumee.spec.js`, l'état lu par un `import()` des modules
dans `page.evaluate`, une vidéo par `recordVideo` quand elle aide) ou par
vitest quand le jeu ne montre rien ; la cause lue dans le code ; l'avis de
l'agent, vrai bug ou choix voulu (un décalage pour la perspective, par
exemple), avec sa confiance ; ses questions de conception et sa
recommandation. Les vidéos et les captures se donnent dans la conversation.
La demande propose les regroupements de corrections, et nomme la réponse
par bug ; `valider` y vaut toutes les recommandations.

## Fait quand

- [x] la demande est poussée et son lien donné : pour chacun de B-0002, B-0004 à B-0012, le comportement mesuré ou vu, l'avis de l'agent avec sa confiance, ses questions de conception et sa recommandation ; la question de conception de B-0003 ; les regroupements proposés
- [x] la réponse de l'humain est consignée mot pour mot, et au journal
