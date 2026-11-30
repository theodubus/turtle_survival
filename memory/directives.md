<!-- socle: couche=consignes zone=publique -->
# Consignes

Les consignes durables de l'humain : une règle, une préférence, une
interdiction qui vaut au-delà du tour. Une par entrée : sa ligne de résumé
en titre, que le démarrage donne à chaque session, sa source, et son texte
exact, cité mot pour mot, qui ne change jamais. Seule la parole de
l'humain, une demande qu'il a validée, lève une consigne.

## C-0001 — Un bug du jeu ne se corrige qu'après l'avoir réexpliqué, reconfirmé ensemble et validé par l'humain

> statut : en vigueur · source : J-2026-11-30-B · date : 2026-11-30

> « Un deuxieme de correction des bugs du jeu, tu peux deja mettre un / des besoins dedans concernant les bugs non corrigés
>
> On ne les corrigera pas, tu me les reexpliquera et on les reconfirmera avant, puis je validerai »

Les besoins du jalon de correction des bugs se posent sans être corrigés : avant d'en corriger un, l'agent le réexplique à l'humain, ils le reconfirment ensemble, puis l'humain valide.

## C-0002 — L'agent ne fusionne jamais ses pull requests : l'humain les fusionne

> statut : levée · levée-par : D-0008 · source : J-2026-11-30-C · date : 2026-11-30

> « C'est moi qui fusionne tes pull requests : n'essaie pas de les fusionner. »

## C-0003 — La branche ccr-30553fdd-xcu3cm ne se modifie ni ne se supprime : elle garde les corrections d'avant le socle

> statut : en vigueur · source : J-2026-11-30-C · date : 2026-11-30

> « Ne modifie pas la branche ccr-30553fdd-xcu3cm, et ne la supprime pas : elle garde des corrections faites avant le socle (point 2). »

Le point 2 du message de l'humain demande d'intégrer ces corrections plus tard, dans le jalon des bugs, après les avoir réexpliquées, reconfirmées ensemble et validées.

## C-0004 — L'agent fusionne lui-même ses pull requests, dès que les hooks du socle le permettent

> statut : en vigueur · source : D-0008 · date : 2026-11-30

> « 3 en fait ça sera toi qui fusionnera les PR, mais pour l'instant il y a un problème avec les hooks sur socle qui t'empêche de le faire, je t'y autorise, et la mise a jour qui permettra de le faire arrive »

Réponse à la troisième question de départ (D-0001). Tant que les hooks du socle refusent la fusion à l'agent, l'humain fusionne : l'agent ne contourne pas le refus.

## C-0005 — Fusion par gh api refusée malgré ses trois conditions : rapporter à l'humain la commande et le refus mot pour mot

> statut : en vigueur · source : J-2026-11-30-H · date : 2026-11-30

> « Si une fusion par gh api t'est refusée alors que les trois conditions tiennent, rapporte-moi la commande et le refus mot pour mot. »

Les trois conditions, du même message : le propriétaire et le dépôt sont ceux de l'origine, écrits en toutes lettres ; le champ `sha` est unique et vaut en entier le commit de tête ; le clone a poussé ce commit.

## C-0006 — La pull request de la mise à jour du socle (note 2026-11-30-a) se fusionne par l'humain seul, après le compte rendu

> statut : levée · levée-par : D-0011 · source : J-2026-11-30-H · date : 2026-11-30

> « Ne fusionne pas cette pull request : elle change des fichiers protégés, je la fusionne après avoir lu ton compte rendu. »

Une exception à C-0004@fa1a07ae pour cette seule pull request, celle de la branche `ccr-7a04459e-udq30d` qui porte la mise à jour du socle.

## C-0007 — À chaque mise à jour du socle, l'adaptateur Python posé à tort se retire, sans corriger le moteur protégé

> statut : en vigueur · source : J-2026-11-30-J · date : 2026-11-30

> « Ne le corrige pas toi-même : le moteur est protégé. »
>
> « D'ici là, à chaque mise à jour, retire l'adaptateur Python que l'installeur pose, comme cette fois. »

« Le » est le défaut de détection de B-0019, que le socle corrige de son côté ; « d'ici là », jusqu'à la mise à jour du socle qui apporte ce correctif. Le retrait, comme le 30 novembre : le fichier `python.toml` que l'installeur pose dans le dossier des adaptateurs supplémentaires, supprimé avant tout commit. Le message entier est au journal.

## C-0008 — Les heures données à l'humain se disent à l'heure de Paris, pas en UTC

> statut : en vigueur · source : J-2026-11-30-Q · date : 2026-11-30

> « Donne le temps en heure de paris, pas en UTC quand tu donnes des heures »

Toute heure que lit l'humain (récap, demande, titre d'une session programmée, heure d'un réveil ou d'une attente) se dit à l'heure de Paris, heure d'hiver ou d'été selon la date. Les heures que le moteur écrit lui-même (passation, métadonnées) restent en UTC.

## C-0009 — L'agent suit lui-même ses pull requests, et les fusionne

> statut : en vigueur · source : J-2026-11-30-S · date : 2026-11-30

> « Oui c'est toi qui suit le PR et les fusionne »

Réponse à la question de l'agent : suivre la pull request #8 dans la session (ses commentaires, ses revues, sa CI). « Les » vaut pour ses pull requests en général : l'agent s'abonne à l'activité de chacune qu'il ouvre, et la fusionne lui-même aux conditions du skill `socle-batch`, comme le dit déjà C-0004@fa1a07ae.
