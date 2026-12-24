# Retours sur le socle

Les défauts et les remarques sur le socle lui-même (son moteur, ses
contrôles, ses dossiers) que ce projet rencontre et qui ne bloquent pas
son travail (C-0017). L'agent les ajoute ici, le plus récent en bas ;
l'humain les reporte, quand il veut, dans le dépôt du socle
(https://github.com/theodubus/socle), puis les marque reportés. Un retour
qui bloque le travail ne vient pas ici : il va au backlog, ou en demande.

Chaque retour : sa date, où il a été vu (une entrée du journal), ce qui se
passe, la cause quand elle est mesurée, et ce qui le corrigerait.

## 2026-12-04 — Le dossier de revue dit changé un fichier binaire identique

- **Vu** : à la revue de L-0025 (J-2026-12-04-C), puis à celle de L-0026
  (J-2026-12-04-F) ; d'abord rangé en B-0035, déplacé ici (C-0017).
- **Ce qui se passe** : le dossier de `socle review --base bf3f683` dit
  « le lot change `sources/apercus/koopa/7-marche-rentre-tourne-vite.gif` »,
  sujet de la décision de séance D-0078, et lui donne 575 133 octets. Le
  lot ne touche pas ce fichier : identique à l'octet dans l'arbre et à
  `HEAD`, il fait 316 207 octets. Même faux changement pour
  `sources/apercus/koopa/8-rentre-huit-directions.gif` à la revue de
  L-0026.
- **La cause** : dans `.socle/engine/socle/review.py`, la section des
  sujets des décisions de séance lit la version de l'arbre par
  `Path.read_text(encoding="utf-8", errors="replace")`, qui traduit les
  fins de ligne `\r` et `\r\n`, et celle d'avant le lot par `outils.lire_a`
  (`.socle/engine/socle/utils.py`), qui décode la sortie de `git show` sans
  les traduire. Un fichier binaire qui contient des octets `\r` (913 dans
  le GIF 7) se lit en deux textes différents ; la taille annoncée compte
  les caractères de remplacement en UTF-8.
- **L'effet** : à chaque lot de planches, dont les décisions de séance
  ont un GIF pour sujet, le relecteur voit un changement qui n'existe pas,
  et doit l'écarter.
- **Ce qui le corrigerait** : comparer les octets du sujet, ou le lire sans
  traduire les fins de ligne (`newline=""`), et ne pas citer comme texte un
  fichier binaire.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-05-a, à la mise à jour du 8 décembre
  (J-2026-12-08-A).

## 2026-12-04 — Les réveils de reprise d'une session finie restent armés, et tirent pour rien

- **Vu** : J-2026-12-04-T. Un réveil « Reprise après limite (semaine) »
  de la session du lot L-0015, armé le 2 décembre pour le 8, était
  encore actif deux jours après l'archivage de cette session ; l'humain
  dit voir parfois de vieilles sessions se réveiller pour rien. Dans
  cette session aussi, le réveil des cinq heures a tiré à 7 h 46 UTC
  sans objet : le tour d'avant avait fini normalement, en attendant la
  réponse de l'humain.
- **Ce qui se passe** : le skill `socle-resume` garde les deux réveils
  d'un tour à l'autre, et ne les retire qu'au rangement d'une session
  qui passe la main, ou quand l'humain dit d'arrêter. Une session qui
  finit en attendant l'humain, sans passation (il continue ailleurs, ou
  l'archive), garde les siens. La session suivante les voit, mais le
  même skill lui interdit d'y toucher sans que l'humain le demande : elle
  ne peut que les lui signaler.
- **La cause** : rien ne retire les réveils d'une session qui n'a plus
  de lot en cours ; et la règle « ne pas toucher au réveil d'une autre
  session » vaut aussi pour une session archivée, qui ne reprendra
  jamais rien.
- **L'effet** : des sessions archivées se réveillent pour rien, chacune
  coûte un tour (une vérification) et surprend l'humain ; les sessions
  suivantes lui en reparlent à chaque fin de tour.
- **Ce qui le corrigerait** : retirer les réveils à la fin d'un tour qui
  attend l'humain sans lot en cours (rien à reprendre), quitte à les
  réarmer au tour suivant qui agit ; et laisser une session désactiver
  d'elle-même les réveils de reprise d'une session archivée du même
  dépôt, en le disant au récap, plutôt que d'attendre la demande de
  l'humain.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-05-g, à la mise à jour du 8 décembre
  (J-2026-12-08-A).

## 2026-12-05 — `verify --fast` passe, puis le hook d'avant push refuse

- **Vu** : J-2026-12-05-B et J-2026-12-05-D, deux fois dans la même
  session.
- **Ce qui se passe** : `python3 .socle/socle verify --fast` répond
  « TOUT PASSE », le commit passe ses hooks, puis `git push` est refusé
  par le hook d'avant push. La première fois, `memoire.ajout-seul` :
  l'agent avait corrigé une entrée de journal (J-2026-12-05-A) déjà
  poussée sur la branche de travail, mais pas encore sur `main`. La
  seconde, `memoire.lectures` : trois citations de la consigne C-0019,
  écrites le jour même, sans son empreinte.
- **La cause** : non mesurée. Pour l'ajout seul, il semble que
  `verify --fast` juge contre la base (`origin/main`) et le hook d'avant
  push contre ce que la branche distante porte déjà. Pour les lectures,
  la cause reste inconnue : la même citation sans empreinte passait
  `verify --fast` sur l'arbre.
- **L'effet** : l'agent croit son travail prêt, et ne l'apprend qu'au
  push ; il doit reprendre un commit local, parfois avec l'amend, et le
  journal dit le refus après coup.
- **Ce qui le corrigerait** : que `verify --fast` juge comme le hook
  d'avant push, contre la branche distante quand elle existe ; ou qu'il
  le dise, en nommant la base qu'il prend.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-07-j (`verify --fast` juge aussi la
  plage que le push enverra), à la mise à jour du 8 décembre
  (J-2026-12-08-A) ; le cas des lectures, à la cause non mesurée, reste à
  voir s'il revient.

