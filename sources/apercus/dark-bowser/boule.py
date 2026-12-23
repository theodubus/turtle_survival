# La boule à pics de Dark Bowser qui roule de trois quarts (13, T-0075) : l'humain la demande dans toutes les directions (D-0157), et la planche 9
# n'en a que quatre (g19a). Ses douze images sont, au contour près, celles du classique (b073_01 et b073_03, à l'envers vers l'opposé) : elles
# disent la couleur de chaque pixel d'après ce qu'il a autour de lui, et les images de trois quarts du classique (b073_02, b073_04) la prennent, comme
# le coup de poing (poing.Peintre). Pour apercus.py.
from PIL import Image
import poing, recolorer
from pixels import des_couleurs
from recolorer import NEUF, ONZE

# (direction, les frames de g19a, la rangée du classique, ses frames)
PAIRES = [((1, 2, 3), "b073_01", (1, 2, 3)), ((4, 5, 6), "b073_03", (1, 2, 3)), ((7, 8, 9), "b073_01", (1, 3, 2)), ((10, 11, 12), "b073_03", (1, 3, 2))]
# Comme dans le jeu (assets/boule) : une rangée à l'endroit dans une direction, à l'envers dans l'opposée
DIAGONALES = {"hd": ("b073_02", (1, 2, 3)), "bg": ("b073_02", (1, 3, 2)), "bd": ("b073_04", (1, 2, 3)), "hg": ("b073_04", (1, 3, 2))}

VERTS = (24, 106, 0), (8, 106, 32)   # au bord de la boule, un vert que les paires n'ont pas, et celui qu'elles y ont


class Peintre(poing.Peintre):
    """Les images de la boule du classique aux couleurs de Dark Bowser, une fois les douze paires apprises."""

    def __init__(self):
        self.paires = [recolorer.paire(poing.lire(NEUF, "g19a", a), poing.lire(ONZE, b, i)) for neuves, b, onze in PAIRES for a, i in zip(neuves, onze)]
        self.couleurs = poing.attendues(self.paires)
        self.votes = recolorer.table(self.paires)
        self.paires += [(a[:, ::-1], b[:, ::-1]) for a, b in self.paires]
        self.apprendre()

    def rouler(self, direction):
        """Les trois images de la boule qui roule de trois quarts, (image, place), sur la toile de sa rangée."""
        rangee, frames = DIAGONALES[direction]
        images = [poing.lire(ONZE, rangee, i) for i in frames]
        for im in images:
            im[des_couleurs(im, VERTS[:1]), :3] = VERTS[1]
        return [(Image.fromarray(self.recolorer(im)), (0, 0)) for im in images]
