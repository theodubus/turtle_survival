# Dark Bowser au museau beige qui flotte et donne un coup de poing (06) de trois quarts, de dos et de face : l'humain le demande (D-0155),
# et la planche 9 ne l'a pas. Le classique frappe du bras droit dans ces quatre directions (b016_02, b016_04, b016_06, b016_08, puis
# b016_10 à b016_16) : ce sont ses images, aux couleurs de Dark Bowser (poing.py), sans leurs jambes ni leur queue. De dos, elles se posent
# sur la pointe de brume comme « haut » (dos.py) ; de face, comme « gauche » (profil.py), leur corps prolongé dans l'ombre. Le poing tendu,
# la brume et ses gouttes restent derrière lui, à l'opposé du coup : en bas quand il frappe vers le haut ; quand il frappe vers nous, elles
# montent derrière lui, qui en cache le début. Pour apercus.py.
import functools
import numpy as np
from PIL import Image, ImageDraw
import dos, profil, recolorer
from pixels import cotes, des_couleurs, elargir, taches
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
# Le bras qui descend jusqu'au rebord, où rien ne s'en va (« une partie de son poing disparaît avant de donner le coup », D-0160) : par frame, sa colonne du côté de la carapace, et sa rangée la plus basse
BRAS = {("b016_02", 1): (47, 49), ("b016_02", 6): (46, 48), ("b016_10", 8): (47, 45), ("b016_10", 9): (48, 48), ("b016_08", 8): (17, 47), ("b016_08", 9): (17, 47), ("b016_16", 1): (22, 47),
        ("b016_16", 2): (20, 47), ("b016_16", 7): (20, 47), ("b016_16", 8): (20, 49), ("b016_16", 9): (20, 49)}
# Le flanc, entre le rebord de la carapace et le bras qui se lève ou frappe : chez le classique, une seule tache avec la jambe, il s'en allait avec
# elle (« il manque pas un bout de ventre au moment ou il lève le coude ? », D-0157). Par frame, son contour, jusqu'à la pointe : fin, et tout
# dans l'ombre du bras, il suit le rebord. Large comme la cuisse, et clair, il faisait un gros ventre bleu (D-0159). Rien n'y est beige : ni le
# classique, de trois quarts dos, ni la planche 9, de dos, le poing tendu (g12c), ne montrent le ventre
FLANCS = {("b016_02", 1): [(41, 41), (43, 44), (41, 47), (38, 50), (34, 53), (29, 56), (28, 54), (33, 50), (38, 45)],
          ("b016_02", 2): [(41, 40), (43, 43), (42, 46), (39, 50), (35, 53), (30, 56), (28, 54), (33, 50), (38, 45)],
          ("b016_02", 3): [(39, 36), (43, 42), (42, 45), (39, 49), (35, 53), (30, 56), (28, 54), (33, 49), (37, 42)],
          ("b016_02", 4): [(39, 35), (44, 41), (42, 45), (39, 49), (35, 53), (30, 56), (28, 54), (33, 49), (37, 41)],
          ("b016_02", 5): [(40, 33), (44, 40), (43, 43), (40, 48), (36, 52), (31, 56), (28, 54), (33, 49), (37, 40)],
          ("b016_02", 6): [(42, 32), (46, 36), (45, 41), (42, 46), (37, 51), (31, 56), (28, 54), (34, 49), (38, 40)],
          ("b016_02", 7): [(45, 32), (49, 34), (48, 40), (45, 45), (40, 51), (34, 56), (30, 54), (36, 50), (40, 41)],
          ("b016_08", 8): [(18, 45), (20, 48), (24, 52), (28, 54), (34, 56), (34, 54), (27, 52), (22, 48), (19, 44)],
          ("b016_08", 9): [(17, 30), (17, 44), (20, 48), (24, 51), (29, 54), (36, 55), (36, 53), (30, 50), (26, 45), (22, 37), (20, 30)],
          ("b016_16", 1): [(23, 30), (22, 42), (25, 47), (29, 50), (34, 53), (40, 54), (40, 52), (34, 48), (30, 43), (27, 36), (24, 30)],
          ("b016_16", 2): [(21, 30), (20, 42), (23, 47), (27, 50), (32, 53), (38, 54), (38, 52), (32, 48), (28, 43), (25, 36), (22, 30)],
          ("b016_16", 7): [(20, 30), (18, 42), (21, 46), (25, 50), (31, 53), (38, 55), (38, 52), (31, 48), (27, 43), (23, 35), (21, 30)],
          ("b016_16", 8): [(21, 30), (19, 44), (22, 48), (26, 51), (32, 54), (39, 56), (39, 53), (32, 48), (28, 43), (24, 35), (22, 30)],
          ("b016_16", 9): [(20, 38), (19, 46), (22, 50), (26, 53), (32, 55), (36, 55), (36, 53), (30, 51), (26, 47), (22, 40)]}
