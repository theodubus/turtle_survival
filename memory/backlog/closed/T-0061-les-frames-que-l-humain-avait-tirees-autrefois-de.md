<!-- socle: couche=backlog zone=publique -->
# T-0061 — Les frames que l'humain avait tirées autrefois de la planche 9 retrouvées et comparées à la même extraction refaite

> statut : fait · origine : J-2026-12-04-AE · besoin : B-0028 · lu : backlog@b0020b08 · ref : ce commit

Ce que l'humain demande (D-0100@e492b5dc), sur la planche 9,
`sources/planches/dark-bowser.png` (1745 × 5327, « Bosses (Overworld) -
Dark Bowser » de Bowser's Inside Story) : « Deja voir si j'avais
correctement extrait les frames a l'époque en faisant le meme extract et
en comparant ». Des assets du jeu d'origine, d'avant le socle, viennent
sans doute de cette planche : à identifier parmi ceux de `assets/` que
les planches traitées n'expliquent pas (`player`, `player_up`,
`player_death`, `player_fantome`, `enemy`, `enemy_green`, `fantome`,
`food`, `eat_food`, `boule`), par leurs pixels, pas par leur nom. Pour
chacun : retrouver ses cellules sur la planche, refaire l'extraction par
l'outil (ADR-0002@033b2f58), une recette à côté de la planche, et
comparer frame à frame (taille, calage, détourage, ordre, directions).
Rien ne change dans `assets/` sans l'accord de l'humain (C-0014@ff8d2779).

## Fait quand

- [x] un relevé au journal dit quels assets viennent de la planche 9, où sont leurs cellules, et ce que la comparaison frame à frame montre (identiques, ou chaque écart et sa cause)
- [x] si une recette les redonne, un test le montre ; sinon, le relevé dit pourquoi
- [x] l'humain a vu le relevé, avec les écarts en images, et dit quoi en faire
