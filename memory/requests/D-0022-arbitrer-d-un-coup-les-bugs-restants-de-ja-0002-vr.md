<!-- socle: couche=demandes zone=publique -->
# D-0022 — Arbitrer d'un coup les bugs restants de JA-0002 : vrai bug ou choix voulu, questions de conception, regroupements

> date : 2026-12-02

## Décision demandée

Pour chaque bug restant du jalon de correction, dire s'il est un vrai bug à corriger ou un choix voulu, trancher ses questions de conception, et accepter les lots de corrections proposés.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript sans dépendance, publié sur GitHub Pages : une tortue reste au centre de l'écran, le décor défile autour d'elle, et elle survit à des vagues d'ennemis en mangeant de la nourriture qui rend des points de vie.

**Le chantier.** Le deuxième jalon corrige les bugs relevés le 30 novembre par une analyse du code faite par l'agent (Claude, qui travaille sur le dépôt). Le 2 décembre, tu as demandé que chaque bug soit montré, jugé vrai bug ou choix voulu, puis seulement corrigé, et de tout arbitrer d'un coup, l'agent enchaînant ensuite les corrections. Un bug est corrigé ; la souris relâchée hors du canvas (la zone de jeu) est jugée vrai bug, sa conception restant ouverte.

**La question.** Chaque bug restant vient d'être joué dans le jeu, chargé par Chromium sans écran ; il ne reste que ton jugement, bug par bug, et l'ordre des corrections.

Le « mode fantôme » : toucher le fantôme fait passer la tortue dans un monde gris, où les ennemis, verts, la fuient et meurent à son contact, et où des projecteurs, des ellipses de lumière au sol reliées par un faisceau à leur source au-dessus de l'écran, la traquent et vident une seconde barre de vie. Les vitesses sont en pixels par seconde (px/s) ; la tortue marche à 75.

