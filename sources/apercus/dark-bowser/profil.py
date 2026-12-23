# Dark Bowser qui flotte et frappe vers la gauche du bras droit, celui du fond (06, T-0072, D-0148 : « créer des image pour faire
# l'autre côté avec le bon bras »). La planche 9 n'a qu'un profil, l'autre en est le miroir exact : le même coup, du bras de
# devant. Le classique, lui, frappe du bras droit des deux côtés : vers la droite, avec les dessins de la planche 9 ; vers la
# gauche, b016_07 puis b016_15, que poing.py met aux couleurs de Dark Bowser. Ici, ses jambes et sa queue s'en vont, et son
# corps se prolonge dans l'ombre jusqu'à la pointe de brume de la planche, comme de dos (dos.py). Vers la droite, le coup est celui
# de la planche, dont la gueule est retouchée au retour (fermer). Pour apercus.py.
import numpy as np
from PIL import Image, ImageDraw
import dos
from pixels import cotes, decaler, des_couleurs, taches
from recolorer import NOIR

OMBRE = [(49, 82, 156, 255), (41, 65, 115, 255), dos.NUIT]   # le corps, de plus en plus sombre vers la brume, comme en g08b
RANGS = (2, 5)     # px sous la coupe où chacune s'arrête
PEAU = [(65, 98, 189), (98, 123, 197)]
BOUT = 12          # pixels
LARGE = 8          # px, la moitié du haut de la pointe
# Par frame : la ligne de coupe, de gauche à droite, en px de la frame, ce qui est dessous s'en va ; les deux bouts du corps où la
# brume commence ; et le milieu du haut de la pointe
COUPES = {
    ("b016_07", 1): ([(0, 55), (32, 55), (33, 54), (34, 52), (35, 50), (36, 47), (38, 46), (59, 46), (60, 42), (70, 42)], (30, 47), (50, 45), (42, 52)),
    ("b016_07", 2): ([(0, 55), (28, 55), (29, 47), (47, 47), (70, 47)], (29, 47), (49, 47), (41, 53)),
    ("b016_07", 3): ([(0, 46), (28, 46), (29, 47), (47, 47), (70, 47)], (29, 47), (50, 47), (41, 53)),
    ("b016_07", 6): ([(0, 46), (25, 46), (26, 46), (47, 47), (70, 47)], (26, 46), (50, 46), (41, 53)),
    ("b016_07", 8): ([(0, 45), (23, 45), (24, 45), (40, 46), (70, 46)], (24, 45), (49, 45), (40, 52)),
    ("b016_15", 1): ([(0, 56), (22, 56), (23, 50), (32, 49), (48, 45), (49, 41), (56, 41), (57, 37), (70, 37)], (32, 49), (49, 44), (45, 53)),
    ("b016_15", 7): ([(0, 56), (26, 56), (30, 49), (47, 47), (57, 46), (58, 42), (70, 41)], (30, 49), (51, 46), (43, 54)),
    ("b016_15", 8): ([(0, 50), (43, 50), (44, 46), (59, 46), (60, 41), (70, 41)], (30, 46), (51, 46), (42, 54)),
    ("b016_15", 9): ([(0, 52), (44, 52), (45, 46), (60, 46), (61, 41), (70, 41)], (31, 46), (52, 46), (43, 54)),
}
# les frames qui ont le bas du corps d'une autre, et de combien de px à sa droite
MEMES = {("b016_07", 4): (3, 0), ("b016_07", 5): (3, 0), ("b016_07", 7): (6, -1), **{("b016_15", k): (1, 0) for k in range(2, 7)}}