PEAU_DU_FLANC = 46   # la dernière rangée où il est de l'ombre la plus claire ; dessous, il s'assombrit vers la pointe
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
    if (nom, i) in FLANCS:
        flanc(t, plein, FLANCS[nom, i], bord)
    return nettoyer(t), dos.bout(pointe, ou, (x, y))


def flanc(t, corps, contour, bord):
    """Peint dans t, derrière le corps, le flanc que borne ce contour : l'ombre de sa peau, de plus en plus sombre, et son trait contre le vide."""
    dessin = Image.new("L", t.shape[1::-1], 0)
    ImageDraw.Draw(dessin).polygon([(x + bord, y + bord) for x, y in contour], fill=255, outline=255)
    ici = (np.asarray(dessin) > 0) & ~corps
    dessous = np.arange(len(t))[:, None] - bord - PEAU_DU_FLANC   # rangées sous la peau
    for haut, couleur in zip((None, *profil.RANGS), profil.OMBRE):
        t[ici if haut is None else ici & (dessous > haut)] = couleur
    t[ici & (sum(cotes(t[..., 3] == 0)) > 0)] = (*NOIR, 255)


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


CREUX = 3      # px autour du vide entre le bras et le corps
EPAIS = 3      # px de noir, au moins, dans les deux sens : un bracelet et ses clous, et non un bout de trait
RESTE = 6      # pixels de bleu, au plus : ce qui reste d'une jambe


# Le poing qui frappe, en bd, et au retour l'autre, à côté du ventre : un point de lui, par frame. Il passe devant la jambe, dont un liseré restait
# entre lui et le vide : des points bleus sous le poing, pendant le coup (D-0161)
POINGS = {("b016_04", 7): (33, 40), ("b016_12", 1): (48, 42), ("b016_12", 8): (36, 42), ("b016_12", 9): (50, 42)}
AUTOUR = 5         # px
LISERE = 12        # pixels de ce liseré, au plus


def degager(t, poing):
    """Le vide entre le ventre et le bras du fond, net : la jambe du classique y passait, et l'ôter laissait des points bleu nuit et des bouts de
    trait, jamais les mêmes d'une image à l'autre (« quelques pixels parasites dans l'espace vide entre le bras et le corps », D-0160). Autour de lui,
    un trait borde une couleur, ou il est d'un bracelet ; et une fente d'un pixel se ferme. De même sous le poing qui frappe, ce masque-là."""
    t = t.copy()
    plein = t[..., 3] > 0
    dessus = np.cumsum(plein, 0) > 0
    cote = lambda m: (np.cumsum(m, 1) > 0) & (np.cumsum(m[:, ::-1], 1)[:, ::-1] > 0)
    bas = np.nonzero(plein.any(1))[0].max()
    creux = [c for c in taches(~plein & dessus & cote(plein), coins=False) if len(c) >= CREUX * CREUX and max(y for y, _ in c) > bas - BAS]
    if not creux and not poing.any():
        return t
    ici = elargir(dos.masque([p for c in creux for p in c], plein), CREUX) if creux else np.zeros_like(plein)
    ys = np.nonzero(poing.any(1))[0]
    dessous = elargir(poing, AUTOUR) & (np.arange(len(t))[:, None] > ys.mean() if len(ys) else False)
    ici |= dessous
    sombre = des_couleurs(t, dos.TRAITS + profil.BLEUES[-1:])
    bleu, lisere = des_couleurs(t, profil.BLEUES[:-1]), np.zeros_like(plein)
    for tache in taches(bleu, coins=False):
        m = dos.masque(tache, bleu)
        if len(tache) <= RESTE and (m & ici).any() or len(tache) <= LISERE and (m & dessous).any():
            sombre |= m
            lisere |= m & dessous
    t[sombre & ici & ~des_couleurs(t, dos.TRAITS)] = (*NOIR, 255)
    couleur = plein & ~sombre
    noir, blocs = sombre & ~lisere | des_couleurs(t, dos.REBORD), np.ones_like(plein)
    for i in range(EPAIS):
        for j in range(EPAIS):
            blocs &= np.roll(noir, (-i, -j), (0, 1))
    epais = np.any([np.roll(blocs, (i, j), (0, 1)) for i in range(EPAIS) for j in range(EPAIS)], axis=0)
    gris = des_couleurs(t, dos.TRAITS[1:2])
    ote = ici & sombre & ~epais & ~elargir(couleur, 1) & ~(gris & elargir(couleur, 2))
    t[ote] = 0
    while (seul := elargir(ote, 1) & ici & sombre & (t[..., 3] > 0) & (sum(cotes(t[..., 3] > 0)) <= 1)).any():   # le gris que ce trait tenait
        t[seul] = 0
    while (fente := ici & (t[..., 3] == 0) & (sum(cotes(t[..., 3] > 0)) >= 3)).any():
        t[fente] = (*NOIR, 255)
    return t


