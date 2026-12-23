# Dark Bowser qui aspire puis souffle (08, T-0077), le ventre et les pics beiges : l'humain ne garde que lui, et non aussi la tête qui se lève seule, et
# le veut dans cette version (D-0160). La planche 9 dessine la tête qui se lève deux fois, trait pour trait, au ventre et aux pics gris (g21a, g21b)
# et beiges (g16a, g16b) : ces paires disent la couleur que prend chaque gris d'après ce qu'il a autour de lui, comme pour le coup de poing
# (poing.Peintre). La suite, il retient son souffle et souffle (g22a à g22c), n'existe qu'en gris : elle se peint ici. Seuls les pics et le ventre
# changent, d'une pièce chacun, avec leur tour : le rebord de la carapace, les clous, les griffes, les dents et la brume restent, comme dans les
# images beiges de la planche. Pour apercus.py.
import functools
import numpy as np
from PIL import Image
import poing, recolorer
from pixels import cotes, des_couleurs, elargir, taches
from recolorer import NEUF

PAIRES = [("g16a", "g21a", range(1, 9)), ("g16b", "g21b", range(1, 15))]   # (la rangée beige, la grise, leurs frames)
GRISES = {"g22a", "g22b", "g22c"}
GRIS = [(230, 230, 230), (189, 197, 205), (148, 164, 172), (98, 123, 131)]
BEIGES = [(205, 189, 172), (180, 156, 139), (164, 131, 106), (139, 106, 82), (106, 82, 65)]
# Le tour d'un pic, et une raie du ventre : ce que la version beige y a
TOURS = [(41, 41, 41), (49, 49, 49), (74, 74, 74), (106, 82, 65), (90, 65, 57)]
SOMBRES = [(41, 41, 41), (49, 49, 49), (74, 74, 74), (41, 65, 115), (16, 24, 49)]
AUTOUR = 2         # px : l'épaisseur de ce tour
PETIT = 6          # pixels d'une griffe ou d'un clou, au plus, et un pic en a davantage : ce qui a du clair et n'est pas plus grand reste gris, même dans les
#                    poses, mains levées, que les paires n'ont pas ; sauf à côté d'un pic : c'est sa pointe, que la crête coupe
RAIE = (74, 74, 74)
VENTRE = 5         # pixels, au moins, d'un bout de ventre entre deux griffes, sans rien de clair, que ses raies bordent


class Peintre(poing.Peintre):
    """Les images grises de la planche 9 aux couleurs de ses images beiges, une fois les 22 paires apprises."""

    def __init__(self):
        self.paires = [recolorer.paire(poing.lire(NEUF, a, i), poing.lire(NEUF, b, i)) for a, b, frames in PAIRES for i in frames]
        self.couleurs = poing.attendues(self.paires)
        self.votes = recolorer.table(self.paires)
        self.apprendre()

    def peindre(self, im):
        """im, une image grise, ses pics et son ventre beiges."""
        appris = np.zeros_like(im)
        plein = im[..., 3] > 0
        for y, x, v in zip(*np.nonzero(plein), self.voisinages(im, plein)):
            appris[y, x] = (*(self.couleur(v)[0] if int(v[12]) in self.connus else im[y, x, :3]), 255)
        sortie, clairs, grands, pics = im.copy(), np.zeros_like(plein), np.zeros_like(plein), np.zeros_like(plein)
        raies = sum(cotes(des_couleurs(im, [RAIE])))
        vus, vifs = des_couleurs(appris, BEIGES), des_couleurs(im, GRIS[:2])
        for tache in taches(des_couleurs(im, GRIS), coins=False):   # un pic, une raie du ventre, un clou, une griffe ou le rebord, d'une pièce, les grandes d'abord
            ys, xs = np.array(tache).T
            borde, seul, petite, clair = raies[ys, xs].sum() >= 3, len(tache) == 1, len(tache) <= PETIT, vifs[ys, xs].any()
            if petite and elargir(pics, AUTOUR)[ys, xs].any():
                beige = True
            elif petite and clair:
                beige = False
            else:
                beige = vus[ys, xs].mean() > 0.5 and (borde or not seul) or borde and len(tache) >= VENTRE and not clair
            if beige:
                clairs[ys, xs] = True
                grands[ys, xs] = not seul
                pics[ys, xs] = clair and not petite
        sortie[clairs & vus] = appris[clairs & vus]
        for c in GRIS:   # le peu qui n'a pas trouvé son beige prend le plus vu
            sortie[clairs & ~vus & des_couleurs(im, [c]), :3] = next(q for q in self.couleurs[c] if q in BEIGES)
        tour = elargir(grands, AUTOUR) & des_couleurs(im, SOMBRES) & des_couleurs(appris, TOURS)
        sortie[tour] = appris[tour]
        return sortie


peintre = functools.cache(Peintre)   # il apprend une fois, au premier aperçu qui s'en sert


@functools.cache
def rangee(nom):
    """Les frames d'une rangée grise, peintes, chacune sur sa toile."""
    frames, i = [], 1
    while True:
        try:
            im = poing.lire(NEUF, nom, i)
        except FileNotFoundError:
            return frames
        b = poing.BORD
        frames.append(Image.fromarray(np.ascontiguousarray(peintre().peindre(im)[b:-b, b:-b])))
        i += 1
