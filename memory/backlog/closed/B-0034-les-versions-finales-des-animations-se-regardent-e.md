<!-- socle: couche=backlog zone=publique -->
# B-0034 — Les versions finales des animations se regardent en un seul endroit propre, qu'une page intègre

> statut : fait · origine : J-2026-12-04-A · lu : backlog@5ffbdb9a · ref : ce commit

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

La question d'intention posée (J-2026-12-04-A), l'humain a validé la
forme recommandée : « Ok pour gallerie » (D-0085@65d953ab).

## Spécification

- **Où** : un dossier `galerie/` à la racine, qui ne contient que les
  versions finales : un GIF par animation de `assets/` (`<nom>.gif`), la
  page `galerie/README.md`, et `galerie/galerie.json`, le manifeste.
- **D'où** : des frames de `assets/`, qui ne reçoit que ce que l'humain a
  validé, jamais des aperçus. Un script, `outils/galerie.py` (Python et
  Pillow, comme les scripts d'aperçus), refait tout le dossier.
- **Chaque GIF** : une animation à directions en rosace, la direction
  que le jeu retourne montrée retournée et dite ; une animation à états,
  ses états côte à côte ; une animation simple, seule. Les petites frames
  agrandies d'un facteur entier, les grandes réduites ; le rythme de la
  galerie, 100 ms par frame, sauf celui des aperçus validés quand il en
  diffère, ou celui du jeu quand il le fixe ; une direction n'est montrée
  retournée que si une décision dit que le jeu la retourne.
- **La page** : toutes les animations de `assets/`, y compris celles
  d'origine du jeu (la tortue, les ennemis, la nourriture), rangées par
  personnage, chacune son nom, ses directions ou ses états et leurs
  frames, son GIF ; puis les images fixes de `assets/`.
- **À jour** : le manifeste garde l'empreinte des frames de chaque
  animation ; un test la recalcule sur `assets/` et échoue sur une
  animation absente, en trop, ou changée depuis son GIF, en disant de
  relancer le script.
- **Les aperçus** de `sources/apercus/` restent tels quels, comme
  brouillons : « on garde de côté comme ça les anciens appercus »
  (D-0087).

## Satisfait quand

- [x] chaque animation validée de la bibliothèque a sa version finale, en mouvement, dans un seul endroit qui ne contient qu'elles
- [x] une page de ce dépôt les montre toutes, rangées par personnage, lisible sur GitHub sans rien installer
- [x] une animation validée plus tard y entre sans qu'on ait à y penser, ou un contrôle dit qu'elle manque
