<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

B-0028 : les planches une à une (C-0014@ff8d2779) ; les 1 à 9 et la 11 faites, dans `assets/`.

L-0039 : Dark Bowser crache du feu depuis `assets/dark_bowser`, sur ses jambes et en flottant, en même temps que Bowser (T-0105, ADR-0013, J-2026-12-27-J). Fait et relu ; il attend la réponse à D-0189, trois tests à changer. D'ici là, la CI de sa pull request est rouge sur `tests.attendus`, et sur rien d'autre.

Les planches 12 et 10 sont montrées (J-2026-12-27-E) : `sources/apercus/dark-bowser-gestes/README.md`, seize gestes de combat de Dark Bowser ; `sources/apercus/mario/README.md`, cinquante-quatre aperçus de Mario. Elles attendent que l'humain dise quoi garder (T-0104).

La revue de cap (J-2026-12-27-I) a trois suggestions, que l'humain retient ou écarte : ne pas écrire en test ce qu'un aperçu pas encore validé montre ; ne fusionner que les GIF validés ; demander si l'étape des animations finit après les planches 12 et 10.

Les animations d'abord ; ni ennemis ni question d'usage avant la fin (C-0023@cd2e5885).

## Prochaines étapes

1. S'il valide D-0189 : clore T-0105 et L-0039, et fusionner. S'il refuse : retirer les deux animations.
2. L'extraction de ce que l'humain garde de la 12 et de la 10 (T-0104).
3. S'il valide D-0188 : vider les pages des aperçus validés, la planche 9 et les flammes, et changer les quatre tests qu'elle nomme.
4. Ce qu'il retient de la revue de cap.
