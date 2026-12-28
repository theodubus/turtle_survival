# Le crachat plus imposant de Mario (T-0117), dans les huit directions : jets.py dessine l'eau, apercus.py donne Mario, celui de 31.
#   python3 sources/apercus/mario/imposants.py <sortie>
import os, sys
import numpy as np
from PIL import Image, ImageDraw
import apercus as A
import crache as C
import jets as J

PAS = 40            # ms par image : l'eau file, 10 px de l'une à l'autre ; Mario garde ses 80 ms
DEBUT = 9 * A.cases.IMAGE                    # ms : tout rond, puis ses mains à la bouche
DUREE = (len(A.PLEINS) + 2) * A.cases.IMAGE  # ms : tant que son ventre se vide
FIN = 600           # ms : la dernière image, tenue
K = 2
# Les huit Mario au milieu, dos à dos, leurs jets vers dehors : px du milieu à leur point au sol ; et la légende, le long du jet
OU = {d: (27 * c, 42 * l + 18) for d, (c, l) in (("hg", (-1, -1)), ("h", (0, -1)), ("hd", (1, -1)), ("g", (-1, 0)), ("d", (1, 0)), ("bg", (-1, 1)), ("b", (0, 1)), ("bd", (1, 1)))}
LARGE, HAUT, MILIEU = 348, 372, (174, 188)


def place(d):
    """Le point au sol du Mario qui regarde vers d."""
    return MILIEU[0] + OU[d][0], MILIEU[1] + OU[d][1]


def corps(direction, pleins=A.PLEINS):
    """Mario, image par image, celui de 31 ; sans l'eau de la planche, que le jet remplace. De face et de trois quarts face, elle lui cache la bouche : elle reste."""
    sortie = []
    for f in A.se_vide(direction, pleins):
        t = C.toile(f)
        if direction not in ("b", "bd", "bg") and C.est(t, C.EAU[:3]).any():
            t[C.eau(t)] = 0
            t = C.cerner(t)
        sortie.append(t)
    return sortie


def poser(t, mario, ou):
    """Mario, une toile de crache.py, son point au sol en ou."""
    x0, y0 = round(ou[0]) - C.AXE, round(ou[1]) - C.SOL
    a, b, c, d = max(0, y0), max(0, x0), min(t.shape[0], y0 + C.HAUT), min(t.shape[1], x0 + C.LARGE)
    morceau = mario[a - y0:c - y0, b - x0:d - x0]
    plein = morceau[..., 3] > 0
    t[a:c, b:d][plein] = morceau[plein]


def images():
    """Les images de l'aperçu, à la taille de la planche."""
    maris = {d: corps(d) for d in OU}
    total = len(maris["d"]) * A.cases.IMAGE // PAS
    for i in range(total):
        t = np.zeros((HAUT, LARGE, 4), np.uint8)
        t[:] = A.cases.CASE
        for n, d in enumerate(OU):   # derrière lui d'abord
            if d in J.DERRIERE:
                J.dessiner(t, place(d), d, i * PAS - DEBUT, DUREE, n + 1)
        for d in OU:
            poser(t, maris[d][i * PAS // A.cases.IMAGE], place(d))
        for n, d in enumerate(OU):
            if d not in J.DERRIERE:
                J.dessiner(t, place(d), d, i * PAS - DEBUT, DUREE, n + 1)
        yield t


def legende(d):
    """Où écrire la direction, en px de la planche : à côté du jet, à mi-chemin."""
    a, (x, y) = np.radians(J.AXES[d]), place(d)
    return x + np.cos(a) * 95 + 28 * abs(np.sin(a)) * (-1 if d in ("hd", "bg") else 1), y - 19 + np.sin(a) * 95 - 28 * abs(np.cos(a))


def ecrire(chemin, titre, pages, legendes):
    """Le GIF des images pages, agrandies K fois, sous leur titre. Leurs couleurs se comptent avant l'agrandissement : une palette exacte pour toutes."""
    cases = A.cases
    haut, larg = pages[0].shape[:2]
    titre = cases.plier(titre, larg * K, cases.FB)
    entete, marge = 34 + 19 * titre.count("\n"), cases.MARGE
    cadre = Image.new("RGB", (larg * K + 2 * marge, entete + haut * K + marge), cases.FOND[:3])
    dessin = ImageDraw.Draw(cadre)
    dessin.multiline_text((marge, 8), titre, font=cases.FB, fill=cases.ENCRE, spacing=3)
    dessin.rectangle([marge, entete, marge + larg * K - 1, entete + haut * K - 1], fill=cases.CASE[:3])
    for texte, (x, y) in legendes:
        dessin.text((marge + round(x * K), entete + round(y * K)), texte, font=cases.F, fill=cases.ENCRE, anchor="mm")
    nombre = lambda t: np.asarray(t)[..., :3].astype(int) @ (1 << 16, 1 << 8, 1)
    lisse = np.asarray(cadre).copy()   # le lissé des lettres a trop de teintes pour un GIF : une sur douze
    lettres = ~np.isin(nombre(lisse), [nombre(np.array(c)) for c in (cases.FOND, cases.CASE)])
    lisse[lettres] = lisse[lettres] // 12 * 12
    cadre, pages = nombre(lisse), [nombre(t) for t in pages]
    couleurs = np.unique(np.concatenate([np.unique(cadre), np.unique(np.stack(pages))]))
    assert len(couleurs) <= 256, f"{len(couleurs)} couleurs"
    fond, cadre, sortie = nombre(np.array(cases.CASE)), np.searchsorted(couleurs, cadre).astype(np.uint8), []
    for t in pages:
        p, t = cadre.copy(), np.repeat(np.repeat(t, K, 0), K, 1)
        dedans = p[entete:entete + haut * K, marge:marge + larg * K]
        dedans[t != fond] = np.searchsorted(couleurs, t[t != fond])
        im = Image.fromarray(p)
        im.putpalette([int(c) >> k & 255 for c in couleurs for k in (16, 8, 0)])
        sortie.append(im)
    sortie[0].save(chemin, save_all=True, append_images=sortie[1:], duration=[PAS] * (len(sortie) - 1) + [FIN], loop=0)


if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    fichier, _, titre, _ = A.LANCE
    ecrire(os.path.join(sys.argv[1], f"{fichier}.gif"), titre, list(images()), [(d, legende(d)) for d in OU])
