<!-- socle: couche=backlog zone=publique -->
# B-0029 — La branche fusionnée claude/gracious-lamport-8gxspf est supprimée de GitHub

> statut : fait · origine : J-2026-12-02-AS · pour : humain · lu : backlog@b0020b08 · réserve : ménage sur GitHub, que seul l'humain peut faire : l'origine refuse la suppression à la session · trié : L-0013 · ref : ce commit

La pull request #21 est fusionnée, et la branche
`claude/gracious-lamport-8gxspf`, qui porte ensuite la passation, est
contenue dans la branche de travail `ccr-b526ec47-9ah6cd`.
`python3 .socle/socle prune-branches` devait la supprimer à la reprise ;
l'origine l'a refusé à cette session (HTTP 403), comme pour B-0023. Seul
l'humain peut la supprimer, dans la liste des branches du dépôt :
https://github.com/theodubus/turtle_survival/branches. La pull request #21
ne lui en offre pas le bouton (J-2026-12-02-AU).

## Satisfait quand

- [x] la branche `claude/gracious-lamport-8gxspf` n'existe plus sur GitHub
