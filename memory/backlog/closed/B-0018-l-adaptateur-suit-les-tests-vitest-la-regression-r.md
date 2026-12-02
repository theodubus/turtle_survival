<!-- socle: couche=backlog zone=publique -->
# B-0018 — L'adaptateur suit les tests : vitest, la régression rejouée, le test de fumée en CI

> statut : fait · origine : J-2026-11-30-D · lu : backlog@6c497773 · après : B-0016, B-0014 · ref : J-2026-12-02-D

L'adaptateur du projet déclare absentes les capacités `tests` et
`regression`, faute de lanceur. Une fois les tests posés, il les suit, en
un seul changement, une seule relance de l'installeur et une seule demande
à valider (D-0006@2d6a7231) :

- la capacité `tests` : `npx vitest run`, rapide (`verify --fast`) ;
- la régression rejouée par vitest, sur le fichier du test ;
- la CI : Node 22, puis `npm ci`, puis Chromium pour Playwright ;
- le test de fumée en étape lente, hors de `verify --fast`, que la CI lance ;
- la mutation, toujours absente (B-0015, en réserve).

L'adaptateur est protégé : il change par l'installeur relancé avec
`--adapter`, puis une demande qui cite chaque fichier protégé changé, que
l'humain valide.

## Satisfait quand

- [x] `python3 .socle/socle verify --fast` lance les tests sous vitest, et la CI lance aussi le test de fumée
- [x] un correctif est rejoué par vitest sur le commit d'avant
- [x] l'humain a validé la demande qui cite les fichiers protégés changés
