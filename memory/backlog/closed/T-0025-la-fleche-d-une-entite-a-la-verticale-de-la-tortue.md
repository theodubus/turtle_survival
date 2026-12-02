<!-- socle: couche=backlog zone=publique -->
# T-0025 — La flèche d'une entité à la verticale de la tortue reste dessinée, et un tirage de 0 ne bloque aucune apparition

> statut : fait · origine : J-2026-12-02-M · besoin : B-0011 · lu : backlog@20572e96 · ref : ce commit

Un commit : `drawArrows` (`elements.js`) traite l'entité pile à la verticale
de la tortue ; les tirages de `utils.js` ne prennent jamais le logarithme de
0 (B-0011, points a et b). Les lois tirées ne changent pas
(C-0013@45b73f9b).

## Fait quand

- [x] une entité pile à la verticale de la tortue garde sa flèche : un test, qui échoue avant
- [x] un tirage de `Math.random` égal à 0 donne une valeur finie : un test, qui échoue avant
