<!-- socle: couche=backlog zone=publique -->
# T-0075 — 13, la boule à pics de Dark Bowser qui roule dans les huit directions : les quatre diagonales créées depuis celles du classique, recolorées

> statut : bloqué · origine : D-0157 · besoin : B-0028 · lu : backlog@f8e5cfcb

L'humain, sur 13 (D-0157) : « tu saurais la faire dans toutes les directions ? (En te servant des frames bowser classique si ça t'aide) ». La planche 9 a la boule dans quatre
directions (`g19a`, trois frames chacune) ; le classique l'a dans les huit (`b073_01` à `b073_04`, à l'envers dans les directions opposées, 14 de la planche 11).
À créer : les quatre diagonales, depuis `b073_02` et `b073_04`, aux couleurs que les quatre autres, communes aux deux planches, donnent.

Fait (J-2026-12-23-W, `boule.py`). La nouvelle boule attend D-0158, pour un test, dans `sources/apercus/dark-bowser/a-valider/`. Validée : elle prend la place de l'ancienne, le test change comme la demande le dit, `apercus.py` refait la page.

## Fait quand

- [x] 13 montre la boule dans les huit directions, les quatre de la planche inchangées au pixel ; un test le montre
- [ ] l'humain l'a vu et dit s'il le garde
