<!-- socle: couche=backlog zone=publique -->
# T-0085 — Les mélanges 1 et 5 montrés dans toutes les situations, les huit directions, le duel et l'aspiration ; le 5 de Dark Bowser sans son bout rose

> statut : fait · origine : J-2026-12-25-A · besoin : B-0028 · lu : backlog@0352e2ef · ref : J-2026-12-25-B

L'humain a choisi (D-0176) : ce sera le mélange 1 ou le 5, et il veut les voir dans toutes les situations avant de dire lequel. À porter sur la page `sources/apercus/flammes/README.md` :

- **ce qui part** : 07, 08 et 09 (la densité, les teintes des deux Bowser), avec leur code dans `variantes.py` ; ne restent que 1 et 5 ;
- **ce qui s'ajoute** : chaque situation du vrai jeu, refaite avec 1 et avec 5 : Bowser dans les huit directions (02), Dark Bowser en flottant dans les huit directions (03), Dark Bowser qui aspire puis souffle (04), le duel (05), au moins 1 contre 1 et 5 contre 5 ;
- **le 5 de Dark Bowser** : au bout, il passe au rose et au violet pétants (`chaud` de `melanges`, rampes `ROSE` et `POURPRE`), ce que l'humain n'aime pas ; garder l'idée du changement de couleur, vers d'autres teintes. Piste : comme celui de Bowser, foncer dans ses propres couleurs, du violet clair à l'indigo sombre ou au bleu nuit (`OMBRE`, `NUIT`).

Pour s'y prendre : `souffleur` de `variantes.py` fait déjà les huit directions, mais ni l'aspiration (`ASPIRE`, une autre gueule et un autre moment), ni le duel (une portée de 45 px, un départ en retard), que seul `souffleur` de `flammes.py` sait faire. Au duel, les deux souffles se rencontrent vite : regarder ce que deviennent la fumée du 1 et le bout foncé du 5.
En refaisant les flammes du 1, ne plus faire naître de boule sur la dernière image du souffle : elle sort d'une gueule qui se referme déjà (J-2026-12-24-AC).

Deux tests de `tests/planches.test.js` lisent cette page et les GIF 10 et 11. Celui de la page exige aussi les six aperçus du vrai jeu : ils y restent, plus bas, pour comparer. Les aperçus se renumérotent (C-0021@ef0ae50d), et la page les montre tous (C-0025@2df96e2e).

## Fait quand

- [x] la page ne propose plus que les mélanges 1 et 5, chacun vu dans les huit directions des deux Bowser, dans l'aspiration et dans le duel, et un test vérifie qu'elle montre tous les aperçus
- [x] la gueule reste grande ouverte tout le long du souffle dans ces aperçus, et un test le vérifie
- [x] le 5 de Dark Bowser change toujours de couleur, sans finir en rose ni en violet pétants
