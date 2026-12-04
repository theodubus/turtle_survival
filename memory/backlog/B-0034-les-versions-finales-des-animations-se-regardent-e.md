<!-- socle: couche=backlog zone=publique -->
# B-0034 — Les versions finales des animations se regardent en un seul endroit propre, qu'une page intègre

> statut : ouvert · origine : J-2026-12-04-A · lu : backlog@5ffbdb9a

Ce que l'humain demande (D-0082) : « tel que c'est stocké, les gifs sont
mis en bazar dans des dossiers par animation, mélangeant les versions
intermédiaires et finale, possible d'avoir un endroit clean avec toutes
les versions finales ? Et potentiellement un markdown ou autre qui les
intègre ou je puisse les visualiser facilement ».

Constats : les aperçus des planches (B-0028) sont sous
`sources/apercus/<personnage>/`, numérotés dans l'ordre où ils ont été
faits, les versions intermédiaires (`-v2` à `-v10`) à côté des finales ;
42 Mo en tout, 59 fichiers pour le seul magikoopa. Seules les frames que
l'humain a validées sont dans `assets/`, un dossier par animation.

La conception n'est pas tranchée : la question d'intention est posée à
l'humain (J-2026-12-04-A) — d'où viennent les versions finales (des
frames de `assets/`, refaites par un script, ou un choix parmi les
aperçus), où elles vont, quelle page les montre, et ce que deviennent les
aperçus intermédiaires. Sa réponse écrit la spécification ici, avant le
code.

## Satisfait quand

- [ ] chaque animation validée de la bibliothèque a sa version finale, en mouvement, dans un seul endroit qui ne contient qu'elles
- [ ] une page de ce dépôt les montre toutes, rangées par personnage, lisible sur GitHub sans rien installer
- [ ] une animation validée plus tard y entre sans qu'on ait à y penser, ou un contrôle dit qu'elle manque
