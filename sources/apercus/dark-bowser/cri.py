# Dark Bowser qui rugit (09) dans les huit directions, en flottant et sur ses jambes (16, T-0080) : « tu peux le faire avec une version avec des pieds. Et aussi
# faire les deux variantes dans les 8 directions ? (Y'a un bowser classique qui crache du feu et qui fait déjà la même tête je crois) » (D-0162). Oui : le
# souffle de feu du classique (b017 de la planche 11) est ce geste-là. De face, il se cabre, se jette en avant et revient aux mêmes hauteurs, à deux pixels près, que
# Dark Bowser sur la planche 9 (g14), qui n'a que cette direction. Les sept autres sont donc les images du classique, telles que l'humain les a validées
# (assets/bowser, « souffle_de_feu », D-0140) : ses poses, leur ordre et leur place, aux couleurs de Dark Bowser. De face, sur ses jambes, ce sont ses
# propres images (g14), où son buste ne gonfle plus (buste.py), posées sur ses propres jambes (g20b), et quand il se jette en avant, sur celles du classique.
# Pour apercus.py.
import functools, json, os
import numpy as np
from PIL import Image
import culbute, dos, poing, profil, recolorer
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
            "bd": (("g23", 4), [(x + 6, y + 2) for x, y in poing.HAUTS["g23", 4]], (12, 40)),
            # de profil, la tête levée : la crête part en arrière et l'œil s'allonge, comme quand il aspire (08)
            "leve": (("g15a", 7), [(32, 4), (36, 7), (52, 23), (52, 28), (44, 28), (44, 21), (38, 19), (36, 28), (28, 27), (25, 17)], (21, 40))}
