# Un essai (T-0065, D-0102, D-0112) : une action du Bowser classique, la planche 11, aux couleurs de Dark Bowser, la
# planche 9, pour voir ce que donnerait une frame créée ainsi. Rien n'en entre dans assets/.
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames9>
#   node outils/extraire-planche.js sources/apercus/bowser-overworld/possibilites.json <frames11>
#   python3 sources/apercus/dark-bowser/recolorer.py <frames9> <frames11> <sortie>
# Les couleurs ne sont pas choisies à la main : debout, dans les huit directions, et dans le coup de poing de dos, les deux
# Bowser ont le même dessin (J-2026-12-09-C). Superposées, ces frames disent quelle couleur de l'un devient laquelle de
# l'autre, selon ses deux voisines les plus présentes autour : l'ombre de la peau et celle des cornes ont la même couleur sur
# la planche 11, pas sur la 9. La tête n'est pas recolorée : c'est celle de Dark Bowser debout dans la même direction, qui suit
# celle du classique image par image (D-0141) ; de dos, où l'on ne voit pas son visage, sa crinière seulement. La marche de
# dos, que Dark Bowser a aussi, n'apprend rien au script : elle dit ce que vaut l'essai (mesure).
import os, sys
from collections import Counter, defaultdict
import numpy as np
from PIL import Image, ImageDraw
from cases import CASE, ENCRE, F, FB, FOND, HUIT, gif
from pixels import cotes, decaler, des_couleurs, elargir, taches

NEUF, ONZE, OUT = sys.argv[1:4]
ROUGES = [(246, 49, 0), (197, 41, 0), (131, 24, 0)]   # la crinière de la planche 11
# Le coup de poing de dos, que les deux planches ont, image pour image : ses piques et ses semelles s'y voient sous d'autres angles.
POING = [("g24b", "b016_25", 8), ("g24c", "b016_33", 2), ("g24d", "b016_41", 5)]
HAUT = 24    # px ajoutés au-dessus de chaque frame, pour la crinière
AUTOUR = 2   # px : les voisins d'un pixel qui disent où il est
ECLAT = 60   # rouge, vert et bleu en plus, en tout : un pixel plus clair que ses voisins
ASSEZ = 6    # pixels vus avec cette voisine, au moins, pour la croire


def lire(dossier, nom, i):
    """La frame i d'une rangée, HAUT lignes vides au-dessus et 8 px autour."""
    im = np.array(Image.open(os.path.join(dossier, nom, f"{i}.png")).convert("RGBA"))
    im[im[..., 3] == 0] = 0
    return np.pad(im, ((HAUT, 8), (8, 8), (0, 0)))


def caler(a, b, portee=12):
    """Le décalage (dx, dy) du masque b qui recouvre le plus le masque a."""
    return max(((dx, dy) for dy in range(-portee, portee + 1) for dx in range(-portee, portee + 1)),
               key=lambda d: (int((a & decaler(b, *d)).sum()), -abs(d[0]) - abs(d[1])))


