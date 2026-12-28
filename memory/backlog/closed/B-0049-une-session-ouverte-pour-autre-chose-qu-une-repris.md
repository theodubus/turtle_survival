<!-- socle: couche=backlog zone=publique -->
# B-0049 — Une session ouverte pour autre chose qu'une reprise, pendant qu'une passation attend, n'archive pas la session d'avant, et rien ne le lui rappelle

> statut : fait · origine : J-2026-12-28-E · pour : socle · lu : backlog@49202089 · ref : ce commit

En session cloud, une passation manuelle attend sur la branche de la session d'avant. L'humain ouvre une session neuve et y écrit « mets à jour le socle », sans « reprends ». L'agent part de cette branche, dont il porte les commits, réécrit la passation, ouvre sa pull request. La session d'avant, au repos et tout poussé, reste ouverte dans la liste de l'humain, qui s'en étonne : « tu as oublié d'archiver la session precedente ».

Aucune règle ne couvre ce cas :

- les étapes qui archivent sont celles de la reprise, que l'humain n'a pas demandée ;
- `socle session-title running` rappelle d'archiver, mais se tait quand une passation attend : « les étapes de la reprise le disent déjà » (la note 2026-12-22-c) ;
- le skill `socle-update` n'en dit rien, alors que sa première étape prévoit de partir du travail d'une autre session.

L'agent avait lu les étapes de la reprise en lançant la garde ; il les a jugées sans objet, et n'a pas dit à l'humain qu'une session restait ouverte.

Ce que ça coûte : une session finie de plus dans la liste, qui affiche encore une question dont la réponse se donne ailleurs, et que l'humain doit faire archiver.

Piste : dès que la session porte les commits de celle qui a écrit la passation, ou réécrit cette passation, elle l'archive aux conditions de la reprise ; sinon, le rappel de `session-title running` nomme la session d'avant au lieu de se taire, et l'agent la dit à l'humain.

Vu avec le socle 0.6.0.

## Satisfait quand

- [x] l'humain a envoyé l'issue
