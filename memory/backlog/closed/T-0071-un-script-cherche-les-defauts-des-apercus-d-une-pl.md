<!-- socle: couche=backlog zone=publique -->
# T-0071 — Un script cherche les défauts des aperçus d'une planche, sur toutes les cases, avant que l'humain les voie

> statut : fait · origine : D-0141 · besoin : B-0028 · lu : backlog@3216b875 · ref : J-2026-12-22-AO

La troisième idée de la revue de cap (J-2026-12-22-AK), que l'humain valide sous
une condition (D-0141) : « c'est faisable l'identification automatique de defauts ?
Si oui alors je valide ». La réponse lui est due d'abord, avec ce que le script
trouve et ce qu'il ne peut pas voir.

Supposé, à vérifier : faisable pour ce qui se mesure d'une image à la suivante,
déjà mesuré au coup par coup sur la planche 11 (J-2026-12-22-V, J-2026-12-22-AA) :
un personnage décentré, des pieds qui glissent, un saut brusque, une direction plus
rapide que les autres. Pas pour ce qui se juge à l'œil : des dents mal faites, un
dessin peu naturel. L'essai qui tranche : le lancer sur les versions d'aperçus de la
planche 11 que l'humain avait refusées (l'historique de `apercus.py`, D-0107 à
D-0138), et compter ce qu'il y retrouve et ses fausses alertes sur les versions
validées.

## Fait quand

- [x] sur des versions refusées et validées de la planche 11, le compte des défauts retrouvés, manqués et des fausses alertes est au journal, et l'humain a la réponse : faisable ou non, et pour quels défauts
- [x] si c'est faisable, le script du dépôt passe sur toutes les cases des aperçus de la planche 9 et liste les cas suspects ; un test le montre sur un défaut fabriqué
