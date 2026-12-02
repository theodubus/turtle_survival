<!-- socle: couche=backlog zone=publique -->
# T-0015 — Les touches de déplacement reconnues par leur position, et toutes relâchées quand la fenêtre perd la main

> statut : fait · origine : J-2026-12-02-M · besoin : B-0002 · lu : backlog@20572e96 · ref : ce commit

Un commit : `input.js` note les touches de déplacement par leur position
(`e.code` : `KeyW`, `KeyA`, `KeyS`, `KeyD` et les flèches), comme l'humain l'a
choisi (D-0024@49816530) ; toutes les touches se relâchent quand la fenêtre
perd la main (`blur`). Le README dit les touches par leur position (ZQSD en
AZERTY, WASD en QWERTY). Les vitesses ne changent pas (C-0013@45b73f9b).

## Fait quand

- [x] relâcher une touche de déplacement l'arrête, Maj ou Verr. Maj enfoncées : un test, qui échoue avant
- [x] les touches aux positions de ZQSD déplacent la tortue, quel que soit le caractère qu'elles produisent : un test
- [x] la fenêtre qui perd la main relâche toutes les touches : un test, qui échoue avant
- [x] le README dit les touches de déplacement par leur position