# De face : où couper chaque frame, à la façon de profil.COUPES, (la ligne de coupe, les deux bouts du bas du corps, le milieu du haut de la pointe)
COUPES = {
    ("b016_06", 1): ([(0, 51), (22, 51), (24, 43), (26, 44), (29, 47), (33, 50), (39, 50), (41, 51), (43, 53), (51, 53), (54, 50), (56, 46), (57, 42), (70, 42)], (31, 49), (50, 49), (40, 55)),
    ("b016_06", 2): ([(0, 50), (22, 50), (24, 42), (26, 43), (29, 47), (33, 50), (37, 49), (40, 51), (43, 53), (52, 53), (54, 51), (56, 46), (58, 42), (70, 42)], (31, 49), (50, 49), (42, 55)),
    ("b016_06", 3): ([(0, 47), (22, 47), (24, 44), (27, 44), (30, 47), (34, 50), (39, 49), (42, 51), (44, 53), (53, 53), (55, 51), (57, 46), (58, 42), (70, 42)], (32, 49), (51, 49), (43, 55)),
    ("b016_06", 4): ([(0, 40), (24, 40), (30, 48), (36, 50), (40, 49), (42, 51), (45, 53), (53, 53), (54, 52), (56, 50), (57, 46), (58, 42), (70, 42)], (30, 48), (52, 49), (44, 55)),
    ("b016_06", 5): ([(0, 38), (22, 38), (29, 48), (35, 49), (40, 48), (42, 50), (45, 52), (54, 52), (57, 47), (58, 46), (59, 42), (70, 42)], (29, 48), (53, 48), (43, 54)),
    ("b016_06", 7): ([(0, 46), (18, 46), (22, 45), (31, 50), (36, 51), (39, 49), (41, 51), (46, 53), (54, 53), (55, 47), (57, 46), (58, 43), (60, 41), (70, 41)], (31, 50), (54, 51), (44, 55)),
    ("b016_06", 8): ([(0, 56), (19, 56), (20, 44), (27, 50), (35, 52), (36, 48), (46, 48), (50, 52), (60, 52), (61, 40), (70, 40)], (30, 50), (52, 49), (42, 56)),
    ("b016_14", 1): ([(0, 62), (24, 62), (25, 52), (33, 52), (34, 48), (44, 49), (50, 50), (57, 49), (58, 40), (70, 40)], (29, 51), (50, 48), (40, 56)),
    ("b016_14", 2): ([(0, 68), (30, 68), (31, 51), (34, 50), (36, 47), (44, 48), (50, 50), (57, 49), (58, 40), (70, 40)], (31, 50), (50, 48), (40, 56)),
    ("b016_14", 3): ([(0, 68), (31, 68), (32, 51), (33, 49), (35, 46), (42, 47), (48, 49), (55, 48), (56, 39), (70, 39)], (32, 49), (49, 47), (40, 56)),
    ("b016_14", 7): ([(0, 53), (21, 53), (22, 46), (27, 50), (33, 51), (35, 47), (42, 48), (48, 50), (54, 49), (55, 41), (56, 39), (57, 38), (70, 38)], (27, 50), (53, 48), (41, 55)),
    ("b016_14", 8): ([(0, 51), (19, 51), (21, 46), (24, 46), (27, 48), (30, 49), (34, 50), (37, 50), (40, 53), (50, 54), (52, 51), (54, 47), (55, 46), (56, 42), (70, 42)], (28, 49), (53, 48), (38, 55)),
    ("b016_14", 9): ([(0, 51), (19, 51), (21, 44), (23, 43), (25, 46), (28, 48), (31, 50), (35, 50), (38, 51), (40, 54), (51, 54), (52, 52), (54, 47), (55, 43), (70, 43)], (29, 49), (54, 49), (39, 55)),
    ("b016_04", 1): ([(0, 41), (8, 41), (10, 51), (13, 53), (19, 53), (21, 51), (23, 50), (27, 50), (31, 51), (33, 50), (35, 48), (38, 45), (39, 43), (41, 41), (45, 43), (46, 47), (47, 50), (62, 51)], (10, 49), (35, 49), (27, 55)),
    ("b016_04", 2): ([(0, 46), (4, 46), (7, 49), (17, 50), (20, 48), (24, 48), (27, 50), (31, 50), (35, 48), (37, 44), (38, 41), (42, 41), (44, 43), (46, 46), (48, 50), (62, 50)], (8, 48), (35, 47), (26, 54)),
    ("b016_04", 3): ([(0, 45), (3, 45), (6, 48), (16, 49), (19, 47), (22, 47), (25, 50), (30, 50), (32, 49), (34, 46), (37, 43), (38, 41), (41, 41), (43, 43), (46, 44), (48, 48), (62, 48)], (7, 47), (35, 47), (25, 54)),
    ("b016_04", 4): ([(0, 45), (2, 45), (5, 48), (15, 48), (18, 47), (21, 47), (24, 50), (29, 50), (31, 49), (33, 46), (36, 43), (37, 41), (40, 41), (42, 43), (45, 44), (47, 47), (62, 47)], (6, 47), (34, 47), (24, 54)),
    ("b016_04", 5): ([(0, 45), (2, 45), (5, 47), (14, 47), (17, 47), (20, 47), (23, 50), (28, 50), (30, 49), (32, 46), (35, 43), (36, 41), (39, 41), (41, 43), (44, 44), (46, 47), (62, 47)], (5, 47), (33, 47), (23, 54)),
    ("b016_04", 6): ([(0, 44), (1, 44), (4, 46), (13, 46), (16, 46), (18, 47), (22, 50), (27, 50), (29, 49), (31, 46), (34, 42), (35, 41), (37, 40), (40, 42), (43, 43), (45, 46), (62, 46)], (4, 46), (32, 46), (22, 54)),
    ("b016_04", 7): ([(0, 43), (10, 43), (12, 47), (24, 48), (25, 46), (27, 47), (29, 48), (31, 50), (34, 50), (39, 49), (41, 47), (43, 44), (45, 42), (62, 42)], (13, 46), (40, 48), (27, 54)),
    ("b016_12", 1): ([(0, 45), (4, 45), (8, 46), (26, 47), (30, 50), (36, 49), (44, 50), (46, 53), (62, 53)], (6, 45), (42, 49), (26, 54)),
    ("b016_12", 2): ([(0, 45), (4, 45), (8, 46), (24, 47), (28, 49), (36, 50), (42, 50), (46, 54), (66, 55)], (7, 45), (43, 50), (26, 54)),
    ("b016_12", 3): ([(0, 45), (5, 45), (9, 46), (25, 47), (29, 49), (37, 50), (45, 50), (47, 54), (68, 55)], (8, 45), (44, 50), (27, 54)),
    ("b016_12", 8): ([(0, 41), (13, 41), (15, 44), (17, 48), (28, 49), (31, 51), (41, 51), (44, 47), (50, 44), (62, 44)], (16, 47), (48, 46), (29, 55)),
    ("b016_12", 9): ([(0, 41), (11, 41), (13, 46), (16, 46), (18, 54), (29, 54), (33, 51), (36, 51), (40, 49), (44, 47), (46, 44), (50, 45), (62, 45)], (18, 52), (46, 46), (30, 56)),
    ("b016_12", 10): ([(0, 41), (10, 41), (12, 46), (14, 46), (15, 53), (27, 53), (30, 50), (33, 50), (37, 47), (40, 45), (42, 42), (44, 41), (46, 48), (62, 48)], (15, 51), (38, 47), (28, 55)),
}
# La main la plus proche de nous, devant la jambe, en bg celle qui ne frappe pas : un point d'elle, par frame. La coupe suit le bas du corps, et mordait sur elle : elle perdait son trait du
# bas, d'une image à l'autre (« une partie du poing qui ne donne pas le coup disparait par moments », D-0159). Elle reste donc entière, avec son trait ;
# et la coupe, à droite, passe au même endroit du bracelet à chaque image, un pixel après son clou
MAINS = {("b016_06", 1): (47, 46), ("b016_06", 2): (47, 46), ("b016_06", 3): (48, 46), ("b016_06", 4): (49, 46), ("b016_06", 5): (49, 46), ("b016_06", 7): (47, 46), ("b016_06", 8): (51, 43),
         ("b016_14", 1): (49, 42), ("b016_14", 2): (47, 40), ("b016_14", 3): (46, 39), ("b016_14", 7): (46, 41), ("b016_14", 8): (45, 47), ("b016_14", 9): (45, 48),
         ("b016_04", 1): (15, 46), ("b016_04", 2): (8, 40), ("b016_04", 3): (8, 39), ("b016_04", 4): (8, 38), ("b016_04", 5): (8, 37), ("b016_04", 6): (8, 36), ("b016_04", 7): (33, 40),
         ("b016_12", 8): (36, 42), ("b016_12", 9): (19, 48), ("b016_12", 10): (18, 48)}
