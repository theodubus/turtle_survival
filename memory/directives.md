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

## C-0004 — L'agent fusionne lui-même ses pull requests, dès que les hooks du socle le permettent

> statut : en vigueur · source : D-0008 · date : 2026-11-30

> « 3 en fait ça sera toi qui fusionnera les PR, mais pour l'instant il y a un problème avec les hooks sur socle qui t'empêche de le faire, je t'y autorise, et la mise a jour qui permettra de le faire arrive »

Réponse à la troisième question de départ (D-0001). Tant que les hooks du socle refusent la fusion à l'agent, l'humain fusionne : l'agent ne contourne pas le refus.

## C-0005 — Fusion par gh api refusée malgré ses trois conditions : rapporter à l'humain la commande et le refus mot pour mot

> statut : en vigueur · source : J-2026-11-30-H · date : 2026-11-30

> « Si une fusion par gh api t'est refusée alors que les trois conditions tiennent, rapporte-moi la commande et le refus mot pour mot. »

Les trois conditions, du même message : le propriétaire et le dépôt sont ceux de l'origine, écrits en toutes lettres ; le champ `sha` est unique et vaut en entier le commit de tête ; le clone a poussé ce commit.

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

## C-0010 — Chaque bug : comportement confirmé, puis jugé vrai bug ou choix voulu ; corrigé seulement s'il est les deux

> statut : en vigueur · source : J-2026-12-02-A · date : 2026-12-02

> « En fait pour chaque bug, je veux confirmer le comportement (as tu de quoi tester/voir ?), une fois confirmé je veux bien voir si c'est un vrai bug et pas une décision de développement (ex décalage pour respecter la perspective) et ensuite seulement si le comportement est confirmé et que c'est un vrai bug, le corriger »

Pour chaque besoin de JA-0002, trois temps, dans l'ordre : l'agent montre le comportement, mesuré ou vu dans le jeu (un test, une partie dans un navigateur sans écran, une vidéo), et l'humain le confirme ; puis ils jugent si c'est un vrai bug ou un choix de développement voulu (un décalage pour respecter la perspective, par exemple) ; la correction ne vient qu'ensuite, et seulement si le comportement est confirmé et que c'est un vrai bug. Elle précise C-0001@4df9d44b, qui reste en vigueur.

## C-0012 — Confirmer un bug vaut pour ceux d'avant le socle ; un bug né depuis ne questionne pas la volonté humaine

> statut : en vigueur · source : J-2026-12-02-I · date : 2026-12-02

> « En revanche c0010 tient : on confirme chaque bug avant de corriger (evidemment si c'est pas un bug que toi meme vient de créer, je parle des bugs que tu trouves qui sont legacy et dont c'est potentiellement un bug ou potentiellement une volonté humaine)
> Si un bug est né après le socle a priori il n'y a pas de question sur la volonté humaine »

Elle précise C-0010@7d58e1e5, qui reste en vigueur : la confirmation avant correction vaut pour les bugs d'avant le socle, que l'agent trouve dans le code, et qui peuvent être un bug ou une volonté de l'humain. Un bug que l'agent vient lui-même de créer se corrige sans elle. Un bug né après le socle ne pose pas, a priori, la question de la volonté humaine.

## C-0013 — Les coefficients et les formules du jeu s'arbitrent en JA-0004, pas comme des bugs

> statut : en vigueur · source : J-2026-12-02-M · date : 2026-12-02

> « 7 de B-0012 : c'est pas un bug, ce genre de chose (coefs et formule) c'est typiquement le genre de choses qu'on arbitrera en Ja0004
> (Formules de déplacement ennemis et autres entités, de vague d'apparition d'ennemis, difficultés, formule de déplacement de projecteurs, fréquence et distance apparition entités, etc)
>
> Je ne réponds donc pas maintenant : on verra ça en ja0004, pour l'instant on ne change rien »

