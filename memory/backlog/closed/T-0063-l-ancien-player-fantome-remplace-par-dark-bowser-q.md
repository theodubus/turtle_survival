<!-- socle: couche=backlog zone=publique -->
# T-0063 — L'ancien player_fantome remplacé par Dark Bowser qui flotte, extrait par la recette de la planche 9 (D-0101)

> statut : fait · origine : J-2026-12-05-A · besoin : B-0028 · lu : backlog@5357e444 · ref : ce commit

L'humain remplace l'ancien `player_fantome` (D-0101) : agrandi 2,5 fois
et lissé, avec un halo vert, `d` et `g` décalés et `d_3`, `d_4` rognés
(J-2026-12-04-AF). La recette `sources/planches/dark-bowser.json` le
refait par l'outil (ADR-0002@033b2f58), à l'échelle de la planche :
32 frames de 78 × 76, huit directions de quatre. Le jeu ne charge pas
`player_fantome` (J-2026-12-02-AP) : rien ne change en partie. La
galerie, qui montre chaque animation de `assets/`, se refait.

## Fait quand

- [x] `assets/player_fantome/` tient les 32 frames de la recette, et elles seules ; un test montre que la recette les redonne à l'octet
- [x] la galerie refaite (`python3 outils/galerie.py`) montre le nouveau `player_fantome`, et son test passe
