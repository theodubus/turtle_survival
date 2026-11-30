<!-- socle: couche=backlog zone=publique -->
# T-0004 — Changer l'adaptateur en une fois, par l'installeur relancé et une demande

> statut : fait · origine : J-2026-11-30-D · besoin : B-0018 · lu : backlog@6c497773 · après : T-0002, T-0003, D-0013 · ref : ce commit

Écrire, hors du dépôt, l'adaptateur nouveau, à partir de celui du projet
et de l'adaptateur JavaScript maintenu : les capacités `tests` et
`regression` de vitest, les étapes de CI (Node 22, `npm ci`, Chromium), le
test de fumée en étape lente ; la mutation reste absente. Relancer une
seule fois l'installeur avec `--adapter`, commiter, puis poser la demande
qui cite chaque fichier protégé changé avec son empreinte, la pousser et en
donner le lien.

## Fait quand

- [x] `python3 .socle/socle verify --fast` lance vitest et passe ; `python3 .socle/socle verify` lance aussi le test de fumée et passe
- [x] la demande qui cite chaque fichier protégé changé est posée, et la réponse de l'humain consignée au journal
