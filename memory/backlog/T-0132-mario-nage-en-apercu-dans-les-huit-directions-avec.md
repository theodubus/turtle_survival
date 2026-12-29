<!-- socle: couche=backlog zone=publique -->
# T-0132 — Mario nage en aperçu, dans les huit directions, avec sa nage de la planche

> statut : ouvert · origine : J-2026-12-29-E · besoin : B-0051 · après : T-0131 · lu : backlog@a7c84806

Sa nage est l'animation `court` d'`assets/mario`, dans les huit directions (D-0208@110588a4) : aucune pose à créer. La montrer dans l'eau de T-0131, au rythme qu'il a validé, l'eau autour de lui comme autour de Bowser. Il entre par un saut (`saute`) et sort de même.

Son nom trompe. Le changer en `nage`, comme chez Bowser, touche `assets/mario`, la recette, l'aperçu 03, la galerie et trois tests de `tests/mario.test.js`, dont deux valeurs attendues : seulement si l'humain le veut, la question posée dans la conversation.

Même page et mêmes règles que T-0131.

## Fait quand

- [ ] l'aperçu montre Mario qui entre dans l'eau, y nage et en sort, dans les huit directions
- [ ] un script du dépôt le refait depuis `assets/mario`
- [ ] l'humain l'a validé
