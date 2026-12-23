# Dark Bowser au museau beige, de dos, qui flotte (03) et donne un coup de poing (06) : l'humain le demande (D-0146), et la
# planche 9 ne l'a pas. Elle a, de dos, le même corps debout (g23) et le coup de poing entier sur ses jambes (g24b à g24d),
# et, au visage blanc, le corps qui flotte sur sa pointe de brume (g01:h). Une frame créée est donc celle qui se tient
# debout, sans ses jambes ni sa queue, posée sur la brume de l'autre : aucun pixel n'est peint, hors le haut de la pointe,
# prolongé sous la carapace. Pour apercus.py.
import numpy as np
from PIL import Image
from pixels import cotes, decaler, des_couleurs, elargir, taches

REBORD = [(255, 255, 255), (230, 230, 230), (189, 197, 205), (148, 164, 172), (98, 123, 131)]   # le bord blanc de la carapace
TRAITS = [(41, 41, 41), (74, 74, 74), (49, 49, 49), (32, 32, 32)]
NUIT = (24, 49, 82, 255)   # le haut de la pointe de brume
CLOU = 6       # pixels : une tache du rebord plus petite est un clou de bracelet
PRES = 3       # px
JAMBES = 14    # px au-dessus du bas du rebord : les jambes n'y montent pas plus haut
GOUTTE = 8     # pixels d'une goutte de brume, au plus
BORD = 24      # px ajoutés autour de chaque frame, pour la brume


def lire(im):
    """Une image en tableau, BORD px vides autour, rien sous ses pixels transparents."""
    t = np.array(im.convert("RGBA"))
    t[t[..., 3] == 0] = 0
    return np.pad(t, ((BORD, BORD), (BORD, BORD), (0, 0)))


def masque(tache, m):
    s = np.zeros(m.shape, bool)
    s[tuple(np.array(tache).T)] = True
    return s


def carapace(im):
    """La carapace, d'un bout à l'autre de son rebord, rangée par rangée ; et le point le plus bas du rebord, (x, y)."""
    rebord = des_couleurs(im, REBORD)
    bord = np.zeros_like(rebord)
    for tache in taches(rebord):
        if len(tache) > CLOU:
            bord |= masque(tache, bord)
    dedans = np.zeros_like(bord)
    for y in np.nonzero(bord.any(1))[0]:
        x = np.nonzero(bord[y])[0]
        dedans[y, x.min():x.max() + 1] = True
    bas = np.nonzero(bord.any(1))[0].max()
    return dedans, (int(round(np.nonzero(bord[bas - 1:bas + 1].any(0))[0].mean())), int(bas))


def sans_jambes(im, sous=-2, garde=None):
    """La frame de dos sans ses jambes ni sa queue : les taches de couleur, hors de la carapace, qui descendent aussi bas que
    son rebord, à sous px près, les griffes, et les bouts de peau qu'on voit d'une jambe derrière lui ; puis leur trait, où il ne borde plus
    rien. La pique de la queue, qui passe devant le rebord, laisse sa place au blanc d'à côté. garde, de trois quarts : un masque où rien ne
    s'en va, un bras ; hors de lui, tout ce qui commence plus bas que le rebord, à PRES px près, est d'une jambe."""
    dedans, (_, bas) = carapace(im)
    plein, trait = im[..., 3] > 0, des_couleurs(im, TRAITS)
    jambes = np.zeros_like(plein)
    for tache in taches(plein & ~trait & ~dedans, coins=False):
        ys = [y for y, _ in tache]
        peau = all(int(im[y, x, 2]) > int(im[y, x, 0]) + 50 for y, x in tache)   # bleue, et non le gris d'un clou de bracelet
        if garde is not None and garde[tuple(np.array(tache).T)].mean() > 0.5:
            continue
        if max(ys) >= bas + sous or (garde is not None and min(ys) >= bas - PRES) or (len(tache) <= CLOU and min(ys) >= bas - (JAMBES if peau else 8)):
            jambes |= masque(tache, jambes)
    reste = (plein & ~trait & ~jambes) | dedans
    bas_du_corps = np.arange(len(im))[:, None] >= bas - JAMBES
    libre = trait & ~dedans & bas_du_corps & ~elargir(reste, 1)
    if garde is not None:
        libre &= ~garde
    sortie = im.copy()
    rebord = des_couleurs(im, REBORD)
    for y in range(bas - 2, bas + 1):
        for x in np.nonzero(dedans[y] & ~rebord[y] & (im[y, :, 0] > im[y, :, 2]))[0]:   # brun : la pique de la queue
            blancs = np.nonzero(rebord[y])[0]
            sortie[y, x] = im[y, blancs[np.abs(blancs - x).argmin()]]
    # le bracelet, un noir épais, reste : seul s'en va le trait à deux pixels au plus des jambes
    sortie[jambes | (libre & elargir(jambes, 2))] = 0
    while (seul := libre & (sortie[..., 3] > 0) & (sum(cotes(sortie[..., 3] > 0)) <= 1)).any():
        sortie[seul] = 0
    return sortie


