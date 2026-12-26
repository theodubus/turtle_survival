# Dark Bowser qui rugit (09) dans les huit directions, en flottant et sur ses jambes (16, T-0080) : « tu peux le faire avec une version avec des pieds. Et aussi
# faire les deux variantes dans les 8 directions ? (Y'a un bowser classique qui crache du feu et qui fait déjà la même tête je crois) » (D-0162). Oui : le
# souffle de feu du classique (b017 de la planche 11) est ce geste-là. De face, il se cabre, se jette en avant et revient aux mêmes hauteurs, à deux pixels près, que
# Dark Bowser sur la planche 9 (g14), qui n'a que cette direction. Les sept autres sont donc les images du classique, telles que l'humain les a validées
# (assets/bowser, « souffle_de_feu », D-0140) : ses poses, leur ordre et leur place, aux couleurs de Dark Bowser. De face, sur ses jambes, ce sont sa
# tête et ses bras (g14), sur son propre corps quand il rugit debout (g25), et quand il se jette en avant, sur les jambes du classique.
# Pour apercus.py.
import functools, json, os
import numpy as np
from PIL import Image
import buste, crete, culbute, dos, poing, profil, recolorer
from cases import HUIT
from pixels import cotes, decaler, des_couleurs, elargir, taches
from recolorer import NOIR, ROUGES

BORD = poing.BORD
BOWSER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../assets/bowser")
TABLE = json.load(open(os.path.join(BOWSER, "animations.json")))
SERIES = TABLE["animations"]["souffle_de_feu"]["series"]
MIROIR = {"g": "d", "hg": "hd", "bg": "bd"}
# Les poses de chaque série, par leur numéro, aux instants de la face, 80 ms chacune : 13 pour se cabrer et se jeter en avant, 8 à rugir, 6 pour revenir. Elles sont
# au plus haut à la septième, et les huit rugissent ensemble (« les poings ne sont pas synchronisés », D-0151)
INSTANTS = {"h": [4, 4, 5, 6, 7, 8, 8, 9, 10, 11, 12, 13, 14, *[15, 16] * 4, 21, 21, 22, 23, 24, 25],
            "hd": [*range(4, 17), *[17, 18] * 4, *range(23, 29)],
            "d": [4, 5, 6, 7, 8, 9, 10, 10, 11, 12, 13, 14, 15, *[16, 17] * 4, 22, 22, 23, 23, 24, 25],
            "bd": [*range(4, 17), *[17, 18] * 4, *range(23, 29)]}
MODELE = {**INSTANTS, "b": [*range(4, 17), *[17, 18] * 4, *range(24, 30)]}   # de face, il ne sert que de référence (modele) : Dark Bowser y a ses propres images
AVANT = 3          # images de la pose neutre, avant

# Du classique à Dark Bowser, les couleurs qui n'en ont qu'une (culbute.PALETTE) : la peau, la carapace, son rebord, le tour des pics
SEULES = {c: q for c, q in culbute.PALETTE.items() if c not in ROUGES}
# Sa langue, comme sur la planche 9 quand il rugit de face (g14b) : grise, et le fond de la gueule noir
LANGUE = {(246, 49, 0): (74, 74, 74), (197, 41, 0): (74, 74, 74), (131, 24, 0): (49, 49, 49)}
TOURS = [(230, 115, 24), (197, 82, 32), (172, 57, 16)]   # le tour rouge d'un pic, chez le classique
PIC = (164, 131, 106)   # l'ombre d'un pic
POINT = 2          # pixels
CRETE = [(32, 32, 32), (41, 41, 41), (49, 49, 49), (74, 74, 74), (49, 32, 24)]
# Le haut de la tête de Dark Bowser, celui d'une image de la planche 9 : (rangée, frame), son contour en px de cette image, et la nuque, où la crinière reste noire : à partir
# de cette rangée, jusqu'à cette colonne. De dos, la crête, debout, la même à toutes les images, quand celle de la paire la plus pareille (poing.Peintre) changeait de l'une à
# l'autre. De profil et de trois quarts face, le front et les yeux avec elle : le sourcil du classique y faisait une bosse noire devant la crête
CONTOURS = {"h": (("g23", 1), [(35, 3), (33, 12), (32, 17), (32, 21), (39, 21), (39, 17), (37, 12)], (99, 99)),
            "hd": (("g23", 2), [(34, 5), (38, 0), (44, 0), (47, 9), (48, 16), (42, 18), (40, 20), (36, 19), (34, 15)], (14, 99)),
            "d": (("g23", 3), [(39, 9), (45, 4), (50, 2), (54, 8), (58, 19), (62, 28), (61, 31), (55, 30), (54, 27), (55, 22), (52, 18), (48, 18), (47, 27), (44, 34), (40, 22)], (99, 48)),
            "bd": (("g23", 4), [(x + 6, y + 2) for x, y in poing.HAUTS["g23", 4]], (12, 40))}
VISAGE = ("d", "bd")
# De profil, son œil est celui de la pose debout (g23, 3), le même à toutes les images. Quand il lève la tête, la planche l'écrase en un trait rouge sombre, sur une gueule
# qui monte jusqu'à lui ; sur le museau du classique, plus bas, il flottait dans du noir (« ses yeux sont bizarres », D-0167). Où : là où
# le classique a le sien, à un pixel près : de combien de px il finit avant le nez ; et AIR rangées au-dessus du museau, comme debout. Du noir l'entoure
AVANT_LE_NEZ, AIR, SOUS = 4, 1, 4
AUTOUR = 9         # px : où chercher la place de la crête, autour du milieu de la crinière
CORNE = 6          # px autour de la crinière
TROU = 8           # pixels
NEZ = 12           # px : la largeur du nez
NARINE = (115, 65, 0)   # chez le classique
FENTE = {"d": 6}   # px ; 4 ailleurs
BRUN = (90, 65, 57)   # le brun le plus sombre du visage
# Ce que la mèche du fond du classique cachait de sa carapace (T-0090) : repeinte en noir, elle y laissait un pavé que rien ne séparait de la crête. Sur la planche (g08a, 4),
# le rebord gris y remonte jusqu'au dessus de la carapace, contre la crête, sous un trait. De profil, par pose : la rangée de ce trait, en px de l'image du classique ;
# et de combien de px, en montant, le rebord part vers l'arrière, plus quand il se jette en avant. De trois quarts face, le rebord finit plus bas, et ne remonte pas
DESSUS = {**dict.fromkeys((4, 5, 25), 10), **dict.fromkeys((6, 7, 13), 11), **dict.fromkeys((8, 12), 12), **dict.fromkeys((9, 11), 13), 10: 14,
          **dict.fromkeys((14, 16, 23, 24), 8), **dict.fromkeys((15, 17, 22), 9)}
