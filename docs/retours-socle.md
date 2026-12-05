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
