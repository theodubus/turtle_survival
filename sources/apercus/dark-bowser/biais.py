# Dark Bowser au museau beige qui flotte (03) de trois quarts, de dos et de face : l'humain le demande (D-0154), et la planche 9 ne l'a pas.
# Elle a tout ce qu'il faut pour le faire : debout, museau beige, dans ces directions (g23) ; et, qui flotte au visage blanc (g01), le même
# dessin au pixel près, sans jambes, sur sa brume. Une pose qui flotte est donc g01, avec les couleurs de g23 là où les deux se redisent
# (neutre). Ce qui bouge quand il respire est mesuré sur le classique, qui respire de même dans ces directions (b061_02, b061_04), sept images
# comme les autres de 03 : de dos, trois morceaux glissent ; de face, la gueule s'ouvre, et ce sont ses images, aux couleurs de Dark Bowser
# (poing.py), sans leurs jambes. La gauche est le miroir de la droite, comme sur les deux planches. Pour apercus.py.
from collections import Counter, defaultdict
import numpy as np
from PIL import Image, ImageDraw
import dos, poing
from pixels import cotes, decaler, des_couleurs, elargir, taches
from recolorer import NOIR

BLEUS = [(16, 24, 49), (24, 49, 82), (41, 65, 115), (49, 82, 156), (65, 98, 189), (98, 123, 197)]
SOMBRES = [(16, 24, 49), (24, 49, 82), (49, 32, 24)]   # le trait entre le ventre et une jambe, et l'ombre d'une main sur une jambe
# De combien de px descendent, image par image, la carapace et la brume, les bras, et la tête, sur le classique qui respire
CARAPACE = [0, 0, 1, 2, 1, 0, 0]
BRAS = [0, 1, 2, 3, 2, 1, 0]
TETE = [0, 1, 2, 2, 2, 1, 0]
# La tête et sa crête, de trois quarts dos, au-dessus du bord de la carapace, en px de g23, frame 2
DERRIERE = [(35, 0), (35, 17), (38, 18), (41, 19), (43, 20), (43, 21), (44, 22), (45, 23), (47, 24), (49, 25), (51, 26), (53, 27), (53, 28), (57, 28), (60, 0)]
EPAULE = 33        # la première rangée du bras, dans g23, frame 2
POINGS = 46        # de trois quarts face, la première rangée des mains, dans g23, frame 4
POIGNETS = 38      # et des bracelets
VENTRE = (30, 47)  # et les colonnes du ventre, entre les deux
GUEULE = (44, 34, 60, 46)   # et la gueule, à droite : là, rien n'est bleu, et une ombre du fond prise pour celle de la peau l'était ; dans son
COIN = 36                   # coin, à gauche jusqu'à cette colonne, un point de trois pixels au plus aussi
FOND = (90, 65, 57, 255)    # sa couleur, dans g23
SOL = 10           # rangées, les pieds du classique, par où ses images se calent
JAMBES = 30        # px au-dessus des pieds : ni les jambes ni la queue n'y montent plus haut
HORS = 0.6         # la part d'une tache de couleur hors du corps qui flotte, au moins, pour qu'elle soit d'une jambe ou de la queue
TROU = 8           # pixels
MIETTE = 3         # pixels : un bout de queue ou de jambe resté seul au bord d'une main
VENTRE_BAS = 18    # rangées sous le haut des jambes : plus bas, un gris de g01 est une goutte de brume, et non le ventre


def poser(t, dx, dy, taille):
    return poing.poser(t, dx, dy, (*taille, 4))


def sans_jambes(im, garde):
    """Une image debout, sans ses jambes ni sa queue : les taches de couleur qui sont pour l'essentiel hors de garde, là où est le corps qui
    flotte, et le trait qui ne borde plus rien."""
    traits = des_couleurs(im, dos.TRAITS + SOMBRES)
    chair, bas = np.zeros(garde.shape, bool), np.arange(len(im))[:, None] >= np.nonzero(im[..., 3].any(1))[0].max() - JAMBES
    plein, bleu = (im[..., 3] > 0) & ~traits, des_couleurs(im, BLEUS)
    for tache in taches(plein & bleu, coins=False) + taches(plein & ~bleu, coins=False):   # le ventre et une jambe se touchent parfois sans trait
        ys, xs = np.array(tache).T
        if (~garde[ys, xs]).mean() < HORS or not bas[ys].any():
            chair[ys, xs] = True
    return np.where((chair | (traits & (~bas | garde | elargir(chair, 1))))[..., None], im, 0)


