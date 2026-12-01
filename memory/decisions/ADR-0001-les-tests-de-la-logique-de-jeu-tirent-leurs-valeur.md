<!-- socle: couche=decisions zone=publique -->
# ADR-0001 — Les tests de la logique de jeu tirent leurs valeurs de settings.js, maîtrisent le hasard et le temps, et n'affirment aucun bug connu

> statut : acceptée · date : 2026-12-01 · lu : decisions@e3b0c442

## Contexte

B-0017@02f7d27a demande de tester la logique de jeu qui ne dessine pas,
module par module (D-0004@46a000f1, D-0005@54791534). Trois traits du code
pèsent sur la manière d'écrire ces tests :

- les constantes de `settings.js` seront réglées par JA-0004@16d4244a ; un test qui
  les recopie en dur changerait de valeur attendue à chaque réglage, et
  chaque changement exigerait une demande validée (politique, point 2) ;
- le jeu tire au hasard (`Math.random`) et mesure le temps par `Date.now`
  et `requestAnimationFrame` ; `now()` reste à 0 tant que la boucle de
  partie ne tourne pas ;
- JA-0002@e668f4a9 décrit des bugs connus, que l'on ne corrige qu'après l'accord de
  l'humain (C-0001@4df9d44b) : un test qui affirme le comportement fautif le
  figerait, un test qui affirme le bon échouerait.

## Décision

1. Une valeur attendue qui dépend d'un réglage se calcule depuis
   `getSettings()`, jamais recopiée ; une valeur en dur n'affirme qu'une
   propriété qui tient quel que soit le réglage (une borne, un sens de
   variation, un point fixe d'une formule).
2. Le hasard se fixe par `vi.spyOn(Math, 'random')`, rendu à la fin de
   chaque test ; le temps par les faux minuteurs de vitest
   (`vi.useFakeTimers`, `Date` et `requestAnimationFrame` compris), quand
   un test doit faire avancer la partie.
3. Un réglage lu au chargement d'un module se change avant l'import de
   `game.js`, par `settings.js`, seul module qui se charge avant lui ;
   l'état d'un module se remet par ses propres fonctions ou par les objets
   qu'il exporte (`player`, `world`, `getEntities()`).
4. Un cas qu'un besoin ouvert de JA-0002 dit faux ne s'affirme dans aucun
   sens : le test le saute, et un commentaire nomme ce besoin. Son test
   viendra avec sa correction.
5. Une logique qui ne se teste pas sans dessiner se signale : son besoin de
   séparation va au backlog, hors de JA-0001@af61d80e (D-0004).

## Conséquences

Régler une constante (JA-0004) ne change aucune valeur attendue ; un test
qui casse alors dit qu'une propriété a changé, pas un nombre. Les tests
d'un bug connu attendent sa correction. Se défaire : réécrire les valeurs
attendues en dur, au prix d'une demande à chaque réglage.