VISAGE = ("d", "bd")
# De profil, le haut de la tête image par image (INSTANTS) : levée, sauf aux bouts. La planche couche la crête d'une image à la suivante (g15a, 6 et 7), et « ses cheveux
# bougent d'un coup » (D-0161) : entre les deux, la crête debout, à demi penchée, comme à la fin de 08 (souffle.relever)
TETES = {0: "d", 1: "mi", 24: "mi", 25: "d", 26: "d"}
PIED, PENCHER = 20, 0.2   # la crête, de combien de rangées sous sa pointe elle part ; de combien de px elle recule, par rangée
AUTOUR = 9         # px : où chercher la place de la crête, autour du milieu de la crinière
CORNE = 6          # px autour de la crinière
TROU = 8           # pixels
NEZ = 12           # px : la largeur du nez
FENTE = 4          # px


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

    def crete(self, quoi):
        """Le haut de la tête (CONTOURS) ; la rangée et la colonne de la nuque ; et l'image entière. De dos, sur la toile de sa paire."""
        (rangee, frame), contour, nuque = CONTOURS["d" if quoi == "mi" else quoi]
        a, dx, dy = poing.lire(recolorer.NEUF, rangee, frame), BORD, BORD
        if quoi[0] == "h":
            (u, v), a = poing.coin(a), self.paires[frame - 1][0]
            (x, y) = poing.coin(a)
            dx, dy = x - u + BORD, y - v + BORD
        m = profil.dedans([(i + dx, j + dy) for i, j in contour], a.shape[1::-1]) & (a[..., 3] > 0)
        if quoi[0] == "h":
            m &= des_couleurs(a, CRETE)
        haut = np.where(m[..., None], a, 0)
        if quoi == "mi":
            pointe = poing.coin(haut)[1]
            for y in range(pointe, pointe + PIED):
                haut[y] = np.roll(haut[y], -round(PENCHER * (pointe + PIED - y)), 0)
            for bout in taches(haut[..., 3] > 0)[1:]:   # un point que ce décalage détache
                haut[tuple(np.array(bout).T)] = 0
        return haut, (nuque[0] + dy, nuque[1] + dx), a

    @staticmethod
    def ancienne(im, crin, contour):
        """La crinière du classique, avec le trait qui ne borde qu'elle."""
        reste = (im[..., 3] > 0) & ~contour & ~crin
        return crin | (contour & elargir(crin, 2) & ~elargir(reste, 1))

    def coiffer(self, im, sortie, direction, tete):
        """La crête noire à la place de la crinière rouge : de dos, où la crinière du classique debout tombe le mieux sur la sienne ; ailleurs, avec le front et
        l'œil, où son nez tombe sur celui du classique. Calés par la crinière, qui recule quand il lève la tête, ils mordaient le dessus du museau (D-0165) :
        il reste celui du classique, entier, et ses cornes de profil."""
        crin, contour = poing.criniere(im), des_couleurs(im, recolorer.CONTOUR)
        b, ancienne, garde = self.paires[HUIT.index(direction)][1], self.ancienne(im, crin, contour), np.zeros_like(crin)
        crete, (rangee, colonne), entiere = self.crete(tete)
        if direction == "h":   # de dos, on voit trop peu de crinière pour s'y fier : la crête sautait. Au milieu, et aussi haut au-dessus des cornes que debout
            (x, y), (u, v) = sommet(im, ancienne), sommet(b, self.ancienne(b, poing.criniere(b), des_couleurs(b, recolorer.CONTOUR)))
            dx, dy = x - u, y - v
        elif direction in VISAGE:
            garde = poing.visage(im)
            beiges = des_couleurs(entiere, poing.BEIGES)
            (x, y), (u, v) = nez(garde), nez(poing.masque(taches(beiges, coins=False)[0], beiges))
            dx, dy = x - u, y - v
            while (des_couleurs(poing.poser(crete, dx, dy, im.shape), poing.OEIL) & garde).any():   # l'œil entier au-dessus du museau
                dy -= 1
            if direction == "d":
                crete[des_couleurs(crete, poing.BEIGES + [(49, 32, 24)])] = (*CRETE[0], 255)   # un bord de sa corne à lui
                corne = des_couleurs(im, list(poing.VISAGE)[:4] + TOURS) & ~garde
                pres, front = elargir(crin, 2), elargir(des_couleurs(im, recolorer.FRONT), 2)
                for tache in taches(corne, coins=False):
                    m = poing.masque(tache, crin)
                    if (m & pres).any() and (m & front).any():
                        garde |= m
        else:
            ys, xs = np.nonzero(elargir(crin, 2))
            c, t = poing.chiffrer(im)[ys, xs], np.pad(poing.chiffrer(b), BORD)
            note = lambda d: int((t[(ys - d[1] + BORD).clip(0, t.shape[0] - 1), (xs - d[0] + BORD).clip(0, t.shape[1] - 1)] == c).sum())
            oy, ox = np.rint(np.argwhere(crin).mean(0) - np.argwhere(poing.criniere(b)).mean(0)).astype(int).tolist()
            dx, dy = max(((x, y) for x in range(ox - AUTOUR, ox + AUTOUR + 1) for y in range(oy - AUTOUR, oy + AUTOUR + 1)),
                         key=lambda d: (note(d), -abs(d[0] - ox) - abs(d[1] - oy)))
        crete = poing.poser(crete, dx, dy, im.shape)
        posee = (crete[..., 3] > 0) & ~garde
        sortie = sortie.copy()
        sortie[ancienne] = 0
        # sous la crête, et dans la nuque, ce que la crinière couvrait reste noir
        yy, xx = np.indices(crin.shape)
        sortie[ancienne & ((np.cumsum(posee, 0) > 0) | (yy >= rangee + dy) & (xx <= colonne + dx))] = (*CRETE[0], 255)
        ici = posee & (ancienne | (im[..., 3] == 0) | (direction in VISAGE))
        if direction in VISAGE:   # l'œil du classique, où celui de Dark Bowser ne le couvre pas
            oeil = des_couleurs(sortie, poing.OEIL) & ~ici
            sortie[oeil] = np.where((sum(cotes(sortie[..., 3] == 0)) > 0)[oeil][:, None], (0, 0, 0, 0), (*NOIR, 255))
        sortie[ici] = crete[ici]
        sortie[contour & elargir(crin, 2) & ~ancienne & ~ici] = (*NOIR, 255)
        vide = sortie[..., 3] == 0
        for tache in taches(vide, coins=False)[1:]:
            if len(tache) <= TROU:
                sortie[tuple(np.array(tache).T)] = (*NOIR, 255)
        for y in np.nonzero((ancienne & vide).any(1))[0]:   # une fente entre la carapace et la crête, que la crinière couvrait
            bords = np.nonzero(~vide[y])[0]
            for a, b in zip(bords, bords[1:]):
                if 1 < b - a <= FENTE + 1 and b <= colonne + dx and ancienne[y, a + 1:b].all() and direction != "h":
                    sortie[y, a + 1:b] = (*NOIR, 255)
        return sortie

    def peindre(self, im, direction, tete):
        """Une image du classique, dans cette direction, aux couleurs de Dark Bowser, avec ce haut de tête (CONTOURS, ou « mi »)."""
        t = poing.demasquer(im, self.recolorer(im), direction == "bd")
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
            t = self.coiffer(im, t, direction, tete)
            if direction == "d":   # un point de bleu que le beige entoure : de la carapace, dans un pic que la crête couchée coupe ; du front, entre la corne et le museau
                front = int(np.nonzero(des_couleurs(im, recolorer.FRONT).any(0))[0].min())
                for tache in taches(des_couleurs(t, [*poing.BLEUS, (65, 98, 189), (98, 123, 197)]) & elargir(crin, PRES)):
                    m = poing.masque(tache, crin)
                    if len(tache) <= POINT and (elargir(m, 1) & des_couleurs(t, poing.BEIGES)).sum() >= 5:
                        t[m, :3] = PIC if tache[0][1] < front else NOIR
        # les jambes, comme dans le coup de poing ; mais la mâchoire descend jusqu'à elles, et un point beige y reste beige
        return np.where(pic[..., None], t, poing.eclaircir(im, t))

    def pose(self, direction, k, tete=None):
        """La pose k du souffle, peinte, avec ce haut de tête, sinon celui de la direction ; l'image du classique ; et sa place."""
        im, place = classique(direction, k)
        cle = SERIES[direction]["poses"][k][0], tete or direction
        if cle not in self.peintes:
            self.peintes[cle] = self.peindre(im, direction, cle[1])
        return self.peintes[cle], im, place