RECUL = {**dict.fromkeys(range(4, 14), 1), 25: 1, **dict.fromkeys((*range(14, 18), *range(22, 25)), 2)}
COIN = (98, 123, 131)   # le gris du rebord, à son bout
OMBRES = [COIN, COIN, COIN, (24, 49, 82), (41, 65, 115)]   # du bout du rebord vers l'arrière, comme sur la planche ; puis PLAQUE
PLAQUE = (49, 82, 156)
GRIS = (74, 74, 74)
# De trois quarts face, elle cachait aussi la moitié d'une pique, dont il restait des éclats derrière la corne, une image sur deux : par pose, celle qui la montre le mieux
PIQUES = {**{k: k for k in (4, 5, 16, 17, *range(23, 29))}, 18: 17}
OMBRE = (139, 106, 82)   # son côté caché, dans l'ombre
PIQUE = 4   # px, au plus, dont elle passe le bout du rebord
# Tant qu'il crache, deux poses alternent, la seconde un pixel plus haut, d'un bloc ; seule la crinière du classique y change de dessin. Ce qu'elle cachait se devinait
# donc deux fois, un peu autrement : dix-huit pixels tremblaient derrière sa tête (« un petit truc gigote a l'arrière de la tete », D-0182). La seconde le prend à la première,
# dont voici la pose, et de combien de px le dessin y est plus haut dans son image
ALTERNE = {("d", 17): (16, 0), ("hd", 18): (17, 1), ("bd", 18): (17, 0)}
# Le trait brun d'une corne du classique, qui sort de la crinière : en beige, il traînait derrière elle, sur la tempe (« des pixels bizarre », D-0182). Celui de la planche (g23, 3)
LISERE, TRAIT = [(115, 65, 0), (65, 32, 0)], (49, 32, 24)
TOUR, BORD_DE_CORNE = (49, 49, 49), (106, 82, 65)   # le tour sombre d'une corne, et son bord, brun, comme sur la planche
TEMPE = [(49, 82, 156), (65, 98, 189)]   # derrière la corne, debout ; quand il flotte (g08a), elle n'a que le bleu d'OMBRES[4], celui du cou
# Le cou du classique, sous la corne : son vert et l'ombre de la corne, qui saute d'une image à l'autre, y faisaient un bleu sombre et une tache presque noire (« un petit truc noir
# qui apparaît sous la corne ponctuellement », D-0184). Sur la planche (g08a), il a le bleu de la tempe, OMBRES[4], et une ombre, OMBRES[3], à son bord de derrière seulement
COU, OMBRE_DU_COU = [(24, 106, 0), (0, 65, 0)], (0, 65, 0)


@functools.cache
def feuille():
    return Image.open(os.path.join(BOWSER, "images.png")).convert("RGBA")


def classique(direction, k):
    """La pose k du souffle du classique, BORD px autour d'elle, et la place de ce coin, le point au sol en (0, 0)."""
    n, x, y, *_ = SERIES[direction]["poses"][k]
    a, b, l, h = TABLE["images"][n]
    im = np.array(feuille().crop((a, b, a + l, b + h)))
    im[im[..., 3] == 0] = 0
    return np.pad(im, ((BORD, BORD), (BORD, BORD), (0, 0))), (x - BORD, y - BORD)


def nez(museau):
    """Où le nez commence, au-dessus d'un museau tourné vers la droite : sa colonne, et sa rangée la plus haute."""
    dessus = np.where(museau.any(0), museau.argmax(0), len(museau))
    dessus[:np.nonzero(museau.any(0))[0].max() - NEZ] = len(museau)   # hors d'une corne qui le touche
    y, x = int(dessus.min()), int(dessus.argmin())
    while dessus[x - 1] <= y + 1:
        x -= 1
    return x, y


def sommet(im, crin):
    """Le milieu de l'image, et la rangée la plus haute, hors de la crinière : de dos, le bout des cornes."""
    ys, xs = np.nonzero((im[..., 3] > 0) & ~crin)
    return (int(xs.min()) + int(xs.max())) // 2, int(ys.min())


