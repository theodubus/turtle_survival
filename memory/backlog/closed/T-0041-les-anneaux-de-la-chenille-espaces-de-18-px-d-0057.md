<!-- socle: couche=backlog zone=publique -->
# T-0041 — Les anneaux de la chenille espacés de 18 px (D-0057)

> statut : fait · origine : J-2026-12-03-I · besoin : B-0028 · lu : backlog@5360fa77 · ref : ce commit

L'humain choisit l'écart de 18 pixels entre les anneaux (17, 35, 53, 71
derrière l'appui de la tête), celui des GIF de profil, au lieu des 13 que
retenait ADR-0006@b0a7f409. Une valeur de `settings.js`, et une décision qui
remplace ADR-0006, une décision poussée ne se réécrivant pas.

## Fait quand

- [x] `entities.wiggler.ecarts` vaut 17, 35, 53, 71, et un test le lit
- [x] une décision nouvelle dit l'assemblage avec cet écart, et ADR-0006 est remplacée
