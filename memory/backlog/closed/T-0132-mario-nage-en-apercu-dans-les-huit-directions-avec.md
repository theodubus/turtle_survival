<!-- socle: couche=backlog zone=publique -->
# T-0132 — Mario nage en aperçu, dans les huit directions, avec sa nage de la planche

> statut : fait · origine : J-2026-12-29-E · besoin : B-0051 · après : T-0131 · lu : backlog@a7c84806 · ref : J-2026-12-30-O

Sa nage est l'animation `court` d'`assets/mario`, dans les huit directions (D-0208@110588a4) : aucune pose à créer. La montrer dans l'eau de T-0131, au rythme qu'il a validé, l'eau autour de lui comme autour de Bowser. Il entre par un saut (`saute`) et sort de même.

**Son nom** : `court` devient `nage`, comme chez Bowser ; l'humain l'a dit (D-0211@451d4d30). Cela touche `assets/mario`, la recette (`sources/apercus/mario/apercus.py`), le nom et le titre de l'aperçu 03, la galerie, `scenes.js`, et trois tests de `tests/mario.test.js` : la liste des trente-huit animations (`court: HUIT` devient `nage: HUIT`), les pieds au point au sol (`['court', 'tombe']` devient `['nage', 'tombe']`), et le raccord d'une marche ou d'une course, qui les choisit par `/marche|court/` et en compte 33. Un commit à part, qui cite D-0211 ; le contrôle veut une réponse qui nomme les trois tests : D-0213@661f1069, validée le 29 décembre.

**Son retour** (D-0210@1ec5d161) : « Nage mario idem, ses mains touchent meme pas l'eau et donc ne servent pas a nager ». La ligne d'eau de Mario est à 13 px au-dessus de son point au sol, pour un corps de 37 px (`ligne`, dans `NAGEURS` de `scenes.js`) : la monter jusqu'à ses mains, dans les huit directions.

**Son retour sur le troisième jet** (D-0214@3808c2bb) : « Mario un tout petit peu trop émergé partout ». L'enfoncer un peu plus, dans les huit directions : `enfonce: 23` aujourd'hui, 25 ou 26 à essayer d'abord, le visage de face encore hors de l'eau.

**Son retour sur le quatrième jet** (D-0215@79830724) : « Les marios étaient trop enfoncés et tu les as encore plus enfoncés ». Il voulait donc dire « immergé » dans D-0214 : les 23 px du troisième jet étaient déjà un peu trop, et les 25 d'aujourd'hui (`enfonce`, dans `scenes.js`) vont dans le mauvais sens. Essayer 20 ou 21. Ses mains doivent rester dans l'eau à chaque brasse (D-0210@1ec5d161) : à 21, celles de dos en sortaient (J-2026-12-29-Q) ; régler alors le dos à part, comme pour Bowser.

**Les deux eaux** (D-0219@a7333b2c) : Mario aussi. Fait au septième jet (J-2026-12-29-AC) : il marche (`marche`) là où il a pied, 11 px dans l'eau au lieu de 16 pour Bowser, saute (`saute`) dans le profond, y nage, et en ressort d'un saut ; le courant ne l'emporte que dans le profond. Il se voit dans les huit directions (04), et derrière Bowser dans le lac (02) et la rivière (08).

**Son retour sur le septième jet** (D-0220@5f1e8114) : trop longtemps arrêté avant son saut. Fait au huitième (J-2026-12-29-AF) : 80 ms au sol au lieu de 240.

**Son retour sur le huitième jet** (D-0222@f3e97625) : « 4 : non plus », les huit directions ne sont pas synchronisées. Fait au neuvième (J-2026-12-29-AK), avec l'aperçu 03.

**Son retour sur le neuvième jet** (D-0223@6861fad2) : il saute « un peu haut en sortant de l'eau », comme Bowser. Fait au dixième (J-2026-12-30-B) : ses pieds passent à 7 px au-dessus de l'eau au lieu de 24.

**Validée** (D-0225@7b3745a8) : « Je valide les lacs et les nages ».

Même page et mêmes règles que T-0131.

## Fait quand

- [x] l'aperçu montre Mario qui entre dans l'eau, y nage et en sort, dans les huit directions
- [x] un script du dépôt le refait depuis `assets/mario`
- [x] ses mains entrent dans l'eau à chaque brasse, dans les huit directions
- [x] sa nage s'appelle `nage` partout
- [x] il est moins enfoncé qu'au troisième jet, dans les huit directions, ses mains encore dans l'eau
- [x] il marche dans l'eau peu profonde et ne nage que dans la profonde
- [x] l'humain l'a validé
