<!-- socle: couche=backlog zone=publique -->
# B-0055 — tests.attendus coupe le nom d'un test à sa première apostrophe : deux tests entre guillemets doubles qui commencent pareil (« en mode fantôme, l'… ») se confondent, et en ajouter un avertit que l'autre a changé de valeur

> statut : fait · origine : J-2026-12-29-AL · pour : socle · lu : backlog@37c981c3 · ref : ce commit

Un fichier de tests en JavaScript avait un test nommé entre guillemets doubles, avec une apostrophe dans son nom. En ajouter un second, dont le nom commence pareil, sans toucher au premier : aucune ligne retirée du diff.

```js
test("en mode nuit, l'étoile brille", () => { expect(eclat()).toBe(3); });   // déjà là
test("en mode nuit, l'étoile compte pour une", () => { expect(compte()).toBe(1); });   // ajouté
```

Attendu : aucun avertissement, un test s'ajoute. Obtenu, aux contrôles rapides (`verify --fast`) et avant le push :

> tests.attendus ok (avertissement)
>
> ! tests/elements.test.js — valeurs changées hors des assertions dans 1 test(s) — `en mode fantôme, l` (« "en mode fantôme, l'étoile apparaît dans ») : si l'une est une valeur attendue (une variable, une table, un paramètre, une constante), la changer exige une validation humaine (politique, point 2)

Cause supposée, d'après le nom qu'il cite : le nom du test s'arrête à la première apostrophe, et les deux tests n'en font plus qu'un. L'exemple est écrit d'après le cas réel, sans avoir été rejoué à part. Coût : un avertissement à tort, et un test renommé pour l'éviter ; en français, l'apostrophe est dans presque tous les noms.

Vu avec le socle 0.7.0.

## Satisfait quand

- [x] l'humain a envoyé l'issue
