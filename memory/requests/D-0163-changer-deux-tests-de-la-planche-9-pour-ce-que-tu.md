<!-- socle: couche=demandes zone=publique -->
# D-0163 — Changer deux tests de la planche 9 pour ce que tu as demandé : le rugissement, 09, dans huit directions, sa version avec des pieds, 16, et la petite boule, 14, dans huit directions

> date : 2026-12-24

## Décision demandée

Accepter que deux tests automatiques attendent les trois aperçus que tu viens de demander : le rugissement dans huit directions, sa version avec des pieds, et la petite boule dans huit directions.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages. Son joueur est Bowser, et ses animations viennent de planches de sprites, des images où chaque
animation est une suite de petites images.

**Le chantier.** La planche 9, Dark Bowser, est montrée en une page d'aperçus, des GIF numérotés que tu corriges avant de dire ce qui entre dans le jeu. Dans la nuit du 23 au 24 décembre 2026, tu as demandé trois choses :
09, le rugissement, dans les huit directions, avec une version sur ses pieds ; 14, la petite boule, dans toutes les directions ; et 15, dont la main faisait un truc bizarre à la fin. Tout est fait. 15 est
déjà à sa place : aucun test ne s'y opposait.

**La question.** Deux tests décrivent encore l'état d'avant, et une règle du projet interdit à l'agent de changer le résultat attendu d'un test sans ton accord écrit. D'ici là, la page montre déjà les
nouvelles versions, les anciennes repliées dessous.

**Les tests à mettre à jour** :

1. `la petite boule à pics est une seule animation : trois images de la planche, à gauche et à droite, en miroir, sans bouger de sa place (D-0160)`

   Il compte les directions de la petite boule et en veut 2 ; il en attendrait 8. La gauche et la droite, qu'il compare à la planche, sont alors les cases 4 et 5, et non plus 1 et 2. Le reste ne change pas.

2. `sur la planche 9, ne trouve plus ni aperçu décentré ni glissement au-delà de ceux qu’on a regardés`

   Il tient la liste des glissements qu'un script signale et qu'on a déjà regardés. Elle en aurait quatre de plus : `09 glisse 1`, `09 glisse 3`, `16 glisse 1` et `16 glisse 3`. C'est le haut-gauche et
   le haut-droite des deux rugissements : son corps pivote, et sa queue ou sa brume avec lui. Le script signale la même chose, aux mêmes cases, sur le souffle de feu du Bowser classique, dont ces images viennent
   et que tu as validé.

## Éléments cités

- D-0162@55fb79f7 — tes retours de cette nuit-là, mot pour mot : 09 avec des pieds et dans huit directions, 14 dans toutes les directions, 15 et ses mains.
- D-0140@b9be7118 — ta validation du souffle de feu du Bowser classique, dont viennent les images de 09 et de 16.
- D-0160@77de8f91 — tes retours d'avant, où tu demandais si la petite boule était une seule animation : le premier test le vérifie depuis.

## Où regarder

- La page complète, tous les aperçus : [dark-bowser/README.md](../../sources/apercus/dark-bowser/README.md). Pour cette demande, y regarder 09, 14 et 16, en haut-gauche et en haut-droite surtout.

## Options

- **Accepter** (la recommandation). Effort : quelques minutes de l'agent. Risque faible : trois tests nouveaux vérifient ces aperçus, image par image. Réversible : l'historique du dépôt garde l'ancien état.
- **Refuser.** Effort : aucun. Risque : 09 reste de face seulement, 14 à gauche et à droite, et 16 n'existe pas. Réversible aussi.

## Conséquences

- Si tu valides : les trois aperçus prennent leur place, les anciens s'en vont, les deux tests changent comme ci-dessus, et tout est fusionné.
- Si tu refuses : 09 et 14 reviennent à ce qu'ils étaient, et 16 s'en va.
- Sans réponse : la page montre les nouveaux, les anciens repliés dessous, et rien n'est fusionné.

## Recommandation

Valider. Tu peux valider et demander quand même des retouches : dis-le avec ta réponse. Valider ces tests ne valide pas les images.

Vérifié : les trois aperçus mis à leur place, ces deux tests sont les seuls du projet à échouer, avec celui qui compare la page au dossier et que refaire la page suffit à contenter ; changés ainsi, les deux
passent.

Supposé : que ces glissements ne te gênent pas plus ici que sur le Bowser classique.

## Réponses possibles

- `valider` — les trois aperçus prennent leur place, et les deux tests changent.
- `refuser` — 09 et 14 restent comme avant, et 16 s'en va.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit.
