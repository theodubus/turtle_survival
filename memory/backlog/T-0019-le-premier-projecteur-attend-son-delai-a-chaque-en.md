<!-- socle: couche=backlog zone=publique -->
# T-0019 — Le premier projecteur attend son délai à chaque entrée en mode fantôme

> statut : ouvert · origine : J-2026-12-02-M · besoin : B-0004 · lu : backlog@20572e96

Un commit : `game.js` efface l'heure du prochain projecteur à la sortie du
mode fantôme ; le délai lui-même ne change pas (C-0013@45b73f9b).

## Fait quand

- [ ] à la seconde entrée en mode fantôme, le premier projecteur attend le même délai qu'à la première : un test, qui échoue avant
