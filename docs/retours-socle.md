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