Une question sur un coefficient ou une formule du jeu (les déplacements des ennemis et des autres entités, les vagues d'apparition, la difficulté, le déplacement des projecteurs, la fréquence et la distance des apparitions…) n'est pas un bug : elle se range en JA-0004@16d4244a, où l'humain l'arbitrera, et d'ici là le jeu n'y change rien. Une correction de bug garde les coefficients et les formules tels qu'ils jouent aujourd'hui.

## C-0014 — Planche par planche : la réafficher, demander quoi extraire, extraire, montrer l'animation, la faire valider

> statut : en vigueur · source : J-2026-12-02-AR · date : 2026-12-02

> « voici un zip contenant les planches qui contiennent les images que je veux extraire, tu peux garder les planches dans le repo
>
> je propose de travailler planche par planche, et pour chaque planche, tu me la raffiche, me demande ce que je veux en extraire, une fois que tu as ta réponse tu extrait (avec outil si on a jugé pertinent faire un outil), puis me montre l'animation et me fais valider l'animation
>
> le but est de "collecter"/"produire" des animations, on décidera des fonctionnalités associées plus tard »

Le protocole de D-0036, précisé pour B-0028 : une planche à la fois, sans en enchaîner deux sans la réponse de l'humain ; une animation n'entre dans la bibliothèque qu'après qu'il l'a validée. Les fonctionnalités qui s'en servent se décident plus tard.

## C-0015 — Au moment de choisir la planche suivante, réafficher les planches à l'humain

> statut : en vigueur · source : J-2026-12-02-AV · date : 2026-12-02

> « Raffiche moi les planches au moment de choisir la suivante »

Chaque fois que l'humain choisit la planche suivante de B-0028, l'agent lui
montre d'abord l'aperçu des planches, numérotées, celles déjà traitées
marquées. Elle précise la première étape de C-0014@ff8d2779, qui reste en
vigueur.

## C-0018 — Chaque animation proposée se reconstruit, même après un changement de session ; le code validé suffit

> statut : en vigueur · source : J-2026-12-04-S · date : 2026-12-04

> « Oui pour la consigne, ou en tout cas je veux que chaque animations  que tu me proposes puisse être reconstruite, meme apres un changement de session, pour pouvoir retrouver les regles et facon de construire facilement
>
> Pas besoin de conserver le script pour chaque version intermédiaire, si je valide une nouvelle version de l'animation, ce code suffit »

Réponse à la question de l'agent, après la variante de la chenille faite
hors du dépôt et perdue (J-2026-12-04-Q) : toute animation montrée à
l'humain (une scène, un aperçu, une variante proposée à côté) sort d'un
script du dépôt, commité et poussé avec ce qu'il montre, qu'une session
neuve relance et lit pour en retrouver les règles et la construction ;
jamais d'un script laissé dans le dossier temporaire de la session. Une
variante est un réglage de ce script, pas un script à part. Quand
l'humain valide une version, c'est son code qui se garde ; les versions
intermédiaires n'ont pas à garder le leur.

## C-0019 — Aperçus : des animations complètes, une par action, ses directions dans un GIF, titrées par ce qu'elles font

> statut : en vigueur · source : J-2026-12-05-C · date : 2026-12-05

> « Alors deja une partie des gifs ne correspond pas a la description
>
> Puis j'ai pas demandé 300 gifs (genre si y'a 8 directions pour se déplacer, tu peux juste me donner 1 seul gif avec les 8 directions)
>
> Aussi certains gifs sont faux par rapport au titre ou incomplets, ex le 24 museau beige ou on a juste des morceaux de bowser de dos ("a" il marche, "b" c'est un debut de coup de poing, "c" c'est une fin de coup de poing, "d" pas sur mais ça ressemble a un milieu de coup de poing)
>
> Les images qui se suivent sont pas toujours a côté dans la planche, mais ne me donne pas des demi animations, donne moi des animations complètes et dont le titre correspond a ce qu'on peut faire
>
> Recommence/reprends le travail »

Sur les aperçus animés de la planche 9, faits rangée par rangée
(J-2026-12-05-A) : un aperçu montre une animation complète, du début à
la fin, quitte à réunir des morceaux que la planche range loin l'un de
l'autre ; un GIF par action, toutes ses directions dedans ; un titre qui
dit ce que l'animation fait et ce qu'on peut en faire, vérifié frame par
frame avant d'être montré. Vaut pour les planches suivantes.

## C-0020 — Les aperçus disent dans leur README quand une transition vers la pose neutre est impossible avec la planche

> statut : en vigueur · source : D-0110 · date : 2026-12-09

> « Tu peux le préciser dans le readme quand transition KO avec les images de planche ?
>
> Et je veux que ce soit indiqué quand pas possible/pas existant »

Sur les aperçus de la planche 11 (D-0110) : la page des aperçus (`README.md`
de leur dossier) dit, pour chaque action, quand sa transition depuis ou vers
la pose neutre ne se fait pas avec les images de la planche, ou n'existe
pas ; une transition faite d'images empruntées à d'autres actions ou créées
le dit aussi.

## C-0021 — Quand des aperçus sont supprimés, les autres se renumérotent pour que les numéros se suivent

> statut : en vigueur · source : D-0116 · date : 2026-12-10

> « oublie pas de renuméroter si y'a des trucs a supprimer »

