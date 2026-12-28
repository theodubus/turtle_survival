<!-- socle: couche=backlog zone=publique -->
# L-0045 — Lot de Mario : ses deux crachats entrent dans le jeu, et sa page se vide

> statut : ouvert · origine : J-2026-12-28-AK · lu : backlog@53128869 · après : T-0115, T-0125

Ce que l'humain a validé de la planche 10 (D-0200@735d12c3, D-0201@941696f7) quitte `proto/mario` : T-0115@c2c30b0a puis T-0125@e22f8bc2, un commit chacune. Les deux touchent les scripts de `sources/apercus/mario`, `assets/mario` et ses tests. Un relecteur sans contexte avant le push. Une fois le lot fusionné, `proto/mario` peut se supprimer.

## Comment

La voie choisie après lecture du code ; rien n'en est écrit.

**D'abord T-0115, et le corps de la lance.**

1. Copier depuis la branche jetable, sans la fusionner :
   `git checkout origin/proto/mario -- sources/apercus/mario/{crache,jets,imposants,face_a_bowser,apercus}.py sources/apercus/mario/{31-gros-crache,38-crache-lance,39-un-mario,40-trois-mario}.gif sources/apercus/flammes/filmer.mjs`
   (`mario-luigi-overworld.png` et `cases.py` sont déjà pareils dans la branche principale ; ne pas copier `remarque-aisselles.jpg`, ni les fichiers de
   dark-bowser, ni explications.md/README.md des flammes : la branche jetable en est restée à une vieille version.)
   Leurs en-têtes, qui parlent de « cette branche » ou d'« à valider », se mettent à jour.