def tete(direction, n):
    """Le haut de la tête de l'image n (INSTANTS)."""
    return TETES.get(n, "leve") if direction == "d" else direction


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


def debout(direction):
    """09 sur ses jambes, de la pose debout à la pose debout, hors la face (de_face)."""
    if direction in MIROIR:
        return retourner(debout(MIROIR[direction]))
    au_repos = neutre(direction)
    return [au_repos] * AVANT + [(Image.fromarray(t), place) for t, _, place in (peintre().pose(direction, k, tete(direction, n)) for n, k in enumerate(INSTANTS[direction]))] + [au_repos]


# De face, sur ses jambes. Ses images de 09, (rangée, frame), aux mêmes instants ; la place du corps vient de 09 : debout, la tête est à la même hauteur au-dessus du
# corps que quand il flotte (g09, 1), et ses pieds SOL px sous le haut de cette image
FACE = [*(("g14a", k) for k in range(1, 14)), *[("g14b", 1), ("g14b", 2)] * 4, *(("g14c", k) for k in range(1, 5))]
SOL = 66
# Ses jambes, celles qu'il a quand il se pose (g20b) : la frame, à partir de combien de px de ses yeux à ses pieds, et le contour de la gauche, en px depuis son
# milieu et ses pieds ; la droite est son miroir
JAMBES = [(54, 7), (51, 8), (0, 10)]
JAMBE = [(-14, -23), (-6, -23), (-6, -15), (-4, -11), (-4, 0), (-21, 0), (-21, -11), (-17, -15), (-17, -19), (-14, -19)]
# Quand il se jette en avant, il plie les genoux : la pose du classique dont viennent alors ses jambes et ses flancs
PLIEES = {("g14a", 12): 15, ("g14a", 13): 16, ("g14b", 1): 16, ("g14b", 2): 17}
PEAU = [(98, 123, 197), (65, 98, 189), (49, 82, 156), (41, 65, 115), (24, 49, 82), (16, 24, 49)]
VENTRE = [(205, 189, 172), (180, 156, 139), (164, 131, 106), (139, 106, 82), (106, 82, 65), (90, 65, 57)]
LARGE = 12         # px de part et d'autre du milieu : le ventre, et la brume dessous
QUEUE = 3          # rangées qu'on en voit sous le ventre, au lieu de la brume


