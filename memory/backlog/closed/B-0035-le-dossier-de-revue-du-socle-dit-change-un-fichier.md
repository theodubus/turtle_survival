<!-- socle: couche=backlog zone=publique -->
# B-0035 — Le dossier de revue du socle dit changé un fichier binaire identique, qu'il lit comme du texte

> statut : abandonné · origine : J-2026-12-04-C · pour : humain · lu : backlog@7a15ec93 · réserve : défaut du socle lui-même, que seul l'humain corrige dans son dépôt public · trié : L-0025 · ref : J-2026-12-04-G

Abandonné comme entrée du backlog, non corrigé : l'humain range désormais
les retours non bloquants sur le socle dans un fichier (C-0017@1fba09a8) ; celui-ci
y est déplacé, retours-socle.md, supprimé depuis, corrigé (D-0173).

Vu à la revue de L-0025 (J-2026-12-04-C) : le dossier de `socle review
--base bf3f683` dit « le lot change
`sources/apercus/koopa/7-marche-rentre-tourne-vite.gif` », sujet de la
décision de séance D-0078, et lui donne 575 133 octets. Le lot ne touche
pas ce fichier : identique à l'octet dans l'arbre et à `HEAD`, il fait
316 207 octets. La cause, dans `.socle/engine/socle/review.py` (la
section des sujets des décisions de séance) : la version de l'arbre est
lue par `Path.read_text(encoding="utf-8", errors="replace")`, qui traduit
les fins de ligne `\r` et `\r\n` ; celle d'avant le lot par
`outils.lire_a`, qui décode la sortie de `git show` sans les traduire
(`.socle/engine/socle/utils.py`). Un fichier binaire qui contient des
octets `\r` (913 dans ce GIF) se lit donc en deux textes différents ; la
taille annoncée compte les caractères de remplacement en UTF-8. Le défaut
reviendra à chaque lot de B-0028, dont les décisions de séance ont un GIF
pour sujet ; un relecteur pourrait y voir une régression qui n'existe pas.

Mode d'emploi pour l'humain : dans le dépôt public du socle
(https://github.com/theodubus/socle), comparer les octets du sujet, ou le
lire sans traduire les fins de ligne (`newline=""`), et ne pas citer comme
texte un fichier binaire ; puis fermer ce besoin à la mise à jour
suivante, quand le dossier de revue d'un lot qui ne touche pas le sujet
binaire d'une décision de séance ne le dit plus changé.

## Satisfait quand

- [ ] le dossier de revue ne dit changé le sujet d'une décision de séance que si ses octets ont changé, et ne le cite pas comme texte s'il est binaire
