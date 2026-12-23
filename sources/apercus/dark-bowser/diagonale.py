# Dark Bowser au museau beige qui flotte et donne un coup de poing (06) de trois quarts, de dos et de face : l'humain le demande (D-0155),
# et la planche 9 ne l'a pas. Le classique frappe du bras droit dans ces quatre directions (b016_02, b016_04, b016_06, b016_08, puis
# b016_10 à b016_16) : ce sont ses images, aux couleurs de Dark Bowser (poing.py), sans leurs jambes ni leur queue. De dos, elles se posent
# sur la pointe de brume comme « haut » (dos.py) ; de face, comme « gauche » (profil.py), leur corps prolongé dans l'ombre. Le poing tendu,
# la brume et ses gouttes restent derrière lui, à l'opposé du coup : en bas quand il frappe vers le haut, vers l'arrière et un peu
# en l'air quand il frappe vers nous. Pour apercus.py.
import numpy as np
from PIL import Image
import dos, profil
from pixels import cotes, des_couleurs, taches
from recolorer import NOIR

# Par direction, les 22 images du coup, 80 ms chacune, aux instants des autres (POING_DE_GAUCHE) : dix pour armer, dont la dernière est l'élan,
# neuf le poing tendu, trois pour revenir ; les frames du classique, rangée et numéro
COUPS = {"hd": ("b016_02", [1, 2, 3, 4, 5, 6, 5, 6, 7, 8], [("b016_02", 10), *(("b016_10", k) for k in (2, 3, 2, 3, 2, 3, 2, 3))], ("b016_10", [7, 8, 9])),
         "bd": ("b016_04", [1, 2, 3, 4, 5, 6, 5, 6, 5, 7], [("b016_12", k) for k in (1, 2, 3, 2, 3, 2, 3, 2, 3)], ("b016_12", [8, 9, 10])),
         "bg": ("b016_06", [1, 2, 3, 4, 5, 4, 5, 4, 5, 7], [("b016_06", 8), ("b016_14", 1), *(("b016_14", k) for k in (2, 3, 2, 3, 2, 3, 2))], ("b016_14", [7, 8, 9])),
         "hg": ("b016_08", [1, 2, 3, 4, 5, 6, 7, 6, 7, 8], [("b016_08", 9), *(("b016_16", k) for k in (1, 2, 1, 2, 1, 2, 1, 2))], ("b016_16", [7, 8, 9]))}
# Où chaque frame va, son corps en place, comme vers la gauche (PLACES_DE_GAUCHE, apercus.py) : (x, y) de son coin
PLACES = {
    "b016_02": [(-29, -67), (-30, -67), (-31, -67), (-31, -67), (-31, -67), (-32, -67), (-35, -67), (-34, -66), (-35, -67), (-35, -67)],
    "b016_10": [(-27, -67), (-27, -67), (-27, -67), None, None, None, (-29, -67), (-31, -67), (-31, -67)],
    "b016_04": [(-31, -64), (-29, -64), (-29, -64), (-28, -64), (-27, -64), (-26, -64), (-30, -64)],
    "b016_12": [(-28, -63), (-31, -63), (-33, -63), None, None, None, None, (-33, -64), (-32, -63), (-31, -62)],
    "b016_06": [(-37, -65), (-37, -65), (-37, -65), (-37, -65), (-38, -63), (-36, -64), (-35, -67), (-36, -67)],
    "b016_14": [(-34, -67), (-33, -67), (-33, -68), None, None, None, (-33, -66), (-34, -65), (-34, -65)],
    "b016_08": [(-33, -67), (-32, -67), (-32, -67), (-32, -67), (-32, -67), (-32, -67), (-32, -67), (-30, -67), (-29, -69)],
    "b016_16": [(-35, -67), (-33, -67), None, None, None, None, (-31, -66), (-31, -66), (-30, -67)],
}