class Peintre(poing.Peintre):
    """Le souffle du classique aux couleurs de Dark Bowser : celles du coup de poing pour le visage et les bruns, qui ombrent la peau comme le beige ;
    partout ailleurs, une pour une."""

    def __init__(self):
        super().__init__()
        self.peintes = {}

    def crete(self, quoi, retard):
        """Le haut de la tête (CONTOURS), sa crête en retard de retard px (crete.py) ; la rangée et la colonne de la nuque ; et l'image entière. De dos, sur la
        toile de sa paire."""
        (rangee, frame), contour, nuque = CONTOURS[quoi]
        a, dx, dy = poing.lire(recolorer.NEUF, rangee, frame), BORD, BORD
        if quoi[0] == "h":
            (u, v), a = poing.coin(a), self.paires[frame - 1][0]
            (x, y) = poing.coin(a)
            dx, dy = x - u + BORD, y - v + BORD
        m = profil.dedans([(i + dx, j + dy) for i, j in contour], a.shape[1::-1]) & (a[..., 3] > 0)
        if quoi[0] == "h":
            m &= des_couleurs(a, CRETE)
        return crete.pencher(np.where(m[..., None], a, 0), retard), (nuque[0] + dy, nuque[1] + dx), a

    def regarder(self, sortie, museau):
        """L'œil de la pose debout, de profil, posé sur cette image, au-dessus du museau, à la place de celui qu'elle a."""
        (rangee, frame), _, _ = CONTOURS["d"]
        a = poing.lire(recolorer.NEUF, rangee, frame)
        rouge = des_couleurs(a, poing.OEIL)
        ys, xs = np.nonzero(rouge)
        x = nez(museau)[0] - AVANT_LE_NEZ
        dessus = np.where(museau.any(0), museau.argmax(0), len(museau))
        y = int(dessus[x - int(xs.max() - xs.min()):x + 1].min()) - 1 - AIR
        oeil = poing.poser(np.where(rouge[..., None], a, 0), x - int(xs.max()), y - int(ys.max()), sortie.shape)
        ici = oeil[..., 3] > 0
        autour = elargir(ici, 1) | des_couleurs(sortie, poing.OEIL)
        autour[y:y + SOUS, x - 1:x + AVANT_LE_NEZ + 1] = True   # le creux entre la joue et le nez, noir aussi
        autour &= (sortie[..., 3] > 0) & ~museau
        sortie[autour] = (*NOIR, 255)
        sortie[ici] = oeil[ici]

    @staticmethod
    def unir_le_cou(im, sortie):
        """Le cou, de profil, du bleu de la tempe, ombré à son bord de derrière seulement."""
        cou = poing.masque(taches(des_couleurs(im, COU))[0], sortie[..., 3] > 0) & des_couleurs(sortie, [culbute.PALETTE[c] for c in COU])
        sortie[cou, :3] = OMBRES[4]
        # quand il lève la tête, la tempe monte avec la crête, et découvre jusqu'au cou une bande de la crinière du classique
        bleu, bande = des_couleurs(sortie, OMBRES[3:]), des_couleurs(sortie, [NOIR, *CRETE]) & (poing.criniere(im) | des_couleurs(im, recolorer.CONTOUR))
        ys, xs = np.nonzero(cou)
        bande[:ys.min() - PRES] = bande[ys.max() + 1:] = bande[:, :xs.min() - 1] = bande[:, xs.max() + 1:] = False
        for y, x in np.argwhere(bande):   # de haut en bas, puis de gauche à droite
            if bleu[y - 1, x] and (bleu[y, x - 1] or bleu[y, x + 1] and bleu[y - 1, x - 1]):
                sortie[y, x, :3], bleu[y, x] = OMBRES[4 if bleu[y, x - 1] else 3], True
        for y, x in np.argwhere(cou & des_couleurs(im, [OMBRE_DU_COU])):   # de gauche à droite
            if (*sortie[y, x - 1, :3],) == OMBRES[3] and cou[y, x - 1] or des_couleurs(sortie[y:y + 1, x - 1:x], dos.TRAITS)[0, 0]:
                sortie[y, x, :3] = OMBRES[3]
        # un pixel du trait de la corne, seul sur la tempe, que l'ombre rejoignait
        sombres = des_couleurs(sortie, [TRAIT, NOIR, *CRETE])
        sortie[des_couleurs(sortie, [TRAIT]) & (sum(cotes(sombres)) == 0) & (sum(cotes(des_couleurs(sortie, OMBRES[3:]))) >= 3), :3] = OMBRES[4]
        # sur la planche, l'arrière de la corne est brun, contre le bleu, et son coin du bas seul est sombre. Tête levée, le trait du classique doublait ce brun d'une ligne presque
        # noire ; quand il crache, une autre en tenait lieu : « encore le trait noir derrière la corne » (D-0185)
        bleu, beige = des_couleurs(sortie, OMBRES[3:]), des_couleurs(sortie, poing.BEIGES)
        arriere = [(y, x) for y, x in np.argwhere(des_couleurs(sortie, [TRAIT, TOUR])) if bleu[y, x - 1] and beige[y, x + 1] and y >= ys.min() - PRES and xs.min() <= x <= xs.max()]
        for y, x in arriere:
            if y < max(v for v, _ in arriere) - 1:
                sortie[y, x, :3] = OMBRES[4] if (*sortie[y, x + 1, :3],) == BORD_DE_CORNE else BORD_DE_CORNE

    @staticmethod
    def ancienne(im, crin, contour):
        """La crinière du classique, avec le trait qui ne borde qu'elle."""
        reste = (im[..., 3] > 0) & ~contour & ~crin
        return crin | (contour & elargir(crin, 2) & ~elargir(reste, 1))

    @staticmethod
    def epauler(im, sortie, ancienne, haut, direction, k):
        """La carapace là où la mèche du fond du classique la cachait, dans la pose k : ses plaques, puis son rebord, sous un trait.
        haut : la crête et la corne qui la couvriront. Rend ce qu'elle remplit."""
        neuve = np.zeros_like(ancienne)
        ancienne = ancienne | des_couleurs(im, recolorer.CONTOUR) & elargir(poing.criniere(im), 2 if direction == "d" else 1)   # avec le trait entre elles
        if direction == "d":
            gris, pres = des_couleurs(im, [COIN]), elargir(ancienne, 2)
            bout = max((t for t in taches(gris, coins=False) if (poing.masque(t, gris) & pres).any()), key=len)
            bas = min(y for y, _ in bout)
            x, haut = max(u for y, u in bout if y <= bas + 2), DESSUS[k] + BORD
            for y in range(haut, bas + 2):
                bord = x - round(RECUL[k] * (bas - y) / (bas - haut)) if y < bas else x
                for u in np.nonzero(ancienne[y, :bord + 2])[0]:
                    loin = bord - u
                    sortie[y, u, :3] = NOIR if y == haut or loin < 0 else GRIS if y == haut + 1 and loin < 3 else OMBRES[loin] if loin < len(OMBRES) else PLAQUE
                    sortie[y, u, 3], neuve[y, u] = 255, True
        elif direction == "bd":
            blanc = max(taches(des_couleurs(im, dos.REBORD), coins=False), key=len)
            bas = min(y for y, _ in blanc)
            x = max(u for y, u in blanc if y == bas)
            bleues = des_couleurs(sortie, [PLAQUE, *OMBRES[3:], (65, 98, 189)])
            montre = poing.poser(classique(direction, PIQUES.get(k, k))[0], 0, 0, im.shape)   # sa pique est au même endroit de l'image
            pique = des_couleurs(montre, list(poing.VISAGE)[:4]) & elargir(ancienne, 1) & ~poing.visage(im) & (k in PIQUES)
            for y in range(BORD, bas + 1):
                corne = np.nonzero(haut[y, :x + 2 * PIQUE, 3])[0]
                devant = int(corne[0]) if len(corne) else x + PIQUE
                rangee, beiges = np.nonzero(ancienne[y, :x + 1])[0], np.nonzero(pique[y, :devant])[0]
                if not len(rangee) and neuve[y - 1].any():   # le trait du dessous de la mèche
                    gauche = int(np.nonzero(neuve[y - 1])[0][0])
                    rangee = gauche + np.nonzero(des_couleurs(sortie[y:y + 1, gauche:x + 1], dos.TRAITS)[0])[0]
                if len(beiges):
                    u = int(beiges[0])
                    while u <= x + PIQUE and (pique[y, u] or ancienne[y, u]):
                        sortie[y, u] = (*(poing.VISAGE[tuple(montre[y, u, :3].tolist())][0] if pique[y, u] else OMBRE), 255)
                        neuve[y, u], u = True, u + 1
                elif len(rangee) and bleues[y, rangee[0] - PIQUE:rangee[0]].any():
                    # la carapace va jusqu'à la corne, comme debout, à un trait près, le sien si elle en a un ; dessous, jusqu'au bout du rebord
                    bord = devant - int(haut[y, devant, :3].max() > GRIS[0]) if len(corne) else x
                    for u in range(int(rangee[0]) - 2, bord + 1):
                        if ancienne[y, u] or des_couleurs(sortie[y:y + 1, u:u + 1], dos.TRAITS)[0, 0]:
                            sortie[y, u] = (*(NOIR if u == bord else OMBRES[4] if u == bord - 1 else PLAQUE), 255)
                            neuve[y, u] = True
        return neuve

    def coiffer(self, im, sortie, direction, retard, k):
        """La crête noire à la place de la crinière rouge : de dos, où la crinière du classique debout tombe le mieux sur la sienne ; ailleurs, avec le front et
        l'œil, où son nez tombe sur celui du classique. Calés par la crinière, qui recule quand il lève la tête, ils mordaient le dessus du museau (D-0165) :
        il reste celui du classique, entier, et ses cornes de profil."""
        crin, contour = poing.criniere(im), des_couleurs(im, recolorer.CONTOUR)
        b, ancienne, garde, cornes = self.paires[HUIT.index(direction)][1], self.ancienne(im, crin, contour), np.zeros_like(crin), np.zeros_like(crin)
        haut, (rangee, colonne), entiere = self.crete(direction, retard)
        if direction == "h":   # de dos, on voit trop peu de crinière pour s'y fier : la crête sautait. Au milieu, et aussi haut au-dessus des cornes que debout
            (x, y), (u, v) = sommet(im, ancienne), sommet(b, self.ancienne(b, poing.criniere(b), des_couleurs(b, recolorer.CONTOUR)))
            dx, dy = x - u, y - v
        elif direction in VISAGE:
            garde = poing.visage(im)
            beiges = des_couleurs(entiere, poing.BEIGES)
            (x, y), (u, v) = nez(garde), nez(poing.masque(taches(beiges, coins=False)[0], beiges))
            dx, dy = x - u, y - v
            while (des_couleurs(poing.poser(haut, dx, dy, im.shape), poing.OEIL) & garde).any():   # l'œil entier au-dessus du museau
                dy -= 1
            if direction == "d":
                haut[des_couleurs(haut, poing.BEIGES + [(49, 32, 24)])] = (*CRETE[0], 255)   # un bord de sa corne à lui
                corne = des_couleurs(im, list(poing.VISAGE)[:4] + TOURS) & ~garde
                pres, front = elargir(crin, 2), elargir(des_couleurs(im, recolorer.FRONT), 2)
                for tache in taches(corne, coins=False):
                    m = poing.masque(tache, crin)
                    if (m & pres).any() and (m & front).any():
                        garde |= m
                        if np.nonzero(m)[1].min() > np.nonzero(cornes)[1].max(initial=0):   # la plus en avant : les autres sont des pics de la carapace
                            cornes = m
        else:
            ys, xs = np.nonzero(elargir(crin, 2))
            c, t = poing.chiffrer(im)[ys, xs], np.pad(poing.chiffrer(b), BORD)
            note = lambda d: int((t[(ys - d[1] + BORD).clip(0, t.shape[0] - 1), (xs - d[0] + BORD).clip(0, t.shape[1] - 1)] == c).sum())
            oy, ox = np.rint(np.argwhere(crin).mean(0) - np.argwhere(poing.criniere(b)).mean(0)).astype(int).tolist()
            dx, dy = max(((x, y) for x in range(ox - AUTOUR, ox + AUTOUR + 1) for y in range(oy - AUTOUR, oy + AUTOUR + 1)),
                         key=lambda d: (note(d), -abs(d[0] - ox) - abs(d[1] - oy)))
        haut = poing.poser(haut, dx, dy, im.shape)
        posee = (haut[..., 3] > 0) & ~garde
        sortie = sortie.copy()
        sortie[ancienne] = 0
        # sous la crête, et dans la nuque, ce que la crinière couvrait reste noir
        yy, xx = np.indices(crin.shape)
        sortie[ancienne & ((np.cumsum(posee, 0) > 0) | (yy >= rangee + dy) & (xx <= colonne + dx))] = (*CRETE[0], 255)
        neuve = self.epauler(im, sortie, ancienne, np.where(posee[..., None], haut, 0), direction, k)
        ici = posee & (ancienne | (im[..., 3] == 0) | (direction in VISAGE))
        if direction in VISAGE:   # l'œil du classique, où celui de Dark Bowser ne le couvre pas
            oeil = des_couleurs(sortie, poing.OEIL) & ~ici
            sortie[oeil] = np.where((sum(cotes(sortie[..., 3] == 0)) > 0)[oeil][:, None], (0, 0, 0, 0), (*NOIR, 255))
        sortie[ici] = haut[ici]
        if cornes.any():
            sortie[elargir(cornes, 1) & des_couleurs(im, LISERE) & des_couleurs(sortie, poing.BEIGES) & ~garde & ~ici] = (*TRAIT, 255)
            sortie[ici & des_couleurs(sortie, TEMPE) & (np.arange(crin.shape[1]) < np.nonzero(cornes.any(0))[0].min() + 2)] = (*OMBRES[4], 255)
        sortie[neuve & ~des_couleurs(sortie, dos.TRAITS) & (sum(cotes(sortie[..., 3] == 0)) > 0)] = (*NOIR, 255)   # le trait du dessus, qui descend vers la crête
        if direction == "hd":   # le bord gris de son pied, que la carapace cache debout, et non quand il se cabre
            sortie[ici & des_couleurs(sortie, [GRIS]) & ~elargir(sortie[..., 3] == 0, 1)] = (*CRETE[0], 255)
        sortie[contour & elargir(crin, 2) & ~ancienne & ~neuve & ~ici] = (*NOIR, 255)
        if direction == "d":
            self.regarder(sortie, poing.visage(im))
        vide = sortie[..., 3] == 0
        for tache in taches(vide, coins=False)[1:]:
            if len(tache) <= TROU:
                sortie[tuple(np.array(tache).T)] = (*NOIR, 255)
        for y in np.nonzero((ancienne & vide).any(1))[0]:   # une fente entre la carapace et la crête, que la crinière couvrait
            bords = np.nonzero(~vide[y])[0]
            for a, b in zip(bords, bords[1:]):
                if 1 < b - a <= FENTE.get(direction, 4) + 1 and b <= colonne + dx and ancienne[y, a + 1:b].all() and direction != "h":
                    sortie[y, a + 1:b] = (*NOIR, 255)
        return sortie

    def peindre(self, im, direction, retard, k):
        """L'image du classique de la pose k, dans cette direction, aux couleurs de Dark Bowser, sa crête en retard de retard px."""
        # de profil aussi, le visage n'a que ses couleurs : sans cela, la narine et le bord du nez avaient de deux à neuf pixels noirs, gris ou trop clairs, jamais les mêmes (T-0090)
        t = poing.demasquer(im, self.recolorer(im), direction in VISAGE)
        if direction in VISAGE:   # et le plus sombre de ses bruns, la narine et l'ombre du bout du nez, y est brun, comme debout ; ailleurs, il borde la gueule, et peut être noir
            museau = poing.visage(im)
            bout = museau & des_couleurs(im, [NARINE]) & (np.arange(im.shape[1]) >= nez(museau)[0])
            t[bout & des_couleurs(t, poing.SOMBRES)] = (*poing.VISAGE[NARINE][0], 255)
        crin, yeux = poing.criniere(im), des_couleurs(t, poing.OEIL)
        for c, q in SEULES.items():
            t[des_couleurs(im, [c]) & ~yeux, :3] = q
        for c, q in LANGUE.items():
            t[des_couleurs(im, [c]) & ~elargir(crin, 1), :3] = q
        # un brun est beige dans un pic, que du rouge entoure, sur une corne, sur le visage et entre ses dents, où rien n'est de la peau ; et bleu dans un membre, où rien n'est beige
        tour, pic = elargir(des_couleurs(im, TOURS), 1), np.zeros_like(crin)
        beiges, bruns, peau = des_couleurs(im, culbute.BEIGES), des_couleurs(im, list(culbute.BRUNS)), des_couleurs(im, recolorer.BRAS)
        for tache in taches(peau, coins=False):   # un point du jaune de la peau, dans un pic
            m = poing.masque(tache, crin)
            if len(tache) <= POINT and (elargir(m, 1) & beiges).any() and (elargir(m, 3) & tour).any():
                pic |= m
        t[pic, :3] = PIC
        peau &= ~pic
        for tache in taches(beiges, coins=False):   # un point du beige, dans un poing
            m = poing.masque(tache, crin)
            if len(tache) <= POINT and (elargir(m, 1) & peau).sum() >= 4:
                beiges &= ~m
                t[m, :3] = poing.BLEUS[2]
        membre = np.zeros_like(crin)
        for tache in taches((beiges | bruns | pic) & ~(elargir(peau, 1) & bruns & ~tour), coins=False):
            m = poing.masque(tache, crin)
            if (m & tour).any() or (m & beiges).any() or not (elargir(m, 2) & peau).any():
                pic |= m
        for tache in taches(beiges | bruns | peau, coins=False):
            m = poing.masque(tache, crin)
            if (m & peau).any() and not (m & beiges).any():
                membre |= m
        corne = elargir(crin, CORNE) & ~elargir(peau, 2)
        bleu = t[..., 2] > t[..., 0]
        for c, (nuit, beige) in culbute.BRUNS.items():
            ici = des_couleurs(im, [c])
            t[ici & (pic | corne) & (bleu | tour), :3] = beige
            t[ici & membre & ~bleu & ~des_couleurs(t, CRETE), :3] = nuit
        sombre = des_couleurs(t, [NOIR, *CRETE])
        for tache in taches(sombre & pic, coins=False):   # un point du trait, au milieu d'un pic, que du beige entoure
            m = poing.masque(tache, crin)
            if len(tache) <= POINT and (m & elargir(tour, 2)).any() and des_couleurs(t, poing.BEIGES)[elargir(m, 1) & ~m].all():
                t[m, :3] = PIC
        if direction[0] == "h":   # un bout d'œil, de dos
            t[(yeux | des_couleurs(im, poing.BLANCS)) & elargir(des_couleurs(im, recolorer.FRONT), 1), :3] = dos.NUIT[:3]
        if direction in CONTOURS:   # de face, il n'en sert que les jambes
            t = self.coiffer(im, t, direction, retard, k)
            if direction == "d":
                self.unir_le_cou(im, t)
                # un point de bleu que le beige entoure : de la carapace, dans un pic que la crête couchée coupe ; du front, entre la corne et le museau
                front = int(np.nonzero(des_couleurs(im, recolorer.FRONT).any(0))[0].min())
                for tache in taches(des_couleurs(t, [*poing.BLEUS, (65, 98, 189), (98, 123, 197)]) & elargir(crin, PRES)):
                    m = poing.masque(tache, crin)
                    if len(tache) <= POINT and (elargir(m, 1) & des_couleurs(t, poing.BEIGES)).sum() >= 5:
                        t[m, :3] = PIC if tache[0][1] < front else NOIR
                for tache in taches(des_couleurs(t, poing.BEIGES) & elargir(crin, PRES), coins=False):   # un filet de ce brun, sans beige, entre la corne et le sourcil, une image sur deux
                    m = poing.masque(tache, crin)
                    if des_couleurs(t, [BRUN])[m].all():
                        t[m, :3] = NOIR
        # les jambes, comme dans le coup de poing ; mais la mâchoire descend jusqu'à elles, et un point beige y reste beige
        return np.where(pic[..., None], t, poing.eclaircir(im, t))

    def pose(self, direction, k, retard=0):
        """La pose k du souffle, peinte, sa crête en retard de retard px ; l'image du classique ; et sa place."""
        im, place = classique(direction, k)
        cle = k, direction, retard
        if cle not in self.peintes:
            t = self.peindre(im, direction, retard, k)
            if (direction, k) in ALTERNE:
                premiere, bas = ALTERNE[direction, k]
                autre, avant, _ = self.pose(direction, premiere, retard)
                autre, avant = decaler(autre, 0, bas), decaler(avant, 0, bas)
                h, l = (min(a, b) for a, b in zip(im.shape[:2], avant.shape))
                # et la crête entière, qui dépasse du classique : de dos, sa pointe gardait sa place et son pied suivait la carapace, elle se déchirait
                depasse = lambda peinte, sienne: ((peinte[..., 3] > 0) & (sienne[..., 3] == 0))[:h, :l]
                ici = elargir(poing.criniere(im)[:h, :l] | poing.criniere(avant)[:h, :l], 4) | elargir(depasse(t, im) | depasse(autre, avant), 1)
                t[:h, :l][ici] = autre[:h, :l][ici]
            self.peintes[cle] = t
        return self.peintes[cle], im, place