def flotter(im, rangee, i, bord, fantome, penche):
    """La frame i, peinte, bord px vides autour, sans ses jambes, sur la pointe de brume de fantome, penchée de penche px."""
    comme, dx = MEMES.get((rangee, i), (i, 0))
    ligne, gauche, droite, pointe = COUPES[rangee, comme]
    yy, xx = np.indices(im.shape[:2]) - bord
    xx = xx - dx
    sous = yy - np.interp(xx, *zip(*ligne))
    corps = np.where((sous <= 0)[..., None], im, 0)
    # l'ombre se compte depuis le bas du corps, tout droit d'un bout à l'autre : la coupe, elle, contourne la main qui passe devant
    profond = yy - np.interp(xx, *zip(gauche, droite))
    # la peau s'assombrit déjà au-dessus de la coupe, entre les deux bouts du corps
    corps[(sous > -2) & (np.abs(profond - sous) < 2) & (xx >= gauche[0]) & (xx <= droite[0]) & des_couleurs(corps, PEAU)] = OMBRE[0]
    dessin = Image.new("L", im.shape[1::-1], 0)
    (x, y) = pointe
    ImageDraw.Draw(dessin).polygon([(a + bord + dx, b + bord) for a, b in (gauche, droite, (x + LARGE, y), (x - LARGE + 1, y))], fill=255, outline=255)
    tronc = np.asarray(dessin) > 0
    toile, (x0, bas) = dos.brume(dos.lire(fantome), penche)
    toile = np.pad(toile, ((0, max(0, im.shape[0] - toile.shape[0])), (0, max(0, im.shape[1] - toile.shape[1])), (0, 0)))
    toile = decaler(toile, x + dx + bord - x0, y + bord - bas - 2)[:im.shape[0], :im.shape[1]].copy()
    toile[yy < y] = 0
    # le trait, d'un côté et de l'autre du corps, puis son ombre
    for y in np.nonzero(tronc.any(1))[0]:
        xs = np.nonzero(tronc[y])[0]
        p = profond[y, xs]
        toile[y, xs] = np.where((p <= RANGS[0])[:, None], OMBRE[0], np.where((p <= RANGS[1])[:, None], OMBRE[1], OMBRE[2]))
        toile[y, xs[[0, -1]]] = (*NOIR, 255)
    plein = corps[..., 3] > 0
    toile[plein] = corps[plein]
    # ce que la coupe a mis à nu, une main, le rebord de la carapace, retrouve son trait
    nu = (sous > 0) & (toile[..., 3] == 0) & (sum(cotes(plein & ~des_couleurs(corps, dos.TRAITS))) > 0)
    toile[nu] = (*NOIR, 255)
    for tache in taches(toile[..., 3] > 0):   # un bout de griffe de la queue
        if len(tache) <= BOUT and min(y for y, _ in tache) - bord < pointe[1]:
            toile[tuple(np.array(tache).T)] = 0
    return toile


# Quand il ramène le poing, la planche le montre la gueule grande ouverte (g12c, 12 et 13), à demi ouverte (14), puis fermée, 80 ms
# chacune ; son dos la cachait tant que le poing était tendu : on la voyait s'ouvrir et se fermer d'un trait (D-0148). Ces trois frames
# prennent la tête de lui qui flotte (g08a), à demi ouverte deux fois, puis presque fermée, celle de la pose neutre : elle ne fait plus
# que se fermer. Les contours, en px des frames : la tête à poser, celle de la frame 1 de g08a, dont la 2 est à 1 px à droite et a le
# menton 1 px plus bas ; et par frame, celle qu'elle remplace, la frame de g08a, et de combien la déplacer, l'œil sur l'œil.
TETE = [(39, 15), (41, 6), (42, 5), (44, 8), (46, 5), (48, 2), (50, 5), (53, 0), (55, 5), (57, 12), (59, 19), (60, 26), (67, 26), (68, 30), (68, 34),
        (64, 38), (59, 41), (57, 45), (55, 46), (51, 46), (47, 43), (45, 41), (43, 36), (42, 31), (40, 30), (39, 22)]
