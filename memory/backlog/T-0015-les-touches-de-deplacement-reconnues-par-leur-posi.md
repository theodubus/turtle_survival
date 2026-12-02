<!-- socle: couche=backlog zone=publique -->
# T-0015 — Les touches de déplacement reconnues par leur position, et toutes relâchées quand la fenêtre perd la main

> statut : ouvert · origine : J-2026-12-02-M · besoin : B-0002 · lu : backlog@20572e96

Un commit : `input.js` note les touches de déplacement par leur position
(`e.code` : `KeyW`, `KeyA`, `KeyS`, `KeyD` et les flèches), comme l'humain l'a
choisi (D-0024@49816530) ; toutes les touches se relâchent quand la fenêtre
perd la main (`blur`). Le README dit les touches par leur position (ZQSD en
AZERTY, WASD en QWERTY). Les vitesses ne changent pas (C-0013@45b73f9b).

## Fait quand

- [ ] relâcher une touche de déplacement l'arrête, Maj ou Verr. Maj enfoncées : un test, qui échoue avant
- [ ] les touches aux positions de ZQSD déplacent la tortue, quel que soit le caractère qu'elles produisent : un test
- [ ] la fenêtre qui perd la main relâche toutes les touches : un test, qui échoue avant
- [ ] le README dit les touches de déplacement par leur position
