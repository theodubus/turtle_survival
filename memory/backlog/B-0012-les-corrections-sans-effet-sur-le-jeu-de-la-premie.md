<!-- socle: couche=backlog zone=publique -->
# B-0012 — Les corrections sans effet sur le jeu de la première analyse intégrées

> statut : ouvert · origine : J-2026-11-30-B · lu : backlog@e3b0c442

Avant l'installation du socle, une première analyse du code a corrigé sept
erreurs sans effet sur le jeu, dans un commit intitulé « Nettoyer des
erreurs de code sans changer le comportement du jeu », poussé sur la branche
ccr-30553fdd-xcu3cm et jamais fusionné :

- les `console.log` de débogage retirés, dont un qui écrivait à chaque
  image de l'écran de fin ;
- la barre d'invincibilité et de vitesse qui lit ses durées dans
  `settings.js` au lieu de 10 et 15 écrits en dur ;
- `!player.currentImage == 0`, juste par le hasard de la priorité des
  opérateurs, remplacé par `player.currentImage !== 0` ;
- `pendingHp` remis à 0 une fois les points de vie ajoutés ;
- les identifiants des minuteries d'apparition retirés une fois exécutés ;
- des branches `if/else` identiques et un calcul mort supprimés ;
- un commentaire faux corrigé dans `utils.js`.

Ces corrections ont été jouées sans erreur dans un navigateur sans
interface, mais n'ont pas été relues sous le socle.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [ ] chacune des sept corrections est intégrée à la branche par défaut, ou écartée par l'humain
- [ ] la partie se joue comme avant, de la mise en route à l'écran de fin