OUVERTES = {12: ([(43, 28), (43, 15), (45, 8), (48, 10), (51, 5), (54, 7), (57, 2), (59, 8), (61, 16), (61, 22), (62, 29), (67, 29), (69, 31), (69, 37), (66, 41),
                  (56, 43), (56, 47), (54, 49), (51, 49), (50, 43), (48, 41), (45, 38), (43, 34)], 2, (1, 3)),
            13: ([(41, 26), (41, 15), (42, 8), (43, 7), (46, 9), (49, 4), (52, 7), (55, 2), (57, 9), (58, 16), (60, 28), (66, 28), (67, 31), (67, 36), (63, 41),
                  (54, 41), (54, 45), (51, 47), (46, 47), (44, 43), (42, 38), (42, 30)], 2, (-1, 2)),
            14: ([(37, 28), (36, 19), (36, 10), (38, 10), (41, 4), (44, 9), (46, 0), (49, 3), (51, 8), (54, 13), (58, 22), (59, 25), (65, 25), (67, 28), (67, 34),
                  (62, 39), (59, 44), (57, 47), (48, 47), (45, 44), (43, 40), (42, 34), (40, 31)], 1, (-2, 1))}
FENTE = 4          # pixels
COU = 10           # px au-dessus du cou où la tête le touche
MENTON = 40        # px : plus bas, dans g08a, la main touche le menton, et n'est pas de la tête


def dedans(contour, taille):
    dessin = Image.new("L", taille, 0)
    ImageDraw.Draw(dessin).polygon(contour, fill=255, outline=255)
    return np.asarray(dessin) > 0


def fermer(im, k, tetes):
    """La frame k de g12c, sa gueule moins ouverte (OUVERTES) : la tête d'une des frames de g08a, tetes, à la place de la sienne,
    derrière la main ; toute autre frame telle quelle."""
    if k not in OUVERTES:
        return im
    contour, n, (dx, dy) = OUVERTES[k]
    neutre = tetes[n - 1]
    a, neuve = np.array(im), np.zeros((im.height, im.width, 4), np.uint8)
    vieille = dedans(contour, im.size)
    a[a[..., 3] == 0] = 0
    b = np.where(dedans([(x + n - 1, y) for x, y in TETE], neutre.size)[..., None], np.array(neutre), 0)
    b[MENTON:][des_couleurs(b[MENTON:], PEAU + [OMBRE[0][:3], OMBRE[1][:3]])] = 0
    ys, xs = np.nonzero(b[..., 3])
    neuve[ys + dy, xs + dx] = b[ys, xs]
    a[vieille] = 0
    pose = (neuve[..., 3] > 0) & (vieille | (a[..., 3] == 0))
    main = des_couleurs(a, PEAU)
    a[pose] = neuve[pose]
    a[pose & (sum(cotes(main)) > 0)] = (*NOIR, 255)
    # ce que la tête d'avant cachait, contre le cou, reste sombre
    vide = vieille & (a[..., 3] == 0)
    yy, xx = np.indices(vide.shape)
    a[vide & (xx < contour[0][0] + 4) & (yy >= contour[0][1] - COU)] = (*NOIR, 255)
    # la main qu'elle bordait retrouve son trait, et une fente fermée de toutes parts, entre elle et le menton, se remplit
    chair = (a[..., 3] > 0) & ~des_couleurs(a, dos.TRAITS)
    vide = vieille & (a[..., 3] == 0)
    a[vide & (sum(cotes(chair)) > 0)] = (*NOIR, 255)
    # un bout du trait de l'autre main, sous le menton, ne tient plus à rien
    bout = pose & (yy >= MENTON + dy) & (sum(cotes(a[..., 3] > 0)) <= 1)
    a[bout] = 0
    for tache in taches(a[..., 3] == 0, coins=False):
        if len(tache) <= FENTE:
            a[tuple(np.array(tache).T)] = (*NOIR, 255)
    return Image.fromarray(a)
