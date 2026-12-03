# Prototype des frames créées du magikoopa

Hors de l'outil d'extraction (ADR-0002) tant que l'humain n'a pas validé le
rendu (T-0045, T-0044) ; Python 3 et Pillow, lancés depuis ce dossier :

1. `node ../../../../outils/extraire-planche.js ../../../planches/magikoopa.json /tmp/extraits` — les frames des planches ;
2. `python3 creer_frames.py /tmp/extraits /tmp/crees` — les attaques créées (`h`, `hd`, `b`, et depuis D-0067 `d`, `bd`, `hg`, la baguette dans la main droite), la proposition où le bras qui attaque a une vraie manche (`…_manche`, `b`, `hd`, `d`, `bd`, D-0068), la montée sur le balai (`h`, `hd`, `bd`, `b`, `hg` et `bg` retournées) et sa variante où le balai passe devant lui (`magikoopa_monte_balai_devant`, `bd`, `bg` retournée) ;
3. `python3 apercus.py /tmp/extraits /tmp/crees /tmp/apercus` — les GIF des huit directions ;
4. `python3 trous.py /tmp/crees` — les pixels transparents enfermés, à regarder (certains sont voulus) ;
5. `python3 mains.py /tmp/extraits /tmp/crees /tmp/apercus/37-main-de-la-baguette.png` — la main qui tient la baguette, direction par direction (D-0066) ;
6. `python3 feuille.py <sortie.png> <titre> <dossier:animation:direction:légende> ...` — une feuille de frames numérotées.

Le journal (J-2026-12-03-L à S, puis J-2026-12-03-U et suivants) dit chaque
choix et chaque retouche demandée. Une fois validé, la création entre dans
l'outil, pour que la recette redonne les frames à l'octet.
