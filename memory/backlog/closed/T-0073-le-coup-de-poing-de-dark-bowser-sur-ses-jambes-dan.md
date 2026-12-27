<!-- socle: couche=backlog zone=publique -->
# T-0073 — Le coup de poing de Dark Bowser sur ses jambes dans les huit directions, depuis celui du classique, recoloré

> statut : fait · origine : D-0148 · besoin : B-0028 · lu : backlog@dba7b43e · ref : D-0187

L'humain, sur 07 : « tu peux la faire dans toutes les directions ? On a des frames de bowser normal qui donne des coup de poing normalement ». Oui : le classique a le
coup sur place dans les huit (`b016_25` à `b016_48`, 05 de la planche 11, validé en D-0140), et celui de dos est déjà, image pour image, celui de Dark Bowser
(`g24b` à `g24d`), que `recolorer.py` lit pour apprendre ses couleurs. Reste à recolorer les sept autres comme la marche, à la forme de 05 : la pose
debout, armer, frapper une fois, tenir cinq images, revenir.

Le point dur : la tête. Pour la marche, celle de Dark Bowser debout (`g23`) se pose sur celle du classique, qui ne fait que monter et descendre ; dans le coup de
poing, elle tourne et se penche. Ses autres têtes au museau beige, en flottant (`g10` à `g13`, `g15`, `g16`), en donnent d'autres angles.

Fait (J-2026-12-23-I, `poing.py`), et le point dur levé : les têtes du coup de poing en flottant (`g10` à `g12`) sont, trait pour trait, celles du classique. Sur la page depuis D-0150 ; l'humain la jugera.

L'humain, sur 07 (D-0151) : « les poings ne sont pas synchronisés ». Le classique non plus ne l'est pas, dans `assets/bowser` comme en 05 de la planche 11 : il arme en 5 à 7 images selon la
direction. Ici, chaque frame dure ce qu'il faut pour que les huit partent, soient tendus et rentrent ensemble (`TEMPS`, `poing.py`). Sur la page (D-0152).

L'humain, sur 07 (D-0154) : à gauche, « effet bizarre au niveau des jambes pendant le coup, pb de coloration ? » Oui : la jambe du fond passait du bleu nuit au bleu clair et revenait. Plus de grande tache de bleu
nuit, dans aucune direction (`eclaircir`, `poing.py`, J-2026-12-23-Q).

L'humain, sur 07 (D-0155) : « b et bd ont leurs pieds qui se deplacent pendant le coup ». Chaque image prend la place que le classique corrigé lui donne (T-0074), de dos compris. D-0156 validée,
il est à sa place (J-2026-12-23-V).

Le 27 décembre, il valide la page (D-0187, J-2026-12-27-B).

## Fait quand

- [x] l'aperçu 07 montre le coup de poing dans les huit directions, les huit poings aux mêmes instants (D-0151), dos inchangé ; un test le montre
- [x] l'humain l'a vu et dit s'il le garde
