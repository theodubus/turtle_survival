<!-- socle: couche=demandes zone=publique -->
# D-0030 — Changer trois tests des vagues d'ennemis, qui comptent les minuteries du navigateur, pour T-0023

> date : 2026-12-02

## Décision demandée

Autoriser trois tests de `tests/elements.test.js` à mesurer les ennemis qu'une vague doit encore faire naître par une fonction du jeu, au lieu du nombre de minuteries du navigateur, que la correction des vagues pendant la pause fait disparaître.

## Contexte

**Le projet.** Turtle Survival est ton jeu de survie pour navigateur : une tortue survit à des vagues d'ennemis, en JavaScript pur, publié sur GitHub Pages, avec des tests automatiques lancés à chaque push.

**Le chantier.** Le 2 décembre, tu as confirmé les bugs du jeu à corriger, puis demandé qu'ils se corrigent à la suite, par lots, sans changer les coefficients ni les formules. Deux lots sont livrés (les commandes, le mode fantôme). Le lot en cours corrige notamment le bug que tu as confirmé ce jour-là : pendant la pause, les ennemis d'une vague continuent d'apparaître (mesuré : 1 ennemi au début de la pause, 18 trois secondes plus tard).

**La question.** La cause : une vague programme chacun de ses ennemis, un toutes les 0,1 s, par une minuterie du navigateur (`setTimeout`), que la pause n'arrête pas. La correction les fait naître au temps du jeu, que la pause gèle : il n'y a plus de minuteries. Or trois tests vérifiaient la vague en comptant ces minuteries ; la règle du projet interdit à l'agent de changer seul une assertion de test.

Ce qui change, test par test ; les valeurs attendues restent les mêmes, seule la mesure change. `vi.getTimerCount()` compte les minuteries en attente ; `getPendingWaveEnemies()`, nouvelle fonction de `elements.js`, compte les ennemis des vagues en cours qui restent à naître.

- `waveEnemy fait apparaître ceil(maxEnemiesPerWave × difficulté) ennemis, un toutes les 100 ms, dans leur anneau` : « n minuteries de plus après la vague » devient « n ennemis de plus à naître ». Le reste du test (1 ennemi après 50 ms, n à la fin, dans leur anneau) ne change pas.
- `en mode fantôme, la vague est multipliée, et deleteTimeouts la défait` : la fonction qui arrête les vagues s'appelait `deleteTimeouts` (« supprimer les minuteries ») ; elle devient `stopWaves`, et le test `en mode fantôme, la vague est multipliée, et stopWaves la défait`. « n minuteries de plus » devient « n ennemis de plus à naître » ; « après l'arrêt, les minuteries reviennent à leur nombre d'avant » devient « après l'arrêt, plus aucun ennemi à naître ». Aucun ennemi n'apparaît ensuite : inchangé.
- `getWaveEnemy lance une vague une fois l'intervalle des réglages passé depuis la dernière, que resetLastWave remet à zéro` : les mêmes remplacements, aux mêmes endroits.

Le lot ajoute aussi trois tests, qui n'ont pas besoin de ton accord : le rythme d'un ennemi toutes les 0,1 s ; aucun ennemi pendant une pause de 5 s, puis la vague qui reprend où elle en était (il échoue sur l'ancien code : 18 ennemis au lieu de 3) ; la sortie du mode fantôme qui arrête la vague.

## Éléments cités

- T-0023@967bdd05 — la tâche du lot qui fait naître les ennemis des vagues au temps du jeu, gelé pendant la pause.
- B-0010@a320d714 — le bug confirmé : des ennemis apparaissent pendant la pause.
- C-0013@45b73f9b — ta consigne : une correction de bug garde les coefficients et les formules (ici, la taille et le rythme des vagues ne changent pas).

## Où regarder

- Les trois tests, avant : [tests/elements.test.js](https://github.com/theodubus/turtle_survival/blob/8befa0bb8a714982cee757a29addb9f31ee8facb/tests/elements.test.js) (la fin du fichier, le bloc « les vagues »).
- Les trois tests, après, sur la branche du lot une fois poussée : https://github.com/theodubus/turtle_survival/blob/claude/gracious-lamport-8gxspf/tests/elements.test.js (même bloc) : vérifier que chaque test garde ce qu'il vérifiait.

## Options

- **Valider** : les trois tests mesurent les ennemis à naître. Effort : nul. Risque : faible, chaque valeur attendue est la même. Réversible : un commit.
- **Refuser** : la correction du bug de la pause ne peut pas se livrer telle quelle ; l'agent garde le reste du lot et revient vers toi avec une autre voie. Effort : une nouvelle demande. Réversible.

## Conséquences

Si tu valides : la vérification automatique passe, et l'agent livre et fusionne le lot. Si tu refuses : l'agent retire la correction des vagues du lot, livre le reste, et te propose une autre voie. Sans réponse : la correction reste sur la branche, la vérification automatique la refuse, et la pull request attend.

## Recommandation

Valider. Vérifié : les 228 tests passent avec la correction ; le test de la pause échoue sur l'ancien code (18 ennemis nés pendant la pause au lieu de 3) ; les trois tests changés gardent leurs valeurs attendues. Supposé : en partie réelle, le rythme reste le même, les ennemis naissant à la première image après leur heure, comme le faisaient les minuteries.

## Réponses possibles

- `valider` — les trois tests mesurent les ennemis à naître, et le lot se livre avec la correction de la pause.
- `refuser` — l'agent retire la correction des vagues du lot, livre le reste, et propose une autre voie.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
