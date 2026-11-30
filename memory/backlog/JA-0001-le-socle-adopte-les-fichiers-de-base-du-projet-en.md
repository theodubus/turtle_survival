<!-- socle: couche=backlog zone=publique -->
# JA-0001 — Le socle adopté : les fichiers de base du projet en place

> statut : ouvert · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · après : D-0001, B-0013, B-0014

Le premier des quatre jalons que l'humain a demandés (J-2026-11-30-B) :
adopter le socle, et poser les fichiers de base qui manquent au projet et
dont le travail aura besoin : les premiers tests, des skills du projet, un
package.json si besoin, et tout autre fichier de base utile.

Le point de départ, mesuré à l'installation : ni test, ni lanceur de tests,
ni manifeste, ni outillage JavaScript ; l'adaptateur déclare absentes les
capacités `tests`, `regression` et `mutation`. Les modules du jeu touchent
le DOM dès leur chargement.

Son contenu, précisé par l'humain (J-2026-11-30-C) :

- les tests, sous vitest et jsdom (décision D-0004@46a000f1), puis
  l'adaptateur aligné sur eux : leurs besoins attendent la réponse de
  l'humain à ce qu'une sonde a montré, le code contredisant la décision sur
  deux points (le journal, J-2026-11-30-C) ;
- la section propre au projet d'`AGENTS.md` : B-0013 ;
- le test de fumée dans un navigateur sans écran : B-0014, dont la
  conception attend sa question d'intention ;
- les skills : aucun d'avance, une procédure devenant un skill la deuxième
  fois qu'elle se refait ;
- hors du jalon, en réserve : la mutation par Stryker, B-0015.

Il attend aussi les réponses aux questions de départ (D-0001).
