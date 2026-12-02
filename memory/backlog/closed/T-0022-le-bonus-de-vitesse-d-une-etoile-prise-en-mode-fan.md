<!-- socle: couche=backlog zone=publique -->
# T-0022 — Le bonus de vitesse d'une étoile prise en mode fantôme s'éteint à la sortie

> statut : fait · origine : J-2026-12-02-M · besoin : B-0011 · lu : backlog@20572e96 · ref : ce commit

Un commit : la sortie du mode fantôme éteint le bonus de vitesse d'une
étoile prise dedans (B-0011, point e) ; sa durée et son multiplicateur ne
changent pas.

## Fait quand

- [x] rentrer en mode fantôme après en être sorti avec un bonus de vitesse en cours rend la vitesse du mode fantôme sans bonus : un test, qui échoue avant