- **B-0002, le clavier** (ZQSD et les touches fléchées déplacent la tortue). Vu : tenir D, appuyer sur Maj, relâcher D : la tortue avance seule, sans fin, jusqu'au prochain appui sur D. Touche relâchée dans une autre fenêtre : au retour, elle avance seule. Avec Verr. Maj, ZQSD ne fait rien. Avis : vrai bug, confiance élevée. Question : reconnaître les lettres par leur caractère (ZQSD sur tout clavier, comme aujourd'hui) ou par leur position (ZQSD en AZERTY, WASD en QWERTY, et le README le dit) ? Dans les deux cas, toutes les touches se relâchent quand la fenêtre perd la main. Recommandation : par leur position.
- **B-0003, la souris hors du canvas.** Aujourd'hui, un glisser qui sort du canvas (vers le fond de la page autour) garde la direction du dernier point vu dans le canvas, et la tortue continue après le relâchement dehors. Question : pendant ce glisser, la tortue suit-elle la souris dehors, ou garde-t-elle cette direction ? Recommandation : elle suit la souris, et s'arrête au relâchement, où qu'il ait lieu.
- **B-0004, le premier projecteur.** Vu : à la première entrée en mode fantôme, il apparaît après 3,2 s (délai tiré autour de 2 s) ; à la seconde, 9 s après la sortie, à l'image même de l'entrée. Avis : vrai bug, confiance élevée.
- **B-0005, le redimensionnement.** Vu : fenêtre réduite en partie, le bouton pause se dessine au nouveau bord mais ne répond plus ; dans le menu, le canvas ne suit pas et sort de la fenêtre ; téléphone tourné en partie, 5 % des ennemis apparaissent à l'écran au lieu de hors de vue. Avis : vrai bug, confiance élevée ; la plus grosse correction.
- **B-0006, le joystick tactile.** Vu (téléphone et tablette simulés) : le joystick se dessine à 10 px à droite et 32 px sous le doigt sur un iPhone 12, à 19 et 212 px sur un iPad Mini ; la direction reste juste. Avis : vrai bug, confiance élevée.
- **B-0007, la source du faisceau.** Vu : elle suit l'ellipse à 30 px/s sur un écran à 60 images par seconde, à 60 px/s à 120 ; le faisceau penche donc plus ou moins selon l'écran. Les dégâts ne dépendent que de l'ellipse : seul le dessin change. Avis : vrai bug, le reste du jeu tenant compte du temps écoulé ; confiance élevée. Question : 30 ou 60 px/s ? Recommandation : 30, ce que montrent les écrans courants, à 60 Hz.
- **B-0008, la nourriture en mode fantôme.** Vu : dessinée 30 × 39 px hors mode fantôme, 25 × 40 px dedans : étirée comme les ennemis verts, et ses images de marche défilent à leur rythme (75 ms au lieu de 90). Avis : vrai bug, confiance moyenne : le nom du réglage, « ennemi vert », dit qu'il vise les ennemis, mais l'effet a pu te plaire. Recommandation : la nourriture garde ses proportions et son rythme.
- **B-0009, le contact en mode fantôme.** Vu : un ennemi touche la tortue à 32 px de centre à centre hors mode fantôme, à 35,2 px dedans, alors que les dessins y rapetissent ensemble. Deux facteurs semblent de signe inversé ; une tolérance, réglée dans le jeu d'origine, élargit exprès le contact en mode fantôme. Avis : je ne sais pas. Si vrai bug : contact à 33,7 px. Recommandation : choix voulu, 35,2 px gardés, un commentaire du code dit pourquoi.
- **B-0010, la pause.** Vu : en pause au début de la partie, les ennemis passent de 1 à 18 en 3 s ; en mode fantôme, de 1 à 86 en 8 s, la vague en cours seulement. Ils naissent hors de l'écran et attendent la reprise ; je n'y vois pas d'avantage à tirer, sans l'avoir mesuré. Avis : vrai bug, confiance élevée, effet modéré.
- **B-0011, huit défauts mineurs.** Vus : (a) une entité pile à la verticale de la tortue perd, une image, la flèche qui la signale au bord de l'écran ; (b) un tirage aléatoire de 0, environ une chance sur 10^16, supprime la nourriture pour la partie ; (c) un clic pile sur le pixel (0, 0) du canvas ne pilote pas ; (d) lever un second doigt arrête la tortue, le premier resté posé ne la dirige plus ; (e) le bonus de vitesse d'une étoile prise en mode fantôme reprend si l'on y rentre avant son terme (210 px/s au lieu de 99), très improbable ; (g) l'onglet s'intitule « Survival Game », à renommer « Turtle Survival » ; (h) le README promet un classement, le bouton Leaderboard ne fait rien de visible. Lu, non vérifié sur le site : (f) la page ne déclare pas son icône, que l'onglet n'affiche alors pas. Avis : vrais défauts, confiance élevée. Question pour (h) : le README dit le classement à venir et le bouton reste, ou la promesse et le bouton disparaissent ? Recommandation : corriger (a) à (g) ; pour (h), la première voie.
- **B-0012, sept corrections faites le 30 novembre par l'agent**, sur une branche que tu as voulu garder. Vu : (1) la console reçoit 61 messages de débogage par seconde sur l'écran de fin. Sans effet sur le jeu : (2) des durées lues dans les réglages, (3) une condition réécrite, (4) une valeur remise à zéro, (5) une liste de minuteries purgée, (6) du code mort retiré, (7) un commentaire. L'ancien commentaire dit les pas de la nourriture tirés uniformément dans un cercle ; le code (exposant 0,3) les pousse vers le bord ; le nouveau dit ce biais « volontaire », ce que tu n'as pas dit. Question : 0,3 est-il voulu ? Sinon, 0,5 rend les pas uniformes et plus courts d'environ 13 %. Recommandation : intégrer les sept à la branche principale ; garder 0,3, le commentaire disant « réglé ainsi ».

## Éléments cités

