<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

B-0028 (D-0036), avant B-0015 (D-0037) puis B-0025 : les planches de
`sources/planches/`, une à une selon C-0014@ff8d2779 ; les sprites tirés
de jeux existants restent (F-0007).

L-0014 en cours (J-2026-12-02-AT) : la planche des goombas (D-0038).
T-0028, l'outil d'extraction (ADR-0002), est écrit et testé. T-0029 : la
marche en huit directions et la cage pleine sont extraites, leurs aperçus
montrés à l'humain, à valider avant `assets/`. B-0029 revient à l'humain.

## Prochaines étapes

1. La réponse de l'humain sur les deux animations (hd et hg sont déduites ;
   la cage pourrait finir sur les goombas libres) ; puis les frames dans
   `assets/` par `node outils/extraire-planche.js
   sources/planches/goombas.json assets`.
2. Livrer L-0014 par une pull request, la fusionner, CI verte
   (C-0009@7c7ee770).
3. La planche suivante, au choix de l'humain.
4. B-0015, puis les fonctionnalités de JA-0003, puis JA-0004.
