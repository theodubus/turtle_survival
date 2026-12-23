# Les outils de pixels des aperçus de la planche 9, pour recolorer.py et dos.py : une image est un tableau (hauteur, largeur,
# 4), un masque un tableau de vrai et de faux.
import numpy as np


def decaler(im, dx, dy):
    return np.roll(im, (dy, dx), (0, 1))


def taches(m, coins=True):
    """Les taches d'un masque, de la plus grande à la plus petite ; sans coins, deux pixels ne se touchent que par un côté."""
    reste, sortie = set(zip(*map(np.ndarray.tolist, np.nonzero(m)))), []
    while reste:
        pile, tache = [reste.pop()], []
        while pile:
            y, x = pile.pop()
            tache.append((y, x))
            voisins = {(y + i, x + j) for i in (-1, 0, 1) for j in (-1, 0, 1) if coins or not i or not j} & reste
            reste -= voisins
            pile += voisins
        sortie.append(tache)
    return sorted(sortie, key=len, reverse=True)


def rvb(im):
    """La couleur de chaque pixel, en un nombre."""
    r, v, b = (im[..., k].astype(np.int32) for k in range(3))
    return (r << 16) + (v << 8) + b


def des_couleurs(im, couleurs):
    return (im[..., 3] > 0) & np.isin(rvb(im), [(r << 16) + (v << 8) + b for r, v, b in couleurs])


def cotes(m):
    """Le masque m vu des quatre côtés de chaque pixel, en 0 et 1 : leur somme compte les voisins pleins."""
    return [decaler(m, i, j).astype(int) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))]


def elargir(m, n):
    """Le masque m, élargi de n pixels tout autour."""
    for _ in range(n):
        m = np.any([decaler(m, i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)], axis=0)
    return m
