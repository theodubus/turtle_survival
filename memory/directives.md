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
