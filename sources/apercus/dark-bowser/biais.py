# Dark Bowser au museau beige qui flotte (03) de trois quarts, de dos et de face : l'humain le demande (D-0154), et la planche 9 ne l'a pas.
# Elle a tout ce qu'il faut pour le faire : debout, museau beige, dans ces directions (g23) ; et, qui flotte au visage blanc (g01), le même
# dessin au pixel près, sans jambes, sur sa brume. Ce que les jambes de debout cachent est donc celui de g01 : le trait du corps, le bas du ventre,
# aux couleurs de g23, et la main du fond. Ce qui bouge quand il respire est mesuré sur le classique, qui respire de même dans ces directions (b061_02, b061_04), sept images
# comme les autres de 03 : de dos, trois morceaux glissent ; de face, la gueule s'ouvre, et ce sont ses images, aux couleurs de Dark Bowser
# (poing.py), sans leurs jambes. La gauche est le miroir de la droite, comme sur les deux planches. Pour apercus.py.
from collections import Counter, defaultdict
import numpy as np
from PIL import Image, ImageDraw
import dos, poing
from pixels import cotes, decaler, des_couleurs, elargir, taches
from recolorer import NOIR, tenant

BLEUS = [(16, 24, 49), (24, 49, 82), (41, 65, 115), (49, 82, 156), (65, 98, 189), (98, 123, 197)]
SOMBRES = [(16, 24, 49), (24, 49, 82), (49, 32, 24)]   # le trait entre le ventre et une jambe, et l'ombre d'une main sur une jambe
# De combien de px descendent, image par image, la carapace et la brume, les bras, et la tête, sur le classique qui respire
CARAPACE = [0, 0, 1, 2, 1, 0, 0]
BRAS = [0, 1, 2, 3, 2, 1, 0]
TETE = [0, 1, 2, 2, 2, 1, 0]
# La tête et sa crête, de trois quarts dos, au-dessus du bord de la carapace, en px de g23, frame 2
DERRIERE = [(35, 0), (35, 17), (38, 18), (41, 19), (43, 20), (43, 21), (44, 22), (45, 23), (47, 24), (49, 25), (51, 26), (53, 27), (53, 28), (57, 28), (60, 0)]
EPAULE = 33        # la première rangée du bras, dans g23, frame 2
COUDE = (47, 53)   # là où le bras quitte le rebord : la première colonne du bras, sous cette rangée
POINGS = 46        # de trois quarts face, la première rangée des mains, dans g23, frame 4
POIGNETS = 38      # et des bracelets
GUEULE = (44, 34, 60, 46)   # et la gueule, à droite : là, rien n'est bleu, et une ombre du fond prise pour celle de la peau l'était ; dans son
COIN = 36                   # coin, à gauche jusqu'à cette colonne, un point de trois pixels au plus aussi
FOND = (90, 65, 57, 255)    # sa couleur, dans g23
SOL = 10           # rangées, les pieds du classique, par où ses images se calent
JAMBES = 30        # px au-dessus des pieds : ni les jambes ni la queue n'y montent plus haut
HORS = 0.6         # la part d'une tache de couleur hors du corps qui flotte, au moins, pour qu'elle soit d'une jambe ou de la queue
TROU = 8           # pixels
MIETTE = 3         # pixels : un bout de queue ou de jambe resté seul au bord d'une main
# Le bord du corps au-dessus de la brume vient d'une seule image de g01, la plus nette : pris à chacune des quatre, qui le redessinent d'un ou deux
# pixels, il laissait des bouts de trait clignoter dans le vide entre le bras et le corps (« des pixels parasites », D-0160)
NETTE = {"hd": 0, "bd": 1}
RAIE = ((74, 74, 74), (106, 82, 65))   # la couleur d'une raie du ventre, dans g01 et dans g23
# De trois quarts face, en px de g23, frame 4 : sous BAS_VENTRE, le ventre, et sous BAS_MAIN, la main du fond, sont ceux de g01, entiers : dans
# les images debout, une jambe les cache, et l'ôter y laissait son trait. Le classique qui respire a le ventre PLUS_BAS px plus bas que g23
BAS_VENTRE, BAS_MAIN, PLUS_BAS = 50, 51, 1
MAIN = (56, 53)    # un point de cette main
POINTE = 27        # la première colonne de la brume, que l'autre main touche
DROITE = 46        # la dernière colonne du ventre
COTE = 32          # et la première colonne qui n'est plus de l'autre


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


