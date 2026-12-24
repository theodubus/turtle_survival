# La petite boule à pics qui roule dans les huit directions (14, T-0078) : « ok fais dans toutes les directions » (D-0162), et la planche 9 ne l'a que vers la
# gauche et la droite (g19b, g19c). La grosse, elle, l'a dans les huit (12) : la petite en est la réduction, la même boule vue sous le même angle, redessinée au
# trait plus gros, aux pics blancs. Réduite d'un calcul, la grosse perd ses lignes et le tour de ses pics. Les six images qui manquent, trois vers le haut, trois
# de trois quarts, se redessinent donc : où sont les pics et les lignes, la grosse le dit ; les pics, eux, sont ceux de la petite, pris chacun là où
# il est au même endroit de la boule, puisqu'un pic pointe toujours vers le dehors. Vers le bas, les images du haut, à l'envers ; et les autres trois quarts,
# en miroir ou à l'envers, comme la grosse (boule.DIAGONALES). Pour apercus.py.
import functools, math
import numpy as np
from PIL import Image
import poing
from pixels import cotes, decaler, des_couleurs, elargir, taches
from recolorer import NEUF, NOIR, tenant

PEAU, OMBRE, LIGNE, SOMBRE = (98, 123, 197), (65, 98, 189), (49, 82, 156), (41, 65, 115)
CLAIRS = [(230, 230, 230), (189, 197, 205), (148, 164, 172)]
GRIS = (74, 74, 74)
TRAITS = [(49, 49, 49), (32, 32, 32)]   # le bout d'un pic, contre le contour
ETEINDRE = {CLAIRS[0]: CLAIRS[1], CLAIRS[1]: CLAIRS[2]}   # un pic dans l'ombre
BLEUS = [PEAU, OMBRE, LIGNE, SOMBRE]
RAYON, GRAND = 14.5, 24.5     # px : du milieu au bord, la petite et la grosse
# Les images de la planche : (rangée, frame, le milieu de la boule, en px du sprite)
MODELES = [("g19b", 2, (15, 17.5)), ("g19c", 1, (18, 17.5))]
TAILLE, CENTRE = 41, 20       # px : la toile d'une image redessinée, et le milieu de la boule
# Un pic droit vers nous, que la petite n'a pas : 1 à 3, ses clairs, du plus clair au moins ; n, le creux autour
DOME = ["..nnn..", ".n212n.", "n21112n", "n21113n", "n22133n", ".n333n.", "..nnn.."]
CREUX = (16, 24, 49)

