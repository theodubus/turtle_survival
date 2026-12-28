<!-- socle: couche=backlog zone=publique -->
# T-0106 — Les pages de la planche 9 et des flammes vidées de leurs aperçus validés, et les quatre tests de D-0188 changés

> statut : fait · origine : D-0188 · besoin : B-0028 · lu : backlog@f9319e23 · ref : J-2026-12-28-K

L'humain l'a validé (D-0188@e1eb1d40, sa réponse du 28 décembre) : un aperçu validé sort de sa page (C-0022@803b3c10). Les sections des deux pages, `sources/apercus/dark-bowser/README.md` et `sources/apercus/flammes/README.md`, passent telles quelles, GIF et notes, dans un `explications.md` à côté, vers lequel la
page renvoie, comme `sources/apercus/bowser-overworld`. La page des flammes reprend à la fin celle du vrai jeu, `sources/apercus/dark-bowser-combat`.

Quatre tests changent, que la demande nomme ; aucun autre. Les scripts qui écrivent ces pages écrivent `explications.md` à la place.

## Fait quand

- [x] les deux pages ne montrent plus d'aperçu validé, et renvoient à `explications.md`, qui les montre tous, dans l'ordre
- [x] les quatre tests de D-0188 vérifient cela, et rien d'autre ne change dans ce qu'ils attendent
- [x] aucun GIF n'est supprimé, et aucun lien vers ces pages ou leurs sections n'est mort
