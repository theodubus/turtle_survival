<!-- socle: couche=backlog zone=publique -->
# T-0105 — Dark Bowser crache du feu depuis assets, au rythme que l'humain a validé, en flottant et sur ses jambes

> statut : fait · origine : J-2026-12-27-G · besoin : B-0028 · lu : backlog@72055eed · ref : ce commit

ADR-0010@520026e5 le prévoyait : les poses où Dark Bowser a la gueule grande ouverte « viendront avec l'extraction de la planche 9 ». Sa feuille est là (T-0103), mais `rugit_en_flottant` et
`rugit_sur_ses_jambes` y ont le rythme de leurs aperçus, 80 ms par pose : avec les flammes, il cracherait avant Bowser (D-0180). Et `momentDuSouffle` (`flammes.js`) le refuse, `gueules.dark_bowser`
n'ayant pas d'`ouverte`.

Les aperçus 14 et 17 de la page des flammes, validés (D-0187@40ba6953), donnent son rythme (`rythme`, `sources/apercus/flammes/extraites.py`). En faire une animation de `assets/dark_bowser`, du même nom
que chez le classique, en flottant et sur ses jambes : les images y sont déjà, aucune ne s'ajoute. Et relever dans `assets/flammes` quand sa gueule est ouverte.

## Fait quand

- [x] `assets/dark_bowser` joue par son nom le souffle de feu, en flottant et sur ses jambes, dans les huit directions, aux durées des aperçus 14 et 17, et un test les compare à ces GIF
- [x] `momentDuSouffle` tient sa gueule ouverte aussi longtemps que le feu sort, et les deux Bowser commencent et finissent de cracher aux mêmes instants
- [x] aucune image n'entre deux fois dans la feuille

Sur ses jambes, l'aperçu 17 crache 80 ms avant le classique : les deux premiers critères n'y tiennent ensemble que si Dark Bowser reste debout ce temps-là de plus, avant un geste aux durées du 17 (ADR-0013@d1b7db33). Fait, et attend la réponse à D-0189@2b7f8967 : trois tests connaissent la liste exacte de ses animations.
