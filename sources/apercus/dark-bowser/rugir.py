# Dark Bowser qui se pose sur ses jambes, puis rugit (15) : l'humain le demande en bonus, 11 puis 10 enchaînés « proprement » (D-0161). La planche 9 finit
# de se poser les poings baissés (g20b, 14) et rugit les paumes levées (g25), sans rien entre les deux : deux images créées, et les mêmes à l'envers quand
# il a fini. Leurs bras venaient d'abord du classique (b048_01) : la main, dans l'ombre, paume levée, passait d'une image à l'autre devant lui, éclairée, griffes
# en bas, puis redevenait un poing (« un truc bizarre avec ses mains a la toute fin », D-0162). Ils viennent maintenant de la planche 9, quand il se pose
# (g20b, 7 et 9) : il ferme les poings où ses mains sont, puis les baisse. Pour apercus.py.
import numpy as np
from PIL import Image
import profil
from pixels import cotes, decaler, des_couleurs
from recolorer import NOIR

TAILLE = (100, 90)
MILIEU, SOL = 50, 80    # px : où chaque frame se pose, son milieu et ses pieds ; il est de face, un côté est le miroir de l'autre
# Par image : la frame de g20b dont viennent les bras ; le contour du bras à prendre, à gauche ; de combien il va, vers le milieu et vers le bas ; et le
# contour du bras à ôter
POINGS_BAISSES = (9, [(18, 47), (20, 41), (24, 37), (28, 35), (31, 33), (33, 34), (35, 36), (36, 42), (38, 47), (38, 52), (35, 56), (31, 58), (24, 59), (20, 56), (18, 51)],
                  (1, 7), [(28, 44), (33, 45), (36, 52), (37, 66), (36, 72), (20, 74), (18, 60), (24, 48)])
POINGS_FERMES = (7, [(17, 43), (19, 38), (23, 34), (28, 32), (31, 31), (34, 33), (36, 36), (36, 42), (33, 46), (33, 50), (31, 54), (28, 57), (22, 57), (18, 53)],
                 (0, 11), [(28, 46), (33, 47), (36, 53), (36, 58), (34, 60), (34, 69), (31, 73), (14, 74), (14, 55), (20, 49)])
JAMBES = 58             # la rangée où elles commencent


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


def fermer(corps, jambes, pose_ses_jambes, pose):
    """corps, une frame de la planche 9 posée (poser), avec les bras que dit pose ; derrière, les jambes de cette autre frame, que ses bras cachaient."""
    frame, bras, (dx, dy), ote = pose
    t, neufs = corps.copy(), poser(pose_ses_jambes[frame - 1])
    t[deux(ote)] = 0
    derriere = jambes.copy()
    derriere[deux(POINGS_FERMES[3])] = 0
    derriere[:JAMBES] = 0
    vide = t[..., 3] == 0
    t[vide] = derriere[vide]
    neufs[~deux(bras)] = 0
    gauche = np.arange(TAILLE[0])[None, :, None] < MILIEU
    for cote, sens in ((gauche, 1), (~gauche, -1)):
        bras = decaler(np.where(cote, neufs, 0), sens * dx, dy)
        t[bras[..., 3] > 0] = bras[bras[..., 3] > 0]
    t[(t[..., 3] == 0) & (sum(cotes(des_couleurs(t, profil.BLEUES))) > 0)] = (*NOIR, 255)   # un bras ou une cuisse que ce qu'on ôte a mis à nu
    return Image.fromarray(t)


def liaisons(posee, rugit, pose_ses_jambes):
    """Les deux images entre posee, Dark Bowser debout de face, et rugit, la première où il rugit ; pose_ses_jambes, les frames de g20b."""
    a, b = poser(posee), poser(rugit)
    return [fermer(a, b, pose_ses_jambes, POINGS_BAISSES), fermer(b, b, pose_ses_jambes, POINGS_FERMES)]
