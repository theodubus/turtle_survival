<!-- socle: couche=backlog zone=publique -->
# T-0030 — Le groupe de goombas de face sans cage, extrait en état libre de la cage et calé sur elle

> statut : fait · origine : J-2026-12-02-AY · besoin : B-0028 · lu : backlog@b0020b08 · ref : ce commit

Ce que l'humain veut encore de la planche 1, `sources/planches/goombas.png`
(D-0042) : le groupe de goombas de face, sans cage, la rangée de 14 frames
juste au-dessus des cages (y 216 à 261, au pas de 82 pixels), « à aligner
donc sur les différentes versions avec les cages ». Pas la foule de profil
du bas de la planche.

Choix : le groupe devient un quatrième état, `libre`, de `goomba_cage`
(ADR-0003) ; sa cellule se pose de sorte que ses goombas tombent, frame par
frame, sur les goombas de la cage fermée, mesurés sur la planche. Les 42
frames de cage déjà validées restent identiques à l'octet.

Validé (D-0043), avec le test qui passe de 42 à 56 frames de cage ; les 14
frames `libre` sont versées dans `assets/goomba_cage/`.

## Fait quand

- [x] un test montre que la recette donne 56 frames de cage de même taille, nommées `fermee`, `tordue`, `cassee`, `libre`, et que les goombas de `libre_n` se superposent à ceux de `fermee_n`
- [x] les 42 frames de cage déjà versées sont identiques à l'octet après la nouvelle extraction
- [x] l'humain a vu l'état libre en mouvement à côté des trois autres et l'a validé, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/goomba_cage/`
