# La crête de Dark Bowser de profil quand il aspire, souffle ou rugit (08, 09 et 16, T-0081) : « la manière dont les cheveux bougent d'un coup avant/arrière [...] c'est
# pas naturel y'a pas toujours d'inertie du personnage au moment où les cheveux bougent » (D-0169). Comme la crinière du Bowser classique, elle est d'une pièce avec la
# tête, et tourne avec elle ; en plus, son bout prend un peu de retard : la tête part, il reste en arrière, puis la rattrape en quelques images. Elle ne bouge donc que
# si la tête bouge. Pour cri.py et souffle.py.
import numpy as np
from pixels import taches

PIED = 16      # rangées sous sa pointe : elle se penche au-dessus, et reste dessous d'une pièce avec la tête
RESTE = 0.5    # la part du retard qui reste à l'image d'après


def retards(avance, tourne=None, reste=RESTE):
    """De combien de px le bout de la crête est en retard à chaque image, plus grand vers l'arrière. avance : de combien de px la tête a avancé depuis l'image
    d'avant ; tourne : de combien de px son dessin s'est couché en arrière depuis, avec la tête, s'il a changé ; reste : la part du retard qui reste à l'image d'après."""
    r, sortie = 0, []
    for v, t in zip(avance, tourne or [0] * len(avance)):
        r = reste * (r + v - t)
        sortie.append(int(r))   # vers zéro : quand il flotte d'un pixel, elle ne tremble pas
    return sortie


def pencher(im, combien, sens=1):
    """im, la crête seule, sa pointe reculée de combien px, de moins en moins jusqu'à PIED rangées dessous ; sens : 1 s'il regarde à droite, -1 à gauche."""
    if not combien:
        return im
    im, pointe = im.copy(), int(np.nonzero(im[..., 3].any(1))[0].min())
    for y in range(pointe, pointe + PIED):
        im[y] = np.roll(im[y], -sens * round(combien * (pointe + PIED - y) / PIED), 0)
    for bout in taches(im[..., 3] > 0)[1:]:   # un point que ce décalage détache
        im[tuple(np.array(bout).T)] = 0
    return im