# De dos. Par image du coup, vers la droite : de combien de px la pointe de brume penche à sa douzième rangée, et combien de fois elle est plus
# longue ; vers la gauche, à l'opposé. Il arme, elle va un peu devant ; il frappe, elle s'étire derrière lui
PENCHE = [(1, 1), (2, 1), (3, 1), (4, 1), (4, 1), (4, 1), (4, 1), (4, 1), (3, 1), (-5, 1.2), *[(-12, 1.7)] * 9, (-7, 1.3), (-4, 1), (-1, 1)]
VERS_LE_BAS = (0.72, 0.69)   # vers où les gouttes reculent, vers la droite quand il frappe vers la gauche
# De combien de px la pointe est à droite du plus bas du rebord, par rangée : le rebord penche, et son plus bas n'est pas sous son
# milieu ; le poing tendu, il va et vient de 2 px d'une image à l'autre, et la brume non
SOUS = {"b016_02": [2, 3, 3, 3, 3, 3, 2, 0, 0, 0], "b016_10": [0, 0, -2, 0, 0, 0, 0, 0, 2]}
# Le bras qui descend jusqu'au rebord, où rien ne s'en va : par frame, sa colonne du côté de la carapace, et sa rangée la plus basse
BRAS = {("b016_02", 1): (47, 49), ("b016_10", 8): (47, 45), ("b016_10", 9): (48, 48), ("b016_08", 8): (17, 47), ("b016_08", 9): (17, 47), ("b016_16", 1): (22, 47),
        ("b016_16", 2): (20, 47), ("b016_16", 7): (20, 47), ("b016_16", 8): (20, 49), ("b016_16", 9): (20, 49)}
COLLE = 2      # px
MARGE = 40     # px ajoutés autour de la brume, pour qu'elle s'étire


def de_dos(im, nom, i, bord, fantome, penche, etire):
    """La frame i de dos, peinte, bord px vides autour, sur la pointe de brume de fantome ; et le bout de la pointe."""
    garde = np.zeros(im.shape[:2], bool)
    if (nom, i) in BRAS:
        x, y = BRAS[nom, i]
        cote = slice(x + bord, None) if nom in ("b016_02", "b016_10") else slice(None, x + bord + 1)
        garde[:y + bord + 1, cote] = True
    corps = dos.sans_jambes(im, 4, garde)
    x, y = dos.carapace(im)[1]
    pointe, ou = dos.brume(np.pad(dos.lire(fantome), ((0, MARGE), (MARGE, MARGE), (0, 0))), penche, etire)
    x += SOUS.get(nom, [0] * i)[i - 1]
    t = np.array(dos.poser(corps, (pointe, ou), (x, y)))
    # le haut de la pointe, plus haut que le bas du rebord, ne suit que son dessous : il dépassait du côté où le rebord remonte
    plein = corps[..., 3] > 0
    bas = np.where(plein.any(0), plein.shape[0] - 1 - np.argmax(plein[::-1], 0), -COLLE)
    yy = np.arange(len(t))[:, None]
    t[~plein & (yy <= y) & (yy > bas + COLLE)] = 0
    return nettoyer(t), dos.bout(pointe, ou, (x, y))


TROU = 14      # pixels
BAS = 34       # rangées


def nettoyer(t):
    """Dans le bas de l'image : ni bout de trait qui ne tient plus à rien, ni trou de TROU pixels au plus entre deux morceaux."""
    t = t.copy()
    trait = des_couleurs(t, dos.TRAITS)
    bas = np.arange(len(t))[:, None] > np.nonzero(t[..., 3].any(1))[0].max() - BAS
    while (seul := trait & bas & (t[..., 3] > 0) & (sum(cotes(t[..., 3] > 0)) <= 1)).any():
        t[seul] = 0
    for tache in taches(t[..., 3] == 0, coins=False)[1:]:
        if len(tache) <= TROU:
            t[tuple(np.array(tache).T)] = (*NOIR, 255)
    return t