def meme_toile(a, b):
    """a et b sur une toile de même taille, posés en bas au milieu."""
    h, l = max(a.shape[0], b.shape[0]), max(a.shape[1], b.shape[1])
    return [np.pad(m, ((h - m.shape[0], 0), ((l - m.shape[1]) // 2, l - m.shape[1] - (l - m.shape[1]) // 2), (0, 0))) for m in (a, b)]


def paire(neuf, onze):
    """Une frame de Dark Bowser et la même du classique, calées l'une sur l'autre."""
    a, b = meme_toile(neuf, onze)
    return a, decaler(b, *caler(a[..., 3] > 0, b[..., 3] > 0))


def cles(im):
    """Pour chaque pixel plein : (y, x), sa couleur, et les deux couleurs les plus présentes autour de lui, hors la sienne et le noir."""
    ys, xs = np.nonzero(im[..., 3])
    for y, x in zip(ys.tolist(), xs.tolist()):
        c = tuple(im[y, x, :3].tolist())
        autour = im[max(0, y - AUTOUR):y + AUTOUR + 1, max(0, x - AUTOUR):x + AUTOUR + 1].reshape(-1, 4).tolist()
        voisins = Counter(tuple(q[:3]) for q in autour if q[3] and tuple(q[:3]) not in (c, (0, 0, 0)))
        yield (y, x), c, tuple(v for v, _ in sorted(voisins.items(), key=lambda v: (-v[1], v[0]))[:2])


def table(paires):
    """Les couleurs apprises des paires de frames : par couleur, par couleur et voisine, et par couleur et ses deux voisines."""
    votes = defaultdict(Counter)
    for a, b in paires:
        for (y, x), c, v in cles(b):
            if a[y, x, 3]:
                q = tuple(a[y, x, :3].tolist())
                for cle in (c, (c, v[:1]), (c, v)):
                    votes[cle][q] += 1
    return votes


def recolorer(im, votes):
    sortie = im.copy()
    for (y, x), c, v in cles(im):
        choix = next((votes[cle] for cle in ((c, v), (c, v[:1])) if sum(votes.get(cle, Counter()).values()) >= ASSEZ), votes.get(c))
        if choix:
            sortie[y, x, :3] = choix.most_common(1)[0][0]
    return eteindre(im, sortie)


def eteindre(im, sortie):
    """Un pixel seul, plus clair que ses voisins qui ont chez le classique la même couleur que lui, prend la leur : au bord du
    ventre, un point presque blanc s'allumait sur une image (D-0146)."""
    s = sortie.copy()
    for y, x in zip(*np.nonzero(im[..., 3])):
        meme = np.all(im[y - 1:y + 2, x - 1:x + 2] == im[y, x], -1)
        meme[1, 1] = False
        voisins = Counter(map(tuple, sortie[y - 1:y + 2, x - 1:x + 2][meme][:, :3].tolist()))
        if voisins:
            q, n = voisins.most_common(1)[0]
            if n > 1 and tuple(sortie[y, x, :3].tolist()) not in voisins and int(sortie[y, x, :3].sum()) > sum(q) + ECLAT:
                s[y, x, :3] = q
    return s


def rouge(im):
    return (im[..., 3] > 0) & np.any([np.all(im[..., :3] == r, axis=-1) for r in ROUGES], axis=0)


def libre(im):
    """Où la crinière noire peut se poser : le vide, le rouge de l'autre, et le contour noir qui touche ce rouge."""
    r = rouge(im)
    pres = np.any([decaler(r, i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)], axis=0)
    return (im[..., 3] == 0) | r | (pres & np.all(im[..., :3] == 0, axis=-1))


def criniere(a, b):
    """La crinière de Dark Bowser debout (a), là où le classique calé dessus (b) la laisse se poser ; le rouge de b ; et a."""
    m = (a[..., 3] > 0) & libre(b)
    piece = np.zeros_like(a)
    for y, x in taches(m)[0]:
        piece[y, x] = a[y, x]
    return piece, rouge(b), a


# La tête de Dark Bowser debout (g23), son contour en pixels de la frame, dans les directions où l'on voit son visage : le
# museau, la gueule et ses dents, les yeux, les cornes, la crinière (D-0141 : « dents mal faites et yeux mal coloriés, tu as
# pourtant des versions de la tête originale dans toutes les directions »).
TETES = {
    "d": [(39, 8), (39, 17), (41, 18), (41, 22), (42, 31), (44, 35), (46, 38), (47, 44), (48, 49), (50, 50), (64, 50), (71, 40), (71, 27),
          (64, 27), (61, 20), (56, 9), (51, 2), (49, 2), (44, 4)],
    # sous le menton, le bracelet du bras du fond, noir comme le contour, n'en est pas
    "bd": [(38, 8), (38, 16), (36, 16), (34, 20), (34, 31), (34, 34), (37, 39), (40, 43), (42, 46), (44, 47), (50, 47), (51, 46), (55, 46), (56, 45),
           (57, 44), (58, 43), (58, 41), (64, 38), (64, 30), (60, 25), (58, 13), (53, 13), (52, 17), (50, 11), (46, 1), (43, 3)],
    "b": [(35, 6), (31, 18), (28, 19), (27, 18), (23, 18), (22, 24), (24, 29), (20, 31), (20, 39), (23, 41), (25, 51), (46, 51), (48, 41), (51, 39),
          (51, 31), (47, 29), (49, 24), (48, 18), (43, 18), (42, 19), (39, 18), (36, 6)],
}
# Les couleurs du classique qui ne sont que sur sa tête, debout comme en marche : le vert vif du front, la gueule ; et celles
# de ses bras et de ses mains, qui passent devant elle.
FRONT = [(24, 106, 0), (74, 172, 0), (57, 139, 0), (0, 65, 0)]
BRAS = [(255, 230, 8), (246, 180, 8), (213, 139, 0)]
OMBRES = [(156, 98, 16), (115, 65, 0)]   # le bord de la main, que la gueule a aussi : c'est la main où il touche une des siennes
# celles du corps, que la tête en partant ne doit pas emporter : les bras, le ventre, la carapace, les bracelets
CORPS = BRAS + [OMBRES[0], (205, 148, 57), (74, 74, 74), (98, 123, 131), (148, 164, 172), (205, 213, 213), (24, 148, 65), (8, 106, 32), (8, 131, 49)]
TRAIT_VENTRE = (65, 32, 0)     # le trait brun qui sépare le ventre des jambes
NOIR = (41, 41, 41)            # le trait de Dark Bowser
SOMBRES = [NOIR, (32, 32, 32), (49, 49, 49), (74, 74, 74)]   # et ses nuances
VENTRE = [(139, 106, 82), (180, 156, 139), (106, 82, 65), (164, 131, 106)]   # le ventre de Dark Bowser : son ombre, sa peau, ses raies
RAIES = 3                      # px d'une raie du ventre à l'autre
CONTOUR = [(0, 0, 0), (74, 74, 74)]   # le contour du classique, et son gris vers le dehors
MENTON = 5
GUEULE = 6                     # px du bas du menton à la gueule, de trois quarts : la hauteur de la mâchoire
AVANT_BRAS = (49, 82, 156, 255)   # le bras du fond, sous la mâchoire : le bleu de l'ombre de ses bras, celui de son poing
JOUE = 12                      # px, la hauteur de la mâchoire sous la joue, de trois quarts
OMBRE_BRAS = (41, 65, 115, 255)   # et l'ombre de celui-ci
GRIS_HAUT = 3                  # px au-dessus du bas du menton : là où l'avant-bras commence
POIGNET = 5                    # px sous le menton : ce qu'on voit de l'avant-bras entre le ventre et le poing levé
DEDANS = 0.8                   # la part d'une tache de couleur dans la tête debout, au moins, pour qu'elle soit de la tête
BOUT = 12                      # pixels : un bout de main plus petit que ça, sous le menton, ne se lit pas comme une main
DEVANT = 12                    # pixels du bras sur la tête, au moins, pour qu'il passe devant


def tete(direction, a, b):
    """La tête de Dark Bowser debout (a), celle du classique calé dessus (b), chacune seule sur sa toile, et Dark Bowser."""
    ligne = Image.new("L", (a.shape[1], a.shape[0]), 0)
    # le contour est en pixels de la frame de 72 px de large, posée en bas au milieu de la toile
    x0, y0 = (a.shape[1] - 72) // 2, a.shape[0] - 78 - 8
    ImageDraw.Draw(ligne).polygon([(x + x0, y + y0) for x, y in TETES[direction]], fill=255, outline=255)
    dedans = np.asarray(ligne) > 0
    return cerner(np.where(dedans[..., None], a, 0), a, direction), np.where((dedans & (b[..., 3] > 0))[..., None], b, 0), a


def cerner(seule, a, direction):
    """La tête seule, son trait refermé (D-0154) : le contour relevé en laissait des pixels de côté, et la mâchoire se fondait dans le corps.
    Il a tous ceux de Dark Bowser debout (a) ; de trois quarts, il est aussi large sous la joue, deux px, que debout ; et un gris qui ne
    touche pas le vide, un clou du bracelet d'à côté, y est noir."""
    traits = des_couleurs(a, SOMBRES)
    seule = seule.copy()
    posee = seule[..., 3] > 0
    chair = posee & ~traits
    trait = traits & ~posee & (sum(cotes(chair)) > 0)
    if direction == "bd":
        trait |= posee & des_couleurs(seule, [CONTOUR[1]]) & (sum(cotes(a[..., 3] == 0)) == 0) & bas_de(posee, GUEULE)
        bas = np.nonzero(posee.any(1))[0].max()
        for y in range(bas - JOUE, bas):
            joue = int(np.nonzero(chair[y] & (seule[y, :, 0] > seule[y, :, 2]))[0].min())   # beige, et non un bleu du corps
            trait[y, joue - 2:joue] = True
    seule[trait] = (*NOIR, 255)
    return seule


def bas_de(m, n):
    """Les n dernières rangées du masque m."""
    zone = np.zeros_like(m)
    bas = np.nonzero(m.any(1))[0].max()
    zone[bas - n + 1:bas + 1] = True
    return zone


def suivre(im, visage, portee=14):
    """Le déplacement qui pose le visage du classique debout sur celui de la frame im : le plus de pixels de même couleur."""
    pleins = (visage[..., 3] > 0) & np.any(visage[..., :3] > 0, -1) & ~des_couleurs(visage, BRAS)
    ys, xs = np.nonzero(pleins)
    c = visage[ys, xs, :3]
    H, L = im.shape[:2]

    def pareils(dx, dy):
        y, x = np.clip(ys + dy, 0, H - 1), np.clip(xs + dx, 0, L - 1)
        return int((np.all(im[y, x, :3] == c, -1) & (im[y, x, 3] > 0)).sum())

    dx, dy = max(((dx, dy) for dy in range(-portee, portee + 1) for dx in range(-portee, portee + 1)),
                 key=lambda d: (pareils(*d), -abs(d[0]) - abs(d[1])))
    return dx, dy, pareils(dx, dy) / len(ys)


def noir(im):
    return (im[..., 3] > 0) & np.all(im[..., :3] == 0, -1)


def tenant(m, graines):
    """Ce qui, dans le masque m, tient aux graines, de voisin en voisin."""
    pris = m & graines
    while True:
        suite = m & (pris | (sum(cotes(pris)) > 0))
        if suite.sum() == pris.sum():
            return pris
        pris = suite


def vieux_menton(posee, contour):
    """De face, ce qui dépasse de la gueule du classique sous le nouveau menton, jusqu'à son trait, à MENTON pixels au plus :
    elle descend plus bas en marchant, et son trait resterait sur le ventre, comme un second menton."""
    m = np.zeros_like(posee)
    bas = np.nonzero(posee.any(1))[0].max()
    for x in np.nonzero(posee[bas - 1:bas + 1].any(0))[0]:
        traits = np.nonzero(contour[bas + 1:bas + 1 + MENTON, x])[0]
        if len(traits):
            m[bas + 1:bas + 2 + traits.max(), x] = True
    return m


def rayer(sortie, posee, vus):
    """De face, le ventre que la gueule du classique cachait, sous le nouveau menton : ses raies, une toutes les trois rangées,
    suivent celles que l'image a plus bas, et non celles de debout, dont une se montrait puis s'effaçait (D-0146) ; ses deux
    premières rangées sont dans l'ombre du menton, comme debout."""
    ventre = des_couleurs(sortie, VENTRE)
    bas = np.nonzero(posee.any(1))[0].max()
    for y in range(bas + MENTON + RAIES, bas - RAIES, -1):
        suit = vus[y] & ventre[y] & ventre[y + RAIES]
        sortie[y, suit] = sortie[y + RAIES, suit]
    ombre = ventre[bas + 1] & vus[bas + 1]   # la première est déjà dans le tracé de la tête
    sortie[bas + 1, ombre, :3] = VENTRE[0]


def vieille_tete(im, visage):
    """De trois quarts, la tête du classique : ses taches de couleur, fermées par le noir et par le jaune des bras, celles qui
    sont pour l'essentiel dans sa tête debout, plus basse d'un ou deux pixels en marchant."""
    fermee = (im[..., 3] > 0) & ~des_couleurs(im, CONTOUR + BRAS)
    dedans = elargir(visage[..., 3] > 0, 2)
    chair = np.zeros_like(dedans)
    for tache in taches(fermee, coins=False):
        ys, xs = np.array(tache).T
        if dedans[ys, xs].mean() >= DEDANS:
            chair[ys, xs] = True
    return chair


def bleuir(im, sortie, votes):
    """L'ombre des bras et des jambes a la couleur de celle du ventre : loin de lui, elle est bleue, pas beige."""
    fermee = (im[..., 3] > 0) & ~des_couleurs(im, CONTOUR + [TRAIT_VENTRE])
    for tache in taches(fermee, coins=False):
        ys, xs = np.array(tache).T
        seule = np.zeros_like(fermee)
        seule[ys, xs] = True
        if (seule & des_couleurs(im, OMBRES)).sum() and not (seule & ~des_couleurs(im, BRAS + OMBRES)).any():
            for c in OMBRES:
                bleu = next(q for q, _ in votes[c].most_common() if q[2] > q[0])
                sortie[seule & des_couleurs(im, [c]), :3] = bleu


def boucher(sortie, trou, tete, portee=8):
    """Remplit trou, chaque pixel de la couleur du plus proche qui n'est ni de lui ni de la tête : le corps y avance, ou le
    vide."""
    ys, xs = np.nonzero(~trou & ~tete)
    for y, x in zip(*np.nonzero(trou)):
        pres = (np.abs(ys - y) <= portee) & (np.abs(xs - x) <= portee)
        k = ((ys[pres] - y) ** 2 + (xs[pres] - x) ** 2).argmin()
        sortie[y, x] = sortie[ys[pres][k], xs[pres][k]]


def degager(im, sortie, posee, visage):
    """De trois quarts, rien autour de la mâchoire que le corps (« des pixels débordent encore un peu », D-0144) : l'ancienne,
    qui descend plus bas, laisse la place à ce que l'image a à côté, et non au bras de debout, qui bouge ; un bout de la main
    du fond trop petit pour en être une s'en va, sauf celui qui est entre le ventre et cette main, l'avant-bras dans l'ombre,
    noir : sans lui, le fond clair passait en trait blanc sous la mâchoire (D-0146) ; à droite, son bracelet et son avant-bras, noirs comme le trait de la
    mâchoire, aussi : il reste la main, avec le sien, et ce qui est sous le menton."""
    noirs = des_couleurs(im, CONTOUR)
    chair = vieille_tete(im, visage)
    corps = (im[..., 3] > 0) & ~noirs & ~chair & ~posee
    bas = np.nonzero(posee.any(1))[0].max()
    machoire = posee[bas - GUEULE:bas + 1]
    milieu = np.nonzero(machoire[0])[0].mean() - 2
    mains, bouts = np.zeros_like(posee), np.zeros_like(posee)   # celles du fond, à droite du milieu du menton
    for tache in taches(des_couleurs(im, BRAS + OMBRES) & corps, coins=False):
        ys, xs = np.array(tache).T
        if xs.min() >= milieu and ys.min() <= bas + MENTON:
            (mains if len(tache) >= BOUT else bouts)[ys, xs] = True
    corps &= ~bouts
    # entre le ventre et la main, une main à droite de chacune de ses rangées
    ombre = bouts & (np.cumsum(mains[:, ::-1], 1)[:, ::-1] > 0)
    bouts &= ~ombre
    sortie[ombre] = AVANT_BRAS
    # l'ancienne tête et son trait, hors le bracelet, entre elle et la main
    trou = (chair | (noirs & elargir(chair, 1) & ~elargir(mains, 3))) & ~posee
    trou[:bas - 2 * GUEULE] = False
    boucher(sortie, trou, posee)
    vides = bouts | (noirs & elargir(bouts, 4) & ~elargir(corps, 1))
    large = bas - GUEULE + int(np.argmax([np.nonzero(r)[0].max(initial=0) for r in machoire]))   # la rangée la plus large du menton
    for y in range(bas - 2 * GUEULE, bas + 1):
        droite = np.nonzero(posee[min(y, large)])[0].max()
        vides[y, droite + 1:] |= ~elargir(mains, 1)[y, droite + 1:]
    sortie[vides & ~posee] = 0
    # une fente d'un ou deux pixels entre le menton et ce qu'il a dessous se referme en noir
    for x in np.nonzero(machoire.any(0))[0]:
        dessous = np.nonzero(posee[:, x])[0].max() + 1
        plein = np.nonzero(sortie[dessous:dessous + 3, x, 3])[0]
        if len(plein) and x <= np.nonzero(posee[large])[0].max():
            sortie[dessous:dessous + plein[0], x] = (*NOIR, 255)
    return corps & ~mains, mains


def rattacher(im, sortie, posee, corps, mains):
    """De trois quarts, sous la mâchoire, l'avant-bras du fond, entre le corps et la main : bleu comme elle, avec un trait d'un pixel, et pas
    plus à droite que le menton. Il avait gardé le noir et les clous gris du bracelet du classique, puis un bleu presque gris, et dépassait
    de la mâchoire (D-0148, D-0151) ; quand le poing se lève, il pendait entre le ventre et lui en un bout sombre, là où le fond passait en
    blanc avant (D-0146, D-0154) : il va maintenant d'un bord à l'autre, sur POIGNET rangées, fermées par son trait."""
    bas = np.nonzero(posee.any(1))[0].max()
    menton, machoire = np.nonzero(posee[bas])[0], np.nonzero(posee[bas - GUEULE:bas + 1].any(0))[0]
    droite, sous = int(machoire.max()), np.zeros_like(posee)
    sous[bas - GRIS_HAUT:bas + POIGNET + 1, int(menton.min()):] = True
    if mains.any():
        corps = corps | des_couleurs(sortie, VENTRE) | des_couleurs(im, [TRAIT_VENTRE])
        haut, tour = int(np.nonzero(mains.any(1))[0].min()), elargir(mains, 1)
        for y in range(bas - GRIS_HAUT, bas + 2 * POIGNET):
            main = int(np.nonzero(mains[y])[0].min()) if mains[y].any() else droite + 1
            entre = np.zeros(posee.shape[1], bool)
            entre[max(menton.min(), np.nonzero(corps[y, :main])[0].max(initial=0) + 1):main - 1] = True
            entre &= ~posee[y]
            if y < haut - 1:   # au-dessus du poing : l'avant-bras, jusqu'au bord du menton ; rien, si le poing le touche
                visible = haut - 1 > bas
                bord = droite if visible else int(np.nonzero(posee[y])[0].max())
                sortie[y, bord + 1:][~tour[y, bord + 1:]] = 0
                if visible:
                    sortie[y, entre] = AVANT_BRAS
                    sortie[y, droite] = (*NOIR, 255)
            elif mains[y].any() and y <= bas + POIGNET:
                sortie[y, entre] = AVANT_BRAS if y < bas + POIGNET else (*NOIR, 255)
                if not posee[y, main - 1]:
                    sortie[y, main - 1] = (*NOIR, 255)
            elif mains[y].any() and sortie[y, entre, 3].all() and entre.sum() > 1:   # plus bas, le trait de la jambe et celui du poing, sans plus
                x = int(np.nonzero(entre)[0].min())
                sortie[y, x:main - 2] = sortie[y, x - 1]
    else:   # le bras est caché : du trait de la jambe, sous le menton, il ne reste qu'un pixel
        for y in range(bas + 1, bas + POIGNET + 1):
            dernier = int(np.nonzero(sortie[y, :droite + 1, 3])[0].max())
            clairs = np.nonzero(~des_couleurs(sortie[y:y + 1, :dernier], SOMBRES)[0] & (sortie[y, :dernier, 2] > sortie[y, :dernier, 0]))[0]
            sortie[y, int(clairs.max()) + 1:dernier] = AVANT_BRAS
    noircir(sortie, posee, sous)


def noircir(sortie, posee, sous):
    """Dans la zone sous, sous la mâchoire, plus de gris : ce sont des clous de bracelet dans l'ombre, qui s'y lisent comme des bouts qui en
    dépassent (D-0148, D-0154) ; un coin du trait, contre le vide, adouci en gris, reste."""
    coin = sum(cotes(sortie[..., 3] == 0)) >= 2
    sortie[sous & ~posee & ~coin & des_couleurs(sortie, [CONTOUR[1]])] = (*NOIR, 255)


def bleuir_restes(im, sortie, posee):
    """Sous la mâchoire, un bout de bras ou de jambe pris pour du ventre, beige, retrouve son bleu."""
    beiges = des_couleurs(sortie, VENTRE) & ~posee
    beiges[:np.nonzero(posee.any(1))[0].max()] = False
    for tache in taches(beiges, coins=False)[1:]:
        ys, xs = np.array(tache).T
        if len(tache) <= BOUT and des_couleurs(im, BRAS + OMBRES)[ys, xs].all():
            for y, x in tache:
                sortie[y, x] = AVANT_BRAS if im[y, x, 0] > 200 else OMBRE_BRAS


def creer(im, votes, piece, rouge_debout, debout, tetes=None, direction=None):
    """La frame du classique aux couleurs de Dark Bowser. Sa crinière noire (piece) se pose où était la rouge, dont rien ne
    reste autour : la sienne est plus fine. Avec tetes, celle de Dark Bowser et celle du classique debout, c'est toute la tête
    qui se pose, à la place de l'autre ; le bras et la main qui passent devant repassent devant."""
    im, piece = meme_toile(im, piece)
    sortie = recolorer(im, votes)
    contour = des_couleurs(im, CONTOUR)
    if tetes is None:
        _, seule = meme_toile(im, np.repeat(rouge_debout[..., None], 4, 2).astype(np.uint8))
        pose = caler(rouge(im), seule[..., 3] > 0)
        piece, debout = decaler(piece, *pose), decaler(meme_toile(im, debout)[1], *pose)
        ou = (piece[..., 3] > 0) & libre(im)
        # l'ancienne crinière, et son trait où il ne borde rien d'autre : à sa place, Dark Bowser debout, ou rien ; de sa pique, au
        # pied de la crête, le noir seulement : la carapace pivote en marchant, et la pique n'y est plus
        reste = (im[..., 3] > 0) & ~contour & ~rouge(im)
        trait = contour & elargir(rouge(im), 2)
        ancienne = rouge(im) | (trait & (sum(cotes(reste)) == 0))
        sortie[ancienne] = debout[ancienne]
        sortie[ancienne & (sortie[..., 3] > 0) & (sortie[..., 0] > sortie[..., 2].astype(int) + 5), :3] = NOIR
        sortie[ou] = piece[ou]
        # un bout de ce trait qui ne tient plus que d'un côté, ou de rien, s'en va aussi, pixel par pixel
        while (seul := trait & ~ou & (sortie[..., 3] > 0) & (sum(cotes(sortie[..., 3] > 0)) <= 1)).any():
            sortie[seul] = 0
        return sortie
    (_, neuve), (_, visage), (_, debout) = (meme_toile(im, t) for t in tetes)
    dx, dy, _ = suivre(im, visage)
    neuve, visage, debout = (decaler(t, dx, dy) for t in (neuve, visage, debout))
    posee = neuve[..., 3] > 0
    # le bras et la main qui passent devant la tête
    devant = posee & des_couleurs(im, BRAS)
    devant |= posee & des_couleurs(im, OMBRES) & elargir(devant, 1)
    devant = posee & (devant | (noir(im) & elargir(devant, 1))) if devant.sum() > DEVANT else np.zeros_like(posee)
    # ce que l'ancienne tête laisse voir autour de la nouvelle : sa crinière rouge, et sa gueule, qui s'ouvre en marchant ; ce
    # qui y tient par la couleur, à cinq pixels au plus de sa pose debout, et le contour noir qui ne borde plus rien
    chair = (im[..., 3] > 0) & ~noir(im) & ~des_couleurs(im, CORPS) & elargir(visage[..., 3] > 0, 5)
    ancienne = rouge(im) | tenant(chair, des_couleurs(im, FRONT) & (visage[..., 3] > 0))
    # le corps qu'on voit encore, la nouvelle tête posée : un trait qui ne borde que l'ancienne, même contre elle, s'en va
    reste = (im[..., 3] > 0) & ~contour & ~ancienne & (~posee | devant)
    ancienne |= contour & elargir(ancienne, 2) & ~elargir(reste, 1)
    if direction == "b":
        ancienne |= vieux_menton(posee, contour) & (debout[..., 3] > 0)
    ancienne &= ~posee | devant
    # à sa place, le corps de Dark Bowser debout, ou rien
    sortie[ancienne] = debout[ancienne]
    if direction == "b":
        rayer(sortie, posee, ancienne)
    if direction == "bd":
        bleuir(im, sortie, votes)
        bras = degager(im, sortie, posee, visage)
    sortie[posee & ~devant] = neuve[posee & ~devant]
    if direction == "d":
        sous = elargir(bas_de(posee, GUEULE), POIGNET)
        sous[:np.nonzero(posee.any(1))[0].max() - GRIS_HAUT] = False
        noircir(sortie, posee, sous)
    if direction == "bd":
        rattacher(im, sortie, posee, *bras)
        bleuir_restes(im, sortie, posee)
    # un trou d'un seul pixel entre deux traits, comme entre le poing et la patte de trois quarts, passe en point blanc
    vide = sortie[..., 3] == 0
    sortie[vide & (sum(cotes(vide)) == 0)] = (*NOIR, 255)
    return sortie


def mesure(faite, vraie):
    """La part des pixels de la vraie frame que la frame créée redit : le même dessin, et la même couleur."""
    a, b = paire(vraie, faite)
    plein, commun = (a[..., 3] > 0) | (b[..., 3] > 0), (a[..., 3] > 0) & (b[..., 3] > 0)
    return commun.sum() / plein.sum(), np.all(a == b, axis=-1)[commun].sum() / plein.sum()


MIROIR = {"g": "d", "hg": "hd", "bg": "bd"}   # les deux planches dessinent la gauche en miroir exact de la droite


def apprendre():
    """Les huit poses debout, Dark Bowser et le classique calés l'un sur l'autre, et les couleurs qu'elles et le coup de poing de dos apprennent."""
    debout = [paire(lire(NEUF, "g23", k), lire(ONZE, "b001_09", k)) for k in range(1, 9)]
    poing = [paire(lire(NEUF, a, i), lire(ONZE, b, i)) for a, b, n in POING for i in range(1, n + 1)]
    return debout, table(debout + poing)


def marcher(votes, debout):
    """La marche du classique dans les huit directions, seize frames chacune, aux couleurs de Dark Bowser."""
    marche = {}
    for k, d in enumerate(HUIT[:5]):
        a, b = debout[k]
        tetes = tete(d, a, b) if d in TETES else None
        marche[d] = [creer(lire(ONZE, f"b001_0{k + 1}", i), votes, *criniere(a, b), tetes, d) for i in range(1, 17)]
    marche.update({g: [im[:, ::-1] for im in marche[d]] for g, d in MIROIR.items()})
    return {d: marche[d] for d in HUIT}


# La planche des seize images de la marche de trois quarts face, pour que l'humain y montre un défaut du doigt (« montre moi les frames et je te
# montre », D-0154) : autour de la mâchoire, chaque pixel LOUPE fois plus grand, un quadrillage de CARREAU px, ses colonnes en lettres.
LOUPE, CARREAU, GRILLE = 7, 8, (240, 150, 40)
CADRE = (-24, 14, 32, 62)   # px depuis la pointe de la crête : gauche, haut, droite, bas


def planche(chemin, images):
    g, h, d, b = CADRE
    large, haut = (d - g) * LOUPE, (b - h) * LOUPE
    pas_x, pas_y = large + 34, haut + 46
    t = Image.new("RGB", (4 * pas_x + 12, 4 * pas_y + 44), FOND[:3])
    trait = ImageDraw.Draw(t)
    trait.text((12, 10), "La marche recolorée, de trois quarts face : ses seize images. Un défaut se dit par l'image et le carreau, comme « 12, D5 ».", font=FB, fill=ENCRE)
    for n, im in enumerate(images):
        ys, xs = np.nonzero(im[..., 3])
        x0, y0 = int(xs[ys == ys.min()].min()) + g, int(ys.min()) + h
        vue = Image.new("RGBA", (d - g, b - h), CASE)
        vue.alpha_composite(Image.fromarray(np.pad(im, ((0, b), (-min(0, x0), d), (0, 0)))).crop((max(0, x0), y0, max(0, x0) + d - g, y0 + b - h)))
        x, y = 24 + n % 4 * pas_x, 58 + n // 4 * pas_y
        t.paste(vue.resize((large, haut), Image.NEAREST).convert("RGB"), (x, y + 16))
        trait.text((x, y - 18), f"image {n + 1}", font=FB, fill=ENCRE)
        for i in range((d - g) // CARREAU):
            trait.text((x + (i + 0.5) * CARREAU * LOUPE - 4, y), "ABCDEFGHIJ"[i], font=F, fill=ENCRE)
        for i in range((b - h) // CARREAU):
            trait.text((x - 12, y + 16 + (i + 0.5) * CARREAU * LOUPE - 8), str(i + 1), font=F, fill=ENCRE)
        for i in range(CARREAU * LOUPE, large, CARREAU * LOUPE):
            trait.line([x + i, y + 16, x + i, y + 15 + haut], fill=GRILLE)
        for i in range(CARREAU * LOUPE, haut, CARREAU * LOUPE):
            trait.line([x, y + 16 + i, x + large - 1, y + 16 + i], fill=GRILLE)
    t.save(chemin, optimize=True)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    debout, votes = apprendre()
    marche = marcher(votes, debout)
    ordre = [*range(1, 12), 13, 12, 14, 15, 16]   # la planche 9 range les frames 12 et 13 dans l'ordre inverse
    notes = np.array([mesure(marche["h"][j - 1], lire(NEUF, "g24a", i + 1)) for i, j in enumerate(ordre)])
    print("marche de dos, contre celle de la planche 9 : même dessin %.2f, même couleur au pixel %.2f" % tuple(notes.mean(0)))
    # le visage, image par image : la tête de Dark Bowser debout, au pixel près, hors ce que le bras cache
    for d in TETES:
        a, b = debout[HUIT.index(d)]
        neuve = tete(d, a, b)[0]
        vus = [max((int((np.all(x == y, -1) & (x[..., 3] > 0)).sum()) for dx in range(-14, 15) for dy in range(-14, 15) for y in [decaler(y0, dx, dy)]), default=0)
               for x, y0 in (meme_toile(neuve, im) for im in marche[d])]
        print(f"{d} : {min(vus) / (neuve[..., 3] > 0).sum():.0%} de la tête au moins, d'une image à l'autre")
    planche(os.path.join(OUT, "essai-marche-seize-images.png"), marche["bd"])
    vraie = [lire(NEUF, "g24a", i) for i in range(1, 17)]
    cases = [(d, d, s) for d, s in marche.items()] + [("centre", "h, la vraie marche de Dark Bowser (24a)", vraie)]
    # le ventre, de face, qui rebondit : le classique et la marche créée côte à côte (D-0146)
    classique = [lire(ONZE, "b001_05", i) for i in range(1, 17)]
    for nom, titre, cases in (
            ("essai-marche-recoloree", "Essai : la marche du Bowser classique, recolorée en Dark Bowser, ses vraies têtes posées dessus", cases),
            ("essai-ventre-de-face", "Essai : la marche de face, chez le Bowser classique et une fois recolorée", [(0, "le classique, planche 11", classique), (1, "la marche recolorée", marche["b"])])):
        gif(os.path.join(OUT, f"{nom}.gif"), titre, "boucle", [(c, l, [(Image.fromarray(im.astype(np.uint8)), (0, 0)) for im in s], 0) for c, l, s in cases])
