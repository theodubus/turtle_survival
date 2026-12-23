# Aperçus de la planche 9, Dark Bowser (L-0032, T-0064) : ce que la planche permet de faire, une
# action par GIF, complète du début à la fin, toutes ses directions dedans, titrée par ce qu'elle
# fait (C-0019). Les frames viennent de la recette d'aperçu, qui découpe chaque rangée de la
# planche en une animation (g01 à g25d), hors de assets/ :
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames>
#   node outils/extraire-planche.js sources/apercus/bowser-overworld/possibilites.json <frames11>
#   python3 sources/apercus/dark-bowser/apercus.py <frames> <frames11> <sortie> [début de nom de GIF…]
# Les frames de la planche 11, le Bowser classique, servent aux images créées de 06 et 07 (poing.py, profil.py).
# Une action réunit les morceaux de rangées qui la font, même loin l'un de l'autre sur la planche :
# un coup de poing, c'est l'armer, le tenir, frapper et revenir. Chaque morceau se cale sur la
# frame déjà posée qui lui ressemble le plus, au mieux de leur superposition, sauf où la planche dit elle-même sa place
# (ORIGINES) ; une rangée déjà posée garde la sienne. Ce qui n'est pas sur la planche est dit dans la légende : un retour joué à
# l'envers, une direction faite par miroir. Le rythme est celui de l'aperçu, pas celui du jeu.
# Laissés de côté : les groupes 2 et 3, qui redisent le groupe 1 ; 22d, qui redit 22b ; 21c, la
# variante de 22c qui ne se tourne pas ; 14d, une boucle sans début ni fin sur la planche.
import functools, json, os, sys
import numpy as np
from PIL import Image, ImageOps
import dos, poing, profil
from cases import HUIT, IMAGE, gif

