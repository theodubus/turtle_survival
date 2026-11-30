<!-- socle: couche=backlog zone=publique -->
# B-0014 — Un test de fumée joue le jeu dans un navigateur sans écran et échoue sur toute erreur de la console

> statut : fait · origine : J-2026-11-30-C · lu : backlog@09598492 · après : D-0013 · ref : ce commit

Les tests sous jsdom ne disent pas si la partie se joue : jsdom n'a ni
moteur de rendu ni contexte 2D. L'agent ne voit pas non plus le jeu
tourner : le serveur local du README lui a été refusé par le classifieur de
permissions de la session cloud. Un test de fumée dans un navigateur sans
écran (Playwright et Chromium sont installés dans les sessions cloud) le
comblerait : il sert le jeu, le charge, le fait tourner quelques secondes,
et échoue sur toute erreur de la console.

Avant l'installation du socle, un essai l'a montré faisable sans serveur :
Playwright servait les fichiers du dépôt en interceptant les requêtes du
navigateur, cliquait sur Play, et menait la partie jusqu'à l'écran de fin.

## Spécification

Tranchée par l'humain sur sa question d'intention (D-0006@2d6a7231) :

- il tourne en CI, en étape lente, hors de `verify --fast` ;
- il charge le jeu, clique sur Play, joue cinq secondes, et échoue sur
  toute erreur de la console ;
- Playwright entre aux dépendances de développement, Chromium à la CI ;
- sa place dans la CI vient du changement de l'adaptateur, fait en une
  fois avec celui des tests (B-0018).

Le test s'écrit dans T-0003.

## Satisfait quand

- [x] un test charge le jeu dans Chromium sans écran, clique sur Play, joue cinq secondes, et échoue si la console affiche une erreur
- [x] il tourne en CI, hors de `verify --fast`, et il a échoué au moins une fois sur une erreur injectée
