<!-- socle: couche=backlog zone=publique -->
# T-0089 — Trois flammes à comparer pour chacun des deux Bowser : le jet nourri, le lance-flammes, et l'entre-deux, sa fumée remplacée par les teintes du bout du jet nourri

> statut : fait · origine : J-2026-12-25-L · besoin : B-0046 · lu : backlog@d7eb1446 · ref : J-2026-12-25-O

L'humain, sur 21 (D-0180) : « je suis assez convaincu par le lance flamme fumée remplacée par du bleu nuit, j'aimerais des animations pour comparer le choix retenu, le lance flamme et celui là qui est l'entre deux (aussi bien pour bowser que dark bowser) ».

Trois flammes côte à côte, pour chacun des deux Bowser :

- **le jet nourri**, le choix retenu (D-0177) ;
- **le lance-flammes**, qui finit en fumée ;
- **l'entre-deux** : le lance-flammes, sa fumée remplacée par les teintes du bout du jet nourri. Pour Dark Bowser, c'est `grand()` dans usages.py (retiré depuis, au commit 4f5c518), du violet au bleu nuit. Pour Bowser, il n'existe pas encore : le même calcul, qui finit en braise (`melange(1, "bowser")` avec les `etapes` de `melange(5, "bowser")`).

À montrer de près, dans les huit directions, et après l'aspiration pour Dark Bowser. Sa réponse peut changer le choix de D-0177, pour un Bowser ou pour les deux : la page pose la question. L'entre-deux choisi s'extrait par `recette.py`, une ligne de plus dans `SOUFFLES`.

## Fait quand

- [x] la page des flammes montre les trois flammes côte à côte, pour Bowser et pour Dark Bowser, et un test vérifie qu'elle montre tous ses aperçus
- [x] l'entre-deux de Bowser finit en braise, sans fumée grise, et un test le vérifie
- [x] le lien est donné à l'humain, avec la question : laquelle pour chacun
