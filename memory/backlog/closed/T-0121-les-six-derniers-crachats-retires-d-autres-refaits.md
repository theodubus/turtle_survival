<!-- socle: couche=backlog zone=publique -->
# T-0121 — Les six derniers crachats retirés, d'autres refaits, plus classiques et aux teintes claires des trois premiers

> statut : fait · origine : J-2026-12-28-AF · besoin : B-0028 · lu : backlog@96833391 · ref : J-2026-12-28-AG

L'humain : « enlèves ces nouvelles variantes, j'en veux des plus classiques/moins foncé (comme les premières), refais en d'autres » (J-2026-12-28-AF). Les premières sont la lance, la rafale et la trombe : elles restent, avec leurs duels. Les six autres, éventail, vagues, vrille, boule géante, bulles et souffle, partent avec les leurs, et leur code.

Plus classiques : de vrais jets d'eau, comme la lance et la trombe, pas des formes. Moins foncé : les teintes claires de l'eau de la planche, sans les deux bleus sombres que `jets.py` avait ajoutés pour le souffle. Chacun se voit dans les huit directions et dans les deux duels, à un et à trois Mario, comme les premiers.

Où : `sources/apercus/mario/`, sur `proto/mario`. La table `CRACHATS` d'`apercus.py` fait la page, les titres et les numéros, qui se suivent (C-0021@ef0ae50d) ; `jets.py` a un crachat par fonction, `imposants.py` les huit directions, `face_a_bowser.py` les duels, `verifier.py` refait tout.

## Fait quand

- [x] la page n'a plus les six crachats ni leurs duels, et en montre d'autres, aux seules teintes de l'eau de la planche, dans les huit directions et dans les deux duels ; `verifier.py` passe
