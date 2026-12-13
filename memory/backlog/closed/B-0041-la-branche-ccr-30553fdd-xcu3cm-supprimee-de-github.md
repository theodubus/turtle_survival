<!-- socle: couche=backlog zone=publique -->
# B-0041 — La branche ccr-30553fdd-xcu3cm supprimée de GitHub, son commit 935b161 étiqueté d'abord (D-0108)

> statut : fait · origine : J-2026-12-09-D · pour : humain · lu : backlog@0194dd38 · réserve : ménage sur GitHub, que seul l'humain peut faire : l'origine refuse étiquettes et suppressions à la session · trié : L-0033 · ref : J-2026-12-13-D

L'humain l'accepte (D-0108). La branche n'a plus d'intérêt pour le code :
ses corrections sont dans la branche par défaut ; mais la mémoire cite son
commit 935b161, que la CI vérifie, et elle seule le contient. L'origine
refuse aux sessions cloud les étiquettes et les suppressions (HTTP 403,
J-2026-12-09-D) : seul l'humain peut le faire, de son clone, dans cet
ordre :

```text
git fetch origin ccr-30553fdd-xcu3cm
git tag cite/935b161 935b161
git tag cite/935b16110e9e50f5ed8826f1b9a1635fdd859681 935b16110e9e50f5ed8826f1b9a1635fdd859681
git push origin cite/935b161 cite/935b16110e9e50f5ed8826f1b9a1635fdd859681
git push origin --delete ccr-30553fdd-xcu3cm
```

La dernière étape peut aussi se faire par la corbeille de la page des
branches : https://github.com/theodubus/turtle_survival/branches

## Satisfait quand

- [x] les étiquettes `cite/935b161` et `cite/935b16110e9e50f5ed8826f1b9a1635fdd859681` sont sur l'origine
- [x] la branche `ccr-30553fdd-xcu3cm` n'existe plus sur GitHub