def neutre(debout, fantomes):
    """La pose qui flotte, museau beige, sur la toile de debout agrandie (dos.lire) : le corps de g23, sans ses jambes ; et, derrière lui,
    ce que g01 a où il n'est plus, le bas du ventre, dont le gris est beige, et la brume, une image par frame de fantomes."""
    a, bs = dos.lire(debout), [dos.lire(f) for f in fantomes]
    traits, bleu = lambda m: des_couleurs(m, dos.TRAITS), lambda m: des_couleurs(m, BLEUS)
    dx, dy = max(((x, y) for x in range(-10, 11) for y in range(-10, 11)),
                 key=lambda d: int((traits(a) & traits(poser(bs[0], *d, a.shape[:2]))).sum()))
    bs = [poser(b, dx, dy, a.shape[:2]) for b in bs]
    deux = (a[..., 3] > 0) & (bs[0][..., 3] > 0)
    pareil = deux & (np.all(a == bs[0], -1) | (~bleu(a) & ~bleu(bs[0]) & ~traits(a) & ~traits(bs[0])))
    beige = defaultdict(Counter)
    for c, q in zip(map(tuple, bs[0][pareil][:, :3].tolist()), map(tuple, a[pareil][:, :3].tolist())):
        beige[c][q] += 1
    corps = sans_jambes(a, pareil)
    haut = int(np.nonzero(((a[..., 3] > 0) & (corps[..., 3] == 0)).any(1))[0].min())   # la première rangée des jambes
    dessous = []
    for b in bs:
        d = b.copy()
        d[:haut] = 0
        d[corps[..., 3] > 0] = 0
        for tache in taches(d[..., 3] > 0):   # un bout du trait d'une main, seul
            if traits(d)[tuple(np.array(tache).T)].all():
                d[tuple(np.array(tache).T)] = 0
        for tache in taches((d[..., 3] > 0) & ~bleu(d) & ~traits(d), coins=False):
            for y, x in (p for p in tache if p[0] < haut + VENTRE_BAS):   # deux pixels ou moins : un point du rebord, et non le ventre
                d[y, x] = (*beige[tuple(d[y, x, :3].tolist())].most_common(1)[0][0], 255) if len(tache) > 2 else 0
        dessous.append(d)
    return corps, dessous


def dedans(contour, taille):
    dessin = Image.new("L", taille[1::-1], 0)
    ImageDraw.Draw(dessin).polygon([(x + dos.BORD, y + dos.BORD) for x, y in contour], fill=255, outline=255)
    return np.asarray(dessin) > 0


def fondre(toile, piece, dy=0):
    """La pièce, descendue de dy, par-dessus la toile."""
    p = decaler(piece, 0, dy)
    toile[p[..., 3] > 0] = p[p[..., 3] > 0]


def ourler(toile, piece, ici):
    """Les mains, où ici est vrai, ont tout leur trait : ôter les jambes l'entamait, en bas du poing et au bord des bracelets, et laissait parfois un bout
    de queue à côté (« une partie du poing qui ne donne pas le coup disparait par moments », D-0159). piece : le corps, sans la brume."""
    traits, vide = des_couleurs(piece, dos.TRAITS), lambda: toile[..., 3] == 0
    ici = ici & (piece[..., 3] > 0)
    for tache in taches(ici & ~traits, coins=False):
        ys, xs = np.array(tache).T
        if len(tache) <= MIETTE and des_couleurs(piece, BLEUS)[ys, xs].all() and (sum(cotes(vide()))[ys, xs] > 0).any():
            toile[ys, xs] = 0
    while (seul := ici & traits & ~vide() & (sum(cotes(~vide())) <= 1)).any():
        toile[seul] = 0
    main = ici & ~traits & ~vide()
    toile[vide() & ((sum(cotes(main)) > 0) | (sum(cotes(ici & ~vide())) >= 3))] = (*NOIR, 255)