2. `apercus.py`, `ecrire_page` : `README.md` devient une page courte comme `sources/apercus/dark-bowser/README.md` (plus rien à retravailler, les quarante
   validés, dans `assets/mario`, lien vers `explications.md`, aucun .gif). `explications.md` : une introduction de 450 caractères au plus (F-0009@0c9142a8 : un long texte
   avant les animations fait clignoter la page dans l'application GitHub), puis toutes les sections d'aperçus, 01 à 40, dans l'ordre, celles que README avait,
   puis, à la fin, le long texte commun ; `ecrire_page(ICI)` les écrit sans refaire les GIF.
3. `recette.py` : plus d'`ATTEND`. `gros_crache` vient d'APERCUS comme les autres (31). On ajoute `crache_lance`, l'aperçu 38 : Mario seul, sans l'eau de la planche
   là où `imposants.corps(d)` l'ôte : ses séries sont `[C.image(t) for t in imposants.corps(d)]` pour les huit directions, 80 ms par image, mode action, titre de
   `A.LANCE`. Elle se range à sa place, après `carapace_poing_leve` (l'ordre des aperçus). Environ 60 images nouvelles. L'eau, elle, est calculée (T-0125).
   Puis : `python3 sources/apercus/mario/recette.py sources/planches` et `node outils/extraire-planche.js sources/planches/mario-overworld.json assets --remplacer`
   (ne garder que ce qui change pour Mario). `python3 outils/galerie.py` ensuite ; seuls le GIF de Mario, `galerie/README.md` et
   `galerie/galerie.json` se gardent.
4. Tests. Les changements de valeurs attendues autorisés, et eux seuls :
   - D-0202@6a1df86c, validée : dans `tests/mario.test.js`, « a les trente-six
     animations… le crachat attend (D-0199) » devient trente-huit, avec `gros_crache` et `crache_lance` (HUIT directions), les aperçus 39 et 40 mis à part, et un
     nom juste ; dans `tests/fumee.spec.js`, 36 → 38.
   - D-0196@7dc09e32, validée : dans `tests/planches.test.js`, « la page montre tous ses aperçus… aucun plus large que sa colonne » lit
     `explications.md`, et vérifie que README.md n'a plus de .gif et renvoie à `explications.md`, comme le fait le test des flammes de Dark Bowser juste au-dessus.
   Le test paramétré « %s, jouée par son nom, redonne image par image l'aperçu validé » ne peut pas juger `crache_lance` (son GIF a l'eau, et les huit Mario dos à
   dos) : l'en écarter par le paramètre, et lui faire son propre test avec T-0125.
   Tout autre test qui casserait ne se change pas : une demande.
5. C-0027@c16fd42a : ce que `verifier.py` (la version de proto/mario : `git show origin/proto/mario:sources/apercus/mario/verifier.py`) vérifie encore seul va dans `tests/` :
   - une série à fond mauve se joue en boucle, comme un temps d'une action, jamais seule (D-0195@0a549ab5) ; aucune série de la planche n'est oubliée, hors celles
     qu'il a écartées (`ECARTEES` d'apercus.py) ; une marche ou une course ne rejoue pas la même image au raccord ; les cases au milieu de chaque GIF ;
   - `gros_crache`, sur les images d'`assets/mario` : quatre gestes au moins avant l'eau ; l'eau qui grandit ; un contour noir sans trou ; les pieds qui ne bougent pas et
     touchent le sol ; la tête qui ne part pas d'un côté ; de face ni creux entre la manche et le ventre, ni reste de bras en travers ; le ventre qui ne regrossit
     jamais ; il finit debout, normal, une seconde au moins ; aucune couleur que Mario et son eau n'aient pas sur la planche.
   `verifier.py` ne garde que ce que des tests JavaScript ne peuvent pas faire (la CI n'a pas numpy) : chaque script redonne ses GIF à l'octet et ses pages, et
   les jets du duel à trois arrivent sur la flamme (`duel()`, qui lit la scène). Il doit passer.
   `tests/personnage.js` a déjà `ouvrir`, `pixelsA`, `jouer`, `comparer`.

**Puis T-0125, jets.js.**

Module neuf à la racine, sur le modèle de `flammes.js`, sans autre import que le hasard de `flammes.js` :

- `JETS = { lance: {…réglage…} }` (dans le module : pas d'images, donc rien dans `assets/`), les nombres et les noms de `jets.py` ;
- `boucheDe(serie)` → `{ x, y, derriere }` depuis le point au sol ;
- `jetA(nom, { serie, temps, duree = Infinity, portee, angle, graine = 0, tirage })` → `{ x, y, largeur, hauteur, pixels, fini }` : les pixels RGBA du jet à cet
  instant et leur coin depuis le point au sol. `portee` en px de la bouche ; `angle` en degrés, sinon l'axe de la série. `temps < 0` : rien.
  Nom ou série inconnus : une erreur, comme `souffleDe`. `fini` : plus rien ne vole ;
- `dessinerJet(ctx, nom, { serie, temps, duree, x, y, echelle = 1, portee, angle, graine })` : pose ces pixels par un canvas à part et `drawImage`, sans lissage,
  sans laisser d'état changé sur `ctx` ; rend `fini`. L'eau suit la transformation et l'opacité du ctx.
- Le hasard : `flammes.js` a `hasard(graine, n)`, privé ; l'exporter plutôt que le recopier. `tirage(graine, n, k)` est injectable, comme dans `souffleA`,
  pour que le test rejoue les tirages de Python.

Son test, jets.test.js, dans `tests/` : (a) les tirages de numpy, `np.random.default_rng([a, b]).random(4)`, refaits en BigInt dans le test (SeedSequence puis PCG64 XSL-RR), avec
deux ou trois valeurs témoins calculées par Python ; (b) l'aperçu 38 refait au pixel : fond de case, jets derrière (`h`, `hd`, `hg`), les huit Mario de `crache_lance` joués depuis
`assets/mario`, jets devant, aux places d'`imposants.OU`/`MILIEU`, une image toutes les 40 ms, l'eau à partir de `DEBUT`, pendant `DUREE`, graine = rang + 1, agrandi 2 fois :
égalité exacte des pixels avec `38-crache-lance.gif` (sous l'en-tête, hors les légendes des directions) ; un échantillon d'images
si le test passe 15 s ; (c) une portée et un angle demandés : la pointe du jet arrive là, à quelques px, dans plusieurs angles ; (d) les seules teintes sont les
quatre de l'eau ; (e) le même hasard redonne le même jet, une autre graine un autre ; (f) `dessinerJet` avec le contexte factice de `tests/preparation.js` ; (g) les erreurs.
Si un arrondi de `Math.pow` ou d'`atan2` change quelques pixels, ils se comptent, et le test ne tolère que ceux-là.
Un vrai canvas la dessine aussi, dans Chromium : un ajout à `tests/fumee.spec.js`, ou à la main, et l'image se regarde.

Une décision : `python3 .socle/socle new adr "…"` — une lance d'eau se calcule au pixel, dans `jets.js`, sans image, et son Mario est une animation à part ;
l'autre voie écartée (dérouler en images). Elle cite `ADR-0010@520026e5`, `T-0125@e22f8bc2`, `C-0024@42c57b2b` et l'index (`socle show --index decisions`).
`AGENTS.md`, partie du projet seulement (avant « ## Socle ») : une demi-ligne pour `jets.js` à côté de `flammes.js`.
