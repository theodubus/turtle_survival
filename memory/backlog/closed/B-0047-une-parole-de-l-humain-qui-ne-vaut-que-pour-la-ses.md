<!-- socle: couche=backlog zone=publique -->
# B-0047 — Une parole de l'humain qui ne vaut que pour la session n'a pas de rangement : la règle en fait une consigne permanente

> statut : fait · origine : J-2026-12-25-L · pour : socle · lu : backlog@d7eb1446 · ref : ce commit

**Ce que le projet faisait** : au début d'une session, l'humain écrit « Ignore le quota hebdo pour cette session ».

**Attendu** : sa parole est gardée mot pour mot, vaut jusqu'à la fin de la session, puis ne revient plus.

**Obtenu** : les instructions disent d'écrire « dans les consignes » toute parole « qui vaut au-delà du tour ». L'agent en a fait une consigne en vigueur, que chaque démarrage injecte, puis l'a levée à la fin en citant la décision même qui la donnait. L'humain a demandé pourquoi une consigne permanente pour une seule session.

**Piste** : dire qu'une parole bornée à la session se consigne en décision de séance seulement, ou donner aux consignes une fin (`jusqu'à : cette session`) que le démarrage lit.

**Ce que ça coûte** : une consigne à lever à la main ; oubliée, elle s'appliquerait à toutes les sessions suivantes.

Vu avec le socle 0.5.0.

## Satisfait quand

- [x] l'humain a envoyé l'issue