@functools.cache
def retards(direction):
    """De combien de px la crête est en retard, image par image (INSTANTS) : de profil, d'après son nez ; ailleurs, elle est toute d'une pièce avec la tête."""
    if direction != "d":
        return [0] * len(INSTANTS[direction])
    poses = [classique(direction, k) for k in [0, *INSTANTS[direction]]]
    ou = [nez(poing.visage(im))[0] + x for im, (x, _) in poses]
    return crete.retards([b - a for a, b in zip(ou, ou[1:])])


peintre = functools.cache(Peintre)


def retourner(images):
    """Les images (image, place) d'une direction de droite, vers la gauche : le point au sol reste où il est."""
    return [(im.transpose(Image.FLIP_LEFT_RIGHT), (-x - im.width, y)) for im, (x, y) in images]


def neutre(direction):
    """Dark Bowser debout (g23), à la place que le classique debout a dans la série."""
    im, (x, y) = classique(direction, 0)
    a, b = peintre().paires[HUIT.index(direction)]
    (cx, cy), (bx, by) = poing.coin(im), poing.coin(b)
    return Image.fromarray(a), (x + cx - bx, y + cy - by)


def modele(direction):
    """Le classique qui crache du feu, tel quel, aux instants de 09 et 16."""
    if direction in MIROIR:
        return retourner(modele(MIROIR[direction]))
    return [(Image.fromarray(im), place) for im, place in (classique(direction, k) for k in [0] * AVANT + MODELE[direction] + [0])]