- JA-0002@081b88c3 — le jalon : les bugs du jeu corrigés.
- B-0024@dff23e94 — le besoin : les bugs restants arbitrés d'un coup.
- C-0010@7d58e1e5 — ta consigne : chaque bug montré, jugé, puis corrigé.
- C-0011@6fe2d7d9 — ta consigne : tout arbitrer d'un coup, puis enchaîner.
- D-0020@2a93a8c7 — ta décision : la souris hors du canvas est un vrai bug.
- J-2026-12-02-J@23788f6b — l'entrée du journal qui détaille chaque mesure.
- B-0002@515c01ec — le clavier : des touches restent enfoncées.
- B-0003@98666388 — la souris relâchée hors du canvas.
- B-0004@02251d56 — le délai du premier projecteur.
- B-0005@fdcce4e8 — les boutons et distances après un redimensionnement.
- B-0006@637bb909 — le joystick tactile décalé du doigt.
- B-0007@d8db0b74 — l'origine du faisceau d'un projecteur.
- B-0008@312d6908 — la nourriture étirée en mode fantôme.
- B-0009@d6eafad0 — les zones de contact du mode fantôme.
- B-0010@a320d714 — les ennemis qui apparaissent pendant la pause.
- B-0011@324d3604 — les huit défauts mineurs relevés à l'analyse.
- B-0012@91817346 — les sept corrections faites avant le socle.
- commit:935b161 — le commit de ces sept corrections, branche ccr-30553fdd-xcu3cm.

## Où regarder

- [Le journal des mesures](../journal/2026-12.md#j-2026-12-02-j--les-bugs-restants-de-ja-0002-reproduits-dans-chromium-et-la-demande-darbitrage-d-0022) : chaque mesure et comment elle est faite ; y vérifier qu'elle montre ce que dit l'avis.
- Les vidéos de B-0004 et B-0005 et les captures de B-0006 et B-0008, données dans la conversation du 2 décembre : y voir le comportement.

## Options

Cinq lots, par fichiers touchés, dans cet ordre, chacun avec ses tests, qui échouent avant lui : **entrées** (B-0002, B-0003, B-0006, B-0011 c et d) ; **mode fantôme** (B-0004, B-0007, B-0008, B-0009, B-0011 e) ; **minuteries et nettoyage** (B-0010, B-0012, B-0011 a et b) ; **redimensionnement** (B-0005) ; **page et README** (B-0011 f, g, h). Un bug jugé voulu sort de son lot.

- **A, tout selon les recommandations** (`valider`). Effort : les cinq lots, sur plusieurs sessions de travail. Risque : faible, chaque correctif testé et une partie rejouée après chaque lot ; le plus exposé, le redimensionnement. Réversibilité : chaque correction est un commit qui se défait seul.
- **B, certaines réponses ou l'ordre changés** (`par-bug`). Effort, risque et réversibilité : ceux de A, pour ce qui reste à corriger.
- **C, rien maintenant** (`refuser`). Effort : nul. Risque : les bugs restent dans le jeu publié. Réversibilité : la demande peut se reposer.

## Conséquences

Si tu valides, en tout ou bug par bug : une tâche par vrai bug, les lots enchaînés sans revenir vers toi, sauf décision nouvelle ; l'agent fusionne lui-même ses pull requests, comme tu l'as demandé : rien à fusionner pour toi. Si tu refuses : rien ne se corrige, le jalon reste ouvert, et l'agent te demande la suite. Sans réponse : rien ne se corrige, et aucune autre tâche n'est prête.

## Recommandation

Option A. Vérifié : chaque comportement décrit plus haut, mesuré dans Chromium (les nombres sont au journal), sauf (f) de B-0011, lu dans le code. Supposé : ton intention pour B-0008, B-0009 et le (7) de B-0012, et ta préférence pour les touches par position.

## Réponses possibles

- `valider` — toutes les recommandations : les cinq lots s'ouvrent et s'enchaînent.
- `par-bug` — tu réponds dans le texte, par identifiant (« B-0002 : par caractère ; B-0011 h : seconde voie ; lot redimensionnement en premier ») ; ce que tu ne nommes pas suit la recommandation.
- `refuser` — aucun bug ne se corrige maintenant ; le jalon reste ouvert.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
