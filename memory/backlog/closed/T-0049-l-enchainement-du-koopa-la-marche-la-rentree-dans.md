<!-- socle: couche=backlog zone=publique -->
# T-0049 — L'enchaînement du koopa : la marche, la rentrée dans la carapace, la carapace qui tourne

> statut : fait · origine : J-2026-12-03-AL · besoin : B-0028 · lu : backlog@b0020b08 · après : T-0047, T-0048 · ref : J-2026-12-03-AO

Ce que l'humain veut (D-0076@3cab9ef6) : « une animation avec la suite
marche, rentre et tourne ». Un aperçu en mouvement enchaîne la marche du
koopa (T-0047), sa rentrée dans la carapace et la carapace qui tourne
(T-0048), le koopa au même point d'une phase à l'autre, ce que le cadre
commun et l'appui donnent (ADR-0004@b5a4e860). L'aperçu et le script qui
le refait depuis les frames de l'outil se gardent dans
le dossier `koopa` sous `sources/apercus/`, comme ceux du magikoopa.

## Fait quand

- [x] un test montre que la marche, la rentrée et la carapace qui tourne sont dans un même cadre, l'appui au même point, pour qu'elles s'enchaînent sans saut
- [x] l'humain a vu l'enchaînement en mouvement et l'a gardé, ou ce qu'il a demandé de changer est fait et revu
- [x] l'aperçu validé et le script qui le refait depuis les frames de l'outil sont dans le dossier `koopa` sous `sources/apercus/`
