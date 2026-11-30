<!-- socle: couche=demandes zone=publique -->
# D-0005 — Charger le jeu sous jsdom par deux bouchons, le jeu chargé par game.js

> date : 2026-11-30 · forme : séance

## Question posée

Choisir comment charger le jeu sous jsdom, le code contredisant la décision sur les tests sur deux points (le DOM d'index.html ne suffit pas : FontFace et getContext('2d') manquent à jsdom ; un module ne se charge pas seul, les modules s'important en boucle) :
- A. Deux bouchons dans le fichier de préparation des tests, sans dépendance de plus. Chaque test charge le jeu par game.js. C'est ma recommandation, et la sonde l'a déjà fait tourner.
- B. Une dépendance de développement pour le contexte 2D (un faux canvas, ou un vrai via @napi-rs/canvas), plus le bouchon FontFace. La contrainte de passer par game.js reste.
- C. Séparer d'abord la logique des effets au chargement. Ça touche le code du jeu ; ta décision envoie déjà ce genre de séparation au backlog, hors de ce jalon.
