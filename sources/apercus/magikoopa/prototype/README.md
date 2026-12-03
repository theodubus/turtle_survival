# Les scripts d'aperçus du magikoopa

Le prototype en Python qui a créé les frames du magikoopa s'est retiré :
la création est dans l'outil, `outils/creations/magikoopa.js` (ADR-0008),
qui le redonnait pixel pour pixel. Restent les scripts qui montrent ses
frames, en Python 3 et Pillow ; ils lisent les frames que l'outil écrit,
celles de `assets/` ou d'un dossier où l'outil les écrit, depuis la racine
du dépôt :

1. `node outils/extraire-planche.js sources/planches/magikoopa.json /tmp/magikoopa` — les frames, si ce ne sont pas celles de `assets/` ;
2. `python3 sources/apercus/magikoopa/prototype/apercus.py assets /tmp/apercus` — les GIF des huit directions, au rythme que donne `settings.js` (`entities.magikoopa`), la montée retournée en `d`, `hg` et `bg` comme le jeu la retourne ;
3. `python3 sources/apercus/magikoopa/prototype/trous.py /tmp/magikoopa` — les pixels transparents enfermés, à regarder (certains sont voulus), dans un dossier qui n'a que des animations ;
4. `python3 sources/apercus/magikoopa/prototype/feuille.py <sortie.png> <titre> <dossier:animation:direction:légende> ...` — une feuille de frames numérotées.

Le journal (J-2026-12-03-K et suivants) dit chaque choix et chaque
retouche demandée.