# De face : où couper chaque frame, à la façon de profil.COUPES, (la ligne de coupe, les deux bouts du bas du corps, le milieu du haut de la pointe)
COUPES = {
    ("b016_06", 1): ([(0, 51), (22, 51), (24, 49), (27, 50), (33, 51), (39, 50), (41, 51), (43, 54), (54, 54), (56, 50), (57, 42), (70, 42)], (26, 49), (56, 49), (40, 55)),
    ("b016_06", 2): ([(0, 50), (23, 50), (25, 49), (30, 51), (36, 50), (38, 48), (40, 51), (43, 53), (54, 53), (57, 50), (58, 42), (70, 42)], (27, 49), (57, 49), (42, 55)),
    ("b016_06", 3): ([(0, 47), (24, 47), (27, 49), (34, 51), (39, 49), (42, 51), (45, 53), (54, 53), (57, 50), (58, 42), (70, 42)], (28, 49), (57, 49), (43, 55)),
    ("b016_06", 4): ([(0, 40), (24, 40), (30, 48), (36, 50), (40, 49), (42, 51), (45, 53), (54, 53), (56, 50), (57, 42), (70, 42)], (30, 48), (57, 49), (44, 55)),
    ("b016_06", 5): ([(0, 38), (22, 38), (29, 48), (35, 49), (40, 48), (42, 50), (45, 52), (54, 52), (56, 49), (57, 41), (70, 41)], (29, 48), (57, 48), (43, 54)),
    ("b016_06", 7): ([(0, 46), (18, 46), (22, 45), (31, 50), (36, 51), (39, 47), (41, 50), (46, 53), (57, 54), (59, 50), (60, 41), (70, 41)], (31, 50), (58, 49), (44, 55)),
    ("b016_06", 8): ([(0, 56), (19, 56), (20, 44), (27, 50), (35, 52), (36, 48), (46, 48), (50, 52), (60, 52), (61, 40), (70, 40)], (30, 50), (52, 49), (42, 56)),
    ("b016_14", 1): ([(0, 62), (24, 62), (25, 52), (33, 52), (34, 48), (44, 49), (50, 50), (57, 49), (58, 40), (70, 40)], (29, 51), (50, 48), (40, 56)),
    ("b016_14", 2): ([(0, 68), (30, 68), (31, 51), (34, 50), (36, 47), (44, 48), (50, 50), (57, 49), (58, 40), (70, 40)], (31, 50), (50, 48), (40, 56)),
    ("b016_14", 3): ([(0, 68), (31, 68), (32, 51), (33, 49), (35, 46), (42, 47), (48, 49), (55, 48), (56, 39), (70, 39)], (32, 49), (49, 47), (40, 56)),
    ("b016_14", 7): ([(0, 53), (21, 53), (22, 46), (27, 50), (33, 51), (35, 47), (42, 48), (48, 50), (54, 49), (55, 38), (70, 38)], (27, 50), (53, 48), (41, 55)),
    ("b016_14", 8): ([(0, 51), (19, 51), (21, 46), (27, 48), (34, 50), (37, 50), (40, 53), (50, 54), (51, 51), (52, 42), (70, 42)], (24, 47), (53, 48), (38, 55)),
    ("b016_14", 9): ([(0, 51), (19, 51), (21, 46), (27, 49), (35, 50), (38, 51), (40, 54), (52, 54), (53, 51), (54, 42), (70, 42)], (24, 48), (54, 49), (39, 55)),
    ("b016_04", 1): ([(0, 41), (8, 41), (10, 51), (13, 53), (24, 53), (27, 50), (33, 51), (38, 49), (42, 45), (46, 47), (48, 51), (62, 51)], (10, 49), (42, 46), (27, 55)),
    ("b016_04", 2): ([(0, 46), (4, 46), (7, 49), (17, 50), (20, 48), (24, 48), (27, 50), (33, 50), (37, 48), (41, 43), (46, 43), (48, 50), (62, 50)], (8, 48), (40, 45), (26, 54)),
    ("b016_04", 3): ([(0, 45), (3, 45), (6, 48), (16, 49), (19, 47), (22, 47), (25, 50), (31, 50), (36, 47), (40, 42), (45, 42), (47, 47), (62, 47)], (7, 47), (39, 45), (25, 54)),
    ("b016_04", 4): ([(0, 45), (2, 45), (5, 48), (15, 48), (18, 47), (21, 47), (24, 50), (30, 50), (35, 47), (39, 42), (44, 42), (46, 47), (62, 47)], (6, 47), (38, 45), (24, 54)),
    ("b016_04", 5): ([(0, 45), (2, 45), (5, 47), (14, 47), (17, 47), (20, 47), (23, 50), (29, 50), (34, 47), (38, 42), (43, 42), (45, 47), (62, 47)], (5, 47), (37, 45), (23, 54)),
    ("b016_04", 6): ([(0, 44), (1, 44), (4, 46), (13, 46), (16, 46), (18, 47), (22, 50), (28, 50), (33, 47), (37, 42), (42, 42), (44, 46), (62, 46)], (4, 46), (36, 45), (22, 54)),
    ("b016_04", 7): ([(0, 46), (6, 46), (9, 47), (26, 49), (29, 50), (33, 49), (39, 49), (43, 45), (50, 44), (62, 44)], (9, 46), (46, 45), (27, 54)),
    ("b016_12", 1): ([(0, 45), (4, 45), (8, 46), (26, 47), (30, 50), (36, 49), (44, 50), (46, 53), (62, 53)], (6, 45), (42, 49), (26, 54)),
    ("b016_12", 2): ([(0, 45), (4, 45), (8, 46), (24, 47), (28, 49), (36, 50), (42, 50), (46, 54), (66, 55)], (7, 45), (43, 50), (26, 54)),
    ("b016_12", 3): ([(0, 45), (5, 45), (9, 46), (25, 47), (29, 49), (37, 50), (43, 50), (47, 54), (68, 55)], (8, 45), (44, 50), (27, 54)),
    ("b016_12", 8): ([(0, 41), (11, 41), (12, 48), (28, 49), (31, 51), (41, 51), (44, 47), (50, 44), (62, 44)], (12, 47), (48, 46), (29, 55)),
    ("b016_12", 9): ([(0, 42), (11, 42), (14, 51), (18, 54), (29, 54), (33, 51), (38, 51), (43, 48), (46, 44), (50, 45), (62, 45)], (14, 50), (46, 46), (30, 56)),
    ("b016_12", 10): ([(0, 41), (9, 41), (11, 50), (15, 53), (27, 53), (30, 50), (35, 50), (41, 47), (44, 43), (46, 48), (62, 48)], (12, 49), (43, 46), (28, 55)),
}
# Par image du coup, de combien de px la pointe penche, vers la gauche ; vers la droite, à l'opposé. Le poing tendu, c'est la traîne
TRAINE = [0, -1, -2, -2, -2, -2, -2, -2, -2, 3, *[None] * 9, 6, 3, 1]
# De combien elle monte par pixel : il plonge vers nous, elle reste plus haut, derrière lui ; et de combien de px son joint est plus près de
# l'arrière que vers la gauche : il est plus large
COUCHEE = {"bg": (0.1, -1), "bd": (0.2, 6)}
VERS_LE_HAUT = (0.98, -0.2)


