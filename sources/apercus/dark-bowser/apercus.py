# Aperçus de la planche 9, Dark Bowser (L-0032, T-0064) : ce que la planche permet de faire, une
# action par GIF, complète du début à la fin, toutes ses directions dedans, titrée par ce qu'elle
# fait (C-0019). Les frames viennent de la recette d'aperçu, qui découpe chaque rangée de la
# planche en une animation (g01 à g25d), hors de assets/ :
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames>
#   python3 sources/apercus/dark-bowser/apercus.py <frames> <sortie> [début de nom de GIF…]
# Une action réunit les morceaux de rangées qui la font, même loin l'un de l'autre sur la planche :
# un coup de poing, c'est l'armer, le tenir, frapper et revenir. Chaque morceau se cale sur la
# frame déjà posée qui lui ressemble le plus, au mieux de leur superposition ; une rangée déjà
# posée garde sa place. Ce qui n'est pas sur la planche est dit dans la légende : un retour joué à
# l'envers, une direction faite par miroir. Le rythme est celui de l'aperçu, pas celui du jeu.
# Laissés de côté : les groupes 2 et 3, qui redisent le groupe 1 ; 22d, qui redit 22b ; 21c, la
# variante de 22c qui ne se tourne pas ; 14d, une boucle sans début ni fin sur la planche.
import os, sys
import numpy as np
from PIL import Image, ImageOps
from cases import HUIT, IMAGE, gif

