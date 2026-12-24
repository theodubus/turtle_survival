# Le buste de Dark Bowser quand il se cabre de face, avant de rugir (09 et 16, T-0080). La planche 9 l'y fait gonfler : le ventre passe de 17 à 23 px de large, et
# tout le buste s'arrondit (g14a, 3 à 9). Le Bowser classique, au même moment, garde le sien, et les sept autres directions aussi, qui viennent de lui : « son ventre
# se gonfle beaucoup avant de cracher du feu, c'est pas le cas pour bowser classique, si ?? » (D-0165). Ces images gardent donc leur tête, leurs épaules et leurs
# bras, et prennent, sous la mâchoire, le buste de la frame d'avant qu'il gonfle (g14a, 2). Sur ses jambes (16), le buste entier est un autre (cri.CORPS). Pour apercus.py et cri.py.
import numpy as np
from PIL import Image
import poing
from pixels import cotes, des_couleurs, elargir, taches
from recolorer import NOIR

RANGEE, MINCE, GONFLEES = "g14a", 2, range(3, 10)
SOMBRES = [NOIR, (32, 32, 32), (49, 49, 49), (74, 74, 74)]   # le trait, et la carapace derrière lui
PRES = 6           # px autour du milieu : le ventre
# Les flancs s'arrondissent déjà à côté de la mâchoire : jusqu'où ils vont dans la frame mince, en px du milieu, à partir de combien de rangées au-dessus de la ligne
FLANCS = [(-7, 13), (-3, 12)]
BORDS = (10, 13)   # px du milieu : à la hauteur de cette ligne, le bord du ventre et les flancs, à prendre aussi à la frame mince
MAIN = 17          # px du milieu : les mains commencent là
FLANC = [(16, 24, 49), *poing.BLEUS, (65, 98, 189), (98, 123, 197)]
JOUR = 3           # px : entre le buste et la main, un jour plus étroit se ferme


def milieu(im):
    """La colonne entre ses yeux : lui de face, l'image est la même des deux côtés."""
    xs = np.nonzero(des_couleurs(im, poing.OEIL))[1]
    return (int(xs.min()) + int(xs.max())) // 2


def ligne(im):
    """La rangée du trait sous sa mâchoire : la dernière du milieu, sombre, que du beige suit."""
    x, sombre = milieu(im), des_couleurs(im, SOMBRES)
    beige = des_couleurs(im, poing.BEIGES)
    return max(y for y in range(len(im) - 2) if sombre[y, x] and beige[y + 1:y + 3, x].any() and beige[y + 1:y + 6, x].sum() >= 3)


def morceaux(im):
    """Sous la mâchoire : le buste, ventre et flancs, avec son trait ; les mains, avec le leur ; et les gouttes de brume, dessous."""
    plein, bas, x = im[..., 3] > 0, np.arange(len(im))[:, None] > ligne(im), milieu(im)
    corps, *gouttes = (poing.masque(t, plein) for t in taches(plein))
    gouttes = sum(gouttes, np.zeros_like(plein)) > 0
    clair = corps & ~des_couleurs(im, SOMBRES)
    buste, mains = np.zeros_like(plein), np.zeros_like(plein)
    for tache in taches(clair & bas, coins=False):
        if min(abs(u - x) for _, u in tache) <= PRES:
            buste |= poing.masque(tache, plein)
        else:
            mains |= poing.masque(tache, plein)
    autour = lambda m: elargir(m, 1) & corps & bas
    return autour(buste) & ~mains, autour(mains) & ~buste, gouttes


def mincir(im, mince):
    """L'image im, le buste de la frame mince sous sa mâchoire, sur la même toile."""
    im, mince = np.array(im), np.array(mince)
    dx, dy = milieu(im) - milieu(mince), ligne(im) - ligne(mince)
    _, mains, gouttes = morceaux(im)
    buste, _, siennes = morceaux(mince)
    sortie = im.copy()
    sortie[ligne(im) + 1:] = 0
    y0, loin = ligne(im), np.abs(np.arange(im.shape[1]) - milieu(im))
    for depuis, large in FLANCS:
        flanc = des_couleurs(im, FLANC) & (loin > large) & (loin < MAIN)
        flanc[:y0 + depuis], flanc[y0 + 1:] = False, False
        sortie[flanc] = (*NOIR, 255)
    for y in (y0 - 1, y0):
        for x in np.nonzero((loin >= BORDS[0]) & (loin <= BORDS[1]))[0]:
            sortie[y, x] = mince[y - dy, x - dx]
    place = poing.poser(np.where(buste[..., None], mince, 0), dx, dy, im.shape)
    sortie[place[..., 3] > 0] = place[place[..., 3] > 0]
    sortie[mains] = im[mains]
    # les gouttes de cette image, autant plus haut que la brume finit plus haut
    fin = lambda m: int(np.nonzero(m.any(1))[0].max())
    monte = fin(place[..., 3] > 0) - fin(morceaux(im)[0])
    tombe = poing.poser(np.where(gouttes[..., None], im, 0), 0, monte, im.shape)
    ici = (tombe[..., 3] > 0) & (sortie[..., 3] == 0)
    sortie[ici] = tombe[ici]
    # entre le buste et la main, un jour étroit
    vide = sortie[..., 3] == 0
    for y in range(ligne(im) + 1, fin(mains) + 1):
        pleins = np.nonzero(~vide[y])[0]
        for a, b in zip(pleins, pleins[1:]):
            if 1 < b - a <= JOUR + 1:
                sortie[y, a + 1:b] = (*NOIR, 255)
    # ni bleu contre le vide, au-dessus de la brume
    nu = des_couleurs(sortie, FLANC) & (sum(cotes(sortie[..., 3] == 0)) > 0) & (loin >= BORDS[0])
    nu[:y0], nu[fin(mains) + JOUR:] = False, False
    sortie[nu] = (*NOIR, 255)
    return Image.fromarray(sortie)