def de_face(im, nom, i, bord, fantome, penche, trainee, pente, recul):
    """La frame i de face, peinte, bord px vides autour, sur la pointe de brume, ou la traîne ; et le bout de la traîne. Vers la droite, tout se fait
    en miroir : la traîne part à droite."""
    miroir = nom in ("b016_04", "b016_12")
    ligne, gauche, droite, pointe = COUPES[nom, i]
    if miroir:
        large = im.shape[1] - 2 * bord - 1
        retourne = lambda p: (large - p[0], p[1])
        im, ligne, gauche, droite, pointe = im[:, ::-1], [retourne(p) for p in ligne[::-1]], retourne(droite), retourne(gauche), retourne(pointe)
    t = profil.flotter(im, nom, i, bord, fantome, penche or 0, trainee if penche is None else None, (ligne, gauche, droite, pointe), pente, recul)
    t = nettoyer(t)
    x, y = profil.bout(trainee)
    x, y = gauche[0] + bord + profil.JOINT - x + recul, gauche[1] + bord + y - profil.TRAINEE - round(pente * (profil.JOINT - x))
    return (t[:, ::-1], (t.shape[1] - 1 - x, y)) if miroir else (t, (x, y))


def coup(direction, peindre, bord, fantomes, trainee):
    """Les 22 images du coup, (image, place), dans cette direction ; peindre(rangée, frame) donne une frame du classique aux couleurs de Dark
    Bowser, bord px vides autour ; fantomes, les quatre images de la brume ; trainee, la traîne de la planche, vers la droite."""
    arme, bras, tendus, (retour, rentre) = COUPS[direction]
    sens = 1 if direction[1] == "d" else -1
    frames, bouts = [], []
    for n, (nom, i) in enumerate([(arme, k) for k in bras] + tendus + [(retour, k) for k in rentre]):
        im = peindre(nom, i)
        if direction[0] == "h":
            penche, etire = PENCHE[n]
            t, bout = de_dos(im, nom, i, bord, fantomes[n % 4], sens * penche, etire)
        else:
            t, bout = de_face(im, nom, i, bord, fantomes[n % 4], TRAINE[n], trainee, *COUCHEE[direction])
        x, y = PLACES[nom][i - 1]
        frames.append((Image.fromarray(np.ascontiguousarray(t)), (x - bord, y - bord)))
        if len(bras) <= n < len(bras) + len(tendus):
            bouts.append(bout)
    ax, ay = VERS_LE_BAS if direction[0] == "h" else VERS_LE_HAUT
    debut = len(bras)
    return frames[:debut] + profil.trainer(frames[debut:], bouts, (-sens * ax, ay))
