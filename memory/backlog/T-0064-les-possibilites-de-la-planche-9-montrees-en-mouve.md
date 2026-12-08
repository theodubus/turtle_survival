<!-- socle: couche=backlog zone=publique -->
# T-0064 — Les possibilités de la planche 9 montrées en mouvement : un aperçu animé par groupe, fait par un script du dépôt

> statut : ouvert · origine : J-2026-12-05-A · besoin : B-0028 · lu : backlog@5357e444 · après : T-0065

L'humain, sur les vues de la planche 9 par groupes numérotés
(J-2026-12-04-AF) : « montré moi sous forme animée les differentes
possibilité qu'offre cette planche » (D-0101). Avant qu'il choisisse quoi
extraire (T-0062), chaque groupe se montre en mouvement : une recette
d'aperçu, `sources/apercus/dark-bowser/possibilites.json`, découpe chaque
rangée des groupes par l'outil (ADR-0002@033b2f58), hors de `assets/` ;
le script `sources/apercus/dark-bowser/apercus.py` en fait un GIF par
groupe, ses rangées côte à côte (à la suite pour les morceaux qui se
forment en particules), à côté de lui dans le
dépôt (C-0018@a033b804), comme les aperçus des planches d'avant. Le groupe
2, doublon exact du 1, n'en a pas. Le rythme est celui de l'aperçu, pas
celui du jeu.

## Fait quand

- [x] les cellules de la recette d'aperçu ne coupent aucun sprite, et chaque pixel des groupes tombe dans une seule ; un test le montre
- [x] les GIF, refaits par le script depuis la recette, sont commités à côté de lui : un par action, chacun une animation complète, du début à la fin, ses directions dedans, son titre vérifié frame par frame (C-0019, J-2026-12-05-C)
- [ ] l'humain a vu les aperçus en mouvement et dit qu'ils correspondent à leur titre
