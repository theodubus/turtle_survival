# Dark Bowser qui aspire puis souffle (08, T-0077), le ventre et les pics beiges : l'humain ne garde que lui, et non aussi la tête qui se lève seule, et
# le veut dans cette version (D-0160). La planche 9 dessine la tête qui se lève deux fois, trait pour trait, au ventre et aux pics gris (g21a, g21b)
# et beiges (g16a, g16b) : ces paires disent la couleur que prend chaque gris d'après ce qu'il a autour de lui, comme pour le coup de poing
# (poing.Peintre). La suite, il retient son souffle et souffle (g22a à g22c), n'existe qu'en gris : elle se peint ici. Seuls les pics et le ventre
# changent, d'une pièce chacun, avec leur tour : le rebord de la carapace, les clous, les griffes, les dents et la brume restent, comme dans les
# images beiges de la planche. Sa crête, elle, ne bouge plus toute seule (T-0081). Pour apercus.py.
import functools
import numpy as np
from PIL import Image
import crete, dos, poing, profil, recolorer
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


# La crête (T-0081). La planche la dessine de quatre façons : droite quand il flotte (g08b), penchée (g16a, 1 à 6 ; g22b, 20), couchée quand il lève la tête (g16a, 7, à
# g22c, 15), et hérissée, plus couchée encore, de la fin du souffle retenu à la fin du souffle (g22c, 16, à g22b, 19), sur la même tête. Les trois premières tournent
# avec la tête, comme la crinière du classique ; la quatrième bougeait toute seule, à l'aller comme au retour. Elle laisse la place à la troisième : sous
# elle, il n'y a que le vide, ou la carapace, que d'autres images montrent. Puis la crête prend son retard (crete.py). En px depuis sa pointe, vers la gauche.
HERISSEE = [(-22, 20), (-22, 15), (-2, -2), (2, -2), (14, 8), (14, 24), (10, 27), (7, 29), (-5, 29), (-5, 22), (-7, 17), (-13, 17)]
CARAPACE = [(-5, 15), (4, 6), (10, 2), (27, 0), (27, 34), (-5, 34)]   # et là où, à sa place, la carapace se voit
COUCHEE = [(-19, 19), (0, -1), (6, 7), (9, 14), (4, 19), (1, 20), (-1, 29), (-6, 29), (-7, 24), (-10, 19), (-18, 19)]
# Les images où elle est hérissée, chacune avec la frame à la crête couchée de la même tête ; de combien de px la pointe couchée est de la hérissée, les joues gonflées,
# où l'œil change de forme, rien quand il est le même au pixel près, et place alors la crête ; et la frame dont la carapace se voit à sa place, et de combien la déplacer
REMPLACEES = {**{("g22c", k): (("g22c", 6), (-2, -3), None) for k in (16, 17, 19)}, ("g22c", 18): (("g22c", 6), (-4, -1), None),
              **{("g22a", k): (("g22c", 6), (-2, -3), None) for k in (1, 3)}, **{("g22a", k): (("g22c", 6), (-4, -1), None) for k in (2, 4)},
              ("g22b", 1): (("g22c", 6), (-2, -3), None), ("g22b", 2): (("g16a", 7), None, None), ("g22b", 3): (("g16a", 7), None, (("g16a", 7), (-6, 4))),
              **{("g22b", k): (("g16a", 7), None, (("g22b", 20), ((0, 4), (-1, 3), (0, 3), (-2, 4))[k % 4])) for k in range(4, 20)}}
# De combien de px la pointe est derrière l'œil, dans chaque dessin
DERRIERE = {"droite": 3, "penchée": 8, "couchée": 15}
RESTE = 0.4      # du retard, à l'image d'après : moins qu'en 09, la tête y va plus vite, et la crête repartait vers l'avant avant de se coucher
SOUDEE = 11      # rangées sous sa pointe : plus bas, là où elle tient à la tête, elle reste aussi où elle était, sous celle qui se penche, qui n'y laisse pas de jour
VISAGE = 13      # rangées sous sa pointe : plus bas, elle ne passe pas devant l'œil, le sourcil ni la corne
JOUR = 8         # pixels, au plus, d'un jour entre elle et la tête
LARGE = {"droite": (-6, 16), "penchée": (-10, 10), "couchée": (-19, 9)}   # px, de part et d'autre de la pointe


def dessin(nom, k):
    """Lequel des trois dessins de la crête cette image a."""
    return "droite" if nom == "g08b" else "penchée" if (nom, k) == ("g22b", 20) or nom == "g16a" and k < 7 else "couchée"


def pointe(im):
    """La pointe de la crête : le milieu de la première rangée pleine."""
    y = int(np.nonzero(im[..., 3].any(1))[0][0])
    return int(np.nonzero(im[y, :, 3])[0].mean()), y