A, ONZE, OUT = sys.argv[1:4]
QUELS = sys.argv[4:]   # sans rien, tous les GIF ; sinon ceux dont le nom commence ainsi ; la page montre ceux qui sont dans la sortie
os.makedirs(OUT, exist_ok=True)
RYTHMES = {"05-debout": 600, "06-coup-de-poing-en-flottant": IMAGE // 2}   # ms par frame, quand ce n'est pas celui de cases.py
# Ce qui flotte ne pose rien au sol, et la petite boule n'atteint pas la hauteur du repère : la case le centre en hauteur sur sa masse, et non par ses pieds (D-0141).
VOL = {"01-flotte-huit-directions", "02-morceaux-en-particules", "02bis-se-reconstitue", "03-flotte", "06-coup-de-poing-en-flottant",
       "02quater-se-forme-en-s-assemblant", "02ter-se-reconstitue-d-un-coup", "08-leve-la-tete", "09-aspire-et-souffle", "10-rugit-en-flottant", "14-petite-boule-a-pics"}


def T(rangee, debut=None, fin=None, envers=False, fois=1, suit=False, retour=False, vite=False):
    """Un morceau d'action : les frames debut à fin (comptées depuis 1) d'une rangée, à l'envers
    s'il le faut, répétées fois fois. Avec suit, chaque frame se cale sur la précédente au lieu de garder sa place dans
    la rangée : la planche y fait glisser le corps d'une image à l'autre. Avec retour, la dernière frame de la case tombe
    sur la première, l'écart réparti depuis ce morceau. Comme en 05 de la planche 11 (D-0110, D-0111). Avec vite, ses frames
    passent deux fois plus vite que celles des autres morceaux de l'aperçu, dont le rythme est alors de moitié (RYTHMES)."""
    return (rangee, debut, fin, envers, fois, suit, retour, vite)


# Les morceaux du groupe 2, posés sur le corps entier de profil, au visage blanc (g01:g) : la tête, le bras et la carapace y
# retombent au pixel près (88 à 96 % de leurs pixels), le ventre au mieux de ce que le bras et la carapace en laissent voir
# (D-0141 : « utilise tous les membres pour voir dark bowser entier se reconstituer »). Du plus loin au plus près de nous :
# (rangée, la place de ses deux frames dans g01:g, le départ de ses particules, son écart avant de se réunir).
MEMBRES = [("g06", [(24, 38), (24, 38)], 0, (4, 12)), ("g07", [(28, 13), (28, 13)], 6, (16, -6)),
           ("g04", [(0, 3), (0, 4)], 18, (-14, -8)), ("g05", [(26, 34), (26, 34)], 12, (-10, 14))]
TENUS = 6      # frames : les morceaux entiers, avant qu'ils se réunissent ou que la pointe apparaisse
REUNION = 8    # frames : le trajet des morceaux écartés jusqu'à leur place
ASSEMBLAGE = 16  # frames : les morceaux qui se forment en rejoignant leur place, et de combien de fois leur écart ils partent
LOIN = 1.6
POINTE = 4     # frames : la pointe de brume du bas, que la planche n'a pas en particules, descend d'une image à l'autre
FLOTTE = 12    # frames : Dark Bowser entier, qui flotte
PAREILLES = 60 # deux couleurs dont le rouge, le vert et le bleu diffèrent de moins, en tout

# Les actions : (fichier, titre, mode, [(case, légende, [morceaux], miroir)]). Le mode « action »
# joue les cases ensemble et tient leur dernière image ; « boucle » boucle chacune sur elle-même.
# Ce qui flotte et ce qui se tient sur ses jambes ne vont pas dans le même aperçu (D-0141).
ACTIONS = [
    ("01-flotte-huit-directions", "Visage blanc : flotte sur place, dans les huit directions",
     "boucle", [(d, d, [T(f"g01:{d}")], False) for d in HUIT]),
    ("02-morceaux-en-particules", "Visage blanc : la tête, le bras, la boule et la carapace se forment en particules, tiennent, se dissolvent",
     "action", [(m, nom, [T(f"g0{k}a"), T(f"g0{k}b", fois=3), T(f"g0{k}c")], False)
                for m, (k, nom) in enumerate([(4, "tête"), (5, "bras"), (6, "boule"), (7, "carapace")])]),
    ("02bis-se-reconstitue", "Visage blanc : ses morceaux se forment écartés, se réunissent, il flotte entier, puis se dissout",
     "action", [("g", "g · les morceaux entiers se réunissent", "ecart", False)]),
    # « ça se genere en s'assemblant comme le 2 ter, et [...] de tous les côtés comme le 3e du 2 bis » (D-0148)
    ("02quater-se-forme-en-s-assemblant", "Visage blanc : se forme en s'assemblant, de tous les côtés vers le centre, flotte, puis se dissout",
     "action", [("g", "g · chaque morceau se forme pendant qu'il rejoint sa place", "assemble", False),
                ("d", "d · la même, en miroir", "assemble", True)]),
    ("02ter-se-reconstitue-d-un-coup", "Visage blanc : apparaît entier d'un coup, sur place, flotte, puis se dissout",
     "action", [("g", "g · tous les morceaux se forment ensemble, à leur place", "ensemble", False),
                ("d", "d · la même, en miroir", "ensemble", True)]),
    ("03-flotte", "Museau beige : flotte sur place, ouvre et ferme la gueule, de profil, de face et de dos",
     "boucle", [("h", "h · créé : 23 sans ses jambes, sur la brume de 1", "flotte de dos", False),
                ("g", "g · 8b", [T("g08b")], False), ("d", "d · 8a", [T("g08a")], False), ("b", "b · 9", [T("g09")], False)]),
    ("04-marche-de-dos", "Museau beige : marche de dos, sur ses jambes",
     "boucle", [("h", "h · 24a", [T("g24a")], False)]),
    ("05-debout", "Museau beige : debout sur ses jambes, immobile, dans les huit directions (une image chacune)",
     "boucle", [(d, f"{d} · 23, image {k + 1}", [T("g23", k + 1, k + 1)], False) for k, d in enumerate(HUIT)]),
    # la pose neutre l'encadre, et chaque frame est où la planche la met (ORIGINES) : recalées sur le corps, elles faisaient
    # partir la tête en arrière quand il revient, puis en avant (D-0146) ; la planche, elle, la laisse où elle a frappé, puis la
    # relève. L'image d'avant le coup est celle de lui qui flotte la plus proche de l'armement.
    # De face, la planche a quatre frames de moins, une à l'armement, trois à la frappe : le poing tendu y est tenu quatre images
    # de plus, et tous commencent à armer, ont le poing tendu et reviennent à la même image (« les poings ne sont pas
    # synchronisés », D-0142) ; il lui faut trois frames pour frapper où de profil une suffit, et il partait avant (D-0144) : il
    # reste armé deux images de plus, les deux frames où il descend passent dans le temps de la leur, et la première, les bras
    # à peine baissés, ne se joue pas
    ("06-coup-de-poing-en-flottant", "Museau beige : coup de poing en flottant, de profil, de face et de dos (arme, tient, frappe, revient)",
     "action", [("h", "h · créé : 24b 24c 24d sans les jambes, sur la brume de 1", "poing de dos", False),
                ("g", "g · créé : b016_07 b016_15, sur la brume de 1", "poing de gauche", False),
                ("d", "d · 8a 12a 12b 12c 8a, la gueule retouchée", [T("g08a", 6, 7), T("g08a", 1, 1), T("g12a"), T("g12b"), T("g12c"), T("g08a", 1, 1)], False),
                ("b", "b · 9 10a 10b 11 9", [T("g09", 7, 7), T("g09", 1, 2), T("g10a"), T("g10b"), T("g10b", 1, 2), T("g11", 2, 3, vite=True), T("g11", 4, 4),
                                            T("g11", 5, 8, fois=2), T("g11", 9, 11), T("g09", 1, 1)], False)]),
    # la forme et le rythme du coup sur place du classique, que l'humain a validés (D-0140, D-0149) : la pose debout l'encadre, la
    # frappe une fois, le poing tenu cinq ; de dos, ce sont les images de la planche 9 ; ailleurs, celles du classique, aux
    # couleurs de Dark Bowser, où la planche les a : dans assets/bowser (D-0148 : « tu peux la faire dans toutes les directions ? »)
    ("07-coup-de-poing-debout", "Museau beige : coup de poing sur ses jambes, dans les huit directions (arme, frappe, tient, revient)",
     "action", [("h", "h · 23 24b 24c 24d 23", [T("g23", 1, 1, fois=4), T("g24b", suit=True), T("g24c", 1, 1, suit=True), T("g24c", 2, 2, suit=True, fois=5),
                                                T("g24d", suit=True, retour=True), T("g23", 1, 1, suit=True)], False)]
               + [(d, f"{d} · créé : {', '.join(poing.R16(d))}", f"poing debout {d}", False) for d in HUIT[1:]]),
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


ICI = os.path.dirname(os.path.abspath(__file__))
RECETTE = {a["nom"]: a["grilles"][0] for a in json.load(open(os.path.join(ICI, "possibilites.json")))["animations"]}
PLANCHE = np.asarray(Image.open(os.path.join(ICI, "../../planches/dark-bowser.png")).convert("RGB"))
# Où la planche met elle-même les frames du coup de poing en flottant. Elle les range à pas réguliers : dans son pas, chaque
# frame a gardé la place qu'elle a dans le jeu. Un profil est le miroir exact de l'autre, et la somme de leurs places donne
# l'axe du retournement, le même pour toutes les frames d'un groupe : le milieu de Bowser. De rangée en rangée, un pas aussi,
# 73 px de profil, 75 de face. Par rangée : cet axe, le haut de la rangée et le pas, en px de la planche.
ORIGINES = {"g08a": (63, 1944, 88), "g12a": (64, 2396, 104), "g12b": (64, 2469, 104), "g12c": (64, 2542, 104),
            "g08b": (63, 2019, 88),
            "g09": (56, 2097, 57), "g10a": (57, 2173, 73), "g10b": (57, 2248, 73), "g11": (57, 2323, 73)}


def origine(nom, k, im):
    """La place de l'image im, la frame k d'une rangée d'ORIGINES, comptée depuis l'axe et le haut de son pas : son sprite est
    cherché sur la planche, l'outil ayant rogné la case de la recette."""
    axe, haut, pas = ORIGINES[nom]
    case = RECETTE[nom]
    x, y = case["x"] + (k - 1) * case["largeur"], case["y"]
    plein = np.any(PLANCHE[y:y + case["hauteur"], x:x + case["largeur"]] != PLANCHE[0, 0], -1)
    gauche, dessus = int(np.nonzero(plein.any(0))[0][0]), int(np.nonzero(plein.any(1))[0][0])
    return x + gauche - im.getbbox()[0] - (k - 1) * pas - axe, y + dessus - im.getbbox()[1] - haut


SUIT = 10   # px : de combien, au plus, une frame marquée suit se cale autour du bas de la précédente


def sequence(morceaux, miroir):
    """Les frames d'une case, chacune avec sa place : [(image, (x, y))]."""
    places, sortie, depuis = {}, [], None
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
            for n, im in enumerate(choisies * fois):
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
            if nom in ORIGINES:
                sortie += [(profil.fermer(im, k, rangee("g08a")) if nom == "g12c" else im, origine(nom, k, im))
                           for k, im in zip(range(debut or 1, len(frames) + 1), choisies)] * fois
                continue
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
    if miroir:
        droite = max(p[0] + im.width for im, p in sortie)
        sortie = [(ImageOps.mirror(im), (droite - p[0] - im.width, p[1])) for im, p in sortie]
    return sortie


def ralentir(s, morceaux):
    """Les frames d'une case, chacune deux fois, au rythme de moitié : au même rythme qu'avant, sauf celles d'un morceau vite."""
    vite = [v for nom, debut, fin, _, fois, _, _, v in morceaux for _ in range(fois * len(rangee(nom)[(debut or 1) - 1:fin or None]))]
    return [f for f, v in zip(s, vite) for _ in range(1 if v else 2)]


def sur_place(im, morceau, place):
    """Les particules im posées sur leur morceau, qui est à place : au plus près de son milieu, là où le plus d'entre elles
    tombent sur lui, et sur sa couleur."""
    im = im.crop(im.getbbox())
    a, b = np.asarray(im).astype(int), np.asarray(morceau).astype(int)
    ys, xs = np.nonzero(a[..., 3])
    v, u = np.nonzero(b[..., 3])
    mx, my = round(u.mean() - xs.mean()), round(v.mean() - ys.mean())

    def note(d):
        y, x = ys + d[1], xs + d[0]
        dedans = (y >= 0) & (y < b.shape[0]) & (x >= 0) & (x < b.shape[1])
        sous = b[y.clip(0, b.shape[0] - 1), x.clip(0, b.shape[1] - 1)]
        dessus = dedans & (sous[:, 3] > 0)
        pareils = dessus & (np.abs(sous[:, :3] - a[ys, xs, :3]).sum(1) < PAREILLES)
        return dessus.sum() + pareils.sum() / 2 - len(ys) * (abs(d[0] - mx) + abs(d[1] - my)) / 50

    dx, dy = max(((x, y) for x in range(mx - 6, mx + 7) for y in range(my - 6, my + 7)), key=note)
    return im, (place[0] + dx, place[1] + dy)


def reconstituer(facon, miroir):
    """Dark Bowser entier fait de ses quatre morceaux (MEMBRES), puis qui flotte et se dissout. La façon : « ecart », les
    morceaux se forment l'un après l'autre, à l'écart de leur place, puis la rejoignent ; « ensemble », tous à la fois, à leur
    place, et il est là dès qu'ils sont formés ; « assemble », tous à la fois et à l'écart, chacun d'un côté, et leurs particules
    se forment pendant qu'ils rejoignent leur place (D-0148) : la planche les fait dériver de haut en bas, chaque dessin se pose
    donc sur son morceau (sur_place). Les images, toutes sur la toile de g01:g agrandie de M px ; et la première où il est entier,
    sur laquelle la case se centre."""
    M = 24
    ecartes, assembles = facon == "ecart", facon == "assemble"
    ensemble = not ecartes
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
        if assembles:
            # la planche redit ses premiers dessins, presque vides, un peu plus bas : chacun a ici le même temps, et les morceaux
            # se voient venir ; un dessin est nouveau quand il a plus de particules
            plein = lambda im: int((np.asarray(im)[..., 3] > 0).sum())
            dessins = [im for k, (im, _) in enumerate(formes[nom]) if not k or plein(im) > 1.05 * plein(formes[nom][k - 1][0])]
            poses = [sur_place(im, *tenus[nom][0]) for im in dessins]
            formes[nom] = [poses[k * len(poses) // ASSEMBLAGE] for k in range(ASSEMBLAGE)]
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
        t = i / (reunis - 1) if assembles else min(1, max(0, (i - pleins - TENUS + 1) / REUNION))
        reste = 1 - t * t * (3 - 2 * t)
        images.append(poser(quoi, LOIN * reste if assembles else reste if ecartes else 0))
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


# Le coup de poing de dos, image par image au rythme de moitié de 06 : (rangée, frame, combien d'images de 40 ms, de combien de
# px la pointe de brume penche, de combien il descend). Elle penche à l'opposé du bras armé, puis du côté d'où il frappe, comme
# de face (g10b, g11) ; le poing armé, puis tendu, il monte et descend d'un pixel, comme de profil (g13b, g13c). Armé, tendu et
# de retour aux mêmes images que les autres (D-0142, D-0144).
POING_DE_DOS = [("g24b", 1, 2, -1, 0), ("g24b", 2, 2, -3, 0), ("g24b", 3, 2, -4, 1), ("g24b", 4, 2, -5, 1), ("g24b", 5, 2, -5, 0), ("g24b", 6, 2, -6, 1),
                ("g24b", 7, 2, -6, 0), ("g24b", 6, 2, -6, 1), ("g24b", 7, 2, -6, 0), ("g24b", 8, 2, 0, 0), ("g24c", 1, 2, 4, 0),
                *(("g24c", 2, 2, 6, k % 2) for k in range(7)), ("g24d", 1, 2, 5, 0),
                ("g24d", 2, 2, 3, 0), ("g24d", 3, 1, 2, 0), ("g24d", 4, 2, 1, 0), ("g24d", 5, 1, 0, 0)]


def flotte_de_dos():
    """Les sept frames de Dark Bowser qui flotte, de dos, au museau beige : créées (dos.py), sur la toile de g23."""
    return [(im, (0, 0)) for im in dos.flotte(rangee("g23")[0], rangee("g01:h"))]


def poing_de_dos():
    """Le coup de poing de dos, en flottant, créé (dos.py) : chaque frame du coup sur ses jambes, à la place qu'elle a en 07,
    sans elles et sur la pointe de brume, dont les quatre images se suivent sans s'arrêter ; la pose qui flotte l'encadre."""
    neutre, fantomes = flotte_de_dos(), rangee("g01:h")
    calees = sequence([T("g23", 1, 1), T("g24b", suit=True), T("g24c", suit=True), T("g24d", suit=True, retour=True)], False)
    places = dict(zip([("g23", 1), *(("g24b", k) for k in range(1, 9)), ("g24c", 1), ("g24c", 2), *(("g24d", k) for k in range(1, 6))], calees))
    images = [neutre[k] for k in (5, 6, 0) for _ in range(2)]
    for nom, k, fois, penche, bas in POING_DE_DOS:
        im, (x, y) = places[nom, k]
        for _ in range(fois):
            images.append((dos.sur_la_brume(im, fantomes[len(images) // 2 % 4], penche), (x, y + bas)))
    return images + [neutre[0]]


# Le coup vers la gauche, du bras droit, aux instants des trois autres (D-0142, D-0144) : (rangée du classique, frame), 80 ms
# chacune, entre deux poses qui flottent. Il arme, attend, frappe ; le poing tendu vibre, deux images qui reviennent, comme dans le
# coup glissé du classique, sans la première, où il l'est presque ; puis il revient.
POING_DE_GAUCHE = [*(("b016_07", k) for k in (1, 2, 3, 4, 5, 6, 7, 6, 7, 8)), *(("b016_15", k) for k in (2, 3, 2, 3, 2, 3, 2, 3, 2, 7, 8, 9))]
peintre = functools.cache(poing.Peintre)   # il apprend une fois, au premier aperçu qui s'en sert


def poing_de_gauche():
    """Le coup de poing vers la gauche, en flottant, créé (poing.py, profil.py), chaque frame à la place que le coup glissé du
    classique lui donne (assets/bowser) ; la pose qui flotte l'encadre, la première frame calée dessus."""
    neutre, fantomes = rangee("g08b"), rangee("g01:h")
    places, frames = poing.places("glisse_g"), []
    for n, (nom, k) in enumerate(POING_DE_GAUCHE):
        im = Image.fromarray(profil.flotter(peintre().frame(nom, k), nom, k, poing.BORD, fantomes[n % 4], 0))
        x, y = places[nom, k]
        frames.append((im, (x - poing.BORD, y - poing.BORD)))
    (dx, dy), _ = superposition(neutre[0], frames[0][0])
    x0, y0 = origine("g08b", 1, neutre[0])
    x, y = x0 + dx - frames[0][1][0], y0 + dy - frames[0][1][1]
    pose = [(neutre[k - 1], origine("g08b", k, neutre[k - 1])) for k in (6, 7, 1)]
    # deux fois chacune, au rythme de moitié de 06
    return [f for f in pose + [(im, (a + x, b + y)) for im, (a, b) in frames] + pose[-1:] for _ in range(2)][:-1]


def poing_debout(direction):
    """Le coup de poing sur ses jambes, joué comme celui du classique (assets/bowser) : ses poses, une à une, aux couleurs de Dark Bowser."""
    return [(Image.fromarray(im), place) for im, place in poing.jouer(peintre(), f"sur_place_{direction}")]


CREES = {"flotte de dos": flotte_de_dos, "poing de dos": poing_de_dos, "poing de gauche": poing_de_gauche,
         **{f"poing debout {d}": functools.partial(poing_debout, d) for d in HUIT[1:]}}


# Par aperçu : ce qui lui manque sur la planche 9, puis ce que la planche 11, le Bowser classique, a pour le compléter, par
# le numéro de ses aperçus (../bowser-overworld/explications.md).
MANQUES = {
    "01-flotte": ("rien ; déjà dans `assets/player_fantome` (D-0101)", "—"),
    "02-morceaux": ("rien", "—"),
    "02quater-se-forme": ("les autres directions que de profil ; les particules de la pointe de brume du bas, faites par l'aperçu", "—"),
    "02bis-se-reconstitue": ("les autres directions que de profil ; les particules de la pointe de brume du bas, que l'aperçu fait descendre", "—"),
    "02ter-se-reconstitue": ("les autres directions que de profil ; les particules de la pointe de brume du bas, faites par l'aperçu", "—"),
    "03-flotte": ("flotter au museau beige de trois quarts ; de dos, créé par l'aperçu : debout de dos (05) sans ses jambes, sur la brume de 01", "rien qui flotte"),
    "04-marche-de-dos": ("les sept autres directions", "la marche dans les huit directions (01) : l'essai, plus bas"),
    "05-debout": ("il est immobile", "la respiration, debout, huit directions (03)"),
    "06-coup-de-poing-en-flottant": ("les quatre directions de trois quarts. Créés par l'aperçu : de dos, 07 sans les jambes, sur la brume de 01 ; vers la gauche, "
                                     "le coup du classique, qui frappe du bras droit, celui du fond, recoloré de même. La planche n'a qu'un profil, l'autre en est "
                                     "le miroir et changeait de bras : est gardé celui vers la droite, du bras droit aussi, comme de dos. De face, elle frappe du "
                                     "gauche", "rien en flottant"),
    "07-coup-de-poing-debout": ("de dos, rien ; les sept autres directions, créées par l'aperçu : les images du classique, recolorées, avec la crête, les yeux et "
                                "les sourcils de Dark Bowser", "le même coup, au même rythme (05, sur place)"),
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
           "h": [("g23", [1])], **{d: [("g23", [HUIT.index(d) + 1])] for d in ("hd", "bd", "bg", "hg")}}
NOMS = {"02bis": "02 bis", "02quater": "02 quater", "02ter": "02 ter (gardé de côté)"}   # ce que la page en dit, sinon leur numéro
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
        cree = isinstance(morceaux, str)
        ims = [im for im, _ in (CREES[morceaux]() if cree else sequence(morceaux, False))]
        pas = max(changement(a, b) for a, b in zip(ims, ims[1:]))
        neutres = [rangee(r)[i - 1] for r, k in NEUTRES["g" if miroir else case] for i in k] + ([im for im, _ in flotte_de_dos()] if cree and case == "h" else [])
        ecart = lambda im: min(changement(n, im) for n in neutres)
        bouts = [ecart(ims[0]), ecart(ims[-1])] if mode == "action" else [min(map(ecart, ims))]
        dit.append((case, *("🟢" if c <= DIRECTE else "🟡" if c <= pas else "🔴" for c in bouts)))
    phrase = lambda signes: "au début {}, à la fin {}".format(*signes) if len(signes) == 2 else signes[0]
    if len({d[1:] for d in dit}) == 1:
        return phrase(dit[0][1:])
    return " ; ".join(f"{d[0]} : {phrase(d[1:])}" for d in dit)


# Ce qui change dans les aperçus refaits qui attendent la réponse de l'humain (D-0148) : leur page, a-valider/README.md. Quand il
# l'aura dit, ils remplaceront les autres, et cette page s'en ira.
CHANGE = {
    "02bis": "ses deux premières cases sont parties, comme demandé.",
    "02quater": "la version nouvelle, entre 02 ter et 02 bis : chaque morceau se forme en particules pendant qu'il rejoint sa place, et ils viennent de tous "
                "les côtés. Elle remplace 02 ter version 2, qui s'en va.",
    "06": "**vers la gauche**, un coup créé, du bras droit, comme vers la droite et de dos : la planche n'avait qu'un profil et son miroir, qui changeait de "
          "bras. De face, la planche frappe du gauche ; rien n'y a changé. **Vers la droite**, quand le poing revient, la gueule ne se rouvre plus : la planche la "
          "montrait grande ouverte deux images, puis à demi, puis fermée ; elle est à demi ouverte, puis ne fait que se fermer.",
    "07": "les sept autres directions, créées : les images du classique, recolorées, avec la crête, les yeux et les sourcils de Dark Bowser, au rythme du coup "
          "que tu as validé chez le classique (05, sur place). De dos, rien n'a changé.",
}


def ecrire_attente(dossier):
    """La page des aperçus refaits qui attendent : ce qui change dans chacun."""
    with open(os.path.join(dossier, "README.md"), "w") as page:
        page.write("# Aperçus de la planche 9 refaits, à valider\n\n"
                   "Tes retours du 23 décembre (D-0148). Quand tu l'auras dit, ils prendront leur place sur [la page](../README.md). Deux autres y sont\n"
                   "déjà : 03, où les quatre directions respirent maintenant au même rythme, et, tout en bas, la marche recolorée, sans points gris sous la mâchoire.\n")
        for fichier, titre, _, _ in ACTIONS:
            nom = fichier.split("-")[0]
            if os.path.exists(os.path.join(dossier, f"{fichier}.gif")):
                page.write(f"\n## {NOMS.get(nom, nom)}\n\n![{titre}]({fichier}.gif)\n\nCe qui change : {CHANGE[nom]}\n")


def ecrire_page(dossier):
    """README.md dans dossier : une section par aperçu, ce qui lui manque et ce que la planche 11 a, puis l'essai de
    recolorer.py, s'il est là aussi. Un texte court : long, la page clignotait dans l'application GitHub (J-2026-12-13-L)."""
    if os.path.basename(os.path.normpath(dossier)) == "a-valider":
        return ecrire_attente(dossier)
    with open(os.path.join(dossier, "README.md"), "w") as page:
        page.write("# Aperçus de la planche 9, Dark Bowser\n\n"
                   "Une action par GIF, ses directions dedans, faits par `apercus.py`. À dire (T-0065) : si chacun\n"
                   "correspond à son titre, et quoi extraire. Sous chacun, ce qui lui manque, et ce que le Bowser\n"
                   "classique, la planche 11, a pour le compléter ([ses aperçus](../bowser-overworld/explications.md)).\n\n"
                   "Les traits bleus se croisent au milieu de Dark Bowser ; debout, 32 px au-dessus de ses pieds, là où le\n"
                   "jeu le centrera. La pose neutre, flottant ou debout : 🟢 l'action en part, ou y revient, directement ; 🟡 en une image, un pas comme elle en fait elle-même ; 🔴\n"
                   "la planche n'a pas ce qui l'y relie.\n")
        for fichier, titre, mode, cases in ACTIONS:
            if not os.path.exists(os.path.join(dossier, f"{fichier}.gif")):
                continue
            manque, onze = next(m for debut, m in MANQUES.items() if fichier.startswith(debut))
            # 02, ses bis, quater et ter : il se forme de rien, et se dissout ; les trois derniers passent par lui entier, qui flotte
            entier = "il devient 01, entier, puis se dissout"
            neutre = {"02": "aucune : des morceaux seuls", "02bis": entier, "02quater": entier, "02ter": entier}.get(fichier.split("-")[0]) \
                or NEUTRE_A_LA_MAIN.get(fichier.split("-")[0]) or transition(mode, cases)
            page.write(f"\n## {NOMS.get(fichier.split('-')[0], fichier.split('-')[0])} — {titre}\n\n![{titre}]({fichier}.gif)\n\n"
                       f"- il manque : {manque}\n- la planche 11 a : {onze}\n- pose neutre : {neutre}\n")
        if not os.path.exists(os.path.join(dossier, "essai-marche-recoloree.gif")):
            return
        page.write("\n## Ce que Dark Bowser n'a pas du tout\n\n"
                   "Le classique a aussi, entre autres, la nage (04), le souffle de feu (06), le saut (07) et la carapace qui\n"
                   "glisse (08), dans les huit directions ; rire (10), la rage (30) ou blessé (33), dans une ou deux.\n\n"
                   "## Essai — la marche du classique, recolorée en Dark Bowser\n\n"
                   "![La marche du Bowser classique, recolorée en Dark Bowser](essai-marche-recoloree.gif)\n\n"
                   "Faite par `recolorer.py`, sans retouche à la main (D-0141). De face, de profil et de trois quarts face, la\n"
                   "tête est celle de Dark Bowser debout (05), entière : ses yeux, ses dents, ses cornes, sa crinière ; elle suit\n"
                   "celle du classique, sa gueule ne bouge donc pas quand il marche. De trois quarts face, rien ne dépasse de la\n"
                   "mâchoire : le poing du fond, quand il se lève, passe dessous, son avant-bras dans l'ombre, noir. De dos, la crête est la\n"
                   "sienne, fine. Le corps prend ses couleurs des frames que les deux Bowser ont en commun. Au centre, la vraie\n"
                   "marche de dos de Dark Bowser, pour comparer à h.\n\n"
                   "### Le ventre, de face\n\n"
                   "![La marche de face, chez le Bowser classique et une fois recolorée](essai-ventre-de-face.gif)\n\n"
                   "Il rebondit chez les deux : en cinq images, il descend de 5 px, puis remonte de 3 en une seule. Les raies sont aux\n"
                   "mêmes places, au pixel près. Chez Dark Bowser, la gueule reste fermée au lieu de descendre avec lui : on le voit un peu plus.\n")


if __name__ == "__main__":
    for fichier, titre, mode, cases in ACTIONS:
        if QUELS and not fichier.startswith(tuple(QUELS)):
            continue
        # une action se centre sur sa première image ; en 02, sur le morceau entier, et non sur ses premières particules
        repere, seqs = 11 if fichier.startswith("02-") else 0, []
        for case, legende, morceaux, miroir in cases:
            if isinstance(morceaux, str):
                images, repere = (CREES[morceaux](), 0) if morceaux in CREES else reconstituer(morceaux, miroir)
                seqs.append((case, legende, images, repere))
            else:
                s = sequence(morceaux, miroir)
                # un aperçu qui a un morceau vite joue ses autres frames deux fois, au rythme de moitié ; une case créée, une façon et
                # non des morceaux, n'en dit rien : prise pour un morceau vite, elle ralentissait les autres de 03 (D-0148)
                seqs.append((case, legende, ralentir(s, morceaux) if any(m[-1] for c in cases if not isinstance(c[2], str) for m in c[2]) else s, repere))
        gif(os.path.join(OUT, f"{fichier}.gif"), titre, mode, seqs, fichier in VOL, RYTHMES.get(fichier))
    ecrire_page(OUT)
    print("aperçus écrits sous", OUT)