def caler(debout, fantomes):
    """debout, et les images de fantomes posées dessus, trait sur trait, sur la toile de debout agrandie (dos.lire)."""
    a, bs = dos.lire(debout), [dos.lire(f) for f in fantomes]
    traits = lambda m: des_couleurs(m, dos.TRAITS)
    dx, dy = max(((x, y) for x in range(-10, 11) for y in range(-10, 11)),
                 key=lambda d: int((traits(a) & traits(poser(bs[0], *d, a.shape[:2]))).sum()))
    return a, [poser(b, dx, dy, a.shape[:2]) for b in bs]


def sans_brume(b, depuis=0):
    """Une image de g01, calée : son corps, et sa pointe de brume avec ses gouttes et le trait qui la borde. depuis : la première colonne de la
    pointe, en px de g23, quand une main la touche sans trait."""
    plein, traits = b[..., 3] > 0, des_couleurs(b, dos.TRAITS)
    loin = np.arange(b.shape[1])[None] >= depuis + dos.BORD
    corps, *gouttes = taches(plein)
    bas = max(y for y, _ in corps)
    pointe = next(t for t in taches(des_couleurs(b, BLEUS) & loin, coins=False) if any(y == bas for y, _ in t))
    m = dos.masque(pointe, plein)
    for t in gouttes:
        m |= dos.masque(t, plein)
    ys, xs = np.nonzero(m)
    haut = int(ys.min())
    for y in range(haut, len(b)):   # son trait, d'un côté et de l'autre
        x = np.nonzero(m[y] & plein[y])[0]
        if len(x):
            for cote in (range(x.min() - 1, x.min() - 3, -1), range(x.max() + 1, x.max() + 3)):
                for u in cote:
                    if not traits[y, u]:
                        break
                    m[y, u] = True
    return np.where(m[..., None], 0, b), np.where(m[..., None], b, 0)


