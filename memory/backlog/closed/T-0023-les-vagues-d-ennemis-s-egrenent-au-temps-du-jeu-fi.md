<!-- socle: couche=backlog zone=publique -->
# T-0023 — Les vagues d'ennemis s'égrènent au temps du jeu, figé pendant la pause

> statut : fait · origine : J-2026-12-02-M · besoin : B-0010 · lu : backlog@20572e96 · après : D-0030 · ref : ce commit

Un commit : les ennemis d'une vague naissent au temps du jeu (`now()`), un
toutes les 0,1 s, au lieu de minuteries du navigateur ; la pause les fige,
la reprise poursuit la vague ; la sortie du mode fantôme l'arrête, comme
`deleteTimeouts` aujourd'hui. Il remplace la correction n° 5 de B-0012, la
liste des minuteries disparaissant. Le rythme et la taille des vagues ne
changent pas (C-0013@45b73f9b).

Trois tests d'avant comptaient les minuteries : leur mesure change sous
D-0030, et la tâche se clôt avec sa réponse.

## Fait quand

- [x] aucun ennemi n'apparaît pendant la pause, et la vague reprend où elle en était : un test, qui échoue avant
- [x] hors pause, une vague garde son rythme d'un ennemi toutes les 0,1 s : un test
- [x] la sortie du mode fantôme arrête la vague en cours : un test
