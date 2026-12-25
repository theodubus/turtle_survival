<!-- socle: couche=backlog zone=publique -->
# T-0087 — Les quatre usages proposés pour le mélange 1 des flammes montrés en mouvement, un aperçu chacun, sur la page des flammes

> statut : fait · origine : J-2026-12-25-F · besoin : B-0046 · lu : backlog@ba8f5c8d · ref : J-2026-12-25-I

L'humain veut voir les usages que l'agent propose pour le mélange 1 (D-0178, B-0046). Un GIF par usage, sur la page `sources/apercus/flammes/README.md`, faits par un script du dépôt (C-0018@a033b804) ; rien n'entre dans le jeu :

- **la fin du souffle** : Bowser et Dark Bowser crachent le 5, qui passe au 1 sur la dernière demi-seconde, la gueule encore grande ouverte. Regarder le passage de l'un à l'autre : 20 boules par seconde d'un côté, 36 de l'autre, et une portée différente ;
- **la carapace-fusée** : Bowser qui glisse dans sa carapace (`carapace`, dans `assets/bowser`), le jet sortant derrière lui ; pour Dark Bowser, sa boule à pics qui roule (12 de la page de la planche 9). Ils doivent avancer, le jet et la fumée restant en arrière : sur place, l'effet ne se voit pas ;
- **le geyser de feu** : le jet sort du sol vers le haut, par à-coups, plusieurs de suite, avec le temps mort entre deux. Aucune planche du projet n'a de trou ni de fissure : un sol très simple, et la page le dit ;
- **le grand souffle de Dark Bowser** : l'aspiration, puis le 1, sa fumée (`SUIE_VIOLETTE`) remplacée par les teintes du bout du 5 (`INDIGO`, `NUIT`), à côté du 5 pour comparer.

Chaque titre dit ce qu'on voit (C-0019@7975822a). La page dit que ce sont des propositions, et ce que chacune apporterait au joueur ; l'humain choisit, en garde plusieurs, ou aucune.

## Fait quand

- [x] les quatre usages ont chacun leur aperçu animé sur la page des flammes, et un test vérifie qu'elle montre tous les aperçus
- [x] dans la fin du souffle et le grand souffle, la gueule reste grande ouverte tant que le feu sort, et un test le vérifie
- [x] le lien de la page est donné à l'humain, avec la question : lesquels garder
