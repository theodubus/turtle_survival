<!-- socle: couche=backlog zone=publique -->
# B-0013 — La section propre au projet d'AGENTS.md dit ce qu'est le jeu, comment le lancer, sa structure et ses conventions

> statut : fait · origine : J-2026-11-30-C · lu : backlog@09598492 · ref : ce commit

`AGENTS.md` commence par « À compléter : ce que fait le projet, sa
structure, ses commandes. », au-dessus de la section du socle. Une session
neuve n'apprend donc rien du jeu sans relire tout le code. Ce que la
section doit dire, en peu de lignes (le budget d'`AGENTS.md` compte) :

- ce qu'est le jeu : un jeu de survie en JavaScript pur, canvas 2D, modules
  ES servis tels quels, publié sur GitHub Pages ;
- comment le lancer : un serveur statique à la racine (le README donne
  `python3 -m http.server`), et la commande des tests une fois posée ;
- sa structure : le rôle de chacun des douze modules, et l'entrée
  `game.js` ;
- ses conventions : les constantes dans `settings.js`, le monde qui se
  déplace autour du joueur et ses deux repères de coordonnées, la boucle
  d'imports et ses effets au chargement, la langue des commentaires et des
  commits.

## Satisfait quand

- [x] une session neuve sait, en lisant `AGENTS.md`, ce qu'est le jeu, comment le lancer, quel module fait quoi et quelles conventions tenir, sans lire le code
