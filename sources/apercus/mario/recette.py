# La recette de l'extraction de la planche 10, Mario (T-0109, ADR-0009), écrite depuis les aperçus que l'humain a validés (D-0199, D-0200) : les mêmes images, aux
# mêmes places, au même rythme qu'apercus.py, dont tout vient. L'aperçu 38 donne Mario sans sa lance (imposants.py), qui n'a pas d'images ; de face et de trois quarts
# face, il garde l'eau de 31, qui lui cache la bouche. À relancer si un aperçu change :
#   python3 sources/apercus/mario/recette.py <sortie>
#   node outils/extraire-planche.js sources/planches/mario-overworld.json assets --remplacer
# <sortie> reçoit deux fichiers, dont la copie de référence est dans sources/planches/ :
# - mario-overworld-atelier.png, les images que la planche a sur son fond mauve (apercus.py) : l'outil n'ôte que le vert ;
# - mario-overworld.json, la recette (../personnage.py).
# Le point au sol est le milieu du bas de sa case, comme dans les aperçus : une image que deux animations partagent y est à la même place.
import os, sys
import numpy as np
import crache, imposants
from apercus import APERCUS, HUIT, ICI, LANCE, cases as C

sys.path.insert(1, os.path.dirname(ICI))
from personnage import Images, ecrire, ecrire_series, reunir, sprites

SERIES = {"centre": "eclate"}   # la goutte d'eau : au centre de l'aperçu, elle éclate

if __name__ == "__main__":
    images, animations = Images(sprites(os.path.join(ICI, "../../planches/mario-overworld.png"), os.path.join(ICI, "possibilites.json"))), {}
    lance = LANCE[0], LANCE[2], "action", [(d, d, [crache.image(t) for t in imposants.corps(d)]) for d in HUIT], C.IMAGE
    for fichier, titre, mode, cases, ms in [(fichier, titre, mode, cases, ms) for _, _, fichier, titre, mode, cases, _, ms in APERCUS] + [lance]:
        series = {SERIES.get(case, case): reunir([images.pose(np.asarray(im), x, y, ms) for im, (x, y) in s]) for case, _, s in cases}
        if len(series) == 1:
            series = {"seule": series.popitem()[1]}
        animations[fichier[3:].replace("-", "_")] = {"apercu": fichier, "titre": titre, "series": ecrire_series(series, dict.fromkeys(series, mode == "boucle"))}
    ecrire(sys.argv[1], "mario", "mario-overworld", "mario-overworld", images, animations)
