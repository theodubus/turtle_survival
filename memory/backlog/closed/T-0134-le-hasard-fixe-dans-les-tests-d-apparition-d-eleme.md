<!-- socle: couche=backlog zone=publique -->
# T-0134 — Le hasard fixé dans les tests d'apparition d'elements.js : deux mutants n'y survivent plus selon le tirage

> statut : fait · origine : J-2026-12-29-AH · besoin : B-0054 · lu : backlog@37c981c3 · ref : J-2026-12-29-AL

Le même code d'`elements.js` a donné 406 mutants survivants à la mesure de J-2026-12-29-M, et 405 à celle de GitHub, dont le plafond est recopié. Le relecteur l'a reproduit : sur les lignes 135 à 231, trois tirs de Stryker, `timeoutMS` à 20 s, donnent 50, 49 et 49 survivants, et GitHub 49. Deux mutants basculent : `numStars -= 1` (ligne 191) et `now() <= nextStar` (ligne 202). Cause probable : des tests d'apparition de `tests/elements.test.js` tournent sans fixer `Math.random`.

À 406, le balayage du mardi ouvrirait une issue à tort ; le prochain passe le 5 janvier. Relever le plafond serait un assouplissement, que le garde-fou refuse sans l'accord de l'humain ; fixer le hasard règle la cause. Aucune valeur attendue ne change.

Pour l'éprouver : dans une copie, `"mutate": ["elements.js:135-231"]` dans `stryker.config.json`, puis `npx stryker run` plusieurs fois.

## Fait quand

- [x] les tests d'apparition d'`elements.js` fixent le hasard, et trois tirs de Stryker sur ces lignes donnent le même compte, sous le plafond