Sur les aperçus des planches (D-0115, puis D-0116) : un aperçu retiré, ou
réuni à un autre, ne laisse pas de trou ; les suivants se renumérotent, la
page et le tableau des transitions avec eux, et le journal dit l'ancien
numéro de chacun. Un bis garde le numéro de l'aperçu dont il est une version.

## C-0022 — Un aperçu validé reste dans le dépôt mais sort du README, qui ne garde que ce qui est à retravailler

> statut : en vigueur · source : D-0119 · date : 2026-12-12

> « 11 on le valide comme ça, on le conserve mais enlève le du readme comme ça dans le doc on garde que les choses ou il faut potentiellement retravailler »

Sur les aperçus des planches (D-0119, à propos de 11, 12, 13, 17 et 18 de la
planche 11) : un aperçu que l'humain valide garde son GIF et sa recette dans le
dépôt, pour l'extraction, mais sa section sort de la page des aperçus ; la page
ne montre que ce qui n'est pas encore validé.

## C-0023 — Les animations se terminent d'abord ; les nouveaux ennemis, et l'utilité de chaque animation, se décident après

> statut : en vigueur · source : D-0141 · date : 2026-12-22

> « Idée 1 : non on termine les animations avant, le rajout d'ennemis viendra apres 
> Idee 2 : je déciderai apres de l'utilité des animations, l'idée c'est deja d'avoir le materiel pour facilement rajouter des fonctionnalités apres »

Réponse aux deux premières idées de la revue de cap (J-2026-12-22-AK), rejetées :
les planches se terminent avant qu'un ennemi entre dans le jeu, et une planche se
montre et se corrige sans demander à quoi ses animations serviront. Dans le même
sens que D-0036 et C-0014@ff8d2779 ; une revue de cap ne les repropose pas sans fait
nouveau.

## C-0024 — Une animation reste jouable par son nom, même redite par une autre ; une même image ne se stocke qu'une fois

> statut : en vigueur · source : D-0143 · date : 2026-12-23

> « Doublons 21 et 36 : attention a ne pas confondre 2 choses : la possibilité de construire l'animation et le stockage de l'image
>
> Meme si certaines de ces animations sont en partie identique, je veux toutes pouvoir les jouer facilement et qu'elles restent facilement identifiables
>
> En revanche oui ça ne sert a rien de stocker plusieurs fois les images effectivement
>
> C'est ce que tu avais en tête ? »

Réponse à D-0143, qui proposait de retirer deux aperçus de la planche 11 dont
les images sont déjà dans un autre. Deux choses distinctes : l'animation, qui
garde son nom, son aperçu et sa façon de se jouer même si ses images servent
ailleurs ; et l'image, que le dépôt ne garde qu'une fois, au pixel près, les
animations qui s'en servent la désignant. Aucune animation ne se retire donc
pour cause de doublon. Vaut pour toutes les planches, à l'extraction dans
`assets/`.

## C-0025 — La page donnée à l'humain montre tous les aperçus de la planche, à jour, jamais les seuls refaits à part

> statut : en vigueur · source : J-2026-12-23-U · date : 2026-12-23

> « J'ai deja dit plusieurs fois que je veux la page avec tous les appercus, pas juste ceux refaits »

Il l'avait dit dans D-0149 (« je les validerai tous d'un coup ») et D-0152 (« quand le readme complet des appercus sera a jour »). Un seul lien, le README de la planche, où chaque aperçu est là dans sa dernière version, même quand un test attend
encore sa réponse : la nouvelle version s'y montre, l'ancienne repliée dessous. C-0022@803b3c10 reste : seul ce qu'il a validé sort de la page ; la planche 9 se valide d'un coup, tout y reste donc jusque-là.

## C-0027 — Un aperçu n'entre dans les tests qu'une fois validé ; d'ici là, un script à côté de lui le vérifie

> statut : en vigueur · source : D-0190 · date : 2026-12-28

> « Je valide D0189 et D0188 et les trois points de la revue de cap »

Première suggestion de la deuxième revue de cap (J-2026-12-27-I), retenue. Tant qu'un aperçu se corrige, ses vérifications vivent dans un script à côté de lui, que l'agent et le relecteur
lancent ; elles entrent dans `tests/` à sa validation, ou à son extraction. Les tests déjà écrits restent sous la politique, point 2 : en changer ou en retirer un demande toujours l'accord de l'humain.

## C-0028 — Seuls les GIF validés vont dans la branche principale ; les autres, sur une branche jetable

> statut : en vigueur · source : D-0190 · date : 2026-12-28