# Par image du coup, de combien de px la pointe penche, vers la gauche ; vers la droite, à l'opposé. Le poing tendu, c'est la traîne
TRAINE = [0, -1, -2, -2, -2, -2, -2, -2, -2, 3, *[None] * 9, 6, 3, 1]
# Il plonge vers nous : la traîne part donc derrière lui, qui la cache en partie, et non sur le côté (D-0157). Combien de fois elle est plus longue
# que celle de la planche, pour dépasser de sa carapace, et de combien de px son bout monte
DERRIERE = {"bg": (1.15, 19), "bd": (1.5, 19)}
BOUT_CLAIR = 0.7   # la part de sa longueur où elle a un trait
VERS_LE_HAUT = (0.7, -0.71)


def derriere(trainee, taille, gauche, droite, etire, monte):
    """La traîne, en miroir, sur une toile de cette taille : son joint au bout gauche du bas du corps, etire fois plus longue ; elle passe sous
    lui, puis monte de plus en plus, de monte px à son bout. Et le tronc qui la relie au corps, à peindre."""
    toile = np.zeros(taille, np.uint8)
    yy, xx = np.indices(taille[:2])
    long = round(etire * (profil.JOINT - np.nonzero(trainee[..., 3].any(0))[0].min()))
    for u in range(long + 1):
        colonne = trainee[:, profil.JOINT - round(u / etire)]
        ys = np.nonzero(colonne[:, 3])[0]
        toile[gauche[1] + ys - profil.TRAINEE - round(monte * (u / long) ** 2), gauche[0] + u] = colonne[ys]
    toile[des_couleurs(toile, dos.TRAITS + profil.BLEUES[-1:])] = 0   # son trait, refait plus bas : étirée, il s'y redit en dents
    lisser(toile, gauche[0] + round(BOUT_CLAIR * long))
    plein = toile[..., 3] > 0
    tronc = plein.any(0) & ~plein & (yy > np.interp(xx, *zip(gauche, droite))) & (np.cumsum(plein, 0) == 0) & (xx <= droite[0])
    sombre = plein & (xx < gauche[0] + BOUT_CLAIR * long) | tronc   # le bout, plus clair, n'a pas de trait sur la planche
    toile[(sum(cotes(sombre)) > 0) & ~plein & ~tronc] = (*NOIR, 255)
    return toile, tronc