def yeux(im):
    """La rangée du milieu de ses yeux."""
    return np.nonzero(des_couleurs(im, poing.OEIL))[0].mean()


def sans_brume(im):
    """Une image de 09, de face, sans sa brume : sous le ventre, il n'en reste que le haut, sa queue, de plus en plus étroite, avec son trait. Un pixel vide autour."""
    im = np.pad(im, ((1, 1), (1, 1), (0, 0)))
    for goutte in taches(im[..., 3] > 0)[1:]:
        im[tuple(np.array(goutte).T)] = 0
    milieu = int(round(np.nonzero(des_couleurs(im, poing.OEIL))[1].mean()))
    pres = np.abs(np.arange(im.shape[1]) - milieu) <= LARGE
    bas = int(np.nonzero((des_couleurs(im, VENTRE) & pres).any(1))[0].max())
    gouttes = des_couleurs(im, PEAU[:2]) & pres   # les plus claires, qui touchent encore la brume
    gouttes[:bas - 1] = False
    im[gouttes] = 0
    large = pres
    for y in range(bas + 1, len(im)):
        plein = im[y, :, 3] > 0
        suite = np.zeros_like(plein)
        for sens in (1, -1):   # d'un seul tenant depuis le milieu, et pas plus large que la rangée d'au-dessus
            x = milieu
            while y <= bas + QUEUE and plein[x] and large[x]:
                suite[x], x = True, x + sens
        im[y, pres & ~suite] = 0
        large = suite
    vide = im[..., 3] == 0
    trait = vide & pres & (sum(cotes(~vide)) > 0)
    trait[:bas] = False
    im[trait] = (*NOIR, 255)
    return im


def jambes(im, rang, hauteur):
    """Ses jambes sous l'image de 09 rang, seules, et la place de ce coin."""
    if rang in PLIEES:
        peinte, c, place = peintre().pose("b", PLIEES[rang])
        m, sol = np.zeros(c.shape[:2], bool), int(np.nonzero(c[..., 3].any(1))[0].max())
        for tache in taches((c[..., 3] > 0) & ~des_couleurs(c, recolorer.CONTOUR), coins=False):
            ys, xs = np.array(tache).T
            if ys.max() >= sol - 4 and des_couleurs(c, recolorer.BRAS)[ys, xs].any():
                m[ys, xs] = True
        m |= elargir(m, 1) & des_couleurs(c, recolorer.CONTOUR)
        return Image.fromarray(np.where(m[..., None], peinte, 0)), place
    frame = next(k for h, k in JAMBES if hauteur >= h)
    j = poing.lire(recolorer.NEUF, "g20b", frame)
    ys, xs = np.nonzero(j[..., 3])
    x, y = (int(xs.min()) + int(xs.max()) + 1) // 2, int(ys.max())
    m = profil.dedans([(x + u, y + v) for u, v in JAMBE], j.shape[1::-1]) | profil.dedans([(x - u, y + v) for u, v in JAMBE], j.shape[1::-1])
    m &= ~des_couleurs(j, VENTRE)
    return Image.fromarray(np.where(m[..., None], j, 0)), (-x, -y - 1)


