# Dark Bowser qui se pose sur ses jambes, puis rugit (15) : l'humain le demande en bonus, 11 puis 10 enchaînés « proprement » (D-0161). La planche 9 finit
# de se poser les poings baissés (g20b, 14) et rugit les paumes levées (g25), sans rien entre les deux. Le classique, lui, ouvre les bras de face, debout au
# même endroit (b048_01) : deux images créées prennent ses bras, aux couleurs de Dark Bowser (poing.Peintre), sur la tête, le ventre et les jambes de la
# planche 9 : les mains qui s'ouvrent, puis les paumes qui se lèvent. Pour apercus.py.
import numpy as np
from PIL import Image
import dos, profil
from pixels import des_couleurs

TAILLE = (100, 90)
MILIEU, SOL = 50, 80    # px : où chaque frame se pose, son milieu et ses pieds ; il est de face, un côté est le miroir de l'autre
# Par image : la frame du classique dont viennent les bras ; le contour du bras à prendre, à gauche ; et celui du bras de la planche 9, à ôter
MAINS_OUVERTES = (("b048_01", 1), [(29, 43), (34, 44), (37, 50), (38, 56), (41, 61), (41, 69), (37, 71), (32, 70), (27, 76), (18, 78), (18, 55), (24, 47)],
                  [(28, 44), (33, 45), (36, 52), (37, 66), (36, 72), (20, 74), (18, 60), (24, 48)])
PAUMES_LEVEES = (("b048_01", 4), [(28, 43), (34, 43), (36, 47), (36, 52), (38, 57), (40, 62), (40, 69), (36, 71), (28, 71), (24, 74), (15, 74), (15, 60), (20, 50), (24, 46)],
                 [(28, 46), (33, 47), (36, 53), (36, 58), (34, 60), (34, 69), (31, 73), (14, 74), (14, 55), (20, 49)])
JAMBES = 58             # la rangée où elles commencent
BRUN = [(115, 65, 57), (90, 65, 57), (106, 82, 65), (139, 106, 82), (82, 41, 24)]


def poser(im):
    """im sur la toile commune, son milieu et ses pieds en place ; et ce coin, (x, y)."""
    im = im.crop(im.getbbox())
    coin = (MILIEU - im.width // 2, SOL - im.height)
    toile = Image.new("RGBA", TAILLE, (0, 0, 0, 0))
    toile.paste(im, coin)
    return np.array(toile)


def deux(contour):
    """Ce contour, à gauche, et son miroir."""
    return profil.dedans(contour, TAILLE) | profil.dedans([(2 * MILIEU - x, y) for x, y in contour], TAILLE)


def ouvrir(corps, jambes, peindre, pose):
    """corps, une frame de la planche 9 posée (poser), avec les bras que dit pose ; derrière, les jambes de cette autre frame, que ses bras cachaient."""
    frame, bras, ote = pose
    t, neufs = corps.copy(), poser(Image.fromarray(np.ascontiguousarray(peindre(*frame))))
    t[deux(ote)] = 0
    derriere = jambes.copy()
    derriere[deux(PAUMES_LEVEES[2])] = 0
    derriere[:JAMBES] = 0
    vide = t[..., 3] == 0
    t[vide] = derriere[vide]
    ici = deux(bras) & (neufs[..., 3] > 0)
    t[ici] = neufs[ici]
    t[ici & des_couleurs(t, BRUN)] = dos.NUIT    # le creux d'une paume : brun chez le classique
    return Image.fromarray(t)


def liaisons(posee, rugit, peindre):
    """Les deux images entre posee, Dark Bowser debout de face, et rugit, la première où il rugit."""
    a, b = poser(posee), poser(rugit)
    return [ouvrir(a, b, peindre, MAINS_OUVERTES), ouvrir(b, b, peindre, PAUMES_LEVEES)]