def brume(fantome, penche, etire=1):
    """La pointe de brume d'une frame de g01 vue de dos, seule, son haut prolongé de six rangées, et penchée : sa douzième rangée est à
    penche px de côté. etire : combien de fois elle est plus longue, ses gouttes ôtées. Et le point du rebord sous lequel elle est."""
    _, (x0, bas) = carapace(fantome)
    pointe = np.zeros_like(fantome)
    dessous = fantome.copy()
    dessous[:bas + 1] = 0
    corps, *gouttes = taches(dessous[..., 3] > 0)
    rangs = {y: np.array([x for v, x in corps if v == y]) for y in {y for y, _ in corps}}
    for y in range(bas + 1, bas + 1 + round(etire * (max(rangs) - bas))):
        de = min(max(rangs), bas + 1 + int((y - bas - 1) / etire + 0.5))
        if de in rangs:
            pointe[y, rangs[de] + round(penche * (y - bas) / 12)] = dessous[de, rangs[de]]
    # de trois quarts, le bas d'une main descend aussi sous le rebord : ce n'est pas une goutte
    gouttes = [g for g in gouttes if len(g) <= GOUTTE and min(y for y, _ in g) > bas + 3 and etire == 1]
    for goutte in gouttes:   # d'une pièce : rangée par rangée, elle se cassait en escalier
        m = masque(goutte, pointe[..., 3])
        pointe[decaler(m, round(penche * (min(y for y, _ in goutte) - bas) / 12), 0)] = dessous[m]
    for j in range(6):
        g, d = rangs[bas + 2].min() - j, rangs[bas + 2].max() + j
        pointe[bas + 1 - j, g:d + 1] = NUIT
        pointe[bas + 1 - j, [g, d]] = (*TRAITS[0], 255)
    return pointe, (x0, bas)


def poser(corps, dessous, point):
    """Le corps, devant, et la pointe de brume, derrière, sous le point le plus bas de son rebord."""
    pointe, (x0, y0) = dessous
    h, l = corps.shape[:2]
    toile = np.zeros((h, l, 4), np.uint8)
    pointe = np.pad(pointe, ((0, max(0, h - pointe.shape[0])), (0, max(0, l - pointe.shape[1])), (0, 0)))
    toile[:] = decaler(pointe, point[0] - x0, point[1] - y0)[:h, :l]
    plein = corps[..., 3] > 0
    toile[plein] = corps[plein]
    return Image.fromarray(toile)


# Ce qui bouge quand il flotte, de face, mesuré sur les sept frames de g09 : la tête descend, les poings montent et se
# rapprochent, de tant de pixels.
TETE = [0, 1, 2, 2, 2, 1, 0]
POINGS = [(0, 0), (1, -1), (2, -2), (2, -3), (2, -2), (1, -1), (0, 0)]
# Et sa carapace, mesurée sur le classique qui respire de dos (b061_01 de la planche 11, sept images aussi) : elle monte d'un pixel, puis
# descend de deux et remonte (« la carapace est immobile », D-0151).
CARAPACE = [0, -1, 0, 1, 0, -1, 0]
CRETE = 18     # px du haut de la crête au haut de la carapace, debout de dos (g23, frame 1)
PIQUE = 4      # px de part et d'autre du milieu : la pique du haut de la carapace, devant la tête


def flotte(debout, fantomes):
    """De dos, museau beige, il flotte sur place, en sept frames comme de face : la carapace monte et descend, la pointe de brume
    avec elle, la tête descend derrière elle, les bras montent et rentrent derrière elle. debout : g23, frame 1 ; fantomes : les quatre frames de g01:h."""
    im = lire(debout)
    corps = sans_jambes(im)
    dedans, (x, y) = carapace(im)
    plein = corps[..., 3] > 0
    haut = int(np.nonzero(plein.any(1))[0].min()) + CRETE - 4
    yy, xx = np.indices(plein.shape)
    tete = plein & (yy < haut) & ~((np.abs(xx - x) <= PIQUE - 2) & (yy >= haut - 4))
    bord = elargir(dedans, 1)
    cote = plein & ~bord & (yy >= np.nonzero(dedans.any(1))[0].min())
    bras = [cote & (xx < x), cote & (xx > x)]
    coque = np.where((plein & ~tete & ~bras[0] & ~bras[1])[..., None], corps, 0)
    images = []
    for i, (t, (dx, dy), c) in enumerate(zip(TETE, POINGS, CARAPACE)):
        toile = np.zeros_like(corps)
        for m, ex, ey in ((tete, 0, t), (bras[0], dx, dy), (bras[1], -dx, dy)):
            piece = decaler(np.where(m[..., None], corps, 0), ex, ey)
            toile[piece[..., 3] > 0] = piece[piece[..., 3] > 0]
        dos = decaler(coque, 0, c)
        toile[dos[..., 3] > 0] = dos[dos[..., 3] > 0]
        images.append(poser(toile, brume(lire(fantomes[i % 4]), 0), (x, y + c)))
    return images


def bout(pointe, ou, point):
    """Où tombe le bout de la pointe de brume, (x, y), quand son rebord, ou, se pose sur point."""
    ys, xs = np.nonzero(pointe[..., 3])
    return int(round(xs[ys == ys.max()].mean())) + point[0] - ou[0], int(ys.max()) + point[1] - ou[1]


def sur_la_brume(debout, fantome, penche, etire=1):
    """Une frame du coup de poing de dos, sur ses jambes, posée sur la pointe de brume, qui penche de penche px, etire fois plus longue ; et le
    bout de la pointe."""
    im = lire(debout)
    dessous, point = brume(np.pad(lire(fantome), ((0, BORD), (0, 0), (0, 0))), penche, etire), carapace(im)[1]
    return poser(sans_jambes(im), dessous, point), bout(*dessous, point)
