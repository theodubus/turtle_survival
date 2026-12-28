<!-- socle: couche=backlog zone=publique -->
# B-0048 — Mise à jour du socle disponible : l'agent ne la dit qu'une fois par session, sous « Ensuite : », jamais sous « Pour toi : » ; l'humain ne la voit pas

> statut : fait · origine : J-2026-12-28-C · pour : socle · lu : backlog@49202089 · ref : ce commit

Une nouvelle version du socle sort, que l'état juge importante. L'humain attend d'en être prévenu ; il ne l'a pas vu, et l'a découvert en passant, le lendemain, dans une réponse sur un autre sujet.

L'état imprime, au démarrage : « mise à jour du socle : la version 0.6.0 est sortie, ce projet a la 0.5.0, et elle vaut la peine — le dire à l'humain en une ligne, une fois dans la session, sous « Ensuite : » et jamais sous « Pour toi : », avec la phrase qui la lance quand il le voudra ».

L'agent a suivi la consigne à la lettre : une phrase, une fois, à la fin de « Ensuite : », dans un message intermédiaire du premier tour, tard le soir. Trois choses la rendent invisible :

- « Ensuite : » dit ce que l'agent fera seul ; l'humain pressé lit « Pour toi : », où elle est interdite ;
- « une fois dans la session » : dite dans un message d'attente, elle manque au récap qui le remplace, et ne revient jamais, même quand la session reprend le lendemain ;
- rien ne garde la trace que l'humain l'a vue, ni n'y a répondu.

Ce que ça coûte : le projet garde une version de retard sans que l'humain l'ait choisi.

Piste : pour une version qui vaut la peine, une ligne à part en tête du récap de fin de lot, redite à chaque session jusqu'à ce que l'humain la lance ou l'écarte.

Vu avec le socle 0.5.0.

## Satisfait quand

- [x] l'humain a envoyé l'issue
