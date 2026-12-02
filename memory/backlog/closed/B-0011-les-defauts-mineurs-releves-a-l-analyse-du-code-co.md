<!-- socle: couche=backlog zone=publique -->
# B-0011 — Les défauts mineurs relevés à l'analyse du code corrigés

> statut : fait · origine : J-2026-11-30-B · lu : backlog@e3b0c442 · ref : J-2026-12-02-AK

Des défauts mineurs relevés à l'analyse du code, chacun peu visible :

- `elements.js` (ligne 347) : quand une entité est exactement à la
  verticale du joueur, une division par zéro fait sauter sa flèche pendant
  une image ;
- `utils.js` (lignes 11 et 38) : le tirage aléatoire peut calculer le
  logarithme de 0 ; la probabilité est d'environ une sur 10^16, mais
  l'apparition de l'objet concerné serait alors bloquée pour le reste de la
  partie ;
- `joystick.js` (ligne 44) : un toucher posé pile au coin (0, 0) du canvas
  n'est pas pris en compte ;
- `joystick.js` (ligne 88) : lever un second doigt arrête le joystick alors
  que le premier est encore posé ;
- le bonus de vitesse du mode fantôme survit à sa sortie, et reprend si l'on
  y rentre avant son terme ;
- `index.html` ne déclare pas `favicon.ico` : sur GitHub Pages, l'icône ne
  s'affiche pas, le navigateur la cherchant à la racine du domaine ;
- l'onglet du navigateur s'intitule « Survival Game » au lieu de « Turtle
  Survival » ;
- `README.md` annonce un classement des parties de la session, mais le
  bouton Leaderboard ne fait qu'écrire dans la console (`menu.js`,
  ligne 233) : le README ou le jeu est à mettre d'accord.

Constats de lecture du code.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [x] chacun de ces défauts est corrigé, ou écarté par l'humain
