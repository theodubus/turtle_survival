<!-- socle: couche=backlog zone=publique -->
# T-0032 — Les six rangées de goombas en feu de la planche 4 extraites, une animation par rangée

> statut : fait · origine : J-2026-12-02-BD · besoin : B-0028 · lu : backlog@b0020b08 · ref : ce commit

Ce que l'humain veut de la planche 4, `sources/planches/goomba-storm.png`
(D-0044) : « les goombas en feu », « une animation par ligne ». Les
rangées 5 à 10 de la planche (J-2026-12-02-BD), au pas de 42 pixels :
six animations, de 6 frames chacune, sauf la rangée 6, de 3. Une recette,
`sources/planches/goomba-storm.json`, les extrait par l'outil
(ADR-0002) ; chaque animation a son dossier, ses frames nommées `<n>.png`.

L'humain a voulu voir aussi la bouffée blanche, la rangée 11 (D-0046) :
elle entre dans la recette en septième animation, `bouffee`, de 6 frames.

Gardées toutes (D-0047) ; calées ensemble par les pieds du goomba dans
le cadre commun `goomba_feu`, pour s'enchaîner (ADR-0004), et versées.

## Fait quand

- [x] un test montre que la recette donne six animations de goombas en feu, de 6, 3, 6, 6, 6 et 6 frames, et un autre la bouffée, de 6 frames, nommées `<n>.png`, de même taille dans chaque animation
- [x] l'humain a vu les sept en mouvement et dit lesquelles garder, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/`, et un test montre que la recette les redonne à l'octet
