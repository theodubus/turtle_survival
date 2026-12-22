<!-- socle: couche=backlog zone=publique -->
# L-0032 — Lot — la planche 9 en mouvement : player_fantome remplacé, un aperçu animé par groupe

> statut : bloqué · origine : J-2026-12-05-A · lu : backlog@5357e444 · après : L-0033, T-0061, T-0063, T-0064 · utilisation-début : inconnue

La suite de la planche 9 que l'humain demande (D-0101) : T-0063 remplace
l'ancien `player_fantome` par l'extraction de la recette
(`sources/planches/dark-bowser.json`, `assets/player_fantome/`, la
galerie) ; T-0064 montre chaque groupe de la planche en mouvement
(`sources/apercus/dark-bowser/`, `tests/planches.test.js`). Il suit
T-0061, close, et non L-0031 : L-0031 attend que l'humain dise quoi
extraire (T-0062), et il le dira sur ces aperçus.

## Revues

### Passe 1 — 2026-12-05

Commits : 7f3de68..1c3f248
- Ouvre : rien

### Passe 2 — 2026-12-22

Commits : 60657ed..20a87cd

- Bloquant : la page disait la culbute absente de la planche 9 et la boule sans directions, quand 17b et 19a sont celles du classique
- Bloquant : l'aperçu 10 jouait quatre directions du roulé à la suite dans une seule case
- Bloquant : la page disait que la planche 11 n'a rien pour l'aperçu 06, et de dos seulement pour 08
- Ouvre : rien