def de_face(image):
    """09 sur ses jambes, de face. image(nom, k) donne une image de 09, et sa place, depuis son milieu."""
    n, images = neutre("b"), []
    for nom, k in FACE:
        im, (x, y) = image(nom, k)
        x, y = x - 1, y - 1 - SOL
        corps = sans_brume(np.array(im))
        dessous, (u, v) = jambes(corps, (nom, k), -(yeux(corps) + y))
        x0, y0 = min(x, u), min(y, v)
        toile = Image.new("RGBA", (max(x + corps.shape[1], u + dessous.width) - x0, max(y + corps.shape[0], v + dessous.height) - y0), (0, 0, 0, 0))
        toile.alpha_composite(dessous, (u - x0, v - y0))
        toile.alpha_composite(Image.fromarray(corps), (x - x0, y - y0))
        t = np.pad(np.array(toile), ((1, 1), (1, 1), (0, 0)))
        t[(t[..., 3] == 0) & (sum(cotes(des_couleurs(t, PEAU))) > 0)] = (*NOIR, 255)   # le haut d'une cuisse, entre le bras et la gueule
        for tache in taches(t[..., 3] == 0, coins=False)[1:]:
            if len(tache) <= POINT:
                t[tuple(np.array(tache).T)] = (*NOIR, 255)
        images.append((Image.fromarray(t), (x0 - 1, y0 - 1)))
    return [n] * AVANT + images + [n] * (len(INSTANTS["bd"]) + 1 - len(images))


# En flottant, ailleurs que de face : les mêmes images, sans jambes ni queue, sur la pointe de brume de 01. Chez le classique, un trait ferme chaque jambe, la
# queue et chaque main : une tache de couleur qui descend jusqu'aux pieds, à PRES px près, est d'une jambe ou de la queue ; de dos, une tache sous la carapace.
# Par direction et numéro de pose, en px de l'image du classique : des points d'une main qui descend aussi bas, et reste ; de la queue, qui n'y descend pas ; et où
# le trait qui les sépare du reste est ouvert, une ligne qui le ferme
PRES = 8
MAINS = {("bd", 5): [(15, 50)], ("bd", 6): [(15, 48)], **{("bd", k): [(20, 43)] for k in (15, 16)}, **{("bd", k): [(18, 43), (58, 37), (33, 43)] for k in (17, 18)},
         ("bd", 23): [(18, 43), (56, 37)], ("bd", 24): [(18, 43)], ("bd", 25): [(18, 50), (50, 47)], ("bd", 26): [(15, 50)], ("bd", 27): [(15, 47)],
         ("d", 4): [(31, 46)], ("d", 16): [(32, 42)], ("d", 17): [(32, 42)], ("d", 23): [(30, 45)]}