def debout(direction):
    """09 sur ses jambes, de la pose debout à la pose debout, hors la face (de_face)."""
    if direction in MIROIR:
        return retourner(debout(MIROIR[direction]))
    au_repos = neutre(direction)
    return [au_repos] * AVANT + [(Image.fromarray(t), place) for t, _, place in (peintre().pose(direction, k, retards(direction)[n]) for n, k in enumerate(INSTANTS[direction]))] + [au_repos]


# De face, sur ses jambes. Ses images de 09, (rangée, frame), aux mêmes instants ; la place de la tête et des bras vient de 09 : debout, la tête est à la même
# hauteur au-dessus du corps que quand il flotte (g09, 1), et ses pieds SOL px sous le haut de cette image
FACE = [*(("g14a", k) for k in range(1, 14)), *[("g14b", 1), ("g14b", 2)] * 4, *(("g14c", k) for k in range(1, 5))]
SOL = 66
# Dessous, un seul corps, qui ne bouge pas : le sien quand il rugit debout (10), son ventre entre ses cuisses, ses flancs. La frame, et son contour, en px depuis son
# milieu et ses pieds. Le buste de 09 est celui de lui qui flotte, une goutte qui finit en brume : posé devant ses jambes, il y pendait comme un sac, apparu d'une
# image à l'autre et reparti de même (« le ventre se gonfle, a des artefacts, vient puis part d'un coup », D-0167) ; le classique, lui, garde le sien d'un bout à l'autre
CORPS = ("g25", 5), [(-15, -32), (15, -32), (15, -22), (14, -19), (18, -8), (19, -4), (19, 1), (-19, 1), (-19, -4), (-18, -8), (-14, -19), (-15, -22)]
# Quand il se jette en avant, il plie les genoux, et sa mâchoire cache son ventre : la pose du classique dont viennent alors ses jambes et ses flancs
PLIEES = {("g14a", 12): 15, ("g14a", 13): 16, ("g14b", 1): 16, ("g14b", 2): 17}
MANCHE = 4         # rangées au-dessus du trait de sa mâchoire, d'où une main se suit jusqu'à son bout
PEAU = [(98, 123, 197), (65, 98, 189), (49, 82, 156), (41, 65, 115), (24, 49, 82), (16, 24, 49)]
VENTRE = [(205, 189, 172), (180, 156, 139), (164, 131, 106), (139, 106, 82), (106, 82, 65), (90, 65, 57)]