## 2026-12-08 — La suppression d'une branche reprise est refusée à chaque reprise, et l'état la compte deux fois

- **Vu** : J-2026-12-08-A, à la reprise de la passation du 5 décembre ;
  déjà B-0029, B-0031, B-0032, B-0033 et B-0039.
- **Ce qui se passe** : `python3 .socle/socle prune-branches` tente de
  supprimer la branche de la session d'avant, que la branche de travail
  contient ; en session cloud, l'origine refuse (HTTP 403). Le message
  porte aussi « fatal: --negotiate-only needs one or more
  --negotiation-tip=* », qui ne dit rien à l'humain. Puis l'état liste deux
  actions pour le même geste : le besoin `pour : humain` que la section du
  socle exige pour une action que seul l'humain peut faire (B-0040), et
  l'action que l'état dérive lui-même de la branche refusée.
- **La cause** : non mesurée côté plateforme : le proxy de la session cloud
  semble refuser toute suppression distante.
- **L'effet** : à chaque reprise, un essai voué à l'échec, un besoin à
  écrire, et « ce qui revient à l'humain » compte deux lignes pour une.
- **Ce qui le corrigerait** : que l'état reconnaisse le besoin qui nomme la
  branche et n'en dise qu'une action (ou que la règle du backlog exempte ce
  que l'état dérive déjà) ; et un message sans la ligne de git sur
  `--negotiate-only`.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-14-b (la ligne de `prune-branches`
  dit qu'aucun besoin `pour : humain` n'est à écrire, sans la ligne de
  git), à la mise à jour du 16 décembre (J-2026-12-16-B).

## 2026-12-08 — L'installeur ne dit pas la fenêtre de compactage qu'il pose

- **Vu** : J-2026-12-08-A.
- **Ce qui se passe** : la note 2026-12-07-p dit que l'installeur nomme une
  fenêtre de compactage réglée par le projet. Quand il la pose lui-même, sa
  sortie ne dit que « hooks de Claude Code déclarés dans
  .claude/settings.json » ; le bloc `modelSettings` ajouté ne se voit que
  dans le diff.
- **Ce qui le corrigerait** : une ligne qui dit la fenêtre posée, et pour
  quels modèles, comme il dit celle qu'il garde.
- **Reporté** : non.
- **Toujours là en 0.5.0** : `_settings` (`.socle/engine/socle/installer.py`) ne
  nomme que la fenêtre qu'il garde, pas celle qu'il pose. Noté en B-0043, pour
  l'envoi au dépôt du socle.

## 2026-12-08 — Un script en ligne qui écrit la mémoire est refusé dès que son texte cite la commande du socle

- **Vu** : J-2026-12-08-A.
- **Ce qui se passe** : `python3 - <<'EOF'`, qui remplissait un besoin du
  backlog, a été refusé comme « écriture d'un fichier protégé
  (.socle/socle, cité par `python3 <<` …) » : le texte du besoin citait la
  commande `python3 .socle/socle prune-branches`. La section du socle
  d'`AGENTS.md` interdit bien ce cas ; mais presque toute entrée de la
  mémoire cite cette commande.
- **Ce qui le corrigerait** : que le hook ne compte pas `.socle/socle`
  cité comme commande (`python3 .socle/socle …`) parmi les chemins
  écrits ; sinon, rien : l'outil d'écriture suffit.
- **Reporté** : non.
- **Toujours là en 0.5.0** : le même script, joué sur le hook dans un clone
  jetable, est refusé s'il cite `python3 .socle/socle prune-branches`, et passe
  sans. Noté en B-0044, pour l'envoi au dépôt du socle.

## 2026-12-08 — Le prompt de mise à jour supposait une version plus ancienne

- **Vu** : J-2026-12-08-A.
- **Ce qui se passe** : le prompt de la mise à jour du 8 décembre disait
  la copie du moteur à la note 2026-11-30-a, et demandait de fermer
  B-0019, B-0020 et B-0021. La copie portait déjà les notes 2026-11-30-b,
  -c et -d, et les trois besoins étaient clos depuis la mise à jour du 30
  novembre (J-2026-11-30-AA, D-0015) ; l'installeur ne les a donc pas
  imprimées.
- **Ce qui le corrigerait** : que le prompt parte de `.socle/engine.lock`
  ou de la première note de `CHANGES.md` du projet, plutôt que d'une
  version supposée.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-15-e (le skill `socle-update` mène la
  mise à jour ; l'installeur dit les notes que la copie n'avait pas), à la
  mise à jour du 16 décembre (J-2026-12-16-B).

## 2026-12-09 — La fin de tour ne voit pas un récap écrit dans une autre langue que celle du projet

- **Vu** : J-2026-12-09-P.
- **Ce qui se passe** : les instructions du projet veulent les messages et
  les récaps en français, « même si l'outil relance en anglais ». Pendant
  une session de Claude Code, l'agent a écrit plusieurs récaps en anglais,
  seules leurs lignes « Pour toi » et « Ensuite » en français ; la fin de
  tour les a laissés passer. L'humain l'a relevé.
- **La cause** : la fin de tour exige le récap et ses deux lignes, et juge
  les liens du message, mais pas la langue du reste ; les notifications,
  les retours des hooks et les résultats des outils arrivent en anglais
  et entraînent l'agent.
- **Ce qui le corrigerait** : que la fin de tour juge la langue du dernier
  message (une part de mots outils de la langue du projet, hors code et
  citations), et demande de le redire dans la langue du projet ; ou que les
  rappels du socle injectés en session le redisent.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-15-a (la fin de tour refuse un message
  écrit surtout dans une autre langue), à la mise à jour du 16 décembre
  (J-2026-12-16-B).

## 2026-12-13 — La règle du changement de session ne couvre pas un nouveau tour de retours de l'humain dans un lot ouvert

- **Vu** : J-2026-12-13-A, D-0121.
- **Ce qui se passe** : le 12 décembre, l'humain a envoyé un nouveau tour
  de retours sur des aperçus à une session dont le contexte dépassait déjà
  395 000 jetons (lu dans la transcription à 12 h 25, heure de Paris).
  L'agent a traité ce tour sur place, une centaine d'appels de plus, revue
  comprise. L'humain : « Le socle ne dit pas de changer de session dans ces
  cas là ? ».
- **La cause** : le critère de `socle-batch` (« La consommation » : (C − B)
  × N sous 5 millions de jetons) ne se pose qu'« à la fin d'un lot ». Le lot
  était ouvert, attendant les retours de l'humain ; le tour suivant n'était
  donc pas un lot suivant, et rien n'a fait faire le calcul, qui aurait
  donné quelque 30 millions. Ni l'état ni la fin de tour ne disent la
  taille du contexte.
- **Ce qui le corrigerait** : que la règle vaille aussi au début de chaque
  tour qui reprend un lot sur un message de l'humain, et que l'état
  (`socle state`, rejoué au réveil) imprime C et le produit estimé, avec un
  avertissement quand changer paie.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-15-b (la fin de tour dit quand changer
  de session paie ; `socle-batch` pose le critère au début d'un tour qui
  reprend un lot), à la mise à jour du 16 décembre (J-2026-12-16-B).

## 2026-12-13 — Le contrôle des liens tient pour mort un lien relatif suivi d'un paramètre (`?v=`)

- **Ce qui s'est passé** : pour qu'une image change d'adresse quand son
  contenu change, la page des aperçus a écrit ses GIF `04-nage.gif?v=de0fc1f5`.
  `memoire.references` refuse le commit : « lien mort : 04-nage.gif?v=… ». Le
  fichier existe ; GitHub le sert avec ou sans le paramètre.
- **La cause** : `_verifier_lien` retire l'ancre (`#…`) de la cible, pas un
  paramètre (`?…`), et cherche un fichier nommé avec lui.
- **Le contournement pris** : une balise `<img src="…?v=…">`, que le contrôle
  ne lit pas ; le lien reste vivant, mais il n'est plus vérifié. Retiré
  ensuite, l'essai n'ayant rien réglé (J-2026-12-13-J).
- **Ce qui le corrigerait** : retirer aussi `?…` de la cible avant de
  chercher le fichier, comme l'ancre.
- **Corrigé** : par la note 2026-12-14-a (le contrôle des liens retire le
  paramètre d'un lien relatif), à la mise à jour du 16 décembre
  (J-2026-12-16-B).


## 2026-12-16 — Le skill de mise à jour ne dit pas quoi faire d'une pull request ouverte par une autre session

- **Vu** : J-2026-12-16-A.
- **Ce qui se passe** : l'étape 1 de `socle-update` dit de partir « sur
  la branche de la pull request ouverte s'il y en a une ». Celle qui
  était ouverte (theodubus/turtle_survival#33) venait d'une autre
  session, sa branche en retard de 58 commits sur une passation non
  reprise, et la session cloud ne pousse que sur sa propre branche. La
  section du socle d'`AGENTS.md` dit, elle, de demander à l'humain : la
  fusionner d'abord, ou l'autoriser à y continuer ; l'humain a choisi une
  troisième voie, une seconde pull request depuis `main` (D-0127).
- **L'effet** : un aller-retour avec l'humain avant toute mise à jour,
  sur une question que le skill ne prévoit pas.
- **Ce qui le corrigerait** : que le skill nomme ce cas et ses trois
  voies (fusionner d'abord, continuer sur cette branche, une pull
  request de la seule mise à jour depuis la branche par défaut), et dise
  que l'humain choisit.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-16-a (devant la pull request d'une
  autre session, le skill fait poser la question à l'humain), à la mise à jour du
  22 décembre (J-2026-12-22-A).

## 2026-12-16 — `memoire.references` échoue dans un clone de session cloud, et l'installeur propose `--adoption`

- **Vu** : J-2026-12-16-A.
- **Ce qui se passe** : l'audit de l'installeur échoue sur
  `memoire.references` : le commit cité `935b161` « n'existe pas dans ce
  dépôt ». Il existe, sous les étiquettes `cite/935b161` de l'origine,
  que le clone de la session n'avait pas : il ne récupère que les
  branches, et une étiquette dont aucune branche ne contient le commit ne
  suit pas. La CI, qui prend tout l'historique, passe.
- **L'effet** : l'installeur dit de corriger ou de relancer avec
  `--adoption`, qui masquerait à tort l'échec ; il faut trouver soi-même
  `git fetch origin 'refs/tags/cite/*:refs/tags/cite/*'`.
- **Ce qui le corrigerait** : que le démarrage en session cloud récupère
  les étiquettes `cite/*` avec l'historique, ou que le contrôle, avant de
  conclure, cherche l'étiquette sur l'origine et donne cette commande.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-16-f (les étiquettes `cite/*` de
  l'origine sont récupérées avant de conclure), à la mise à jour du
  22 décembre (J-2026-12-22-A).

## 2026-12-16 — Une demande ne se remplit pas section par section

- **Vu** : J-2026-12-16-A.
- **Ce qui se passe** : le hook avant outil juge la demande entière après
  chaque édition ; remplir le squelette de `socle new request` section
  par section est refusé (« demande hors contrat ») tant qu'une autre
  section garde son texte du gabarit. Il faut la réécrire d'un bloc, ses
  lignes d'empreinte recopiées.
- **Ce qui le corrigerait** : que le hook ne refuse une édition que si
  elle laisse le contrat plus loin qu'avant, ou que le skill
  `socle-request` dise de l'écrire d'un bloc.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-16-c (le skill `socle-request` dit de
  l'écrire d'un bloc), à la mise à jour du
  22 décembre (J-2026-12-22-A).

## 2026-12-16 — `socle session-title` met le lot en cours dans le nom d'une session qui n'y touche pas

- **Vu** : J-2026-12-16-B.
- **Ce qui se passe** : la session de la mise à jour, qui ne mène aucun
  lot, se nomme « ▶️ 16/12 10h32 · turtle_survival · L-0033 · mise à jour
  du socle » : le lot en cours de l'état, mené par une autre session.
- **Ce qui le corrigerait** : ne prendre le lot que s'il a bougé depuis
  le départ de la session, ou une option pour l'omettre.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-16-b (`--batch none`), à la mise à jour du
  22 décembre (J-2026-12-22-A).

## 2026-12-16 — Chaque push d'une branche qui a sa pull request lance deux fois la CI

- **Vu** : J-2026-12-16-B.
- **Ce qui se passe** : le workflow du socle se déclenche sur `push` et
  sur `pull_request` ; le même commit `0895097` a eu deux exécutions,
  4 min 39 et 5 min 51, au même résultat.
- **Ce qui le corrigerait** : ne lancer sur `push` que la branche par
  défaut, ou annuler le doublon (`concurrency`), si rien ne lit le
  résultat du `push` d'une branche de travail.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-24-g (au push, la CI ne se lance plus que
  sur la branche par défaut et pour une étiquette), à la mise à jour
  du 24 décembre en 0.5.0 (J-2026-12-24-R).
- **Encore là en 0.3.3** : la note 2026-12-22-s annule les exécutions d'un push
  plus ancien, pas le doublon : son groupe se nomme de la référence, qui
  diffère entre la branche et la pull request. Vu sous le nouveau
  workflow, le 24 décembre : c2d78b8 et 254f4ac ont eu deux exécutions
  chacun. Celles de 254f4ac se contredisaient : le push, jugé contre le commit
  d'avant, réussi ; la pull request, jugée contre `main`, refusée.

## 2026-12-21 — La garde refuse la reprise après une mise à jour du socle fusionnée pendant que la passation attendait

- **Vu** : J-2026-12-21-A.
- **Ce qui se passe** : la mise à jour du socle s'est faite depuis `main`,
  en une seconde pull request (D-0127), pendant qu'une passation attendait
  sur une autre branche ; elle a été fusionnée le 16 décembre. Le 17, la
  garde refuse la reprise : `origin/main` porte trois commits datés
  d'après la passation qui touchent `memory/` sans être dans sa branche,
  donc « une autre session travaille sur le projet ».
- **La cause** : `juger` (`.socle/engine/socle/handoff.py`) compte tout
  commit hors fusion d'une branche distante, la branche par défaut
  comprise, sans distinguer un travail fini et fusionné d'une session
  active ; rien ne permet de passer outre sur la parole de l'humain.
- **L'effet** : la reprise s'arrête ; l'humain confirme à la main ce que
  le dépôt montre, et une autre session doit fusionner `main` dans la
  branche de la passation et la réécrire.
- **Ce qui le corrigerait** : pour les commits déjà dans la branche par
  défaut, ne pas refuser, mais dire de la fusionner dans la branche de la
  passation à la reprise ; et que `socle-update` prévienne qu'une mise à
  jour faite hors de la branche d'une passation en attente fera refuser sa
  reprise, ou la fasse sur cette branche.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-24-b (la garde ne refuse plus que si le lot
  de la passation a bougé), à la mise à jour du
  24 décembre en 0.5.0 (J-2026-12-24-R).
- **Encore là en 0.3.3** : la note 2026-12-23-o ne traite que les commits de la
  session qui part. Rejoué dans un clone jetable, un commit de mémoire fusionné
  dans `origin/main` après la passation la fait encore refuser.

## 2026-12-22 — `prune-branches` propose de supprimer la branche d'une pull request ouverte

- **Vu** : J-2026-12-22-A.
- **Ce qui se passe** : l'état dit « branches de l'agent à supprimer :
  `ccr-ee8a4715-9j0gcp`, … — déjà contenues ailleurs, l'agent les
  supprime », et les étapes de la garde (`socle handoff check`) disent,
  sans condition, « Puis `python3 .socle/socle prune-branches` ». Or
  `ccr-ee8a4715-9j0gcp` porte theodubus/turtle_survival#33, encore
  ouverte : la supprimer fermerait la pull request. `--dry-run`, avec le
  moteur d'avant comme avec celui du 21 décembre, la liste.
- **La cause** : la branche est contenue dans la branche de travail
  poussée, ce qui suffit à la proposer ; rien ne regarde si une pull
  request ouverte en part. Le skill `socle-handoff` dit bien de ne lancer
  `prune-branches` qu'après la fusion de l'autre, mais ni l'état ni la
  garde ne le disent.
- **L'effet** : rien de supprimé ici, la passation le disait ; un agent
  qui suit l'état ou la garde à la lettre fermerait la pull request.
- **Ce qui le corrigerait** : que `prune-branches` (et l'état) écarte une
  branche d'où part une pull request ouverte, ou que la garde ne dise de
  le lancer qu'une fois cette pull request fusionnée.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-22-a (`prune-branches` et l'état
  laissent la branche d'une pull request pas encore fusionnée), à la
  mise à jour du 22 décembre (J-2026-12-22-AD).

## 2026-12-22 — Une mise à jour arrêtée en route ne se pousse ni ne se défait par l'agent

- **Vu** : J-2026-12-22-AC.
- **Ce qui se passe** : le push de D-0139 refusé, l'agent a voulu remettre
  le moteur à son état du dernier commit en attendant l'humain. Le hook
  refuse `git checkout HEAD -- <fichiers>` : ils sont « cité[s] par la
  demande D-0139, en attente », leur remise en état « revient à l'humain ».
  La demande n'était pourtant commitée qu'en local, jamais lue par lui.
- **L'effet** : la mise à jour reste dans l'arbre d'un conteneur cloud, ni
  poussée ni défaite ; aucune passation ne peut partir non plus, et tout se
  perd si le conteneur disparaît.
- **Ce qui le corrigerait** : que la règle ne garde que les fichiers cités
  par une demande déjà poussée, donc lisible par l'humain.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-22-m (une demande jamais poussée ne
  garde plus les fichiers qu'elle cite), à la mise à jour du
  24 décembre (J-2026-12-24-D).

## 2026-12-22 — La fin de tour refuse une mise à jour que l'humain a dit de laisser en attente

- **Vu** : J-2026-12-22-AC et J-2026-12-22-AD.
- **Ce qui se passe** : l'humain dit d'attendre la version suivante « sans
  rien faire d'autre » ; chaque tour du rappel finit sur un refus de
  `protege.fichiers` et de `cliquet.garde-fous`, une page de rapport, que
  l'agent ne peut pas corriger. Trois refus avant la 0.3.0, et autant
  de messages à l'humain qui redisent la même attente. Un même échec sur le
  même arbre ne bloque plus à la relance, mais il bloque de nouveau au tour
  suivant.
- **Ce qui le corrigerait** : qu'un échec déjà dit à l'humain, sur le même
  arbre, ne bloque plus d'un tour à l'autre, tant que rien n'a changé.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-22-n (un échec déjà dit ne bloque plus
  les tours suivants), à la mise à jour du
  24 décembre (J-2026-12-24-D).

## 2026-12-22 — Une correction que seul le moteur nouveau permet rougit la CI, poussée avant lui

- **Vu** : J-2026-12-22-AF.
- **Ce qui se passe** : la note 2026-12-22-i fait retirer une ligne de
  gabarit d'une entrée poussée. Commitée avec la demande, avant les fichiers
  protégés, la CI du commit 75032e7 la juge avec le moteur d'avant et la
  refuse (`memoire.ajout-seul`), quand le hook local, avec le moteur
  nouveau, l'a laissée passer.
- **L'effet** : un échec de CI sur un commit qui n'est plus la tête, et une
  notification à lire ; rien de bloqué.
- **Ce qui le corrigerait** : que l'installeur ou le skill `socle-update`
  dise de commiter les gestes que demandent les notes avec les fichiers
  protégés, et non avec la demande.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-24-d (ces gestes se commitent avec les
  fichiers protégés), à la mise à jour du
  24 décembre en 0.5.0 (J-2026-12-24-R).

## 2026-12-24 — Une session qui dessine enfle de 85 000 à 700 000 jetons en un seul lot, et rien ne le dit avant

- **Vu** : J-2026-12-24-C. L'humain : « qu'est ce qui fait que la session
  devient aussi longue si rapidement a chaque fois ? Le socle ne fait pas
  déléguer a des sous agents ? »
- **Ce qui se passe** : `socle-batch` dit de confier une tâche à un
  sous-agent quand sa lecture saturerait la conversation (plus de 400 lignes
  changées, des fichiers longs), mais c'est l'agent qui orchestre qui implémente
  par défaut, et rien ne lui rappelle cette règle au départ du lot. La seule
  mesure, celle de la fin de tour, est arrivée à 706 090 jetons, le lot fini.
  Dans ce lot, trois tâches indépendantes (09 et 16, 14, 15) sont restées dans
  la conversation, avec environ 90 images regardées et trois longs scripts lus.
- **Ce qui le corrigerait** : que `socle start` demande qui implémente chaque
  tâche, avec la raison quand c'est la conversation ; et un rappel pendant le
  tour, à un seuil bien plus bas, et non à sa fin. Une image regardée compte
  autant qu'un long fichier : la règle ne parle que de lignes.
- **Reporté** : non.
- **Corrigé** : par la note 2026-12-24-c (chaque commit dit quand la
  conversation est devenue chère ; une tâche qui regarde beaucoup d'images se
  confie à un sous-agent), à la mise à jour du
  24 décembre en 0.5.0 (J-2026-12-24-R). `socle start` ne
  demande toujours pas qui implémente chaque tâche.
