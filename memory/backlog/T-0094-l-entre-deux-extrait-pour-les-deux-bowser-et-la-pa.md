<!-- socle: couche=backlog zone=publique -->
# T-0094 — L'entre-deux extrait pour les deux Bowser, et la page des flammes refaite avec lui seul, sans que rien ne disparaisse ni ne se fige à la fin

> statut : ouvert · origine : J-2026-12-25-R · besoin : B-0028 · après : D-0183 · lu : backlog@37766dd8

L'humain (D-0182) : « On garde le lance flamme sans fumée pour les feux bowser » ; « Refais moi la planche des flammes avec uniquement le jet retenu (sauf le geyser ou on garde le lance flammes) ». C'est l'entre-deux, pour Bowser comme pour Dark Bowser ; il remplace le jet nourri, retenu avant (D-0177).

- **L'extraire** : une ligne par Bowser dans `SOUFFLES` (`sources/apercus/flammes/recette.py`), le mélange `ENTRE`. Le lance-flammes de Bowser reste dans `assets/`, le geyser le joue (ADR-0011). Ce que deviennent le jet nourri et le lance-flammes de Dark Bowser, que rien ne joue plus : à trancher ; `tests/flammes.test.js` exige aujourd'hui les quatre souffles par leur nom, une liste attendue, qu'une demande validée doit nommer si elle change (politique, point 2) ;
- **La page** : le jet retenu seul, de près, dans les huit directions, après l'aspiration, au duel, et extrait ; puis le geyser. Les numéros se suivent (C-0021@ef0ae50d), et le journal dit l'ancien de chacun ;
- **La fin de 15** : « bowser disparait a la fin de l'animation pour le jet nourri, et les flammes pour les deux autres (comme un bug, tout se fige 1s) ». Vu dans `empiler` (`sources/apercus/flammes/variantes.py`) : une rangée finie avant les autres ne montre plus que le dernier dessin de sa dernière image, une flamme, et non Bowser ; et `ecrire` tient la dernière image 500 ms de plus. La boucle doit finir quand la dernière flamme s'est éteinte, Bowser toujours là. Regarder les autres aperçus de la page, faits de même ;
- à faire après T-0093, qui refait les images de Dark Bowser.

Fait le 25 décembre (J-2026-12-25-U), dans `sources/apercus/flammes/a-valider/`, en attendant l'accord de l'humain sur deux tests (D-0183). Il l'a validée le 26 décembre (D-0184). À faire, à la racine :

- `git apply sources/apercus/flammes/a-valider/apres-validation.patch` ;
- les GIF de `sources/apercus/flammes/` s'en vont, ceux de `a-valider/` et son dossier `reference/` prennent leur place, et `a-valider/` disparaît ;
- `python3 outils/galerie.py`, puis la suite de tests.

Les images de Dark Bowser se refont ensuite avec T-0096, et le geyser avec T-0095, avant de lui redonner la page.

## Fait quand

- [ ] l'entre-deux de Bowser et celui de Dark Bowser se jouent par leur nom depuis `assets/`, dans les huit directions, et un test les compare à leur aperçu
- [ ] la page des flammes ne montre que le jet retenu, et le geyser
- [ ] dans aucun aperçu de la page Bowser ni ses flammes ne disparaissent d'un coup, ni l'image ne se fige à la fin, et un test le vérifie
- [ ] le lien est donné à l'humain, avec la question : le souffle extrait va-t-il
