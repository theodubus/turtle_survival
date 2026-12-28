# Aperçus de la planche 9, Dark Bowser (L-0032, T-0064) : ce que la planche permet de faire, une
# action par GIF, complète du début à la fin, toutes ses directions dedans, titrée par ce qu'elle
# fait (C-0019). Les frames viennent de la recette d'aperçu, qui découpe chaque rangée de la
# planche en une animation (g01 à g25d), hors de assets/ :
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames>
#   node outils/extraire-planche.js sources/apercus/bowser-overworld/possibilites.json <frames11>
#   python3 sources/apercus/dark-bowser/apercus.py <frames> <frames11> <sortie> [début de nom de GIF, ou reference…]
# Les frames de la planche 11, le Bowser classique, servent aux images créées de 03, 06 et 07 (biais.py, diagonale.py, poing.py, profil.py), de 09 et 16 (cri.py), de 12
# (boule.py) et de 13 (culbute.py). En 08, les images grises de la planche 9 prennent les couleurs de ses beiges (souffle.py) ; en 14, la petite boule se redessine
# d'après la grosse (petite.py) ; en 15, deux images relient 11 à 10 (rugir.py).
# Une action réunit les morceaux de rangées qui la font, même loin l'un de l'autre sur la planche :
# un coup de poing, c'est l'armer, le tenir, frapper et revenir. Chaque morceau se cale sur la
# frame déjà posée qui lui ressemble le plus, au mieux de leur superposition, sauf où la planche dit elle-même sa place
# (ORIGINES) ; une rangée déjà posée garde la sienne. Ce qui n'est pas sur la planche est dit dans la légende : un retour joué à
# l'envers, une direction faite par miroir. Le rythme est celui de l'aperçu, pas celui du jeu.
# Laissés de côté : les groupes 2 et 3, qui redisent le groupe 1 ; 15c et 16c, le retour de la tête levée, que 08 ne prend pas : il souffle ; 22d, qui redit 22b ; 21c, la
# variante de 22c qui ne se tourne pas ; 14d, une boucle sans début ni fin sur la planche.
import functools, json, multiprocessing, os, sys
import numpy as np
from PIL import Image, ImageOps
import biais, boule, buste, cri, culbute, diagonale, dos, petite, poing, profil, rugir, souffle
from cases import HUIT, IMAGE, gif