def fermer(toile):
    """Un trou de TROU pixels au plus, entre deux morceaux qui n'ont pas glissé pareil, est noir."""
    for tache in taches(toile[..., 3] == 0, coins=False)[1:]:
        if len(tache) <= TROU:
            toile[tuple(np.array(tache).T)] = (*NOIR, 255)
    return Image.fromarray(toile)


def de_dos(debout, fantomes):
    """De trois quarts dos (hd) : la carapace devant, le bras et la tête glissent derrière elle."""
    corps, brumes = neutre(debout, fantomes)
    plein = corps[..., 3] > 0
    tete = plein & dedans(DERRIERE, plein.shape)
    rebord = max(taches(des_couleurs(corps, dos.REBORD)), key=len)
    droite = np.full(len(plein), max(x for _, x in rebord))
    for y in {y for y, _ in rebord}:
        droite[y] = max(x for v, x in rebord if v == y)
    bas = max(y for y, _ in rebord)
    droite[bas + 1:] = droite[bas - 3]
    yy, xx = np.indices(plein.shape)
    bras = plein & (yy >= EPAULE + dos.BORD) & (xx > droite[:, None] + 1)
    seul = lambda m: np.where(m[..., None], corps, 0)
    images = []
    for i, (c, a, t) in enumerate(zip(CARAPACE, BRAS, TETE)):
        toile = np.zeros_like(corps)
        fondre(toile, brumes[i % 4], c)
        fondre(toile, seul(tete), t)
        fondre(toile, seul(bras), a)
        fondre(toile, seul(plein & ~tete & ~bras), c)
        images.append(fermer(toile))
    return images


def de_face(debout, fantomes, peintes):
    """De trois quarts face (bd) : les images du classique qui respire, peintes, BORD px autour d'elles, sans leurs jambes ; derrière, le bas
    du corps qui flotte, que ses jambes cachaient, et la brume."""
    corps, brumes = neutre(debout, fantomes)
    taille = corps.shape[:2]
    yy, xx = np.indices(taille) - dos.BORD
    ventre = (corps[..., 3] > 0) & (xx >= VENTRE[0]) & (xx <= VENTRE[1])
    mains = (corps[..., 3] > 0) & ~ventre & (yy >= POINGS)
    entier = dos.lire(debout)
    images = []
    for i, (im, c, a) in enumerate(zip(peintes, CARAPACE, BRAS)):
        ys, xs = np.nonzero(im[..., 3])
        bas, sol = int(ys.max()), np.nonzero(entier[..., 3].any(1))[0].max()
        pieds = im.copy()
        pieds[:bas - SOL] = 0
        dx = max(range(-60, 61), key=lambda d: int(np.all(poser(pieds, d, sol - bas, taille) == entier, -1)[sol - SOL:sol + 1].sum()))
        im = poser(im, dx, int(sol) - bas, taille)
        g, h, d, b = GUEULE
        bleus = des_couleurs(im, BLEUS) & (yy >= h) & (yy <= b) & (xx <= d)
        im[bleus & (xx >= g)] = FOND
        for tache in taches(bleus, coins=False):
            if len(tache) <= 3 and min(x for _, x in tache) >= COIN + dos.BORD:
                im[tuple(np.array(tache).T)] = FOND
        toile = np.zeros_like(corps)
        fondre(toile, brumes[i % 4], c)
        toile[(xx < VENTRE[0]) & (yy < POINGS + JAMBES // 2)] = 0   # un bout de la main de g01, à côté de celle-ci
        fondre(toile, np.where(ventre[..., None], corps, 0), c)
        garde = decaler(ventre, 0, c) | decaler(mains, 0, a) | (yy < POINGS + a)
        piece = sans_jambes(im, garde)
        fondre(toile, piece)
        ourler(toile, piece, ((xx < VENTRE[0]) | (xx > VENTRE[1])) & (yy >= POIGNETS))
        images.append(fermer(toile))
    return images