def sans_buste(im):
    """Une image de 09, de face, sans le buste ni la brume de lui qui flotte : sous le trait de sa mâchoire, il n'en reste que les bras."""
    loin, plein, rangees = np.abs(np.arange(im.shape[1]) - buste.milieu(im)), im[..., 3] > 0, np.arange(len(im))[:, None]
    clairs = des_couleurs(im, VENTRE[:1]) & (loin <= buste.PRES)
    trait = int(np.nonzero(clairs.any(1))[0].max()) + 2   # le clair de sa mâchoire, que son ventre n'a pas ; puis le creux du menton, et le trait
    corps, bras = poing.masque(taches(plein)[0], plein), np.zeros_like(plein)
    corps &= ~(des_couleurs(im, PEAU) & (loin <= buste.PRES) & (rangees >= trait - 1))   # une goutte de brume, sous le menton
    for tache in taches(corps & (rangees > trait - MANCHE) & ~des_couleurs(im, buste.SOMBRES), coins=False):
        if max(loin[u] for _, u in tache) > buste.MAIN:
            bras |= poing.masque(tache, plein)
    return np.where((corps & ((rangees <= trait) | elargir(bras, 1)))[..., None], im, 0)


def jambes(rang):
    """Son corps sous l'image de 09 rang, sans tête ni bras, et la place de ce coin."""
    if rang in PLIEES:
        peinte, c, place = peintre().pose("b", PLIEES[rang])
        m, sol = np.zeros(c.shape[:2], bool), int(np.nonzero(c[..., 3].any(1))[0].max())
        for tache in taches((c[..., 3] > 0) & ~des_couleurs(c, recolorer.CONTOUR), coins=False):
            ys, xs = np.array(tache).T
            if ys.max() >= sol - 4 and des_couleurs(c, recolorer.BRAS)[ys, xs].any():
                m[ys, xs] = True
        m |= elargir(m, 1) & des_couleurs(c, recolorer.CONTOUR)
        return Image.fromarray(np.where(m[..., None], peinte, 0)), place
    (rangee, frame), contour = CORPS
    g = poing.lire(recolorer.NEUF, rangee, frame)
    x, y = buste.milieu(g), int(np.nonzero(g[..., 3].any(1))[0].max())
    return Image.fromarray(np.where(profil.dedans([(x + u, y + v) for u, v in contour], g.shape[1::-1])[..., None], g, 0)), (-x, -y - 1)


