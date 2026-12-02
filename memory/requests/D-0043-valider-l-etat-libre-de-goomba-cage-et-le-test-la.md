<!-- socle: couche=demandes zone=publique -->
# D-0043 — Valider l'état libre de goomba_cage, et le test « la recette des goombas donne la marche en huit directions et la cage qui se casse » qui passe de 42 à 56 frames de cage ?

> date : 2026-12-02 · forme : séance

## Question posée

- Valider l'état `libre` (premier GIF). Si tu valides, ses 14 frames vont dans `assets/goomba_cage/`, sous le nom `libre` ou celui que tu choisis.
- Autoriser le changement d'un test. Le test « la recette des goombas donne la marche en huit directions et la cage qui se casse », dans `tests/planches.test.js`, vérifie qu'il y a 42 frames de cage. Avec l'état `libre`, il en faut 56 : la ligne `expect(cage).toHaveLength(42)` deviendrait `toHaveLength(56)`. J'ajouterais aussi un test qui vérifie que les goombas libres tombent sur ceux de la cage fermée. Le règlement du projet m'interdit de changer seul une valeur attendue par un test. Sans ton accord, l'état `libre` n'entre pas dans le jeu.
- Me dire ce que tu penses de l'enchaînement. C'est un aperçu : rien n'entre dans le jeu.
