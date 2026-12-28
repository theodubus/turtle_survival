<!-- socle: couche=backlog zone=publique -->
# T-0115 — La page de Mario se vide une fois le crachat complété validé

> statut : fait · origine : J-2026-12-28-T · besoin : B-0028 · après : T-0109, T-0116 · lu : backlog@18850e9a · ref : J-2026-12-28-AM

L'humain a validé la page de Mario hors 31, et garde ses aperçus dessus pour le moment (D-0199@3cdd3019). 31 validé à son tour, la page se vide : les aperçus passent dans `explications.md`, à côté (C-0022@803b3c10), et le test de la page change comme D-0196@7dc09e32 le permet. S'il le demande plus tôt, elle se vide plus tôt.

31 est validé, et l'humain garde aussi la lance, 38 (D-0200@735d12c3) ; les duels, 39 et 40, attendent T-0124.

La page complétée est sur `proto/mario`, dont n'entre alors que ce que l'humain garde, copié et non fusionné (J-2026-12-28-AE), avec `crache.py` et la planche de Mario et Luigi ; `recette.py` cesse de l'écarter. Ce que `verifier.py` vérifie encore seul va dans les tests (C-0027@c16fd42a).

## Fait quand

- [x] la page de Mario ne montre plus d'aperçu validé, et renvoie à `explications.md`, où ils sont tous
- [x] 31, validé, se joue par son nom depuis `assets/`