POINTE = 4         # px


def lisser(toile, fin):
    """Le dessous de la traîne, jusqu'à la colonne fin, d'une seule courbe : il descend, puis remonte, et son plus bas a POINTE px de large au moins.
    Étirée et courbée, elle y laissait un pixel de plus ou de moins, dont le trait faisait des points sous le poing (D-0161)."""
    plein = toile[..., 3] > 0
    xs = np.nonzero(plein.any(0))[0]
    xs = xs[xs < fin]
    bas = len(toile) - 1 - np.argmax(plein[::-1, xs], 0)
    lisse = np.minimum(np.maximum.accumulate(bas), np.maximum.accumulate(bas[::-1])[::-1])
    while (lisse == lisse.max()).sum() < POINTE:
        lisse[lisse == lisse.max()] -= 1
    for x, y, neuf in zip(xs, bas, lisse):
        toile[y + 1:neuf + 1, x] = toile[y, x]
        toile[neuf + 1:, x] = 0


PENOMBRE = 3       # px au-dessus de la coupe


def entiere(im, nom, i, bord, mains=MAINS):
    """Le masque de cette main, dans mains, et de son trait ; vide où elle n'est pas dite."""
    m = np.zeros(im.shape[:2], bool)
    if (nom, i) in mains:
        x, y = mains[nom, i]
        m[y + bord, x + bord] = True
        m = recolorer.tenant(des_couleurs(im, profil.BLEUES), m)
        m |= elargir(m, 1) & des_couleurs(im, dos.TRAITS)
    return m