# Les images à redessiner, en px de la grosse : son milieu ; ses pics, du fond vers nous, chacun (où, comment) : « gris », derrière la boule, « ombre », « clair » ou « dome » ;
# et ses lignes ; « comme », l'endroit d'un pic de la petite à prendre, plutôt que le plus proche. La grosse est g19a, 1 à 3, puis b073_02, 1 à 3, repeinte (boule.py)
MIROIR = lambda pics: [p for (x, y), c, *comme in pics for p in (((x, y), c, *comme), ((62 - x, y), c, *((-u, v) for u, v in comme)))]
VERS_LE_BAS, EN_COIN = (0, 0.42), (-0.46, -0.35)
MIROIR_LIGNES = lambda lignes: lignes + [[(62 - x, y) for x, y in l] for l in lignes]
# De trois quarts, il roule autour d'un pic, (21, 9) depuis le milieu : la grosse le garde au même endroit, au dixième de pixel près, et la petite l'y garde aussi, sans rien derrière qui
# en change le tour (« le pic qui est dans l'axe de rotation [...] oscille pour les 4 versions diagonales », D-0165)
DESSINS = {
    "h1": ((31, 29), MIROIR([((15, 49), "gris"), ((14, 8), "ombre"), ((4, 29), "ombre"), ((14, 18), "clair", EN_COIN), ((13, 41), "clair", (-0.81, 0.31))]) + [((31, 7), "clair"), ((31, 52), "ombre", VERS_LE_BAS), ((31, 29), "dome")],
           MIROIR_LIGNES([[(31, 17), (24, 17), (18, 29), (24, 41), (31, 41)], [(12, 29), (18, 29)], [(24, 17), (21, 8)], [(24, 41), (20, 50)]])),
    "h2": ((31, 30), MIROIR([((16, 9), "gris"), ((4, 30), "ombre"), ((13, 13), "clair"), ((13, 33), "clair"), ((14, 49), "ombre")]) + [((31, 57), "gris"), ((31, 5), "ombre"), ((31, 44), "clair"), ((31, 22), "dome")],
           MIROIR_LIGNES([[(31, 13), (24, 13), (18, 23), (23, 34), (31, 34)], [(18, 23), (10, 23)], [(24, 13), (22, 8)], [(23, 34), (18, 43), (24, 51), (31, 51)], [(18, 43), (12, 40)]])),
    "h3": ((31, 29), MIROIR([((16, 50), "gris"), ((13, 9), "ombre"), ((4, 29), "ombre"), ((13, 23), "clair"), ((14, 45), "ombre")]) + [((31, 3), "gris"), ((31, 11), "clair"), ((31, 54), "ombre", VERS_LE_BAS), ((31, 36), "clair")],
           MIROIR_LIGNES([[(20, 15), (24, 24), (31, 24)], [(20, 15), (22, 8)], [(20, 15), (13, 15)], [(24, 24), (18, 35), (24, 46), (31, 46)], [(18, 35), (10, 35)], [(24, 46), (21, 51)]])),
    "hd1": ((29, 29), [((17, 7), "gris"), ((4, 20), "gris"), ((5, 40), "gris"), ((47, 50), "gris"), ((25, 55), "gris"), ((53, 16), "ombre"), ((36, 52), "ombre"),
                       ((36, 5), "clair"), ((13, 18), "clair"), ((39, 17), "clair"), ((50, 38), "clair"), ((11, 46), "ombre"), ((29, 37), "dome")],
            [[(20, 8), (28, 12), (42, 11), (47, 24), (39, 30), (28, 25), (28, 12)], [(28, 25), (19, 35), (8, 31)], [(47, 24), (53, 25)], [(39, 30), (39, 44), (23, 46), (19, 35)], [(39, 44), (44, 50)], [(23, 46), (23, 53)]]),
    "hd2": ((29, 28), [((43, 5), "gris"), ((56, 21), "gris"), ((9, 46), "gris"), ((43, 51), "gris"), ((7, 13), "ombre"), ((18, 51), "ombre"),
                       ((20, 6), "clair"), ((46, 13), "clair"), ((9, 33), "clair"), ((50, 37), "clair"), ((30, 46), "clair"), ((31, 28), "dome")],
            [[(7, 18), (20, 21), (32, 16), (41, 25), (38, 37), (23, 37), (20, 21)], [(32, 16), (33, 5)], [(41, 25), (53, 25)], [(23, 37), (20, 44), (9, 44)], [(20, 44), (23, 51)], [(38, 37), (40, 45), (36, 51)], [(40, 45), (47, 47)]]),
    "hd3": ((31, 30), [((26, 4), "gris"), ((49, 11), "gris"), ((4, 31), "gris"), ((58, 29), "gris"), ((9, 43), "gris"), ((51, 48), "gris"), ((33, 57), "gris"), ((12, 11), "ombre"), ((16, 50), "ombre"), ((40, 53), "ombre"),
                       ((31, 5), "clair"), ((53, 16), "clair"), ((37, 21), "clair"), ((12, 26), "clair"), ((52, 39), "clair"), ((30, 42), "clair")],
            [[(14, 13), (27, 15), (41, 13), (47, 26), (40, 34), (27, 31), (27, 15)], [(41, 13), (42, 8)], [(47, 26), (55, 27)], [(27, 31), (19, 41), (9, 40)], [(19, 41), (25, 49), (36, 49), (40, 46), (40, 34)], [(40, 46), (45, 52)]]),
}
# Par direction, les trois images : (dessin, en miroir)
ROULE = {"h": [("h1", False), ("h2", False), ("h3", False)], "b": [("h1", False), ("h3", False), ("h2", False)],
         "hd": [("hd1", False), ("hd2", False), ("hd3", False)], "bg": [("hd1", False), ("hd3", False), ("hd2", False)],
         "bd": [("hd3", True), ("hd2", True), ("hd1", True)], "hg": [("hd3", True), ("hd1", True), ("hd2", True)]}


def modele(nom, i):
    im = poing.lire(NEUF, nom, i)
    ys, xs = np.nonzero(im[..., 3])
    return im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


