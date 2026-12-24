<!-- socle: couche=backlog zone=publique -->
# B-0043 — L'installeur pose une fenêtre de compactage dans les réglages de Claude Code sans le dire

> statut : fait · origine : J-2026-12-08-A · pour : socle · lu : backlog@5ad804fb · ref : ce commit

À une mise à jour du socle, l'installeur a ajouté au fichier `.claude/settings.json` du projet un bloc `modelSettings`, avec une fenêtre de compactage (`autoCompactWindow`) pour chaque modèle. Sa sortie n'en disait rien, seulement : « hooks de Claude Code déclarés dans .claude/settings.json ». Le bloc ne se voyait que dans le diff.

La cause, lue dans `installer.py` : `_settings` ne nomme que les fenêtres que le projet avait réglées lui-même et que l'installeur garde (`fenetres_de_compactage` ne rend que celles-là), jamais celles qu'il pose.

**Attendu** : une ligne qui dit la fenêtre posée, et pour quels modèles, comme celle qui dit la fenêtre gardée.

**Ce que ça coûte** : un réglage d'un fichier protégé, que l'humain doit approuver, change sans que l'installeur l'annonce ; il faut lire le diff pour le savoir.

Vu avec le socle 0.2.0, le 8 décembre 2026 ; le code relu en 0.5.0 est le même.

## Satisfait quand

- [x] l'humain a envoyé l'issue
