<!-- socle: couche=backlog zone=publique -->
# JA-0001 — Le socle adopté : les fichiers de base du projet en place

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · après : D-0001, B-0013, B-0014, B-0016, B-0017, B-0018, B-0022 · ref : J-2026-12-02-D

Le premier des quatre jalons que l'humain a demandés (J-2026-11-30-B) :
adopter le socle, et poser les fichiers de base qui manquent au projet et
dont le travail aura besoin : les premiers tests, des skills du projet, un
package.json si besoin, et tout autre fichier de base utile.

Le point de départ, mesuré à l'installation : ni test, ni lanceur de tests,
ni manifeste, ni outillage JavaScript ; l'adaptateur déclare absentes les
capacités `tests`, `regression` et `mutation`. Les modules du jeu touchent
le DOM dès leur chargement.

Son contenu, précisé par l'humain (J-2026-11-30-C) :

- les tests, sous vitest et jsdom (décision D-0004@46a000f1), le jeu
  chargé par deux bouchons et par `game.js` (D-0005@54791534) : B-0016,
  puis la logique de jeu testée, B-0017 ;
- la section propre au projet d'`AGENTS.md` : B-0013 ;
- le test de fumée dans un navigateur sans écran, en CI et en étape
  lente (D-0006@2d6a7231) : B-0014 ;
- l'adaptateur aligné sur les tests et le test de fumée, en un seul
  changement : B-0018 ;
- les skills : aucun d'avance, une procédure devenant un skill la deuxième
  fois qu'elle se refait ;
- hors du jalon, en réserve : la mutation par Stryker, B-0015.

Il attend aussi les réponses aux questions de départ (D-0001).