A, OUT = sys.argv[1], sys.argv[2]
QUELS = sys.argv[3:]   # sans rien, tous les GIF ; sinon ceux dont le nom commence ainsi ; la page, toujours
os.makedirs(OUT, exist_ok=True)
RYTHMES = {"05-debout": 600, "06-coup-de-poing-en-flottant": IMAGE // 2}   # ms par frame, quand ce n'est pas celui de cases.py
# Ce qui flotte ne pose rien au sol, et la petite boule n'atteint pas la hauteur du repère : la case le centre en hauteur sur sa masse, et non par ses pieds (D-0141).
VOL = {"01-flotte-huit-directions", "02-morceaux-en-particules", "02bis-se-reconstitue", "03-flotte", "06-coup-de-poing-en-flottant",
       "02ter-se-reconstitue-d-un-coup", "02ter2-apparait-sur-place", "08-leve-la-tete", "09-aspire-et-souffle", "10-rugit-en-flottant", "14-petite-boule-a-pics"}


def T(rangee, debut=None, fin=None, envers=False, fois=1, suit=False, retour=False, vite=False):
    """Un morceau d'action : les frames debut à fin (comptées depuis 1) d'une rangée, à l'envers
    s'il le faut, répétées fois fois. Avec suit, chaque frame se cale sur la précédente au lieu de garder sa place dans
    la rangée : la planche y fait glisser le corps d'une image à l'autre. Avec retour, la dernière frame de la case tombe
    sur la première, l'écart réparti depuis ce morceau. Comme en 05 de la planche 11 (D-0110, D-0111). Avec vite, ses frames
    passent deux fois plus vite que celles des autres morceaux de l'aperçu, dont le rythme est alors de moitié (RYTHMES).
    Avec suit et fois=0, elles ne se jouent pas : elles ne servent qu'à caler celles d'après."""
    return (rangee, debut, fin, envers, fois, suit, retour, vite)


# Les morceaux du groupe 2, posés sur le corps entier de profil, au visage blanc (g01:g) : la tête, le bras et la carapace y
# retombent au pixel près (88 à 96 % de leurs pixels), le ventre au mieux de ce que le bras et la carapace en laissent voir
# (D-0141 : « utilise tous les membres pour voir dark bowser entier se reconstituer »). Du plus loin au plus près de nous :
# (rangée, la place de ses deux frames dans g01:g, le départ de ses particules, son écart avant de se réunir).
MEMBRES = [("g06", [(24, 38), (24, 38)], 0, (4, 12)), ("g07", [(28, 13), (28, 13)], 6, (16, -6)),
           ("g04", [(0, 3), (0, 4)], 18, (-14, -8)), ("g05", [(26, 34), (26, 34)], 12, (-10, 14))]
TENUS = 6      # frames : les morceaux entiers, avant qu'ils se réunissent ou que la pointe apparaisse
REUNION = 8    # frames : le trajet des morceaux écartés jusqu'à leur place
POINTE = 4     # frames : la pointe de brume du bas, que la planche n'a pas en particules, descend d'une image à l'autre
FLOTTE = 12    # frames : Dark Bowser entier, qui flotte

# Les actions : (fichier, titre, mode, [(case, légende, [morceaux], miroir)]). Le mode « action »
# joue les cases ensemble et tient leur dernière image ; « boucle » boucle chacune sur elle-même.
# Ce qui flotte et ce qui se tient sur ses jambes ne vont pas dans le même aperçu (D-0141).
ACTIONS = [
    ("01-flotte-huit-directions", "Visage blanc : flotte sur place, dans les huit directions",
     "boucle", [(d, d, [T(f"g01:{d}")], False) for d in HUIT]),
    ("02-morceaux-en-particules", "Visage blanc : la tête, le bras, la boule et la carapace se forment en particules, tiennent, se dissolvent",
     "action", [(m, nom, [T(f"g0{k}a"), T(f"g0{k}b", fois=3), T(f"g0{k}c")], False)
                for m, (k, nom) in enumerate([(4, "tête"), (5, "bras"), (6, "boule"), (7, "carapace")])]),
    ("02bis-se-reconstitue", "Visage blanc : se reconstitue entier, morceau par morceau, flotte, puis se dissout",
     "action", [(0, "chaque morceau se forme à sa place", "place", False),
                (1, "la même, en miroir", "place", True),
                (2, "les morceaux se forment écartés, puis se réunissent", "ecart", False)]),
    ("02ter-se-reconstitue-d-un-coup", "Visage blanc : apparaît entier d'un coup, sur place, flotte, puis se dissout",
     "action", [("g", "g · tous les morceaux se forment ensemble, à leur place", "ensemble", False),
                ("d", "d · la même, en miroir", "ensemble", True)]),
    # les particules de la planche se rassemblent : celles de chaque morceau partent serrées, loin des autres, « en vue éclatée
    # toujours et non directement à leur bonne position » (D-0144) ; ici, chaque grain est un morceau de lui, à sa place
    ("02ter2-apparait-sur-place", "Visage blanc : apparaît grain par grain, chacun déjà à sa place, flotte, puis se dissout",
     "action", [(d, d, "grains", False) for d in HUIT]),
    ("03-flotte", "Museau beige : flotte sur place, ouvre et ferme la gueule, de profil et de face",
     "boucle", [("g", "g · 8b", [T("g08b")], False), ("d", "d · 8a", [T("g08a")], False), ("b", "b · 9", [T("g09")], False)]),
    ("04-marche-de-dos", "Museau beige : marche de dos, sur ses jambes",
     "boucle", [("h", "h · 24a", [T("g24a")], False)]),
    ("05-debout", "Museau beige : debout sur ses jambes, immobile, dans les huit directions (une image chacune)",
     "boucle", [(d, f"{d} · 23, image {k + 1}", [T("g23", k + 1, k + 1)], False) for k, d in enumerate(HUIT)]),
    # la pose neutre l'encadre, et tout le coup se cale sur le corps : la planche le laissait 4 à 5 px à côté de son départ ;
    # de face, la planche a quatre frames de moins, une à l'armement, trois à la frappe : le poing tendu y est tenu quatre images de plus, et
    # les trois commencent à armer, ont le poing tendu et reviennent à la même image (« les poings ne sont pas synchronisés », D-0142) ;
    # il lui faut trois frames pour frapper où de profil une suffit, et il partait avant (D-0144) : il reste armé deux images de
    # plus, les deux frames où il descend passent dans le temps de la leur, et la première, les bras à peine baissés, ne sert
    # qu'à caler les autres
    ("06-coup-de-poing-en-flottant", "Museau beige : coup de poing en flottant, de profil et de face (arme, tient, frappe, revient)",
     "action", [(d, f"{d} · {n.lstrip('0')} {a} {b} {c} {n.lstrip('0')}",
                 [T(f"g{n}", 1, 3), T(f"g{a}", suit=True), T(f"g{b}", suit=True), *frappe, T(f"g{n}", 1, 1, suit=True)], False)
                for d, n, a, b, c, frappe in (
                    ("g", "08b", "13a", "13b", "13c", [T("g13c", suit=True, retour=True)]),
                    ("d", "08a", "12a", "12b", "12c", [T("g12c", suit=True, retour=True)]),
                    ("b", "09", "10a", "10b", "11", [T("g10b", 1, 2, suit=True), T("g11", 1, 1, suit=True, retour=True, fois=0), T("g11", 2, 3, suit=True, vite=True), T("g11", 4, 4, suit=True),
                                                   T("g11", 5, 8, suit=True, fois=2), T("g11", 9, 11, suit=True)]))]),
    # les images du coup sur place du classique, de dos (b016_25, b016_33, b016_41 de la planche 11), et la forme que
    # l'humain y a validée (D-0140) : la pose debout l'encadre, la frappe une fois, le poing tenu cinq
    ("07-coup-de-poing-de-dos", "Museau beige : coup de poing de dos, sur ses jambes (arme, frappe, tient, revient)",
     "action", [("h", "h · 23 24b 24c 24d 23", [T("g23", 1, 1, fois=4), T("g24b", suit=True), T("g24c", 1, 1, suit=True), T("g24c", 2, 2, suit=True, fois=5),
                                                T("g24d", suit=True, retour=True), T("g23", 1, 1, suit=True)], False)]),
    ("08-leve-la-tete", "Museau beige : lève la tête, gueule ouverte, puis revient, en flottant (droite, gauche)",
     "action", [("g", "g · 16a 16b 16c, puis 16a à l'envers", [T("g16a"), T("g16b"), T("g16c"), T("g16a", 1, 6, envers=True)], False),
                ("d", "d · 15a 15b 15c, puis 15a à l'envers", [T("g15a"), T("g15b"), T("g15c"), T("g15a", 1, 6, envers=True)], False)]),
    ("09-aspire-et-souffle", "Museau beige : aspire tête levée, retient son souffle face à nous, puis souffle, en flottant",
     "action", [("g", "g · 21a 21b 22c 22a 22b", [T("g21a"), T("g21b"), T("g22c"), T("g22a", fois=2), T("g22b")], False),
                ("d", "d · les mêmes, en miroir", [T("g21a"), T("g21b"), T("g22c"), T("g22a", fois=2), T("g22b")], True)]),
    ("10-rugit-en-flottant", "Museau beige : rugit de face en flottant, se gonfle, puis se tasse",
     "action", [("b", "b · 14a 14b 14c", [T("g14a"), T("g14b", fois=4), T("g14c")], False)]),
    ("11-rugit-debout", "Museau beige : rugit de face, debout sur ses jambes",
     "boucle", [("b", "b · 25", [T("g25")], False)]),
    ("12-se-pose-sur-ses-jambes", "Museau beige : ouvre la gueule, se fait pousser les jambes et se pose, de face",
     "action", [("b", "b · 17a 18a 18b 18c 18d 20a 20b", [T("g17a"), T("g18a"), T("g18b"), T("g18c"), T("g18d"), T("g20a"), T("g20b")], False)]),
    # 19a tient quatre directions, trois frames chacune : les frames de la boule du classique (b073_01 et b073_03 de la
    # planche 11, à l'envers en b et g), et 17b celles de sa culbute de face (b073_21)
    ("13-carapace-a-pics", "Museau beige : se met en boule à pics et roule, quatre directions",
     "action", [("h", "h · 19a, 1 à 3", [T("g19a", 1, 3, fois=9)], False),
                ("g", "g · 19a, 10 à 12", [T("g19a", 10, 12, fois=9)], False),
                ("d", "d · 19a, 4 à 6", [T("g19a", 4, 6, fois=9)], False),
                ("b", "b · 17b, 19a 7 à 9, puis 17b à l'envers", [T("g17b"), T("g19a", 7, 9, fois=6), T("g17b", envers=True)], False)]),
    ("14-petite-boule-a-pics", "La petite boule à pics qui tourne, deux séries",
     "boucle", [(0, "19b", [T("g19b")], False), (1, "19c", [T("g19c")], False)]),
]


def rangee(nom):
    """Les frames d'une rangée ; « g01:b » prend la direction b de l'animation g01."""
    dossier, _, serie = nom.partition(":")
    frames, n = [], 1
    while True:
        f = os.path.join(A, dossier, f"{serie}_{n}.png" if serie else f"{n}.png")
        if not os.path.exists(f):
            return frames
        frames.append(Image.open(f).convert("RGBA"))
        n += 1


def superposition(a, b, rayon=None):
    """Le décalage de b sur a qui fait coïncider le plus de leurs pixels pleins, et la part commune ; cherché à un tiers de
    leur taille autour de leurs bas au milieu, ou à rayon pixels."""
    ma, mb = (np.asarray(im)[..., 3] > 0 for im in (a, b))
    taille = (a.height + b.height, a.width + b.width)
    # le nombre de pixels communs à tous les décalages à la fois : la corrélation des deux masques
    communs = np.rint(np.fft.irfft2(np.fft.rfft2(ma, taille) * np.conj(np.fft.rfft2(mb, taille)), taille)).astype(int)
    pas_x, pas_y = max(a.width, b.width) // 3, max(a.height, b.height) // 3
    x0, y0 = (a.width - b.width) // 2, a.height - b.height
    if rayon is not None:
        ba, bb = a.getbbox(), b.getbbox()
        x0, y0, pas_x, pas_y = (ba[0] + ba[2]) // 2 - (bb[0] + bb[2]) // 2, ba[3] - bb[3], rayon, rayon
    y, x = max(((y, x) for y in range(y0 - pas_y, y0 + pas_y + 1) for x in range(x0 - pas_x, x0 + pas_x + 1)), key=lambda p: communs[p])
    commun = communs[y, x]
    return (x, y), commun / max(1, ma.sum() + mb.sum() - commun)


SUIT = 10   # px : de combien, au plus, une frame marquée suit se cale autour du bas de la précédente


def sequence(morceaux, miroir):
    """Les frames d'une case, chacune avec sa place : [(image, (x, y))]."""
    places, sortie, depuis, muettes = {}, [], None, set()
    for nom, debut, fin, envers, fois, suit, retour, _ in morceaux:
        frames = rangee(nom)
        if not frames:
            raise SystemExit(f"la rangée {nom} manque sous {A}")
        choisies = frames[(debut or 1) - 1:fin or len(frames)]
        if envers:
            choisies = choisies[::-1]
        if retour:
            depuis = len(sortie)
        if suit:
            muettes |= set() if fois else set(range(len(sortie), len(sortie) + len(choisies)))
            for n, im in enumerate(choisies * max(1, fois)):
                if not sortie:
                    sortie.append((im, (0, 0)))
                elif n >= len(choisies):
                    sortie.append(sortie[-len(choisies)])   # rejouée, une frame reprend sa place : la tenue ne glisse pas
                else:
                    avant, (x, y) = sortie[-1]
                    (dx, dy), _ = superposition(avant, im, SUIT)
                    sortie.append((im, (x + dx, y + dy)))
            continue
        if nom not in places:
            if not sortie:
                places[nom] = (0, 0)
            else:
                # la frame déjà posée qui ressemble le plus au début de ce morceau
                essais = [(superposition(im, choisies[0]), p) for im, p in sortie]
                ((dx, dy), _), p = max(essais, key=lambda e: e[0][1])
                places[nom] = (p[0] + dx, p[1] + dy)
        for _ in range(fois):
            sortie += [(im, places[nom]) for im in choisies]
    if depuis is not None:
        # l'écart entre la fin et le début, un peu à chaque frame du retour, plutôt qu'un saut (D-0110)
        (dx, dy), _ = superposition(sortie[0][0], sortie[-1][0], SUIT)
        ex, ey = (sortie[0][1][k] + d - sortie[-1][1][k] for k, d in enumerate((dx, dy)))
        n = len(sortie) - depuis
        sortie = sortie[:depuis] + [(im, (x + round(ex * (k + 1) / n), y + round(ey * (k + 1) / n)))
                                    for k, (im, (x, y)) in enumerate(sortie[depuis:])]
    sortie = [f for i, f in enumerate(sortie) if i not in muettes]
    if miroir:
        droite = max(p[0] + im.width for im, p in sortie)
        sortie = [(ImageOps.mirror(im), (droite - p[0] - im.width, p[1])) for im, p in sortie]
    return sortie


def ralentir(s, morceaux):
    """Les frames d'une case, chacune deux fois, au rythme de moitié : au même rythme qu'avant, sauf celles d'un morceau vite."""
    vite = [v for nom, debut, fin, _, fois, _, _, v in morceaux for _ in range(fois * len(rangee(nom)[(debut or 1) - 1:fin or None]))]
    return [f for f, v in zip(s, vite) for _ in range(1 if v else 2)]


def reconstituer(facon, miroir):
    """Dark Bowser entier fait de ses quatre morceaux (MEMBRES), puis qui flotte et se dissout. La façon : « place », les
    morceaux se forment l'un après l'autre, chacun à sa place ; « ecart », à l'écart, puis ils la rejoignent ; « ensemble »,
    tous à la fois, à leur place, et il est là dès qu'ils sont formés. Les images, toutes sur la toile de g01:g agrandie de
    M px ; et la première où il est entier, sur laquelle la case se centre."""
    M = 24
    ecartes, ensemble = facon == "ecart", facon == "ensemble"
    membres = [(nom, places, 0 if ensemble else depart, ecart) for nom, places, depart, ecart in MEMBRES]
    corps = rangee("g01:g")
    toile = (corps[0].width + 2 * M, corps[0].height + 2 * M)
    formes, tenus, defaits = {}, {}, {}
    for nom, places, _, _ in membres:
        tenus[nom] = [(im.crop(im.getbbox()), p) for im, p in zip(rangee(nom + "b"), places)]
        pose = lambda frames, i, rep: [(im, (x, y)) for (dx, dy), _ in [superposition(tenus[nom][rep][0], frames[i])]
                                       for x, y in [(tenus[nom][rep][1][0] + dx, tenus[nom][rep][1][1] + dy)] for im in frames]
        # les particules calées par leur frame la plus pleine : la dernière quand il se forme, la première quand il se défait
        formes[nom] = pose(rangee(nom + "a"), -1, 0)
        defaits[nom] = pose(rangee(nom + "c"), 0, 0)
    pleins = max(d + len(formes[n]) for n, _, d, _ in membres)   # la première image où tous sont entiers
    reunis = pleins + (0 if ensemble else TENUS) + (REUNION if ecartes else 0)
    images = []

    def poser(quoi, ecart=0.0):
        t = Image.new("RGBA", toile, (0, 0, 0, 0))
        for (nom, _, _, (ex, ey)) in membres:
            if nom in quoi:
                im, (x, y) = quoi[nom]
                t.alpha_composite(im, (M + x + round(ecart * ex), M + y + round(ecart * ey)))
        return t

    bas = max(im.getbbox()[3] for im in corps)
    ventre = membres[0][1][0][1] + 28   # la ligne du corps où la pointe commence, sous le ventre

    def pointer(devant, i, k):
        """Les morceaux, devant, et derrière eux la pointe de brume du corps i, descendue de k pas sur POINTE."""
        fini = round(ventre + (bas - ventre) * k / (POINTE + 1))
        dessous = Image.new("RGBA", toile, (0, 0, 0, 0))
        dessous.paste(corps[i % 4].crop((0, 0, corps[0].width, fini)), (M, M))
        return Image.alpha_composite(dessous, devant)

    def semer(devant, i, boule):
        """Les morceaux, devant, et derrière eux la pointe du corps i en particules de 2 px, autant que la boule, la frame
        boule de g06, en a des siennes : la pointe se forme et se défait avec elle."""
        plein = lambda im: (np.asarray(im)[..., 3] > 0).sum()
        part = plein(boule) / plein(tenus["g06"][0][0])
        pointe = np.array(corps[i % 4])
        ys, xs = np.indices(pointe.shape[:2])
        pointe[(ys < ventre) | ((xs // 2 * 7 + ys // 2 * 11) % 16 >= 16 * part)] = 0
        dessous = Image.new("RGBA", toile, (0, 0, 0, 0))
        dessous.paste(Image.fromarray(pointe), (M, M))
        return Image.alpha_composite(dessous, devant)

    for i in range(reunis):
        quoi = {}
        for nom, _, depart, _ in membres:
            j = i - depart
            if j >= 0:
                quoi[nom] = formes[nom][j] if j < len(formes[nom]) else tenus[nom][i // 2 % 2]
        # la réunion part et arrive doucement
        t = min(1, max(0, (i - pleins - TENUS + 1) / REUNION))
        images.append(poser(quoi, (1 - t * t * (3 - 2 * t)) if ecartes else 0))
        if ensemble:
            images[-1] = semer(images[-1], i, formes["g06"][i][0])
    entier = len(images)
    if not ensemble:
        images += [pointer(poser({n: tenus[n][i // 2 % 2] for n, *_ in membres}), i, i + 1) for i in range(POINTE)]
    for i in range(FLOTTE):
        t = Image.new("RGBA", toile, (0, 0, 0, 0))
        t.paste(corps[i % 4], (M, M))
        images.append(t)
    for i in range(len(defaits["g04"])):
        images.append(poser({n: defaits[n][i] for n, *_ in membres}))
        if ensemble:
            images[-1] = semer(images[-1], i, defaits["g06"][i][0])
    if miroir:
        images = [ImageOps.mirror(im) for im in images]
    return [(im, (0, 0)) for im in images], entier


GRAIN = 2      # px : le côté d'un grain, celui des particules de la planche ; ses trois premières images en ont d'un pixel
FINS = 3
PREMIERS = 60  # grains : ceux de la première image, une quarantaine, et un peu plus


def grains(direction):
    """Dark Bowser entier (g01), qui apparaît sans que rien ne bouge : ses grains se découvrent sur place, répartis sur tout son
    corps, chacun le plus loin possible de ceux d'avant, à la vitesse où la planche forme ses morceaux ; puis il flotte, et se
    dissout de même. Les images, et la première où il est entier."""
    corps = rangee(f"g01:{direction}")
    h, l = max(im.height for im in corps), max(im.width for im in corps)
    debout = np.zeros((h, l, 4), np.uint8)
    debout[:corps[0].height, :corps[0].width] = np.asarray(corps[0])
    ys, xs = np.nonzero(debout[..., 3])
    lieux = np.unique(np.stack([ys // GRAIN, xs // GRAIN], 1), axis=0)
    # l'ordre des grains : du milieu du corps, puis toujours le plus loin de tous les précédents, à un hasard près, le même à
    # chaque fois, sans lequel ils dessineraient une grille, puis la rempliraient de haut en bas ; des premiers, celui qui, parmi
    # les plus loin, garde le mieux leur milieu sur le sien : si peu nombreux, ils pencheraient d'un côté
    n = lieux @ [374761393, 668265263] % 2 ** 32
    n = (n ^ n >> 13) * 1274126177 % 2 ** 32
    hasard = 1 + (n ^ n >> 16) / 2 ** 32
    centres = lieux - lieux.mean(0)
    k, loin, ordre = int((centres ** 2).sum(1).argmin()), np.full(len(lieux), np.inf), []
    for _ in lieux:
        ordre.append(k)
        loin = np.minimum(loin, ((lieux - lieux[k]) ** 2).sum(1))
        loin[k] = -1
        eloignes = np.nonzero(loin * hasard >= (0.5 if len(ordre) < PREMIERS else 1) * (loin * hasard).max())[0]
        k = int(eloignes[((centres[ordre].sum(0) + centres[eloignes]) ** 2).sum(1).argmin()])
    rang = np.full((h // GRAIN + 1, l // GRAIN + 1), len(lieux))
    rang[tuple(lieux[ordre].T)] = np.arange(len(lieux))
    rang = rang.repeat(GRAIN, 0).repeat(GRAIN, 1)[:h, :l]
    yy, xx = np.indices((h, l))
    plein = lambda im: (np.asarray(im)[..., 3] > 0).sum()

    def suite(lettre, tenue):
        """La part du corps découverte à chaque image : celle des quatre morceaux de la planche, sans ses paliers de trois."""
        series = [rangee(f"{m[0]}{lettre}") for m in MEMBRES]
        entiers = sum(plein(rangee(m[0] + "b")[0]) for m in MEMBRES)
        parts = [min(1, sum(plein(s[i]) for s in series) / entiers) for i in range(len(series[0]))]
        parts = parts if tenue else parts[::-1]
        marches = [i for i in range(len(parts)) if i == 0 or parts[i] > 1.2 * parts[i - 1]]
        lisses = np.interp(range(len(parts)), marches, [parts[i] for i in marches])
        return lisses if tenue else lisses[::-1]

    forme, defait = suite("a", True), suite("c", False)
    fine = forme[FINS - 1]

    def voir(part):
        """La part donnée de ses pixels : jusqu'à fine, des grains d'un pixel, quatre fois plus nombreux ; au-delà, ceux-ci
        restent, et d'autres, entiers, s'y ajoutent ou les recouvrent."""
        coin = (yy % GRAIN == 0) & (xx % GRAIN == 0)
        im = debout.copy()
        im[~((coin & (rang < GRAIN ** 2 * min(part, fine) * len(lieux))) | ((part > fine) & (rang < part * len(lieux))))] = 0
        return Image.fromarray(im)

    images = [voir(p) for p in forme]
    entier = len(images)
    images += [corps[i % len(corps)] for i in range(FLOTTE)]
    images += [voir(p) for p in defait]
    return [(im, (0, 0)) for im in images], entier


# Par aperçu : ce qui lui manque sur la planche 9, puis ce que la planche 11, le Bowser classique, a pour le compléter, par
# le numéro de ses aperçus (../bowser-overworld/explications.md).
MANQUES = {
    "01-flotte": ("rien ; déjà dans `assets/player_fantome` (D-0101)", "—"),
    "02-morceaux": ("rien", "—"),
    "02bis-se-reconstitue": ("les autres directions que de profil ; les particules de la pointe de brume du bas, que l'aperçu fait descendre", "—"),
    "02ter-se-reconstitue": ("les autres directions que de profil ; les particules de la pointe de brume du bas, faites par l'aperçu", "—"),
    "02ter2-apparait": ("apparaître et se dissoudre ainsi : ces images sont créées par l'aperçu, qui découvre 01 grain par grain ; la planche n'a que "
                        "les particules de 02, au rythme desquelles il le fait", "—"),
    "03-flotte": ("flotter au museau beige de dos et de trois quarts", "rien qui flotte"),
    "04-marche-de-dos": ("les sept autres directions", "la marche dans les huit directions (01) : l'essai, plus bas"),
    "05-debout": ("il est immobile", "la respiration, debout, huit directions (03)"),
    "06-coup-de-poing-en-flottant": ("le dos et les quatre directions de trois quarts", "rien en flottant"),
    "07-coup-de-poing-de-dos": ("les sept autres directions", "le coup de poing dans les huit, glissé ou sur place, sur ses jambes (05)"),
    "08-leve-la-tete": ("six directions ; la fin du retour, jouée à l'envers",
                        "lever la tête, gueule ouverte, de profil (`b043_02`, `b043_06`, un aperçu retiré, D-0119) ; se cabrer "
                        "gueule ouverte, au début du souffle de feu, huit directions (06)"),
    "09-aspire": ("les autres directions que de profil", "rien de pareil ; le souffle de feu, huit directions (06)"),
    "10-rugit-en-flottant": ("les autres directions que de face", "rien en flottant ; accroupi, de dos et de profil (`b035_01`, `b044`, `b072`, un "
                             "aperçu retiré, D-0120)"),
    "11-rugit-debout": ("les autres directions que de face", "rugir de dos (36), crier ou rugir de profil (35, 37)"),
    "12-se-pose": ("les autres directions que de face", "rien de pareil"),
    "13-carapace": ("rouler de trois quarts ; se mettre en boule ailleurs que de face ; en sortir, joué à l'envers",
                    "les mêmes images, dans les huit directions : rouler en boule (14), se mettre en boule (15, la culbute)"),
    "14-petite-boule": ("rien", "—"),
}


# La pose neutre de Dark Bowser, par direction : ce qui flotte, et debout.
NEUTRES = {"g": [("g08b", range(1, 8)), ("g23", [7])], "d": [("g08a", range(1, 8)), ("g23", [3])], "b": [("g09", range(1, 8)), ("g23", [5])],
           "h": [("g23", [1])]}
NOMS = {"02bis": "02 bis", "02ter": "02 ter (gardé de côté)", "02ter2": "02 ter, version 2"}   # ce que la page en dit, sinon leur numéro
DIRECTE = 0.4   # la part des pixels qui changent, au plus, d'une image à l'autre quand il flotte sur place (g08b, g09)


def changement(a, b):
    """La part des pixels, sur l'union des deux dessins, qui changent de a à b, b posée au mieux sur a."""
    (x, y), _ = superposition(a, b, 6)
    x0, y0 = min(0, x), min(0, y)
    taille = (max(a.height, y + b.height) - y0, max(a.width, x + b.width) - x0, 4)
    ta, tb = np.zeros(taille, int), np.zeros(taille, int)
    ta[-y0:a.height - y0, -x0:a.width - x0] = np.asarray(a)
    tb[y - y0:y - y0 + b.height, x - x0:x - x0 + b.width] = np.asarray(b)
    pa, pb = ta[..., 3] > 0, tb[..., 3] > 0
    return 1 - (pa & pb & (np.abs(ta - tb)[..., :3].sum(-1) < 40)).sum() / (pa | pb).sum()


# Les boucles que la pose neutre ne juge pas : ce qui l'est lui-même, et la boule seule.
NEUTRE_A_LA_MAIN = {"01": "c'en est une, au visage blanc", "03": "c'en est une, en flottant", "05": "c'en est une, debout",
                    "14": "aucune : la boule seule, sans lui"}


def transition(mode, cases):
    """Comment une action part de la pose neutre, et y revient (C-0020), par direction : 🟢 directe, sans plus de changement
    que lui qui flotte sur place ; 🟡 en une image, un pas que l'action fait elle-même ; 🔴 ni l'un ni l'autre. Une boucle se
    juge par sa frame la plus proche de la pose neutre, comme sur la planche 11. Une phrase."""
    dit = []
    for case, _, morceaux, miroir in cases:
        ims = [im for im, _ in sequence(morceaux, False)]
        pas = max(changement(a, b) for a, b in zip(ims, ims[1:]))
        neutres = [rangee(r)[i - 1] for r, k in NEUTRES["g" if miroir else case] for i in k]
        ecart = lambda im: min(changement(n, im) for n in neutres)
        bouts = [ecart(ims[0]), ecart(ims[-1])] if mode == "action" else [min(map(ecart, ims))]
        dit.append((case, *("🟢" if c <= DIRECTE else "🟡" if c <= pas else "🔴" for c in bouts)))
    phrase = lambda signes: "au début {}, à la fin {}".format(*signes) if len(signes) == 2 else signes[0]
    if len({d[1:] for d in dit}) == 1:
        return phrase(dit[0][1:])
    return " ; ".join(f"{d[0]} : {phrase(d[1:])}" for d in dit)


def ecrire_page(dossier):
    """README.md dans dossier : une section par aperçu, ce qui lui manque et ce que la planche 11 a, puis l'essai de
    recolorer.py. Un texte court : long, la page clignotait dans l'application GitHub (J-2026-12-13-L)."""
    with open(os.path.join(dossier, "README.md"), "w") as page:
        page.write("# Aperçus de la planche 9, Dark Bowser\n\n"
                   "Une action par GIF, ses directions dedans, faits par `apercus.py`. À dire (T-0065) : si chacun\n"
                   "correspond à son titre, et quoi extraire. Sous chacun, ce qui lui manque, et ce que le Bowser\n"
                   "classique, la planche 11, a pour le compléter ([ses aperçus](../bowser-overworld/explications.md)).\n\n"
                   "Les traits bleus se croisent au milieu de Dark Bowser ; debout, 32 px au-dessus de ses pieds, là où le\n"
                   "jeu le centrera. La pose neutre, flottant ou debout : 🟢 l'action en part, ou y revient, directement ; 🟡 en une image, un pas comme elle en fait elle-même ; 🔴\n"
                   "la planche n'a pas ce qui l'y relie.\n")
        for fichier, titre, mode, cases in ACTIONS:
            manque, onze = next(m for debut, m in MANQUES.items() if fichier.startswith(debut))
            # 02, 02 bis et 02 ter : il se forme de rien, et se dissout ; les deux derniers passent par lui entier, qui flotte
            entier = "il devient 01, entier, puis se dissout"
            neutre = {"02": "aucune : des morceaux seuls", "02bis": entier, "02ter": entier, "02ter2": entier}.get(fichier.split("-")[0]) \
                or NEUTRE_A_LA_MAIN.get(fichier.split("-")[0]) or transition(mode, cases)
            page.write(f"\n## {NOMS.get(fichier.split('-')[0], fichier.split('-')[0])} — {titre}\n\n![{titre}]({fichier}.gif)\n\n"
                       f"- il manque : {manque}\n- la planche 11 a : {onze}\n- pose neutre : {neutre}\n")
        page.write("\n## Ce que Dark Bowser n'a pas du tout\n\n"
                   "Le classique a aussi, entre autres, la nage (04), le souffle de feu (06), le saut (07) et la carapace qui\n"
                   "glisse (08), dans les huit directions ; rire (10), la rage (30) ou blessé (33), dans une ou deux.\n\n"
                   "## Essai — la marche du classique, recolorée en Dark Bowser\n\n"
                   "![La marche du Bowser classique, recolorée en Dark Bowser](essai-marche-recoloree.gif)\n\n"
                   "Faite par `recolorer.py`, sans retouche à la main (D-0141). De face, de profil et de trois quarts face, la\n"
                   "tête est celle de Dark Bowser debout (05), entière : ses yeux, ses dents, ses cornes, sa crinière ; elle suit\n"
                   "celle du classique, sa gueule ne bouge donc pas quand il marche. De trois quarts face, rien ne dépasse de la\n"
                   "mâchoire : le poing du fond, quand il se lève, passe dessous sans son avant-bras. De dos, la crête est la\n"
                   "sienne, fine. Le corps prend ses couleurs des frames que les deux Bowser ont en commun. Au centre, la vraie\n"
                   "marche de dos de Dark Bowser, pour comparer à h.\n")


if __name__ == "__main__":
    for fichier, titre, mode, cases in ACTIONS:
        if QUELS and not fichier.startswith(tuple(QUELS)):
            continue
        # une action se centre sur sa première image ; en 02, sur le morceau entier, et non sur ses premières particules
        repere, seqs = 11 if fichier.startswith("02-") else 0, []
        for case, legende, morceaux, miroir in cases:
            if isinstance(morceaux, str):
                images, repere = grains(case) if morceaux == "grains" else reconstituer(morceaux, miroir)
                seqs.append((case, legende, images, repere))
            else:
                s = sequence(morceaux, miroir)
                # un aperçu qui a un morceau vite joue ses autres frames deux fois, au rythme de moitié
                seqs.append((case, legende, ralentir(s, morceaux) if any(m[-1] for c in cases for m in c[2]) else s, repere))
        gif(os.path.join(OUT, f"{fichier}.gif"), titre, mode, seqs, fichier in VOL, RYTHMES.get(fichier))
    ecrire_page(OUT)
    print("aperçus écrits sous", OUT)
