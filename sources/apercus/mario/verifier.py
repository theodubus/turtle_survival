# Vérifie les aperçus de Mario tant que l'humain ne les a pas validés (C-0027) ; ensuite, ces vérifications vont dans tests/ :
#   python3 sources/apercus/mario/verifier.py
# Six choses : une série à fond mauve se joue en boucle, comme un temps d'une action et jamais seule (D-0195) ; aucune série de la planche n'est oubliée ; une marche
# ou une course ne rejoue pas la même image au raccord ; les directions sont au milieu du GIF ; les GIF et les pages du dossier sont ceux que le script redonne (C-0018) ;
# la page s'ouvre sur un texte court.
import os, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from apercus import APERCUS, ECARTEES, ICI, RECETTE, cases, dessiner, ecrire_page, rangee

TETE = 450   # caractères : la page de la planche 11 en avait autant en tête, et ne clignotait pas (J-2026-12-13-M)
cle = lambda images: [(im.tobytes(), place) for im, place in images]


def boucles(n, m):
    """Combien de fois de suite m se joue dans n, au mieux."""
    mieux = 0
    for i in range(len(n)):
        k = 0
        while n[i + k * len(m):i + (k + 1) * len(m)] == m:
            k += 1
        mieux = max(mieux, k)
    return mieux


def marges(fichier):
    """Les colonnes vides à gauche et à droite des cases d'un GIF."""
    im = np.asarray(Image.open(os.path.join(ICI, f"{fichier}.gif")).convert("RGB"))
    x = np.flatnonzero((im == cases.CASE[:3]).all(-1).any(0))
    return int(x[0]), int(im.shape[1] - 1 - x[-1])


def refaire(a):
    _, forme, fichier, titre, mode, seqs, _, rythme = a
    with tempfile.TemporaryDirectory() as d:
        dessiner(os.path.join(d, "a.gif"), forme, titre, mode, seqs, rythme)
        return open(os.path.join(d, "a.gif"), "rb").read() == open(os.path.join(ICI, f"{fichier}.gif"), "rb").read()


if __name__ == "__main__":
    fautes = []
    jouees = {a[2]: {case: cle(images) for case, _, images in a[5]} for a in APERCUS}
    toutes = {im for cases in jouees.values() for s in cases.values() for im, _ in s}   # sans leur place : un saut les monte
    for nom, a in RECETTE.items():
        directions = a.get("directions") or [None]
        if nom in ECARTEES:
            continue
        oubliees = sum(im not in toutes for d in directions for im, _ in cle(rangee(nom, d)))
        if oubliees:
            fautes.append(f"{nom} : {oubliees} images qu'aucun aperçu ne joue")
        if "fond" not in a:
            continue
        for d in directions:
            m = cle(rangee(nom, d))
            tenue = [fichier for fichier, cases in jouees.items() for s in cases.values() if boucles(s, m) >= 2]
            seule = [fichier for fichier, cases in jouees.items() for s in cases.values() if s and all(f in m for f in s)]
            if not tenue:
                fautes.append(f"{nom} {d or ''} : fond mauve, et aucun aperçu ne la joue en boucle")
            if seule:
                fautes.append(f"{nom} {d or ''} : jouée seule dans {seule}")
    for _, _, fichier, _, _, seqs, *_ in APERCUS:
        fautes += [f"{fichier} {case} : la dernière image est la première, la boucle s'y arrête" for case, _, s in seqs
                   if ("marche" in fichier or "court" in fichier) and cle(s[:1]) == cle(s[-1:])]
    attendus = sorted(f"{a[2]}.gif" for a in APERCUS)
    presents = sorted(f for f in os.listdir(ICI) if f.endswith(".gif"))
    if attendus != presents:
        fautes.append(f"GIF en trop ou manquants : {sorted(set(attendus) ^ set(presents))}")
    else:
        fautes += [f"{a[2]}.gif : les cases ne sont pas au milieu, {m} px" for a in APERCUS for m in [marges(a[2])] if abs(m[0] - m[1]) > 1]
        with ProcessPoolExecutor() as p:
            fautes += [f"{a[2]}.gif : le script ne le redonne pas" for a, pareil in zip(APERCUS, p.map(refaire, APERCUS)) if not pareil]
    with tempfile.TemporaryDirectory() as d:
        ecrire_page(d)
        for page in ("README.md", "explications.md"):
            if open(os.path.join(d, page)).read() != open(os.path.join(ICI, page)).read():
                fautes.append(f"{page} : le script ne le redonne pas")
    tete = open(os.path.join(ICI, "README.md")).read().split("![")[0]
    if len(tete) > TETE:
        fautes.append(f"README.md : {len(tete)} caractères avant le premier aperçu, plus de {TETE} : la page clignoterait dans l'application GitHub")
    print("\n".join(fautes) or f"{len(APERCUS)} aperçus : tout est bon")
    sys.exit(bool(fautes))