def oeil(im):
    """Le coin en haut à gauche de son œil."""
    ys, xs = np.nonzero(des_couleurs(im, poing.OEIL))
    return int(xs.min()), int(ys.min())


def lire(nom, k):
    """Une image de la planche, poing.BORD px autour, beige."""
    im = poing.lire(NEUF, nom, k)
    return peintre().peindre(im) if nom in GRISES else im


def separer(im, contour):
    """Les pixels sombres de im dans ce contour, compté depuis la pointe de la crête : elle, seule, et le masque de sa place."""
    x, y = pointe(im)
    m = profil.dedans([(x + u, y + v) for u, v in contour], im.shape[1::-1]) & des_couleurs(im, dos.TRAITS)
    return np.where(m[..., None], im, 0), m


@functools.cache
def morceaux(nom, k):
    """L'image k d'une rangée de 08 : elle sans sa crête, et sa crête, seule, sur la même toile. Hérissée, c'est la couchée."""
    im = lire(nom, k)
    if (nom, k) not in REMPLACEES:
        (a, b), h = LARGE[dessin(nom, k)], crete.PIED
        seule, m = separer(im, [(a, -1), (b, -1), (b, h), (a, h)])
        return np.where(m[..., None], 0, im), seule
    donneuse, ecart, dessous = REMPLACEES[nom, k]
    x, y = pointe(im)
    _, m = separer(im, HERISSEE)
    sans = np.where(m[..., None], 0, im)
    if dessous:
        carapace, ici = poing.poser(lire(*dessous[0]), *dessous[1], im.shape), m & profil.dedans([(x + u, y + v) for u, v in CARAPACE], im.shape[1::-1])
        sans[ici] = carapace[ici]
    couchee = lire(*donneuse)
    (dx, dy), (u, v) = (np.subtract(oeil(im), oeil(couchee)), (0, 0)) if ecart is None else (np.add((x, y), ecart), pointe(couchee))
    seule, _ = separer(couchee, COUCHEE)
    nu = m & (sans[..., 3] == 0) & (sum(cotes((sans[..., 3] > 0) & ~des_couleurs(sans, dos.TRAITS))) > 0)
    sans[nu] = (*recolorer.NOIR, 255)   # le trait de ce que la crête bordait
    seule = poing.poser(seule, dx - u, dy - v, im.shape)
    bas = pointe(seule)[1] + VISAGE
    seule[bas:][(sans[..., 3] > 0)[bas:]] = 0
    return sans, seule


def nez(im):
    """La colonne la plus à gauche de son museau."""
    return int(np.nonzero(des_couleurs(im, poing.BEIGES[:3]).any(0))[0].min())


def recoiffer(nom, k, retard):
    """L'image k d'une rangée de 08, sa crête en retard de retard px, poing.BORD px autour."""
    sans, seule = morceaux(nom, k)
    soudee, penchee = seule.copy(), crete.pencher(seule, retard, -1)
    soudee[:pointe(seule)[1] + SOUDEE] = 0
    im = np.where(penchee[..., 3:] > 0, penchee, np.where(soudee[..., 3:] > 0, soudee, sans))
    if retard or (nom, k) in REMPLACEES:   # une image que rien ne change garde les jours de la planche
        for tache in taches(im[..., 3] == 0, coins=False)[1:]:
            if len(tache) <= JOUR and min(y for y, _ in tache) < pointe(seule)[1] + 30:
                im[tuple(np.array(tache).T)] = (*recolorer.NOIR, 255)
    return np.ascontiguousarray(im)


def coiffer(images):
    """Les images de 08 vers la gauche, [((rangée, frame), place)], leur crête en retard sur la tête (crete.py) : [(image, place)]. Une boucle : la première
    suit la dernière, et le retard passe de l'une à l'autre ; un tour d'avance le donne."""
    ou = [nez(morceaux(*cle)[0]) + x for cle, (x, _) in images]
    derriere = [DERRIERE[dessin(*cle)] for cle, _ in images]
    avance, tourne = [a - c for a, c in zip([ou[-1], *ou], ou)], [c - a for a, c in zip([derriere[-1], *derriere], derriere)]
    b, suite = poing.BORD, crete.retards(2 * avance, 2 * tourne, RESTE)[len(images):]
    return [(Image.fromarray(recoiffer(*cle, retard)), (x - b, y - b)) for (cle, (x, y)), retard in zip(images, suite)]


@functools.cache
def rangee(nom):
    """Les frames d'une rangée grise, peintes, chacune sur sa toile."""
    frames, i = [], 1
    while True:
        try:
            im = lire(nom, i)
        except FileNotFoundError:
            return frames
        b = poing.BORD
        frames.append(Image.fromarray(np.ascontiguousarray(im[b:-b, b:-b])))
        i += 1