def ombrer(im, ligne, bord, main):
    """im, la peau que la coupe tranche assombrie vers elle, comme le bas du corps dessous : le haut d'une cuisse, éclairé, restait une tache claire
    sous le poing qui se lève (D-0157). Un poing, que son trait sépare de la coupe, reste tel quel ; la main aussi, sauf un demi-ton entre
    son plus clair et une ombre qu'il touche."""
    yy, xx = np.indices(im.shape[:2]) - bord
    sous = yy - np.interp(xx, *zip(*ligne))
    bleu = des_couleurs(im, profil.BLEUES) & ~main & (sous <= 0) & (sous > -2 * PENOMBRE)
    tranchee = recolorer.tenant(bleu, bleu & (sous > -1))
    im = im.copy()
    im[tranchee & des_couleurs(im, profil.PEAU[1:])] = (*profil.PEAU[0], 255)
    im[tranchee & (sous > -PENOMBRE) & des_couleurs(im, profil.PEAU)] = profil.OMBRE[0]
    im[main & des_couleurs(im, profil.PEAU[1:]) & (sum(cotes(des_couleurs(im, [c[:3] for c in profil.OMBRE[1:]]))) > 0)] = (*profil.PEAU[0], 255)
    return im


def de_face(im, nom, i, bord, fantome, penche, trainee, etire, monte):
    """La frame i de face, peinte, bord px vides autour, sur la pointe de brume, ou la traîne ; et le bout de la traîne. Vers la droite, tout se fait
    en miroir : la traîne part à droite."""
    miroir = nom in ("b016_04", "b016_12")
    ligne, gauche, droite, pointe = COUPES[nom, i]
    main, poing = entiere(im, nom, i, bord), entiere(im, nom, i, bord, POINGS)
    im = ombrer(im, ligne, bord, main)
    if miroir:
        large = im.shape[1] - 2 * bord - 1
        retourne = lambda p: (large - p[0], p[1])
        im, main, poing, ligne, gauche, droite, pointe = im[:, ::-1], main[:, ::-1], poing[:, ::-1], [retourne(p) for p in ligne[::-1]], retourne(droite), retourne(gauche), retourne(pointe)
    pose = functools.partial(derriere, etire=etire, monte=monte)
    t = profil.flotter(im, nom, i, bord, fantome, penche or 0, trainee if penche is None else None, (ligne, gauche, droite, pointe), pose, main)
    t = degager(nettoyer(t), poing)
    x, y = profil.bout(trainee)
    x, y = gauche[0] + bord + round(etire * (profil.JOINT - x)), gauche[1] + bord + y - profil.TRAINEE - monte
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
            t, bout = de_face(im, nom, i, bord, fantomes[n % 4], TRAINE[n], trainee, *DERRIERE[direction])
        x, y = PLACES[nom][i - 1]
        frames.append((Image.fromarray(np.ascontiguousarray(t)), (x - bord, y - bord)))
        if len(bras) <= n < len(bras) + len(tendus):
            bouts.append(bout)
    ax, ay = VERS_LE_BAS if direction[0] == "h" else VERS_LE_HAUT
    debut = len(bras)
    return frames[:debut] + profil.trainer(frames[debut:], bouts, (-sens * ax, ay))