def de_face(image):
    """09 sur ses jambes, de face. image(nom, k) donne une image de 09, et sa place, depuis son milieu."""
    n, images = neutre("b"), []
    for rang in FACE:
        im, (x, y) = image(*rang)
        dessus, y = Image.fromarray(sans_buste(np.array(im))), y - SOL
        dessous, (u, v) = jambes(rang)
        x0, y0 = min(x, u) - 1, min(y, v) - 1
        toile = Image.new("RGBA", (max(x + im.width, u + dessous.width) + 1 - x0, max(y + im.height, v + dessous.height) + 1 - y0), (0, 0, 0, 0))
        toile.alpha_composite(dessous, (u - x0, v - y0))
        toile.alpha_composite(dessus, (x - x0, y - y0))
        t = np.array(toile)
        t[(t[..., 3] == 0) & (sum(cotes(des_couleurs(t, PEAU))) > 0)] = (*NOIR, 255)   # le haut d'une cuisse, entre le bras et la gueule
        for tache in taches(t[..., 3] == 0, coins=False)[1:]:
            if len(tache) <= POINT:
                t[tuple(np.array(tache).T)] = (*NOIR, 255)
        images.append((Image.fromarray(t), (x0, y0)))
    return [n] * AVANT + images + [n] * (len(INSTANTS["bd"]) + 1 - len(images))


# En flottant, ailleurs que de face : les mêmes images, sans jambes ni queue, sur la pointe de brume de 01. Chez le classique, un trait ferme chaque jambe, la
# queue et chaque main : une tache de couleur qui descend jusqu'aux pieds, à PRES px près, est d'une jambe ou de la queue ; de dos, une tache sous la carapace.
# Par direction et numéro de pose, en px de l'image du classique : des points d'une main qui descend aussi bas, et reste ; de la queue, qui n'y descend pas, et du ventre qu'on voit
# entre elle et la cuisse, une encoche noire sous la carapace une fois seul ; et où
# le trait qui les sépare du reste est ouvert, une ligne qui le ferme
PRES = 8
MAINS = {("bd", 5): [(15, 50)], ("bd", 6): [(15, 48)], **{("bd", k): [(20, 43)] for k in (15, 16)}, **{("bd", k): [(18, 43), (58, 37), (33, 43)] for k in (17, 18)},
         ("bd", 23): [(18, 43), (56, 37)], ("bd", 24): [(18, 43)], ("bd", 25): [(18, 50), (50, 47)], ("bd", 26): [(15, 50)], ("bd", 27): [(15, 47)],
         ("d", 4): [(31, 46)], ("d", 16): [(32, 42)], ("d", 17): [(32, 42)], ("d", 23): [(30, 45)]}
QUEUES = {("d", 15): [(10, 45), (17, 34)], ("d", 16): [(8, 38)], ("d", 17): [(8, 38)], ("d", 22): [(8, 41), (18, 34), (18, 35)], ("d", 23): [(10, 46)]}
FERME = {("bd", 5): [[(27, 51), (33, 50), (37, 47), (41, 42)]], ("bd", 27): [[(27, 49), (33, 49), (37, 46), (41, 41)]], ("bd", 17): [[(26, 48), (41, 48)]]}
SAUTE = {("d", 24): 25}   # une image créée de la planche 11, où la main, la jambe et la queue n'ont plus de trait entre elles : la suivante à sa place
SEPARE = [(0, 0, 0), (74, 74, 74), (65, 32, 0)]   # ce qui ferme une tache ; et de trois quarts, le brun entre le ventre et la cuisse
ENTRE = (115, 65, 0)
QUEUE_BD = 10      # de trois quarts face, les colonnes de gauche où sa queue dépasse, sous les pics
MIETTE = 12        # pixels
# De combien de px la brume penche à sa douzième rangée, vers la droite, image par image : il se cabre, elle va devant ; il se jette en avant, elle reste derrière
PENCHE = [0, 0, 1, 1, 2, 2, 2, 2, 1, 0, -2, -4, -6, *[-7, -6] * 4, -5, -3, -1, 0, 0, 0]
# De profil, où est le haut de sa brume, depuis le point au sol du classique : à l'image d'avant (depart), puis image par image. Elle part de là où elle est quand il
# flotte (03), glisse d'un ou deux pixels quand il se cabre, et passe derrière la main quand il se jette en avant, qui la couvrirait. Cherchée dans chaque image entre le rebord de
# la carapace et le ventre, qu'un bras cache ou non, elle sautait de onze pixels en arrière, puis en avant, et disparaissait derrière le poing : « le bas de son corps glitch
# et bouge très vite au debut de l'animation » (D-0182)
BRUMES = [(-4, -10)] * 3 + [(-5, -11)] * 2 + [(-6, -12)] * 4 + [(-6, -11)] * 3 + [(-8, -11), (-11, -12), *[(-13, -12), (-13, -13)] * 4, (-13, -13), (-12, -13), (-10, -12), (-8, -11), (-6, -10), (-4, -10)]
# Au-dessus d'elle, le ventre de lui qui flotte (g08a) : une goutte aussi large, qui part de ce point-là sous la carapace, sans en dépasser quand elle recule, d'un seul bleu,
# puis sombre dès que la brume commence
VENTRE_EN_VOL, SOUS_LA_CARAPACE, SOMBRE = (-19, -12), -23, 1
ETIRE = 1.3        # de dos, il se jette vers le haut : combien de fois elle est plus longue


def tracer(m, ligne):
    """Dans le masque m, cette ligne brisée."""
    for (a, b), (c, d) in zip(ligne, ligne[1:]):
        n = max(abs(c - a), abs(d - b))
        for i in range(n + 1):
            m[round(b + (d - b) * i / n) + BORD, round(a + (c - a) * i / n) + BORD] = True


