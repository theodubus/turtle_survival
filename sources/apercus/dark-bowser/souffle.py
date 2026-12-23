# Dark Bowser qui aspire puis souffle (08, T-0077), le ventre et les pics beiges : l'humain ne garde que lui, et non aussi la tête qui se lève seule, et
# le veut dans cette version (D-0160). La planche 9 dessine la tête qui se lève deux fois, trait pour trait, au ventre et aux pics gris (g21a, g21b)
# et beiges (g16a, g16b) : ces paires disent la couleur que prend chaque gris d'après ce qu'il a autour de lui, comme pour le coup de poing
# (poing.Peintre). La suite, il retient son souffle et souffle (g22a à g22c), n'existe qu'en gris : elle se peint ici. Seuls les pics et le ventre
# changent, d'une pièce chacun, avec leur tour : le rebord de la carapace, les clous, les griffes, les dents et la brume restent, comme dans les
# images beiges de la planche. À la fin, deux images créées relèvent sa crête, que la planche redresse d'un coup (D-0161). Pour apercus.py.
import functools
import numpy as np
from PIL import Image
import dos, poing, profil, recolorer
from pixels import cotes, decaler, des_couleurs, elargir, taches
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


# Quand il a fini de souffler, la planche redresse la crête de 43 à 82 degrés d'une image à la suivante (g22b, 19 et 20) : « ses cheveux bougent d'un
# coup » (D-0161). Entre les deux : la 19, avec la crête à demi relevée de g16a, 7, dont la tête est la même au pixel près, et la carapace de la 20 où
# la crête la cachait ; puis la 20, la crête encore penchée. En px : dans la 19, la crête à ôter, et la carapace ; dans g16a, 7, rognée sur son
# sprite, la crête à prendre, et où poser ce coin dans la 19 ; et de combien la carapace de la 20 se déplace pour tomber sur celle de la 19.
SOUFFLEE = [(12, 36), (12, 33), (33, 16), (36, 18), (33, 27), (45, 27), (38, 38), (43, 42), (40, 45), (28, 45), (28, 38), (26, 33), (20, 33)]
CARAPACE = [(28, 31), (60, 20), (60, 50), (28, 50)]
A_DEMI = [(11, 19), (30, -1), (36, 7), (37, 16), (34, 21), (31, 23), (29, 29), (24, 29), (23, 24), (20, 24), (12, 24)]
COIN, GLISSE = (1, 16), (-2, 4)
PIED, LARGE, PENCHE = 27, 34, 0.35   # dans la 20 : au-dessus de cette rangée, à gauche de cette colonne, il n'y a que la crête ; de combien de px elle se penche, par rangée


def relever(soufflee, relevee, demi):
    """Les deux images entre soufflee (g22b, 19) et relevee (g22b, 20), sur leur toile : la crête à demi relevée, celle de demi (g16a, 7), puis
    presque droite."""
    a, b = np.array(soufflee), np.array(relevee)
    d = np.array(demi.crop(demi.getbbox()))
    taille = a.shape[1::-1]
    crete = profil.dedans(SOUFFLEE, taille) & des_couleurs(a, dos.TRAITS)
    a[crete] = 0
    dessous = np.where(profil.dedans(CARAPACE, taille)[..., None], decaler(b, *GLISSE), 0)
    a[crete] = dessous[crete]
    ys, xs = np.nonzero(profil.dedans(A_DEMI, d.shape[1::-1]) & (d[..., 3] > 0))
    a[ys + COIN[1], xs + COIN[0]] = d[ys, xs]
    for y in range(PIED):
        xs = np.nonzero(b[y, :LARGE, 3])[0]
        pixels = b[y, xs]
        b[y, xs] = 0
        b[y, xs + round(PENCHE * (PIED - y))] = pixels
    return [Image.fromarray(a), Image.fromarray(b)]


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
