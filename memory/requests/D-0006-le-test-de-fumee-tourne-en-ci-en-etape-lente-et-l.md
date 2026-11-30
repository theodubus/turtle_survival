<!-- socle: couche=demandes zone=publique -->
# D-0006 — Le test de fumée tourne en CI, en étape lente, et l'adaptateur change en une seule fois

> date : 2026-11-30 · forme : séance

## Question posée

Question d'intention du test de fumée : où doit-il tourner, et que doit-il vérifier ?
- Seulement en session, il ne garde rien dans la durée.
- En CI, il ajoute Playwright aux dépendances de développement et Chromium à la CI. Ça passe par l'adaptateur, donc par l'installeur relancé et une demande que tu valides.
Ma recommandation : en CI. Il chargerait le jeu, cliquerait sur Play, jouerait cinq secondes et échouerait sur toute erreur de la console. Mener la partie jusqu'à l'écran de fin demanderait de forcer la mort de la tortue.
