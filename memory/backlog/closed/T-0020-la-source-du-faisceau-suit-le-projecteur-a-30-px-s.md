<!-- socle: couche=backlog zone=publique -->
# T-0020 — La source du faisceau suit le projecteur à 30 px/s, quelle que soit la cadence, dans le bon repère

> statut : fait · origine : J-2026-12-02-M · besoin : B-0007 · lu : backlog@20572e96 · ref : ce commit

Un commit : `projecteur.js` rapproche la source du faisceau de 30 px/s
fois le temps écoulé, au lieu de 0,5 px par image, comme l'humain l'a choisi
(D-0025@59659368), et compare les deux positions à l'écran.

## Fait quand

- [x] la source avance de 30 px/s, que les images viennent à 60 ou à 120 par seconde : un test, qui échoue avant
- [x] la source s'arrête près de la position du projecteur à l'écran, sans osciller, la tortue ayant bougé : un test