def sans_jambes(direction, k, retard):
    """La pose k, peinte, sa crête en retard de retard px, sans ses jambes ni sa queue, son trait refermé ; et sa place."""
    t, im, place = peintre().pose(direction, k, retard)
    t, plein, dos_tourne = t.copy(), im[..., 3] > 0, direction[0] == "h"
    trait = des_couleurs(im, SEPARE + [ENTRE] * (direction == "bd"))
    for ligne in FERME.get((direction, k), []):
        tracer(trait, ligne)
    coque = dos.carapace(t)[0] if dos_tourne else np.zeros_like(plein)
    sol, colonnes = int(np.nonzero(plein.any(1))[0].max()), np.nonzero(coque.any(0))[0]
    rebord = int(np.nonzero(coque.any(1))[0].max()) if dos_tourne else sol
    points = lambda ou: {(y + BORD, x + BORD) for x, y in ou.get((direction, k), [])}
    carapace = des_couleurs(im, TOURS + recolorer.ROUGES)
    ote = np.zeros_like(plein)
    for tache in taches(plein & ~trait & ~coque, coins=False):
        ys, xs = np.array(tache).T
        jambe = ys.max() >= sol - PRES and ys.min() > BORD + 0.35 * (sol - BORD)
        if dos_tourne:   # et tout ce qui dépasse sous la carapace, d'un bord à l'autre
            jambe |= ys.min() > rebord - PRES and xs.min() >= colonnes.min() and xs.max() <= colonnes.max()
        else:
            jambe |= direction == "bd" and xs.max() < BORD + QUEUE_BD and ys.min() > BORD + 0.6 * (sol - BORD) and not carapace[ys, xs].any()
        if (jambe or points(QUEUES) & set(tache)) and not points(MAINS) & set(tache):
            ote[ys, xs] = True
    reste = plein & ~trait & ~ote | coque
    if dos_tourne:   # un clou de bracelet, entre le bras et la jambe ôtée
        for tache in taches(reste & ~coque, coins=False):
            m = poing.masque(tache, reste)
            if len(tache) <= dos.CLOU and (elargir(m, 3) & ote).any() and not (elargir(m, 2) & reste & ~m & ~coque).any():
                ote |= m
                reste &= ~m
    ote |= trait & ~coque & elargir(ote, 2) & ~elargir(reste, 1)
    t[ote] = 0
    if dos_tourne:   # la pique de la queue, qui passe devant le rebord de la carapace, laisse sa place au blanc d'à côté
        blanc, bas = des_couleurs(t, dos.REBORD) & coque, rebord
        for y in range(bas - 3, bas + 1):
            blancs = np.nonzero(blanc[y])[0]
            for x in range(blancs.min(), blancs.max()) if len(blancs) else ():
                if not blanc[y, x]:
                    t[y, x] = t[y, blancs[np.abs(blancs - x).argmin()]]
    for tache in taches(t[..., 3] > 0)[1:]:
        if len(tache) <= MIETTE:
            t[tuple(np.array(tache).T)] = 0
    sombre = des_couleurs(t, dos.TRAITS)
    while (seul := sombre & elargir(ote, 2) & (t[..., 3] > 0) & (sum(cotes(t[..., 3] > 0)) <= 1)).any():
        t[seul] = 0
    couleur = (t[..., 3] > 0) & ~sombre
    t[(t[..., 3] == 0) & (sum(cotes(couleur)) > 0) & elargir(ote, 3)] = (*NOIR, 255)
    return t, place


def en_vol(direction, k, fantome, penche, retard, ou=None):
    """La pose k, sa crête en retard de retard px, en flottant, sur la pointe de brume de fantome, une frame de g01 vue de dos ; et sa place. ou : de profil, celle de
    la brume (BRUMES)."""
    t, place = sans_jambes(direction, k, retard)
    if direction[0] == "h":
        etire = 1 + (ETIRE - 1) * min(1, max(0, -penche) / 6)
        brume = dos.brume(np.pad(dos.lire(fantome), ((0, BORD), (BORD, BORD), (0, 0))), 0 if direction == "h" else penche, etire)
        return dos.poser(t, brume, dos.carapace(t)[1]), place
    ys, xs = np.nonzero(des_couleurs(t, VENTRE))
    if direction == "bd":
        ici = (xs >= BORD + 24) & (xs <= BORD + 36)
        bas = int(ys[ici].max())
        x = int(round(xs[ici & (ys >= bas - 2)].mean()))
        gauche, droite, pointe, sombre = (x - 14, bas - 2), (x + 7, bas - 3), (x - 3, bas + 4), None
    else:
        pointe = ou[0] - place[0], ou[1] - place[1]
        gauche = max(ou[0] + VENTRE_EN_VOL[0], SOUS_LA_CARAPACE) - place[0], pointe[1] + VENTRE_EN_VOL[1]
        sombre = pointe[1] - SOMBRE - BORD
        ici = (xs >= BORD + 34) & (xs <= BORD + 45) & (ys > gauche[1] - 12)   # le bas de son ventre, devant
        bas = int(ys[ici].max())
        droite = int(round(xs[ici & (ys >= bas - 1)].mean())) - 1, bas - 4
    dedans = lambda p: (p[0] - BORD, p[1] - BORD)
    coupe = [(0, 999), (99, 999)], dedans(gauche), dedans(droite), dedans(pointe)
    return Image.fromarray(profil.flotter(t, None, k, BORD, fantome, penche, coupe=coupe, sombre=sombre)), place


# De profil, quand il flotte (g08a), il penche la tête vers le bas, et sa crête avec : de combien de px sa pointe est alors plus en avant. Il entre dans le geste et en
# sort en une image de plus, où elle est en retard (D-0169) : à l'aller, cette pose, la dernière du retour ; au retour, il flotte déjà (apercus.py)
TOURNE, DEPART = 7, 25
A_L_ALLER, AU_RETOUR = (crete.retards([0], [t])[0] for t in (TOURNE, -TOURNE))


def depart(direction, fantome):
    """De profil, l'image d'avant celles de flottant."""
    if direction in MIROIR:
        return retourner([depart(MIROIR[direction], fantome)])[0]
    return en_vol(direction, DEPART, fantome, 0, A_L_ALLER, BRUMES[0])


def flottant(direction, fantomes):
    """09 en flottant, hors la face et la pose neutre ; fantomes, les quatre frames de g01 vues de dos dans cette direction, ou de dos."""
    if direction in MIROIR:
        return retourner(flottant(MIROIR[direction], fantomes))
    return [en_vol(direction, SAUTE.get((direction, k), k), fantomes[n % 4], PENCHE[n], retards(direction)[n], BRUMES[n + 1]) for n, k in enumerate(INSTANTS[direction])]