def beige(b, a):
    """L'image b de g01, calée sur a : les gris de son ventre aux couleurs que a a au même endroit, ses raies comprises, hors le trait contre le vide."""
    libre = ~des_couleurs(b, BLEUS + dos.TRAITS) & (b[..., 3] > 0)
    deux = libre & (a[..., 3] > 0) & ~des_couleurs(a, BLEUS + dos.TRAITS)
    votes = defaultdict(Counter)
    for c, q in zip(map(tuple, b[deux][:, :3].tolist()), map(tuple, a[deux][:, :3].tolist())):
        votes[c][q] += 1
    sortie = b.copy()
    for c, v in votes.items():
        sortie[libre & des_couleurs(b, [c]), :3] = v.most_common(1)[0][0]
    raies = des_couleurs(b, RAIE[:1]) & ~elargir(b[..., 3] == 0, 1) & (sum(cotes(libre)) > 0)
    sortie[raies, :3] = RAIE[1]
    return sortie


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
    """De trois quarts dos (hd) : la carapace devant, le bras et la tête glissent derrière elle. Le corps est celui de debout, sans ses jambes ; ce
    qu'elles cachaient, le trait du rebord et celui du bras, est celui de g01, chacun allant avec le sien."""
    a, bs = caler(debout, fantomes)
    net, brumes = sans_brume(bs[NETTE["hd"]])[0], [sans_brume(b)[1] for b in bs]
    traits, bleu = lambda m: des_couleurs(m, dos.TRAITS), lambda m: des_couleurs(m, BLEUS)
    b = bs[0]
    pareil = (a[..., 3] > 0) & (b[..., 3] > 0) & (np.all(a == b, -1) | (~bleu(a) & ~bleu(b) & ~traits(a) & ~traits(b)))
    corps = sans_jambes(a, pareil)
    for tache in taches(corps[..., 3] > 0)[1:]:   # un bout de jambe resté seul
        corps[tuple(np.array(tache).T)] = 0
    haut = int(np.nonzero(((a[..., 3] > 0) & (corps[..., 3] == 0)).any(1))[0].min())   # la première rangée des jambes
    yy, xx = np.indices(corps.shape[:2])
    ici = ((corps[..., 3] == 0) | (traits(corps) & traits(net))) & (yy >= haut)
    corps[ici] = net[ici]
    plein = corps[..., 3] > 0
    tete = plein & dedans(DERRIERE, plein.shape)
    rebord = max(taches(des_couleurs(corps, dos.REBORD)), key=len)
    droite = np.full(len(plein), COUDE[0] + dos.BORD - 2)
    for y in {y for y, _ in rebord if y < COUDE[1] + dos.BORD}:
        droite[y] = max(x for v, x in rebord if v == y)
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
    """De trois quarts face (bd) : les images du classique qui respire, peintes, BORD px autour d'elles, sans leurs jambes ; ce que ses jambes
    cachaient, le bas du ventre et la main du fond, est de g01, entier, et la brume derrière."""
    a, bs = caler(debout, fantomes)
    net, brumes = sans_brume(bs[NETTE["bd"]], POINTE)[0], [sans_brume(b, POINTE)[1] for b in bs]
    chair = beige(bs[NETTE["bd"]], a)
    taille = a.shape[:2]
    yy, xx = np.indices(taille) - dos.BORD
    u, v = MAIN
    fond = np.zeros(taille, bool)
    fond[v + dos.BORD, u + dos.BORD] = True
    fond = tenant(des_couleurs(net, BLEUS), fond) & (yy >= BAS_MAIN)
    fond |= (sum(cotes(fond)) >= 3) & (net[..., 3] > 0)   # sa griffe, grise
    for traits in (dos.TRAITS, dos.TRAITS[1:2]):   # son trait, et le gris qui l'adoucit
        fond |= elargir(fond, 1) & des_couleurs(net, traits) & (yy >= BAS_MAIN) & (xx > DROITE)
    ventre = (net[..., 3] > 0) & ~fond & (yy >= BAS_VENTRE) & (xx >= COTE - 1)
    images = []
    for i, (im, c, bras) in enumerate(zip(peintes, CARAPACE, BRAS)):
        ys = np.nonzero(im[..., 3])[0]
        bas, sol = int(ys.max()), int(np.nonzero(a[..., 3].any(1))[0].max())
        pieds = im.copy()
        pieds[:bas - SOL] = 0
        dx = max(range(-60, 61), key=lambda d: int(np.all(poser(pieds, d, sol - bas, taille) == a, -1)[sol - SOL:sol + 1].sum()))
        im = poser(im, dx, sol - bas, taille)
        g, h, d, b = GUEULE
        bleus = des_couleurs(im, BLEUS) & (yy >= h) & (yy <= b) & (xx <= d)
        im[bleus & (xx >= g)] = FOND
        for tache in taches(bleus, coins=False):
            if len(tache) <= 3 and min(x for _, x in tache) >= COIN + dos.BORD:
                im[tuple(np.array(tache).T)] = FOND
        # l'autre main, devant : ses jambes derrière elle s'en vont, et elle garde tout son trait
        devant = (net[..., 3] > 0) & (xx < COTE) & (yy >= POINGS)
        dessous = (xx >= COTE) & (yy >= np.where(xx > DROITE, BAS_MAIN + bras, BAS_VENTRE + PLUS_BAS + c))
        im[dessous] = 0
        im[(xx > DROITE) & (yy >= BAS_VENTRE - 2) & des_couleurs(im, BLEUS)] = (*NOIR, 255)   # le haut de la cuisse, sous le bracelet
        piece = sans_jambes(im, decaler(devant, 0, bras) | (yy < POINGS + bras) | (xx >= COTE))
        toile = np.zeros_like(im)
        fondre(toile, brumes[i % 4], c + PLUS_BAS)
        fondre(toile, np.where(ventre[..., None], chair, 0), c + PLUS_BAS)
        fondre(toile, np.where(fond[..., None], net, 0), bras)
        fondre(toile, piece)
        ourler(toile, piece, (xx < COTE) & (yy >= POIGNETS))
        images.append(fermer(toile))
    return images
