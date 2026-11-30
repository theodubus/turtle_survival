<!-- socle: couche=backlog zone=publique -->
# B-0022 — Le socle du projet est mis à jour avec les correctifs de ses défauts relevés ici, avant le prochain lot

> statut : fait · origine : J-2026-11-30-X · lu : backlog@664a26b2 · ref : J-2026-11-30-AB

L'humain veut, avant le prochain lot, une mise à jour du socle qui
corrige ses défauts relevés dans ce projet (J-2026-11-30-X) : B-0019 (un
adaptateur Python posé à tort), B-0020 (le lecteur de tests et les
fixtures de Playwright) et B-0021 (le remplacement d'un adaptateur
adapté). Ces correctifs se préparent dans le dépôt public du socle.

Bloqué : jusqu'à ce que l'humain dise la mise à jour prête et la demande.
Elle se fait alors comme celle du 30 novembre (J-2026-11-30-I) : le dépôt
du socle cloné hors du dépôt, l'installeur relancé sur une branche de
travail, chaque fichier protégé changé cité avec son empreinte dans une
demande. Elle ferme ensuite B-0019, B-0020 et B-0021 si leurs critères
tiennent ; le test de fumée peut alors reprendre la forme habituelle de
Playwright (B-0020).

## Satisfait quand

- [x] le socle du projet est à une version qui corrige B-0019, B-0020 et B-0021, installée et approuvée par l'humain, avant que le prochain lot commence
