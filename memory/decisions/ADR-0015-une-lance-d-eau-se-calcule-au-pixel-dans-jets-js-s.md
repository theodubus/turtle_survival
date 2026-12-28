<!-- socle: couche=decisions zone=publique -->
# ADR-0015 — Une lance d'eau se calcule au pixel, dans jets.js, sans image ; son Mario garde l'eau de la planche là où elle lui cache la bouche ; elle remplace ADR-0014

> statut : acceptée · date : 2026-12-28 · lu : decisions@f54cf839

## Contexte

ADR-0014@173353d0 a choisi comment jouer la lance d'eau de Mario (T-0125@5e63bde2). Elle dit aussi que son Mario, l'animation `crache_lance`, n'a pas l'eau de la planche. C'est faux dans trois directions
sur huit, ce qu'a vu la revue de son lot. Le choix tient, seule cette phrase change ; ses raisons et ses mesures se lisent dans ADR-0014.

## Décision

- **Le jet** se calcule à chaque instant, sans image, dans `jets.js` : `jetA` en rend les pixels, `dessinerJet` les pose. Il a son réglage dans `JETS` et son hasard de `flammes.js` (ADR-0010@520026e5).
- **Mario** est `crache_lance`, une animation à part (C-0024@42c57b2b) : celle de `gros_crache`, sans l'eau de la planche vers le haut et de profil. De face et de trois quarts face (`b`, `bd`, `bg`), la gerbe de
  la planche reste, comme sur l'aperçu que l'humain a validé (D-0200@735d12c3) : elle lui cache la bouche, et la lance en part.

## Conséquences

Jouée sans son jet, `crache_lance` montre donc une gerbe d'eau dans ces trois directions, et rien dans les autres. Qui voudrait un Mario sans eau du tout aurait à lui dessiner une bouche que la planche n'a pas.

Défaire : comme ADR-0014, retirer `jets.js` et son test.