QUEUES = {("d", 15): [(10, 45)], ("d", 16): [(8, 38)], ("d", 17): [(8, 38)], ("d", 22): [(8, 41)], ("d", 23): [(10, 46)]}
FERME = {("bd", 5): [[(27, 51), (33, 50), (37, 47), (41, 42)]], ("bd", 27): [[(27, 49), (33, 49), (37, 46), (41, 41)]], ("bd", 17): [[(26, 48), (41, 48)]]}
SAUTE = {("d", 24): 25}   # une image créée de la planche 11, où la main, la jambe et la queue n'ont plus de trait entre elles : la suivante à sa place
SEPARE = [(0, 0, 0), (74, 74, 74), (65, 32, 0)]   # ce qui ferme une tache ; et de trois quarts, le brun entre le ventre et la cuisse
ENTRE = (115, 65, 0)
QUEUE_BD = 10      # de trois quarts face, les colonnes de gauche où sa queue dépasse, sous les pics
MIETTE = 12        # pixels
# De combien de px la brume penche à sa douzième rangée, vers la droite, image par image : il se cabre, elle va devant ; il se jette en avant, elle reste derrière
PENCHE = [0, 0, 1, 1, 2, 2, 2, 2, 1, 0, -2, -4, -6, *[-7, -6] * 4, -5, -3, -1, 0, 0, 0]
# De profil, penché en avant, sa main couvrirait la brume, qui disparaissait au retour : à partir de cette pose, de combien de px elle recule, sous la carapace
PENCHEE, RECULE = 14, 8
ETIRE = 1.3        # de dos, il se jette vers le haut : combien de fois elle est plus longue


def tracer(m, ligne):
    """Dans le masque m, cette ligne brisée."""
    for (a, b), (c, d) in zip(ligne, ligne[1:]):
        n = max(abs(c - a), abs(d - b))
        for i in range(n + 1):
            m[round(b + (d - b) * i / n) + BORD, round(a + (c - a) * i / n) + BORD] = True


def sans_jambes(direction, k, tete=None):
    """La pose k, peinte, avec ce haut de tête, sans ses jambes ni sa queue, son trait refermé ; et sa place."""
    t, im, place = peintre().pose(direction, k, tete)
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


def en_vol(direction, k, fantome, penche, tete=None):
    """La pose k, avec ce haut de tête, en flottant, sur la pointe de brume de fantome, une frame de g01 vue de dos ; et sa place."""
    t, place = sans_jambes(direction, k, tete)
    if direction[0] == "h":
        etire = 1 + (ETIRE - 1) * min(1, max(0, -penche) / 6)
        brume = dos.brume(np.pad(dos.lire(fantome), ((0, BORD), (BORD, BORD), (0, 0))), 0 if direction == "h" else penche, etire)
        return dos.poser(t, brume, dos.carapace(t)[1]), place
    ys, xs = np.nonzero(des_couleurs(t, VENTRE))
    if direction == "bd":
        ici = (xs >= BORD + 24) & (xs <= BORD + 36)
        bas = int(ys[ici].max())
        x = int(round(xs[ici & (ys >= bas - 2)].mean()))
        gauche, droite, pointe = (x - 14, bas - 2), (x + 7, bas - 3), (x - 3, bas + 4)
    else:
        rebord = des_couleurs(t, dos.REBORD)
        rebord[:, BORD + 24:] = False
        v, u = (int(q) for q in max(np.argwhere(rebord).tolist(), key=lambda p: (p[0], p[1])))
        ici = (xs >= BORD + 34) & (xs <= BORD + 45) & (ys > v - 12)
        bas = int(ys[ici].max())
        x = int(round(xs[ici & (ys >= bas - 1)].mean()))
        recule = RECULE if k >= PENCHEE else 0
        gauche, droite, pointe = (u + 1 - recule, v - 4), (x - 1, bas - 4), ((u + x) // 2 - recule, max(v, bas) + 3)
    dedans = lambda p: (p[0] - BORD, p[1] - BORD)
    coupe = [(0, 999), (99, 999)], dedans(gauche), dedans(droite), dedans(pointe)
    return Image.fromarray(profil.flotter(t, None, k, BORD, fantome, penche, coupe=coupe)), place


def flottant(direction, fantomes):
    """09 en flottant, hors la face et la pose neutre ; fantomes, les quatre frames de g01 vues de dos dans cette direction, ou de dos."""
    if direction in MIROIR:
        return retourner(flottant(MIROIR[direction], fantomes))
    return [en_vol(direction, SAUTE.get((direction, k), k), fantomes[n % 4], PENCHE[n], tete(direction, n)) for n, k in enumerate(INSTANTS[direction])]
