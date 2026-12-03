<!-- socle: couche=backlog zone=publique -->
# T-0043 — Les attaques du magikoopa, au feu et aux formes magiques, composées des frames existantes des planches 3 et 6

> statut : fait · origine : J-2026-12-03-K · besoin : B-0028 · lu : backlog@b0020b08 · ref : J-2026-12-03-AJ

Ce que l'humain veut (D-0058) : le magikoopa « qui attaque (une version
feu et une version formes magiques) », et, faute des huit directions,
« faire dans un premier temps avec les frames existantes et si c'est bien
je te demanderai de créer les frames manquantes pour faire toutes les
directions ». Les frames existantes (J-2026-12-03-K) : la planche 6,
`sources/planches/magikoopa-mob.png`, de trois quarts face vers la droite
(`bd`) ; la planche 3, de profil vers la gauche (`g`) ; le jeu retourne
l'image pour `bg` et `d` (ADR-0004). L'ordre des frames de chaque
attaque est une lecture de l'agent, que l'humain valide ou corrige. Les
projectiles : `boule_de_feu` (planche 6, rangée 13, 10 frames) et
`formes_magiques` (rangée 11, 24 frames). Les deux directions d'une
attaque n'ont pas le même nombre de frames, et l'outil partage les
frames d'une animation en parts égales entre ses directions : leur
stockage se décide à la validation. Les frames des autres directions, si
l'humain les demande ensuite, sont une tâche à part.

Le stockage validé (ADR-0008@2fdf3b74) : la baguette étant toujours dans
la main droite (D-0067), `bd` est créée, et l'attaque de la planche 6 est
stockée en `bg`, retournée par l'outil ; le test le montre, avec `g` de la
planche 3 et les deux projectiles.

## Fait quand

- [x] un test montre que la recette donne l'attaque au feu et l'attaque aux formes magiques en `bd` et en `g`, avec le nombre de frames validé, de la taille du cadre `magikoopa`, et les deux projectiles
- [x] l'humain a vu les attaques en mouvement, avec leurs projectiles, et dit lesquelles garder, ou ce qu'il a demandé de changer est fait et revu
- [x] les frames validées sont dans `assets/`, et un test montre que la recette les redonne à l'octet
