<!-- socle: couche=backlog zone=publique -->
# T-0109 — Mario extrait dans assets : les animations qu'il garde de la planche 10, jouées par leur nom

> statut : ouvert · origine : J-2026-12-28-J · besoin : B-0028 · après : T-0108 · lu : backlog@49202089

Les animations de la page validée, dans un dossier `mario` d'`assets/`, à la façon d'ADR-0009@4b740578 : une feuille par personnage, chaque image une seule fois, chaque animation jouable par son nom, même redite par une autre (C-0024@42c57b2b). La branche `proto/mario` entre alors dans la branche de travail, et sa page se vide dans un `explications.md` (C-0022@803b3c10), ce que D-0196 demande pour son test.

## Fait quand

- [ ] chaque animation de la page validée se joue par son nom depuis un dossier `mario` d'`assets/`, et un test la compare à son GIF
- [ ] la recette redonne la feuille à l'octet, sans image en double
- [ ] la page de Mario ne montre plus d'aperçu validé, et renvoie à `explications.md`