@functools.cache
def pics():
    """Les pics de la petite boule, clairs et gris : [(gris ou non, où il est, en rayons depuis le milieu, ses pixels {(dx, dy): couleur})], et leurs miroirs."""
    sortie = []
    for nom, i, (cx, cy) in MODELES:
        im = np.pad(modele(nom, i), ((3, 3), (3, 3), (0, 0)))
        libre = (im[..., 3] > 0) & ~des_couleurs(im, BLEUS)
        dehors = elargir(im[..., 3] == 0, 2)
        for gris, m in ((False, des_couleurs(im, CLAIRS)), (True, des_couleurs(im, [GRIS]) & dehors)):
            for tache in taches(m):
                if len(tache) < 3:
                    continue
                seul = np.zeros_like(m)
                seul[tuple(np.array(tache).T)] = True
                y, x = np.argwhere(seul).mean(0) - 3
                autres = elargir(m & ~seul, 1) & ~elargir(seul, 1)
                tout = tenant(libre & elargir(seul, 1 if gris else 2) & ~autres & ~(m & ~seul), seul)
                ou = ((x - cx) / RAYON, (y - cy) / RAYON)
                x, y = round(x), round(y)
                pixels = {(int(u) - 3 - x, int(v) - 3 - y): tuple(im[v, u, :3].tolist()) for v, u in np.argwhere(tout)}
                sortie.append((gris, ou, pixels))
                sortie.append((gris, (-ou[0], ou[1]), {(-u, v): c for (u, v), c in pixels.items()}))
    return sortie


def tracer(t, a, b, ici):
    """Une ligne d'un pixel de a à b, où ici est vrai ; ses coins adoucis."""
    n = math.ceil(max(abs(b[0] - a[0]), abs(b[1] - a[1]), 1))
    points = [(round(a[0] + (b[0] - a[0]) * k / n), round(a[1] + (b[1] - a[1]) * k / n)) for k in range(n + 1)]
    for x, y in points:
        if ici[y, x]:
            t[y, x, :3] = SOMBRE if y > CENTRE + 0.6 * RAYON else LIGNE
    for (x, y), (u, v) in zip(points, points[1:]):
        if x != u and y != v and ici[v, x] and tuple(t[v, x, :3]) == PEAU:
            t[v, x, :3] = OMBRE


def dessiner(nom):
    """Une image de la petite boule, sur sa toile."""
    (mx, my), les_pics, lignes = DESSINS[nom]
    ici = lambda x, y: ((x - mx) * RAYON / GRAND, (y - my) * RAYON / GRAND)
    t = np.zeros((TAILLE, TAILLE, 4), np.uint8)
    yy, xx = np.indices(t.shape[:2]) - CENTRE
    loin = np.hypot(xx, yy)
    boule = loin <= RAYON

    def piquer(ou, comment, comme=None):
        x, y = ici(*ou)
        if comment == "dome":
            pixels = {(i - 3, j - 3): {"n": CREUX, "1": CLAIRS[0], "2": CLAIRS[1], "3": CLAIRS[2]}[c] for j, l in enumerate(DOME) for i, c in enumerate(l) if c != "."}
        else:
            u0, v0 = comme or (x / RAYON, y / RAYON)
            _, _, pixels = min((p for p in pics() if p[0] == (comment == "gris")), key=lambda p: np.hypot(p[1][0] - u0, p[1][1] - v0))
        eteint = comment == "ombre" and CLAIRS[0] in pixels.values()
        for (u, v), c in pixels.items():
            i, j = round(x) + u + CENTRE, round(y) + v + CENTRE
            if c == NOIR or c in TRAITS and not boule[j, i]:   # hors de la boule, son contour se refait plus bas
                continue
            t[j, i] = (*(ETEINDRE.get(c, c) if eteint else c), 255)

    for pic in les_pics:
        if pic[1] == "gris":
            piquer(*pic)
    t[boule] = (*PEAU, 255)
    t[boule & ((loin > RAYON - 2) | (yy > 0.55 * RAYON)), :3] = OMBRE
    t[boule & (yy > 0.86 * RAYON), :3] = LIGNE
    for ligne in lignes:
        for a, b in zip(ligne, ligne[1:]):
            tracer(t, *(tuple(v + CENTRE for v in ici(*p)) for p in (a, b)), boule)
    for pic in les_pics:
        if pic[1] != "gris":
            piquer(*pic)
    # le contour : d'un pixel, et carré autour des pics, comme sur la planche
    plein = t[..., 3] > 0
    t[~plein & ((sum(cotes(plein)) > 0) | elargir(plein & ~des_couleurs(t, BLEUS + [CREUX]), 1))] = (*NOIR, 255)
    return t


def rouler(direction):
    """Les trois images de la petite boule qui roule, redessinées, (image, place)."""
    images = [np.ascontiguousarray(dessiner(nom)[:, ::-1 if miroir else 1]) for nom, miroir in ROULE[direction]]
    return [(Image.fromarray(im), (-CENTRE, -CENTRE)) for im in images]