> « Je valide D0189 et D0188 et les trois points de la revue de cap »

Deuxième suggestion de la même revue, retenue. Les scripts vont dans la branche principale ; un GIF pas encore validé reste sur une branche `proto/`, où la page que l'on donne à l'humain est complète et à jour (C-0025@2df96e2e). L'historique est
passé de 265 à 604 Mo en cinq jours ; ce qui y est déjà y reste. Les aperçus des planches 12 et 10 sont déjà fusionnés, tels qu'il les juge.

## C-0029 — Tout valider avant la suite du jeu ; d'autres animations viendront peut-être, pas maintenant

> statut : en vigueur · source : D-0190 · date : 2026-12-28

> « En revanche on fini d'abord de tout valider avant de passer a la suite du jeu
> Et on est pas a l'abri que dans le futur on ajoute ou corrige d'autres animations, juste plus maintenant »

Réponse à la troisième suggestion, retenue : l'étape des animations finit avec les planches 12 et 10, une fois qu'il a dit quoi en garder, que c'est extrait et qu'il l'a validé. Alors seulement vient la suite du jeu. La
bibliothèque n'est pas fermée pour autant : une animation pourra s'ajouter ou se corriger plus tard, à sa demande. Dans le sens de C-0023@cd2e5885, qui reste.

## C-0030 — Le mode de passation par défaut est le manuel : aucune session ne se programme sans que l'humain le demande

> statut : en vigueur · source : D-0191 · date : 2026-12-28

> « Par defaut : mais normalement avec le socle c'est deja le par defaut non ?? »

Réponse à la question de l'agent, qui allait lancer une session de lui-même : « Je note le mode manuel comme mode par défaut, pour toutes les passations ? ». Le mode est le « prompt à copier » du skill
`socle-handoff` : la passation s'écrit sans heure de départ, l'agent ne crée ni session ni réveil de passation, et le récap dit d'écrire « reprends » dans une session neuve. « Auto », dit pour une fois, programme la suivante, et rien de
plus. Sans cette consigne, la version 0.5.0 du socle programme la session suivante.

## C-0031 — L'agent travaille jusqu'à 85 % de la semaine d'usage, au lieu des 75 % par défaut du socle

> statut : en vigueur · source : D-0193 · date : 2026-12-28

> « Oui on lève C0016, mais on passe le quota hebdo a 85% si c'est pas deja le cas »

Dit en levant C-0016@32d11f4c, qui ne mettait pas de limite. Un lot, un sous-agent ou une session programmée part tant que l'utilisation de la semaine, son coût estimé compris, reste sous 85 % ; au-delà, l'agent range et le dit. La fenêtre de cinq heures suit les règles du socle. Le même
réglage dans la politique, que l'humain seul écrit, est B-0050.

## C-0032 — Un aperçu : une seule revue adversariale, une fois validé, avant que son code entre dans le jeu

> statut : en vigueur · source : J-2026-12-29-AJ · date : 2026-12-29

> « Ok, juste ça sert de faire une revue adversariale a chaque retouche ? »
>
> « Ok, transmets la consigne à la session suivante »

Entre ces deux messages, l'agent avait répondu non, et proposé ce texte, que le second accepte : « Consigne : pas de revue adversariale tant qu'un aperçu n'est pas validé. Une seule, à sa validation, avant que son code entre dans le jeu. Elle reste obligatoire pour le code du jeu et les garde-fous. »
D'ici là, l'agent relit lui-même, et le script de vérification contrôle.

## C-0033 — Biomes : peu d'éléments, chacun montré avec son interaction ; trop lourde, l'élément sort

> statut : en vigueur · source : J-2026-12-30-T · date : 2026-12-30

> « Biomes : y'a pas mal d'éléments avec lesquels on a pas programmé d'interaction, et l'interaction en soit serait une fonctionnalités (que j'ai pas forcement demandé)
>
> Je veux pas qu'il y ait rien dans les biomes mais je veux pas plein d'éléments non demandés non plus
>
> Pour chaque élément que tu ajoutes (arbre, feuille, champignon, etc) Je veux aussi voir comment on interagi avec, est ce qu'on le traverse, doit le contourner, est ce que l'arbre se brûle, est ce que la glace fait glisser, etc
> Et je jugerai ce qui doit rester
>
> Si l'interaction avec un objet est trop lourde ça degage »

Un élément d'un biome ne se propose qu'avec son interaction, vue en mouvement : à pied, en boule, au feu, et avec les Mario. L'agent retire de lui-même ce dont l'interaction serait lourde, ou serait une fonctionnalité de plus ; du reste, l'humain juge.
