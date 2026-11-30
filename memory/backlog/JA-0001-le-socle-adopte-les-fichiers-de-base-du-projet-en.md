<!-- socle: couche=backlog zone=publique -->
# JA-0001 — Le socle adopté : les fichiers de base du projet en place

> statut : ouvert · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · après : D-0001

Le premier des quatre jalons que l'humain a demandés (J-2026-11-30-B) :
adopter le socle, et poser les fichiers de base qui manquent au projet et
dont le travail aura besoin : les premiers tests, des skills du projet, un
package.json si besoin, et tout autre fichier de base utile.

Le point de départ, mesuré à l'installation : ni test, ni lanceur de tests,
ni manifeste, ni outillage JavaScript ; l'adaptateur déclare absentes les
capacités `tests`, `regression` et `mutation`. Le choix d'un lanceur revient
à l'humain, et l'adaptateur, protégé, ne change qu'avec sa validation. Les
modules du jeu touchent le DOM dès leur chargement : les tester demande soit
un DOM simulé, soit d'isoler la logique pure.

Il attend les réponses aux questions de départ (D-0001). Ses besoins se
posent avec l'humain.