A, ONZE, OUT = sys.argv[1:4]
QUELS = sys.argv[4:]   # sans rien, tous les GIF ; sinon ceux dont le nom commence ainsi ; la page montre ceux qui sont dans la sortie
os.makedirs(OUT, exist_ok=True)
RYTHMES = {"05-debout": 600, "06-coup-de-poing-en-flottant": IMAGE // 2, "07-coup-de-poing-debout": IMAGE // 2}   # ms par frame, quand ce n'est pas celui de cases.py
# La case centre en hauteur la masse de Dark Bowser, et non ses pieds : ce qui flotte ou roule ne pose rien au sol (D-0141) ; et debout, de face, il est plus
# ramassé, sa masse 27 px au-dessus de ses pieds, et 32 ou 33 ailleurs : calé par eux, il paraissait 5 px trop bas (« pas centrés verticalement », D-0155)
PAR_LA_MASSE = {"01-flotte-huit-directions", "02-se-forme-en-s-assemblant", "03-flotte", "05-debout", "06-coup-de-poing-en-flottant", "07-coup-de-poing-debout",
                "08-aspire-et-souffle", "09-rugit-en-flottant", "10-rugit-debout", "12-boule-a-pics", "13-culbute", "14-petite-boule-a-pics", "16-rugit-sur-ses-jambes"}
# De combien de px une case descend encore. De face, en 03, sa brume est presque toute cachée par son ventre et ses poings : sa masse le mettait trop haut (D-0155).
# De debout (05) à flottant, sa tête descend de 3 à 5 px dans les autres directions, et de 1 seulement de face ; de 3 ainsi
BAISSE = {"03-flotte": {"b": 2}}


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
# (rangée, sa place dans g01:g, son écart : de quel côté elle vient, et repart).
MEMBRES = [("g06", (24, 38), (4, 12)), ("g07", (28, 13), (16, -6)), ("g04", (0, 3), (-14, -8)), ("g05", (26, 34), (-10, 14))]
ASSEMBLAGE = 16  # frames : les morceaux qui se forment en rejoignant leur place, et de combien de fois leur écart ils partent
LOIN = 1.6
FLOTTE = 12    # frames : Dark Bowser entier, qui flotte
PAREILLES = 60 # deux couleurs dont le rouge, le vert et le bleu diffèrent de moins, en tout

# 08 : il flotte, aspire, retient son souffle, souffle, et il flotte. La gueule grande ouverte est, chez lui qui flotte, celle de l'image 4 : il part de là, y revient, et
# la boucle reprend à la 5, le temps que sa crête se pose (souffle.coiffer)
SOUFFLE = [T("g08b", 5, 7), T("g08b"), T("g08b", 1, 4), T("g16a"), T("g16b"), T("g22c"), T("g22a", fois=2), T("g22b", 1, 19), T("g22b", 20, 20, fois=2), T("g08b", 4, 4)]

# 09 et 16 : par direction, les rangées du souffle de feu du classique
CRIS = {d: " ".join(f"b017_{n + k:02d}" for n in (1, 9, 17)) for k, d in enumerate(HUIT)}

# Les actions : (fichier, titre, mode, [(case, légende, [morceaux], miroir)]). Le mode « action »
# joue les cases ensemble et tient leur dernière image ; « boucle » boucle chacune sur elle-même.
# Ce qui flotte et ce qui se tient sur ses jambes ne vont pas dans le même aperçu (D-0141).
ACTIONS = [
    ("01-flotte-huit-directions", "Visage blanc : flotte sur place, dans les huit directions",
     "boucle", [(d, d, [T(f"g01:{d}")], False) for d in HUIT]),
    # « ça se genere en s'assemblant [...] de tous les côtés » (D-0148), et « qu'il se redisperce dans tous les sens comme à la formation » (D-0151)
    ("02-se-forme-en-s-assemblant", "Visage blanc : se forme en s'assemblant, de tous les côtés vers le centre, flotte, puis se disperse de tous les côtés",
     "action", [("g", "g · chaque morceau se forme en rejoignant sa place, et se défait en la quittant", "assemble", False),
                ("d", "d · la même, en miroir", "assemble", True)]),
    # de trois quarts : « tu peux faire les versions diagonales maintenant ? » (D-0154)
    ("03-flotte", "Museau beige : flotte sur place, ouvre et ferme la gueule, dans les huit directions",
     "boucle", [("h", "h · créé : 23 sans ses jambes, sur la brume de 1", "flotte de dos", False),
                ("hd", "hd · créé : 23 sur la brume de 1", "flotte hd", False), ("hg", "hg · hd en miroir", "flotte hg", False),
                ("bd", "bd · créé : b061_04 sur la brume de 1", "flotte bd", False), ("bg", "bg · bd en miroir", "flotte bg", False),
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
    # de trois quarts : « tu pourrais aussi me faire les versions diagonales ? » (D-0155)
    ("06-coup-de-poing-en-flottant", "Museau beige : coup de poing en flottant, dans les huit directions (arme, tient, frappe, revient)",
     "action", [("h", "h · créé : 24b 24c 24d sans les jambes, sur la brume de 1", "poing de dos", False),
                *((d, f"{d} · créé : {diagonale.COUPS[d][0]} {diagonale.COUPS[d][3][0]}, sur la brume de 1", f"poing {d}", False) for d in ("hd", "hg", "bd", "bg")),
                ("g", "g · créé : b016_07 b016_15, sur la brume de 1", "poing de gauche", False),
                ("d", "d · 8a 12a 12b 12c 8a, retouché", "poing de droite", False),
                ("b", "b · 9 10a 10b 11 9", [T("g09", 7, 7), T("g09", 1, 2), T("g10a"), T("g10b"), T("g10b", 1, 2), T("g11", 2, 3, vite=True), T("g11", 4, 4),
                                            T("g11", 5, 8, fois=2), T("g11", 9, 11), T("g09", 1, 1)], False)]),
    # les poses et les places du coup sur place du classique, que l'humain a validées (D-0140, D-0149) : la pose debout l'encadre ; de
    # dos, ce sont les images de la planche 9 ; ailleurs, celles du classique, aux couleurs de Dark Bowser (D-0148 : « tu peux la faire
    # dans toutes les directions ? ») ; les huit poings partent, sont tendus et rentrent ensemble (poing.TEMPS, D-0151)
    ("07-coup-de-poing-debout", "Museau beige : coup de poing sur ses jambes, dans les huit directions (arme, frappe, tient, revient)",
     "action", [(d, "h · 23 24b 24c 24d 23" if d == "h" else f"{d} · créé : {', '.join(poing.R16(d))}", f"poing debout {d}", False) for d in HUIT]),
    # la planche a la tête qui se lève deux fois, grise (21a, 21b) et beige (16a, 16b) ; la suite, que grise : « j'aimerais garder que la 9, mais en
    # version ventre et pics beige » (D-0160), et 08, qui ne faisait que lever la tête, s'en va. Les mêmes images que cet ancien 09, dans le même ordre ; à la
    # fin, « il se fige » (D-0161) : il se remet à flotter, là où il a commencé, une boucle, dont la dernière image ne se tient pas. Sa crête tourne avec sa tête, et
    # prend un peu de retard sur elle (crete.py, D-0169)
    ("08-aspire-et-souffle", "Museau beige : aspire tête levée, retient son souffle face à nous, puis souffle, en flottant",
     "boucle", [("g", "g · 8b 16a 16b, puis 22c 22a 22b, recolorés, 8b", "souffle g", False),
                ("d", "d · les mêmes, en miroir", "souffle d", False)]),
    # « faire les deux variantes dans les 8 directions » (D-0162) : la planche n'a que la face ; le souffle de feu du classique est le même geste (cri.py). La
    # pose qui flotte l'encadre. De face, « je ne veux plus que le ventre gonfle, je veux comme bowser classique » (D-0166) : buste.py
    ("09-rugit-en-flottant", "Museau beige : rugit en flottant, dans les huit directions (se cabre, se jette en avant, rugit, revient)",
     "action", [(d, "b · 9 14a (buste retouché) 14b 14c 9" if d == "b" else f"{d} · créé : {CRIS[d]}, sur la brume de 1", f"cri en flottant {d}", False) for d in HUIT]),
    ("10-rugit-debout", "Museau beige : rugit de face, debout sur ses jambes",
     "boucle", [("b", "b · 25", [T("g25")], False)]),
    ("11-se-pose-sur-ses-jambes", "Museau beige : ouvre la gueule, se fait pousser les jambes et se pose, de face",
     "action", [("b", "b · 17a 18a 18b 18c 18d 20a 20b", [T("g17a"), T("g18a"), T("g18b"), T("g18c"), T("g18d"), T("g20a"), T("g20b")], False)]),
    # 19a tient quatre directions, trois frames chacune : les frames de la boule du classique (b073_01 et b073_03 de la planche 11, à l'envers en b et g),
    # et 17b celles de sa culbute de face (b073_21). Deux animations, que l'aperçu enchaînait de lui-même : la planche n'a pas d'image de l'une à l'autre (D-0155)
    # de trois quarts : « tu saurais la faire dans toutes les directions ? » (D-0157)
    ("12-boule-a-pics", "Museau beige : la boule à pics, qui roule, dans les huit directions",
     "boucle", [("h", "h · 19a, 1 à 3", [T("g19a", 1, 3)], False),
                *((d, f"{d} · créé : {boule.DIAGONALES[d][0]}", f"boule {d}", False) for d in ("hd", "hg", "bd", "bg")),
                ("g", "g · 19a, 10 à 12", [T("g19a", 10, 12)], False),
                ("d", "d · 19a, 4 à 6", [T("g19a", 4, 6)], False), ("b", "b · 19a, 7 à 9", [T("g19a", 7, 9)], False)]),
    # « ça se fait aussi dans toutes les directions en utilisant les frames de bowser classique ? » (D-0159)
    ("13-culbute", "Museau beige : culbute, roulé sur lui-même, dans les huit directions",
     "boucle", [(d, {"b": "b · 17b", "h": "h · 17b, la tête en bas"}.get(d, f"{d} · créé : {culbute.NOMS[d]}"), f"culbute {d}", False) for d in HUIT]),
    # « c'est vraiment une image fixe et deux autres images ? Pas une seule animation ? » (D-0160) : une seule, rangée comme la grosse (19a), une rangée
    # par direction, une image droite puis deux penchées
    # les six autres directions : « ok fais dans toutes les directions » (D-0162)
    ("14-petite-boule-a-pics", "La petite boule à pics, qui roule, dans les huit directions",
     "boucle", [(d, {"g": "g · 19b, 19c 1 et 2", "d": "d · 19b, 19c 3 et 4"}.get(d, f"{d} · redessinée"), f"petite boule {d}", False) for d in HUIT]),
    # « une animations bonus qui enchaîne ce qui se passe sur la 11 et 10 proprement » (D-0161)
    ("15-se-pose-puis-rugit", "Museau beige : se fait pousser les jambes, se pose, puis rugit, debout, de face (bonus : 11 puis 10)",
     "action", [("b", "b · 9, 17a à 20b, 25 trois fois, 23", "se pose et rugit", False)]),
    # « 09 tu peux le faire avec une version avec des pieds » (D-0162)
    ("16-rugit-sur-ses-jambes", "Museau beige : la 09 avec des pieds : rugit sur ses jambes, dans les huit directions (se cabre, se jette en avant, rugit, revient)",
     "action", [(d, "b · créé : 14a 14b 14c, sur le corps de 25 et de b017" if d == "b" else f"{d} · créé : {CRIS[d]}", f"cri debout {d}", False) for d in HUIT]),
]

# Ce qui attend la réponse de l'humain sur un test : par aperçu, le suffixe de sa version, qui se fait dans a-valider/, et ce que la page dit de celle qui est à sa
# place, repliée dessous. La réponse donnée, chaque GIF prend sa place, et cette table se vide. Les derniers : les cheveux de 08, 09 et 16 (D-0170)
A_VALIDER = {}
# Le Bowser classique qui crache du feu, à côté des aperçus qui viennent de lui, 09 et 16 : « j'aimerais aussi avoir le bowser classique qui crache du feu comme
# référentiel pour comparer » (D-0167). Les poses du jeu, validées (D-0140), aux instants de 09 et 16 : à la même image, le même geste
REFERENCE = ("reference/souffle-de-feu-du-classique", "Le Bowser classique : souffle du feu, dans les huit directions, aux mêmes instants que 09 et 16",
             "action", [(d, f"{d} · {CRIS[d]}", f"souffle du classique {d}", False) for d in HUIT])
COMPARES = ("09-rugit-en-flottant", "16-rugit-sur-ses-jambes")


def rangee(nom):
    """Les frames d'une rangée ; « g01:b » prend la direction b de l'animation g01 ; les grises que souffle.py peint, beiges."""
    if nom in souffle.GRISES:
        return souffle.rangee(nom)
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
            "g09": (56, 2097, 57), "g10a": (57, 2173, 73), "g10b": (57, 2248, 73), "g11": (57, 2323, 73),
            # 09 : le corps de sa dernière frame est celui de la première, à la même hauteur ; calées l'une sur l'autre, il finissait 4 px trop bas
            "g14a": (62, 2832, 89), "g14b": (64, 2902, 89), "g14c": (64, 2973, 89),
            # 08 : g16a et g16b sont le miroir de g15a et g15b ; g21b redit g16b, et ses rangées suivent, 91 px plus bas chacune
            "g16a": (52, 3380, 102), "g16b": (52, 3465, 102), "g22a": (44, 4490, 83), "g22b": (44, 4581, 83), "g22c": (44, 4672, 83)}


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
                sortie += [(im, origine(nom, k, im)) for k, im in zip(range(debut or 1, len(frames) + 1), choisies)] * fois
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


def assembler(miroir):
    """Dark Bowser entier fait de ses quatre morceaux (MEMBRES) : chacun vient de son côté, et ses particules se forment pendant qu'il
    rejoint sa place (D-0148) ; puis il flotte, et repart comme il est venu, les mêmes images à l'envers (D-0151). La planche fait
    dériver les particules de haut en bas : chaque dessin se pose donc sur son morceau (sur_place). Les images, toutes sur la toile
    de g01:g agrandie de M px ; et la première où il est entier, sur laquelle la case se centre."""
    M = 24
    corps = rangee("g01:g")
    toile = (corps[0].width + 2 * M, corps[0].height + 2 * M)
    plein = lambda im: int((np.asarray(im)[..., 3] > 0).sum())
    formes, entiers = {}, {}
    for nom, place, _ in MEMBRES:
        im = rangee(nom + "b")[0]
        entiers[nom] = im.crop(im.getbbox())
        # la planche redit ses premiers dessins, presque vides, un peu plus bas : chacun a ici le même temps, et les morceaux
        # se voient venir ; un dessin est nouveau quand il a plus de particules
        frames = rangee(nom + "a")
        poses = [sur_place(im, entiers[nom], place) for k, im in enumerate(frames) if not k or plein(im) > 1.05 * plein(frames[k - 1])]
        formes[nom] = [poses[k * len(poses) // ASSEMBLAGE] for k in range(ASSEMBLAGE)]
    ventre = MEMBRES[0][1][1] + 28   # la ligne du corps où la pointe de brume commence, sous le ventre

    def semer(devant, i):
        """Les morceaux, devant, et derrière eux la pointe du corps en particules de 2 px, autant que la boule (g06) en a des
        siennes : la pointe se forme et se défait avec elle."""
        part = plein(formes["g06"][i][0]) / plein(entiers["g06"])
        pointe = np.array(corps[i % 4])
        ys, xs = np.indices(pointe.shape[:2])
        pointe[(ys < ventre) | ((xs // 2 * 7 + ys // 2 * 11) % 16 >= 16 * part)] = 0
        dessous = Image.new("RGBA", toile, (0, 0, 0, 0))
        dessous.paste(Image.fromarray(pointe), (M, M))
        return Image.alpha_composite(dessous, devant)

    images = []
    for i in range(ASSEMBLAGE):
        t = i / (ASSEMBLAGE - 1)
        ecart = LOIN * (1 - t * t * (3 - 2 * t))   # il part et arrive doucement
        devant = Image.new("RGBA", toile, (0, 0, 0, 0))
        for nom, _, (ex, ey) in MEMBRES:
            im, (x, y) = formes[nom][i]
            devant.alpha_composite(im, (M + x + round(ecart * ex), M + y + round(ecart * ey)))
        images.append(semer(devant, i))
    entier = []
    for i in range(FLOTTE):
        t = Image.new("RGBA", toile, (0, 0, 0, 0))
        t.paste(corps[i % 4], (M, M))
        entier.append(t)
    images = images + entier + images[::-1]
    if miroir:
        images = [ImageOps.mirror(im) for im in images]
    return [(im, (0, 0)) for im in images], ASSEMBLAGE


# Le coup de poing de dos, image par image au rythme de moitié de 06 : (rangée, frame, combien d'images de 40 ms, de combien de
# px la pointe de brume penche, de combien il descend, et combien de fois elle est plus longue). Elle penche à l'opposé du bras armé, comme
# de face (g10b), puis tombe droit, à l'opposé du coup (D-0157) ; le poing armé, puis tendu, il monte et descend d'un pixel, comme de profil (g13b, g13c). Armé, tendu et
# de retour aux mêmes images que les autres (D-0142, D-0144). Il frappe vers le haut : tant que le poing est tendu, la brume s'étire vers le
# bas et ses gouttes restent derrière lui, comme de profil (« des particules qui prennent l'inertie pour haut », D-0155).
POING_DE_DOS = [("g24b", 1, 2, -1, 0, 1), ("g24b", 2, 2, -3, 0, 1), ("g24b", 3, 2, -4, 1, 1), ("g24b", 4, 2, -5, 1, 1), ("g24b", 5, 2, -5, 0, 1), ("g24b", 6, 2, -6, 1, 1),
                ("g24b", 7, 2, -6, 0, 1), ("g24b", 6, 2, -6, 1, 1), ("g24b", 7, 2, -6, 0, 1), ("g24b", 8, 2, 0, 0, 1), ("g24c", 1, 2, 0, 0, 1.2),
                *(("g24c", 2, 2, 0, k % 2, 1.7) for k in range(7)), ("g24d", 1, 2, 0, 0, 1.4),
                ("g24d", 2, 2, 0, 0, 1.2), ("g24d", 3, 1, 0, 0, 1), ("g24d", 4, 2, 0, 0, 1), ("g24d", 5, 1, 0, 0, 1)]
VERS_LE_BAS = (0, 1)   # vers où ses gouttes reculent : il frappe droit vers le haut (« la trainée part en diagonale », D-0157)


def flotte_de_dos():
    """Les sept frames de Dark Bowser qui flotte, de dos, au museau beige : créées (dos.py), sur la toile de g23."""
    return [(im, (0, 0)) for im in dos.flotte(rangee("g23")[0], rangee("g01:h"))]


def flotte_de_biais(direction):
    """Les sept frames de Dark Bowser qui flotte, de trois quarts, au museau beige : créées (biais.py)."""
    if direction in ("hg", "bg"):
        return [(ImageOps.mirror(im), p) for im, p in flotte_de_biais(direction.replace("g", "d"))]
    debout, fantomes = rangee("g23")[HUIT.index(direction)], rangee(f"g01:{direction}")
    images = biais.de_dos(debout, fantomes) if direction == "hd" else biais.de_face(debout, fantomes, [peintre().frame("b061_04", k) for k in range(1, 8)])
    return [(im, (0, 0)) for im in images]


def poing_de_dos():
    """Le coup de poing de dos, en flottant, créé (dos.py) : chaque frame du coup sur ses jambes, à la place qu'elle a en 07,
    sans elles et sur la pointe de brume, dont les quatre images se suivent sans s'arrêter ; la pose qui flotte l'encadre."""
    neutre, fantomes = flotte_de_dos(), rangee("g01:h")
    calees = sequence([T("g23", 1, 1), T("g24b", suit=True), T("g24c", suit=True), T("g24d", suit=True, retour=True)], False)
    places = dict(zip([("g23", 1), *(("g24b", k) for k in range(1, 9)), ("g24c", 1), ("g24c", 2), *(("g24d", k) for k in range(1, 6))], calees))
    images = [neutre[k] for k in (5, 6, 0) for _ in range(2)]
    bouts = []
    for nom, k, fois, penche, bas, etire in POING_DE_DOS:
        im, (x, y) = places[nom, k]
        for _ in range(fois):
            image, bout = dos.sur_la_brume(im, fantomes[len(images) // 2 % 4], penche, etire)
            images.append((image, (x, y + bas)))
            bouts.append(bout)
    tendu = 6 + 2 * 10   # après la pose neutre et l'armement ; le poing l'est neuf fois deux images
    return images[:tendu] + profil.trainer(images[tendu:], bouts[tendu - 6:tendu - 6 + 18:2], VERS_LE_BAS, 2) + [neutre[0]]


# Le coup vers la gauche, du bras droit, aux instants des trois autres (D-0142, D-0144) : (rangée du classique, frame), 80 ms
# chacune, entre deux poses qui flottent. Il arme, attend, frappe ; le poing tendu vibre, deux images qui reviennent, comme dans le
# coup glissé du classique, sans la première, où il l'est presque ; puis il revient. Et de combien de px la pointe de brume et ses
# gouttes penchent, à la dernière rangée : il file en avant, elles restent derrière lui, au lieu de tomber droit (D-0151) ; None, le
# poing tendu : c'est la traîne couchée de la planche, en miroir, et les gouttes du coup vers la droite (D-0154).
POING_DE_GAUCHE = [*(("b016_07", k) for k in (1, 2, 3, 4, 5, 6, 7, 6, 7, 8)), *(("b016_15", k) for k in (2, 3, 2, 3, 2, 3, 2, 3, 2, 7, 8, 9))]
TRAINE = [0] * 9 + [2] + [None] * 9 + [6, 3, 1]
# Où chaque frame va, son corps au même endroit, puisqu'il flotte : (x, y) de son coin. Sur ses jambes, le même coup le fait avancer sur son
# pied d'appui (07, D-0155) ; en flottant, l'humain le trouve « très bien » ainsi.
PLACES_DE_GAUCHE = {("b016_07", 1): (-35, -62), ("b016_07", 2): (-36, -62), ("b016_07", 3): (-37, -62), ("b016_07", 4): (-38, -62), ("b016_07", 5): (-38, -62),
                    ("b016_07", 6): (-37, -60), ("b016_07", 7): (-37, -60), ("b016_07", 8): (-35, -60), ("b016_15", 2): (-35, -61), ("b016_15", 3): (-36, -61),
                    ("b016_15", 7): (-34, -61), ("b016_15", 8): (-35, -61), ("b016_15", 9): (-36, -61)}
peintre = functools.cache(poing.Peintre)   # il apprend une fois, au premier aperçu qui s'en sert
peintre_de_boule = functools.cache(boule.Peintre)


def poing_de_gauche():
    """Le coup de poing vers la gauche, en flottant, créé (poing.py, profil.py), chaque frame à sa place (PLACES_DE_GAUCHE) ; la
    pose qui flotte l'encadre, la première frame calée dessus."""
    neutre, fantomes = rangee("g08b"), rangee("g01:h")
    places, frames = PLACES_DE_GAUCHE, []
    couchee = profil.couchee(rangee("g12c")[4])
    for n, ((nom, k), penche) in enumerate(zip(POING_DE_GAUCHE, TRAINE)):
        im = Image.fromarray(profil.flotter(peintre().frame(nom, k), nom, k, poing.BORD, fantomes[n % 4], penche or 0, couchee if penche is None else None))
        x, y = places[nom, k]
        frames.append((im, (x - poing.BORD, y - poing.BORD)))
    tendus = [n for n, p in enumerate(TRAINE) if p is None]
    frames[tendus[0]:] = profil.trainer(frames[tendus[0]:], [profil.bout_de_gauche(*POING_DE_GAUCHE[n], poing.BORD, couchee) for n in tendus], (1, 0))
    (dx, dy), _ = superposition(neutre[0], frames[0][0])
    x0, y0 = origine("g08b", 1, neutre[0])
    x, y = x0 + dx - frames[0][1][0], y0 + dy - frames[0][1][1]
    pose = [(neutre[k - 1], origine("g08b", k, neutre[k - 1])) for k in (6, 7, 1)]
    # deux fois chacune, au rythme de moitié de 06
    return [f for f in pose + [(im, (a + x, b + y)) for im, (a, b) in frames] + pose[-1:] for _ in range(2)][:-1]


def poing_de_biais(direction):
    """Le coup de poing de trois quarts, en flottant, créé (poing.py, diagonale.py) ; la pose qui flotte de 03 l'encadre, la première frame
    calée dessus."""
    neutre = flotte_de_biais(direction)
    fantomes = rangee(f"g01:{direction}" if direction[0] == "h" else "g01:h")
    frames = diagonale.coup(direction, peintre().frame, poing.BORD, fantomes, profil.couchee(rangee("g12c")[4]))
    (dx, dy), _ = superposition(neutre[0][0], frames[0][0])
    x, y = (d - p for d, p in zip((dx, dy), frames[0][1]))
    # deux fois chacune, au rythme de moitié de 06
    return [f for f in [neutre[k] for k in (5, 6, 0)] + [(im, (a + x, b + y)) for im, (a, b) in frames] + neutre[:1] for _ in range(2)][:-1]


RECUL = 3      # px : d'où la pose neutre revient à sa place, quand il a rentré le bras


def poing_de_droite():
    """Le coup de poing vers la droite, en flottant, celui de la planche, chaque frame à la place qu'elle lui donne, retouché (profil.py) :
    la gueule au retour du poing, des gouttes derrière sa traîne tant qu'il est tendu, et, au lieu de la dernière frame du retour, où le bras part
    en arrière avant de revenir devant d'un coup, la pose neutre, RECUL px plus en arrière (D-0151)."""
    demi = rangee("g08a")[1]
    pose = lambda nom, ks: [(rangee(nom)[k - 1], origine(nom, k, rangee(nom)[k - 1])) for k in ks]
    coup = []
    for k, (im, place) in enumerate(pose("g12c", range(1, 14)), 1):
        coup.append((profil.fermer(im, k, demi), place))
    debut = profil.TENDU[0] - 1
    coup[debut:] = profil.trainer(coup[debut:], [profil.bout(profil.couchee(coup[k - 1][0])) for k in profil.TENDU], (-1, 0))
    neutre, = pose("g08a", [1])
    frames = pose("g08a", (6, 7, 1)) + pose("g12a", range(1, len(rangee("g12a")) + 1)) + pose("g12b", range(1, len(rangee("g12b")) + 1)) + coup
    # deux fois chacune, au rythme de moitié de 06
    return [f for f in frames + [(neutre[0], (neutre[1][0] - RECUL, neutre[1][1])), neutre] for _ in range(2)][:-1]


def poing_debout(direction):
    """Le coup de poing sur ses jambes : de dos, les images de la planche 9 ; ailleurs, celles du classique (assets/bowser), ses poses, une
    à une, aux couleurs de Dark Bowser ; les huit directions aux mêmes instants."""
    poses = [(Image.fromarray(im), place) for im, place in poing.jouer(peintre(), f"sur_place_{direction}")]
    return poing.accorder_les_temps(poses, direction)


def rouler(direction):
    """La boule à pics qui roule de trois quarts, créée (boule.py)."""
    return peintre_de_boule().rouler(direction)


# La petite boule à pics : (rangée, frame, sa première colonne depuis le milieu de la boule). La planche en range trois par direction, le milieu de l'une à
# 47 px de celui de la suivante ; vers la gauche et vers la droite, les images penchées sont le miroir l'une de l'autre.
PETITE_BOULE = {"g": [("g19b", 2, -15), ("g19c", 1, -18), ("g19c", 2, -16)], "d": [("g19b", 4, -15), ("g19c", 3, -16), ("g19c", 4, -18)]}


def rouler_la_petite(direction):
    """Les trois images de la petite boule qui roule : celles de la planche, chacune où elle la met, ou redessinées (petite.py)."""
    if direction in petite.ROULE:
        return petite.rouler(direction)
    images = [(rangee(nom)[k - 1], x) for nom, k, x in PETITE_BOULE[direction]]
    return [(im.crop(im.getbbox()), (x, 0)) for im, x in images]


ACCROUPI = 3     # images de plus où il reste ramassé, une fois posé, avant de se redresser pour rugir
RUGIT = 3        # fois


def se_poser_et_rugir():
    """11 puis 10 (D-0161) : il flotte, se fait pousser les jambes et se pose, comme en 11 ; il se redresse en levant les poings (rugir.py), rugit, comme en
    10, les pieds au même endroit, referme les poings et les baisse, debout."""
    pose = sequence([T("g09", 1, 5), *next(cases for nom, _, _, cases in ACTIONS if nom.startswith("11"))[0][2]], False)
    (im, (x, y)), avant = pose[-1], pose[-2]
    boite = im.getbbox()
    milieu, sol = x + (boite[0] + boite[2]) // 2, y + boite[3]

    def debout(im):
        b = im.getbbox()
        return im, (milieu - (b[0] + b[2]) // 2, sol - b[3])
    rugit, neutre = rangee("g25"), debout(rangee("g23")[4])
    mains = [debout(im) for im in rugir.liaisons(neutre[0], rugit[0], rangee("g20b"))]
    return pose + pose[-1:] * ACCROUPI + [avant] + mains + [debout(im) for im in rugit * RUGIT + rugit[:1]] + mains[::-1] + [neutre]


def flotte(direction):
    """Les images où Dark Bowser flotte sur place, comme en 03, dans cette direction."""
    if direction == "h":
        return flotte_de_dos()
    if direction in ("d", "g", "b"):
        nom = {"d": "g08a", "g": "g08b", "b": "g09"}[direction]
        return [(im, origine(nom, k, im)) for k, im in enumerate(rangee(nom), 1)]
    return flotte_de_biais(direction)


def crier_de_face(nom, k):
    """L'image k d'une rangée de 09, de face, à la place que la planche lui donne ; où il se cabre, son buste ne gonfle plus (buste.py, D-0165)."""
    im = rangee(nom)[k - 1]
    retouche = nom == buste.RANGEE and k in buste.GONFLEES
    return buste.mincir(im, rangee(nom)[buste.MINCE - 1]) if retouche else im, origine(nom, k, im)


def crier_en_flottant(direction):
    """09 (cri.py), entre deux poses qui flottent ; de face, les images de la planche, à la place qu'elle leur donne, sans que son buste gonfle."""
    n = flotte(direction)
    if direction == "b":
        frames = [crier_de_face(nom, k) for nom, k in cri.FACE] + [n[5], n[6]]
        return [n[k] for k in (5, 6, 0)] + frames + n[:1]
    fantomes = rangee("g01:h" if direction[0] != "h" else "g01:hd" if direction == "hg" else f"g01:{direction}")
    frames = cri.flottant(direction, fantomes)
    (dx, dy), _ = superposition(n[0][0], frames[0][0])
    x, y = (d + p - q for d, p, q in zip((dx, dy), n[0][1], frames[0][1]))
    placer = lambda f: (f[0], (f[1][0] + x, f[1][1] + y))
    images = [n[k] for k in (5, 6, 0)] + list(map(placer, frames)) + n[:1]
    if direction in "gd":   # sa crête entre dans le geste, et en sort, en une image de plus
        b = poing.BORD
        im = Image.fromarray(np.ascontiguousarray(souffle.recoiffer("g08b", 7, cri.AU_RETOUR)[b:-b, b:-b]))
        images[2], images[-2] = placer(cri.depart(direction, fantomes[2])), (im if direction == "g" else ImageOps.mirror(im), n[6][1])
    return images


def crier_debout(direction):
    """16 : 09 sur ses jambes (cri.py)."""
    return cri.de_face(crier_de_face) if direction == "b" else cri.debout(direction)


def souffler(direction):
    """08 : les images de SOUFFLE, à la place que la planche leur donne, leur crête en retard sur la tête (souffle.coiffer) ; vers la droite, en miroir."""
    cles = [(nom, k) for nom, debut, fin, _, fois, *_ in SOUFFLE for k in [*range(debut or 1, (fin or len(rangee(nom))) + 1)] * fois]
    s = souffle.coiffer([(cle, place) for cle, (_, place) in zip(cles, sequence(SOUFFLE, False))])
    return s if direction == "g" else [(ImageOps.mirror(im), (-x - im.width, y)) for im, (x, y) in s]


CREES = {"souffle g": functools.partial(souffler, "g"), "souffle d": functools.partial(souffler, "d"), "flotte de dos": flotte_de_dos, "se pose et rugit": se_poser_et_rugir, **{f"flotte {d}": functools.partial(flotte_de_biais, d) for d in ("hd", "bd", "bg", "hg")}, "poing de dos": poing_de_dos, "poing de gauche": poing_de_gauche, "poing de droite": poing_de_droite, **{f"poing {d}": functools.partial(poing_de_biais, d) for d in diagonale.COUPS},
         **{f"poing debout {d}": functools.partial(poing_debout, d) for d in HUIT}, **{f"boule {d}": functools.partial(rouler, d) for d in boule.DIAGONALES},
         **{f"culbute {d}": functools.partial(culbute.culbuter, d) for d in HUIT}, **{f"cri en flottant {d}": functools.partial(crier_en_flottant, d) for d in HUIT}, **{f"cri debout {d}": functools.partial(crier_debout, d) for d in HUIT},
         **{f"souffle du classique {d}": functools.partial(cri.modele, d) for d in HUIT},
         **{f"petite boule {d}": functools.partial(rouler_la_petite, d) for d in HUIT}}

creer = functools.cache(lambda facon: CREES[facon]())   # une fois par façon : la page les relit


# Par aperçu : ce qui lui manque sur la planche 9, puis ce que la planche 11, le Bowser classique, a pour le compléter, par
# le numéro de ses aperçus (../bowser-overworld/explications.md).
MANQUES = {
    "01-flotte": ("rien ; déjà dans `assets/player_fantome` (D-0101)", "—"),
    "02-se-forme": ("les autres directions que de profil ; les particules de la pointe de brume du bas, faites par l'aperçu", "—"),
    "03-flotte": ("de dos et de trois quarts, créés par l'aperçu : debout (05) sans ses jambes, sur la brume de 01 ; de trois quarts, il respire comme le "
                  "classique, dont les images, recolorées, ouvrent la gueule", "rien qui flotte ; la respiration, debout, huit directions (03)"),
    "04-marche-de-dos": ("les sept autres directions", "la marche dans les huit directions (01) : l'essai, plus bas"),
    "05-debout": ("il est immobile", "la respiration, debout, huit directions (03)"),
    "06-coup-de-poing-en-flottant": ("rien. La planche n'a que le profil et la face ; créés par l'aperçu : de dos et de trois quarts, le coup du classique, recoloré, sans les jambes, sur la brume de 01 ; "
                                     "vers la gauche, le sien aussi, qui frappe du bras droit, celui du fond : la planche n'a qu'un profil, l'autre en est le miroir et changeait de bras ; le poing tendu, la "
                                     "brume étirée et ses gouttes, à l'opposé du coup : de trois quarts face, il en cache une partie ; de face, tout. Partout il frappe du droit, sauf de face, où la planche "
                                     "frappe du gauche", "rien en flottant"),
    "07-coup-de-poing-debout": ("de dos, rien ; les sept autres directions, créées par l'aperçu : les images du classique, recolorées, avec la crête, les yeux et "
                                "les sourcils de Dark Bowser, et la jambe du fond moins sombre que chez lui", "le même coup (05, sur place), où les huit poings ne vont pas ensemble"),
    "08-aspire": ("les autres directions que de profil. Quand il retient son souffle et souffle, la planche n'a que des images au ventre et aux pics gris : l'aperçu les recolorie, "
                  "avec les couleurs qu'elle donne elle-même à la tête qui se lève, dessinée dans les deux versions. Sa crête y bougeait d'un coup, seule : elle tourne maintenant "
                  "avec sa tête, comme la crinière du classique, avec un peu de retard quand il se jette en avant ou recule",
                  "lever la tête, gueule ouverte, de profil (`b043_02`, `b043_06`, un aperçu retiré, D-0119) ; le souffle de feu, huit directions (06)"),
    "09-rugit-en-flottant": ("rien. La planche ne l'a que de face, où son buste gonfle avant le cri : l'aperçu le garde comme il est juste avant, comme chez le classique ; ailleurs, créé par l'aperçu : "
                             "le souffle de feu du classique, recoloré, son museau entier, avec le front et les yeux de Dark Bowser, de profil ceux de la pose debout pendant tout le geste, et sa crête, d'une pièce avec la tête, comme la crinière du classique, avec de profil un peu de retard quand il recule ou se jette en avant ; la carapace, que la crinière du classique cachait, refaite jusqu'à la crête ; sans les jambes, "
                             "sur la brume de 01", "le même geste : le souffle de feu, huit directions (06)"),
    "10-rugit-debout": ("les autres directions que de face, et le passage de la pose debout au cri, que 15 crée", "rugir de dos (36), crier ou rugir de profil (35, 37)"),
    "11-se-pose": ("les autres directions que de face", "rien de pareil"),
    "12-boule": ("se mettre en boule et en sortir. La planche roule dans quatre directions ; de trois quarts, créé par l'aperçu : les images du classique, recolorées", "les mêmes images, dans les huit directions : rouler en boule (14)"),
    "13-culbute": ("le passage à la boule (12), une autre animation. La planche ne l'a que de face ; de dos, les mêmes images, la tête en bas ; ailleurs, créé par l'aperçu : celles du classique, recolorées, où "
                   "la crête garde la forme de sa crinière", "les mêmes images, dans les huit directions : la culbute (15)"),
    "15-se-pose-puis-rugit": ("les autres directions que de face. La planche ne relie pas 11 à 10 : deux images, créées par l'aperçu, lèvent ses poings avant qu'il rugisse, et les referment puis "
                              "les baissent après, avec ses propres bras, ceux de 11", "ouvrir les bras et crier, de face (`b048_01`)"),
    "16-rugit-sur-ses-jambes": ("rien. Créé par l'aperçu : de face, la tête et les bras de 09 sur le corps de 10, ventre compris, et quand il se jette en avant, sur les jambes du classique ; ailleurs, les mêmes que 09, avec les "
                                "jambes du classique", "le même geste : le souffle de feu, huit directions (06)"),
    "14-petite-boule": ("rien. La planche ne roule qu'à gauche et à droite ; ailleurs, redessinée par l'aperçu, avec ses pics, là où la grosse (12) a les siens", "—"),
}


# La pose neutre de Dark Bowser, par direction : ce qui flotte, et debout.
NEUTRES = {"g": [("g08b", range(1, 8)), ("g23", [7])], "d": [("g08a", range(1, 8)), ("g23", [3])], "b": [("g09", range(1, 8)), ("g23", [5])],
           "h": [("g23", [1])], **{d: [("g23", [HUIT.index(d) + 1])] for d in ("hd", "bd", "bg", "hg")}}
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
NEUTRE_A_LA_MAIN = {"01": "c'en est une, au visage blanc", "02": "il devient 01, entier, puis se disperse", "03": "c'en est une, en flottant", "05": "c'en est une, debout",
                    "14": "aucune : la boule seule, sans lui"}


def transition(mode, cases):
    """Comment une action part de la pose neutre, et y revient (C-0020), par direction : 🟢 directe, sans plus de changement
    que lui qui flotte sur place ; 🟡 en une image, un pas que l'action fait elle-même ; 🔴 ni l'un ni l'autre. Une boucle se
    juge par sa frame la plus proche de la pose neutre, comme sur la planche 11. Une phrase."""
    dit = []
    for case, _, morceaux, miroir in cases:
        cree = isinstance(morceaux, str)
        ims = [im for im, _ in (creer(morceaux) if cree else sequence(morceaux, False))]
        pas = max(changement(a, b) for a, b in zip(ims, ims[1:]))
        neutres = [rangee(r)[i - 1] for r, k in NEUTRES["g" if miroir else case] for i in k] + ([im for im, _ in flotte_de_dos()] if cree and case == "h" else [])
        ecart = lambda im: min(changement(n, im) for n in neutres)
        bouts = [ecart(ims[0]), ecart(ims[-1])] if mode == "action" else [min(map(ecart, ims))]
        dit.append((case, *("🟢" if c <= DIRECTE else "🟡" if c <= pas else "🔴" for c in bouts)))
    phrase = lambda signes: "au début {}, à la fin {}".format(*signes) if len(signes) == 2 else signes[0]
    if len({d[1:] for d in dit}) == 1:
        return phrase(dit[0][1:])
    return " ; ".join(f"{d[0]} : {phrase(d[1:])}" for d in dit)


def ecrire_page(dossier):
    """explications.md dans dossier : une section par aperçu, ce qui lui manque et ce que la planche 11 a, puis l'essai de
    recolorer.py, s'il est là aussi. L'humain les a tous validés (D-0187) : README.md, la page, ne montre que ce qui est à retravailler, donc
    rien, et y renvoie (C-0022, D-0188). Un texte court : long, la page clignotait dans l'application GitHub (J-2026-12-13-L). Toujours tous les
    aperçus, dans leur dernière version (C-0025) : celle qui attend dans a-valider/ la réponse de l'humain sur un test se montre à sa place,
    l'ancienne repliée dessous, si le dossier en a une."""
    # les transitions, le long de la page, se calculent à plusieurs
    a_juger = {fichier: (mode, cases) for fichier, _, mode, cases in ACTIONS if fichier.split("-")[0] not in NEUTRE_A_LA_MAIN}
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        neutres = dict(zip(a_juger, ouvriers.starmap(transition, a_juger.values(), 1)))
    with open(os.path.join(dossier, "README.md"), "w") as page:
        page.write("# Aperçus de la planche 9, Dark Bowser\n\n"
                   "Une action par GIF, ses directions dedans ; plus rien à retravailler : les seize sont validés, et dans\n"
                   "`assets/dark_bowser`. Chacun, avec ses notes, et la marche recolorée : [les explications](explications.md).\n")
    with open(os.path.join(dossier, "explications.md"), "w") as page:
        page.write("# Aperçus de la planche 9, Dark Bowser : les explications\n\n"
                   "Une action par GIF, ses directions dedans, faits par `apercus.py`. Tous validés le 27 décembre (D-0187) : ils ne sont donc plus sur\n"
                   "[la page des aperçus](README.md) (C-0022). Sous chacun, ce qui lui manque, et ce que le Bowser\n"
                   "classique, la planche 11, a pour le compléter ([ses aperçus](../bowser-overworld/explications.md)).\n\n"
                   "Les traits bleus se croisent au milieu de Dark Bowser, le milieu de sa masse ; en 04, 11 et 15, 32 px au-dessus de ses pieds. La pose neutre, flottant ou debout : 🟢 l'action en part, ou y revient, directement ; 🟡 en une image, un pas comme elle en fait elle-même ; 🔴\n"
                   "la planche n'a pas ce qui l'y relie.\n")
        for fichier, titre, mode, cases in ACTIONS:
            nouvelle = "-".join([fichier, *A_VALIDER.get(fichier, ())[:1]])
            ancienne, attend = (os.path.exists(os.path.join(dossier, f"{f}.gif")) for f in (fichier, f"a-valider/{nouvelle}"))
            if not ancienne and not attend:
                continue
            manque, onze = next(m for debut, m in MANQUES.items() if fichier.startswith(debut))
            numero = fichier.split("-")[0]
            neutre = NEUTRE_A_LA_MAIN.get(numero) or neutres[fichier]
            image = f"![{titre}]({fichier}.gif)"
            if attend:
                repliee = f"\n\n<details><summary>{A_VALIDER.get(fichier, ("", "L'ancienne version"))[1]}</summary>\n\n{image}\n\n</details>" if ancienne else ""
                image = f'<img src="a-valider/{nouvelle}.gif" alt="{titre}">{repliee}'
            if fichier in COMPARES and os.path.exists(os.path.join(dossier, f"{REFERENCE[0]}.gif")):
                image += f'\n\nPour comparer, le Bowser classique, le même geste aux mêmes instants :\n\n<img src="{REFERENCE[0]}.gif" alt="{REFERENCE[1]}">'
            page.write(f"\n## {numero} — {titre}\n\n{image}\n\n"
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
                   "celle du classique, sa gueule ne bouge donc pas quand il marche. De trois quarts face, le\n"
                   "trait de la mâchoire est noir partout, et l'avant-bras du fond, dessous, est du bleu de sa main, sans rien qui pende. Un bout\n"
                   "dépasse encore ? Le montrer sur [ses seize images, quadrillées](essai-marche-seize-images.png). De dos, la crête est la\n"
                   "sienne, fine. Le corps prend ses couleurs des frames que les deux Bowser ont en commun. Au centre, la vraie\n"
                   "marche de dos de Dark Bowser, pour comparer à h.\n\n"
                   "### Le ventre, de face\n\n"
                   "![La marche de face, chez le Bowser classique et une fois recolorée](essai-ventre-de-face.gif)\n\n"
                   "Il rebondit chez les deux : en cinq images, il descend de 5 px, puis remonte de 3 en une seule. Les raies sont aux\n"
                   "mêmes places, au pixel près. Chez Dark Bowser, la gueule reste fermée au lieu de descendre avec lui : on le voit un peu plus.\n")


def images_de(cases, k):
    """Les images de la case k d'un aperçu, une par pas de son rythme, et celle sur laquelle elle se centre : la première, et en 02, la première où il est
    entier, et non ses premières particules. Ce que le GIF joue, et ce que l'extraction garde (recette.py)."""
    _, _, morceaux, miroir = cases[k]
    if isinstance(morceaux, str):
        return (creer(morceaux), 0) if morceaux in CREES else assembler(miroir)
    s = sequence(morceaux, miroir)
    # un aperçu qui a un morceau vite joue ses autres frames deux fois, au rythme de moitié ; une case créée, une façon et
    # non des morceaux, n'en dit rien : prise pour un morceau vite, elle ralentissait les autres de 03 (D-0148)
    return ralentir(s, morceaux) if any(m[-1] for c in cases if not isinstance(c[2], str) for m in c[2]) else s, 0


def dessiner(chemin, fichier, titre, mode, cases):
    """Le GIF d'un aperçu, sous OUT, réglé comme celui de fichier."""
    seqs = [(case, legende, *images_de(cases, k)) for k, (case, legende, *_) in enumerate(cases)]
    os.makedirs(os.path.dirname(os.path.join(OUT, chemin)), exist_ok=True)
    gif(os.path.join(OUT, f"{chemin}.gif"), titre, mode, seqs, fichier in PAR_LA_MASSE, RYTHMES.get(fichier), BAISSE.get(fichier))


if __name__ == "__main__":
    for fichier, titre, mode, cases in ACTIONS:
        if QUELS and not fichier.startswith(tuple(QUELS)):
            continue
        dessiner(f"a-valider/{fichier}-{A_VALIDER[fichier][0]}" if fichier in A_VALIDER else fichier, fichier, titre, mode, cases)
    if not QUELS or "reference" in QUELS:
        dessiner(REFERENCE[0], COMPARES[-1], *REFERENCE[1:])   # centré comme 16
    ecrire_page(OUT)
    print("aperçus écrits sous", OUT)
