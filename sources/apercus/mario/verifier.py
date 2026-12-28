# Vérifie ce que les tests de la CI, sans numpy, ne peuvent pas faire sur les aperçus de Mario, validés (C-0018, D-0201) :
#   python3 sources/apercus/mario/verifier.py
# Trois choses : chaque script redonne ses GIF, à l'octet, et les deux pages (les duels veulent npm ci) ; à trois contre Bowser, chaque jet arrive sur la flamme ; la lance d'eau
# n'a d'autre teinte que l'eau de la planche. Le reste, ce que montrent les images, est dans tests/mario.test.js et tests/mario-crachat.test.js (C-0027).
import os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import face_a_bowser, imposants, jets
from apercus import APERCUS, EN_PLUS, ICI, crache, dessiner, ecrire_page

pareils = lambda dossier, fichier: open(os.path.join(dossier, fichier), "rb").read() == open(os.path.join(ICI, fichier), "rb").read()


def duel():
    """Ce qui cloche dans le duel à trois : chaque jet arrive sur le front du feu tant qu'il brûle, à 5 px près, sans trop s'écarter de là où Mario regarde (D-0200)."""
    fautes, scene = [], face_a_bowser.trois()
    y, eteint = scene["bowser"][1] + face_a_bowser.GUEULE[1], face_a_bowser.OUVRE + scene["feu"]
    for m in scene["marios"]:
        for t in range(m["eau"] + 400, eteint, 40):
            portee, angle = face_a_bowser.viser(scene, m, t)
            a, (dx, dy) = np.radians(angle), jets.BOUCHE[m["d"]]
            x, haut = m["ou"][0] + dx + portee * np.cos(a), m["ou"][1] + dy + portee * np.sin(a)
            if np.hypot(x - scene["front"](t), haut - y) > 5:
                fautes.append(f"à trois, {m['d']}, à {t} ms : le jet n'arrive pas sur la flamme, mais en ({x:.0f}, {haut:.0f})")
            if abs((angle - jets.AXES[m["d"]] + 180) % 360 - 180) > 16:
                fautes.append(f"à trois, {m['d']}, à {t} ms : le jet part à {angle:.0f}°, loin de là où il regarde")
    return fautes


def refaire(a):
    _, forme, fichier, titre, mode, seqs, _, rythme = a
    with tempfile.TemporaryDirectory() as d:
        dessiner(os.path.join(d, f"{fichier}.gif"), forme, titre, mode, seqs, rythme)
        return pareils(d, f"{fichier}.gif")


if __name__ == "__main__":
    fautes = duel()
    lance = np.zeros((130, 180, 4), np.uint8)
    jets.dessiner(lance, (15, 80), "d", 600, imposants.DUREE, 2)
    if (~crache.est(lance, crache.EAU) & (lance[..., 3] > 0)).any():
        fautes.append("la lance a des teintes que l'eau de la planche n'a pas")
    with tempfile.TemporaryDirectory() as d, ProcessPoolExecutor() as p:
        scripts = {script: subprocess.Popen([sys.executable, os.path.join(ICI, script), d]) for script in ("imposants.py", "face_a_bowser.py")}
        fautes += [f"{a[2]}.gif : le script ne le redonne pas" for a, pareil in zip(APERCUS, p.map(refaire, APERCUS)) if not pareil]
        fautes += [f"{script} échoue" for script, lance in scripts.items() if lance.wait()]
        ecrire_page(d)
        fautes += [f"{f} : le script ne le redonne pas" for f in [*(f"{plus[0]}.gif" for plus in EN_PLUS), "README.md", "explications.md"]
                   if not os.path.exists(os.path.join(d, f)) or not pareils(d, f)]
    print("\n".join(fautes) or f"{len(APERCUS) + len(EN_PLUS)} aperçus : tout est bon")
    sys.exit(bool(fautes))
