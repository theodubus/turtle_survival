# La culbute de Dark Bowser dans les huit directions (13, T-0076) : l'humain la demande (D-0159), et la planche 9 ne l'a que de face (g17b), quatre
# images qui sont, au contour près, celles du classique (b073_21). Le classique la fait dans les huit (b073_17 à b073_24), et n'y a que neuf dessins :
# de dos, ce sont les quatre de face, la tête en bas ; de profil, un seul, quatre fois tourné d'un quart de tour ; de trois quarts, quatre, en miroir
# d'une direction à l'autre. De dos vient donc de la planche 9, au pixel ; les cinq autres se peignent ici. Les quatre images de face disent la
# couleur de chaque pixel : une pour une, sauf pour les bruns, qui ombrent la peau, bleue, et le museau, le ventre et les pics, beiges : un brun est de
# ce qu'il touche ; la crinière et les sourcils rouges, noirs ; et le blanc des yeux, rouge. Pour apercus.py.
import functools
import numpy as np
from PIL import Image
import poing
from pixels import cotes, des_couleurs, elargir, taches
from recolorer import BRAS, FRONT, NEUF, NOIR, ONZE, ROUGES

NOMS = {"h": "b073_17", "hd": "b073_18", "d": "b073_19", "bd": "b073_20", "b": "b073_21", "bg": "b073_22", "g": "b073_23", "hg": "b073_24"}
# Du classique à Dark Bowser : les couleurs qui n'en ont qu'une
PALETTE = {(0, 0, 0): NOIR, (74, 74, 74): (74, 74, 74),
           (255, 230, 8): (98, 123, 197), (246, 180, 8): (65, 98, 189), (213, 139, 0): (49, 82, 156),                                     # la peau
           (24, 148, 65): (65, 98, 189), (8, 131, 49): (49, 82, 156), (8, 106, 32): (41, 65, 115), (24, 82, 49): (24, 49, 82),            # la carapace
           (230, 115, 24): (74, 74, 74), (197, 82, 32): (74, 74, 74), (172, 57, 16): (49, 49, 49),                                        # le tour des pics
           (74, 172, 0): (49, 82, 156), (57, 139, 0): (41, 65, 115), (24, 106, 0): (24, 49, 82), (0, 65, 0): (16, 24, 49),                # le front
           (246, 230, 172): (205, 189, 172), (230, 189, 106): (180, 156, 139), (205, 148, 57): (164, 131, 106), (180, 123, 32): (139, 106, 82),   # le museau, le ventre, les pics
           (255, 255, 255): (255, 255, 255), (230, 230, 230): (230, 230, 230), (205, 213, 213): (189, 197, 205), (148, 164, 172): (148, 164, 172), (98, 123, 131): (98, 123, 131),
           (246, 49, 0): (32, 32, 32), (197, 41, 0): NOIR, (131, 24, 0): (49, 49, 49)}                                                   # la crinière
# Les bruns : sur la peau, et sur ce qui est beige
BRUNS = {(156, 98, 16): ((41, 65, 115), (106, 82, 65)), (115, 65, 0): ((24, 49, 82), (90, 65, 57)), (65, 32, 0): ((16, 24, 49), (49, 32, 24))}
BEIGES = [(246, 230, 172), (230, 189, 106), (205, 148, 57), (180, 123, 32)]
OEIL = {(255, 255, 255): (255, 0, 0), (230, 230, 230): (255, 0, 0), (205, 213, 213): (197, 0, 0), (148, 164, 172): (148, 0, 0)}
PUPILLE = 8     # pixels du blanc d'un œil, au plus


def bruns_de_la_peau(im):
    """Où un brun est de la peau, et non du museau, du ventre ou d'un pic : de proche en proche, du côté qui l'atteint le premier."""
    reste = des_couleurs(im, list(BRUNS))
    peau, beige = des_couleurs(im, BRAS), des_couleurs(im, BEIGES)
    while reste.any():
        a, b = sum(cotes(peau)), sum(cotes(beige))
        neuve, autre = reste & (a > 0) & (a >= b), reste & (b > a)
        if not (neuve | autre).any():   # un bout de trait qui ne touche que du noir : par le coin, puis plus loin
            peau, beige = elargir(peau, 1), elargir(beige, 1)
            continue
        peau, beige, reste = peau | neuve, beige | autre, reste & ~neuve & ~autre
    return peau


def peindre(im):
    """Une image de la culbute du classique, aux couleurs de Dark Bowser."""
    sortie = im.copy()
    for c, q in PALETTE.items():
        sortie[des_couleurs(im, [c]), :3] = q
    peau = bruns_de_la_peau(im)
    for c, (bleu, beige) in BRUNS.items():
        m = des_couleurs(im, [c])
        sortie[m & peau, :3], sortie[m & ~peau, :3] = bleu, beige
    crin, rouge = poing.criniere(im), des_couleurs(im, ROUGES)
    sortie[rouge & ~crin, :3] = NOIR
    front, blancs = elargir(des_couleurs(im, FRONT), 2) & elargir(rouge, 2), des_couleurs(im, list(OEIL))
    for tache in taches(blancs, coins=False):
        ys, xs = np.array(tache).T
        if len(tache) <= PUPILLE and front[ys, xs].all():
            sortie[ys, xs, :3] = [OEIL[tuple(c)] for c in im[ys, xs, :3].tolist()]
    return sortie


@functools.cache
def dessins():
    """Les images du classique, peintes, qui n'ont pas leur pareille sur la planche 9 : celle de profil, et les quatre de trois quarts."""
    return peindre(poing.lire(ONZE, NOMS["d"], 4)), [peindre(poing.lire(ONZE, NOMS["bd"], i)) for i in range(1, 5)]


def culbuter(direction):
    """Les quatre images de la culbute dans cette direction, (image, place), chacune où la planche 11 la met dans sa case."""
    profil, biais = dessins()
    images = []
    for i in range(1, 5):
        im = poing.lire(ONZE, NOMS[direction], i)
        if direction == "b":
            t = poing.lire(NEUF, "g17b", i)
        elif direction == "h":
            t = poing.lire(NEUF, "g17b", (i + 1) % 4 + 1)[::-1]
        elif direction in "dg":
            t = np.rot90(profil, 4 - i)[:, ::1 if direction == "d" else -1]
        else:
            t = biais[i - 1][::-1 if direction[0] == "h" else 1, ::-1 if direction in ("bg", "hd") else 1]
        (x, y), (u, v) = poing.coin(im), poing.coin(t)
        if direction == "h":   # par le bas : la crête de Dark Bowser dépasse la crinière, en haut
            y, v = (int(np.nonzero(m[..., 3].any(1))[0].max()) for m in (im, t))
        images.append((Image.fromarray(np.ascontiguousarray(t)), (x - u, y - v)))
    return images
