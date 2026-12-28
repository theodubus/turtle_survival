<!-- socle: couche=backlog zone=publique -->
# T-0125 — La lance d'eau de Mario se joue par son nom, calculée à chaque instant comme le feu

> statut : fait · origine : J-2026-12-28-AH · besoin : B-0028 · après : T-0115 · lu : backlog@96833391 · ref : J-2026-12-28-AN

L'humain garde la lance (D-0200@735d12c3), et une animation gardée se joue par son nom (C-0024@42c57b2b). Elle n'a pas d'images : `jets.py`, sur `proto/mario`, la calcule à chaque instant, comme `flammes.js` le feu (ADR-0010). Son code passe dans le jeu, avec son test ; ce que le jeu en fera se décide après (C-0023@cd2e5885).

## Fait quand

- [x] la lance se dessine par son nom, dans les huit directions, à la portée et à l'angle demandés, et un test la compare à `jets.py`
