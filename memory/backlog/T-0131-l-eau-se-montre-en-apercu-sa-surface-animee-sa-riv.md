<!-- socle: couche=backlog zone=publique -->
# T-0131 — L'eau se montre en aperçu : sa surface animée, sa rive et ses remous, avec Bowser qui y entre, y nage et en sort

> statut : ouvert · origine : J-2026-12-29-E · besoin : B-0051 · lu : backlog@a7c84806

Un aperçu, avant tout code du jeu : une surface qui s'anime et se répète sans couture, une rive qui va avec l'herbe d'`assets/ground.jpeg` et son écume, l'éclaboussure à l'entrée et à la sortie, les remous autour de ce qui nage. Bowser y entre, y nage et en sort, dans les huit directions (`nage_entre_et_sort`), au rythme validé. Calculée ou en images, l'agent choisit et l'écrit en décision.

Une page par sujet, sur une branche `proto/`, tant que l'humain n'a pas validé (C-0028@de354b41) ; ses GIF sortent d'un script du dépôt (C-0018@a033b804). L'introduction de la page est courte (F-0009@0c9142a8).

**Ses retours sur le premier jet** (D-0209@cd104f13), faits le 29 décembre sur `proto/eau`, à lui faire voir (J-2026-12-29-J) :

- « Lacs plus gros sinon pas d'intérêt » : celui de l'aperçu 02 fait 276 px de large (`rayon: 138`, dans `scenes.js`), moins de cinq secondes de nage ; ceux des aperçus 03 et 04 ne tiennent que deux ou trois brasses. Pour nager plus longtemps, Bowser rejoue `nage_entre_et_sort` de 1 280 à 2 880 ms, deux tours entiers de sa brasse ; Mario, `court`.
- « Montre rivières aussi ce que ca donne » : un aperçu de plus. `creerLac` ne trace que des contours fermés autour d'un milieu ; le reste (terre de la rive, distance, écume) part d'un masque quelconque.
- « Bowser saute un peu tôt pour sortir de l'eau » : il s'élance à 36 px du bord, les trois quarts de son saut au-dessus de l'eau (`BORD`, le même réglage pour l'entrée, dont il n'a rien dit). Regarder aussi la sortie de Mario, qui a la même règle.

## Fait quand

- [x] l'aperçu montre l'eau, sa rive, et Bowser qui y entre, y nage et en sort dans les huit directions
- [x] il montre des lacs nettement plus gros, une rivière, et Bowser qui s'élance plus près du bord pour sortir
- [x] un script du dépôt le refait, et un autre vérifie que la surface se répète sans couture, dans l'espace et dans le temps
- [ ] l'humain l'a validé
