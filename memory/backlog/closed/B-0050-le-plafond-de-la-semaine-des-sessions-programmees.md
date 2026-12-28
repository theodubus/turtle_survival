<!-- socle: couche=backlog zone=publique -->
# B-0050 — Le plafond de la semaine des sessions programmées est à 85 % dans la politique

> statut : fait · origine : J-2026-12-28-E · pour : humain · lu : backlog@49202089 · réserve : réglage de l'outillage, que l'humain seul peut écrire · trié : L-0040 · ref : D-0194

L'humain veut 85 % (D-0193, C-0031). L'agent s'y tient déjà par la consigne ; mais l'heure d'une session programmée se calcule sur la politique, qui n'a pas ce réglage et vaut donc 75 %. L'effet est petit : sans « auto », aucune session ne se programme (C-0030@6aa48cd0).

La politique ne s'écrit que par l'humain : ouvrir [l'éditeur de GitHub](https://github.com/theodubus/turtle_survival/edit/main/.socle/policy.toml), ajouter ces deux lignes à la toute fin du fichier, et enregistrer sur une branche nouvelle, dont il donne le nom à l'agent :

```toml
[handoff]
week_ceiling = 85
```

L'agent pose alors la demande qui approuve le fichier, consigne la réponse et fusionne la branche (skill `socle-request`, « Un fichier protégé que l'humain a commité lui-même »).

## Satisfait quand

- [x] `.socle/policy.toml` porte `week_ceiling = 85` sur la branche par défaut
