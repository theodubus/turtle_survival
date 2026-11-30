<!-- socle: couche=backlog zone=publique -->
# B-0014 — Un test de fumée joue le jeu dans un navigateur sans écran et échoue sur toute erreur de la console

> statut : ouvert · origine : J-2026-11-30-C · lu : backlog@09598492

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

## Conception non tranchée

La question d'intention, posée à l'humain dans la conversation : où le
test tourne (en CI, ce qui ajoute Playwright aux dépendances de
développement et Chromium à la CI, ou seulement en session), et ce qu'il
vérifie (le chargement et quelques secondes de menu, ou une partie lancée
jusqu'à l'écran de fin). Sa réponse se consigne en séance, puis la
spécification et le code se font dans le même lot.

## Satisfait quand

- [ ] un test lance le jeu dans un navigateur sans écran, le fait tourner, et échoue si la console affiche une erreur
- [ ] il tourne là où l'humain l'a choisi, et il a échoué au moins une fois sur une erreur injectée
