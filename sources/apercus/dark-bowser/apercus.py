# Aperçus de la planche 9, Dark Bowser (L-0032, T-0064) : toutes les possibilités de la planche, en
# mouvement, avant que l'humain choisisse quoi extraire (D-0101). Les frames viennent de la recette
# d'aperçu, une animation par rangée de chaque groupe, hors de assets/ :
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames>
#   python3 sources/apercus/dark-bowser/apercus.py <frames> <sortie>
# Un GIF par groupe, numéroté comme les vues de la planche (J-2026-12-04-AF) ; le groupe 2, doublon
# exact du 1, n'en a pas. Les rangées d'un groupe jouent côte à côte, chacune en boucle ; celles
# des morceaux qui se forment en particules (4 à 7) jouent à la suite : apparition, tenue,
# disparition. Le groupe 1 se montre en rose des vents, le 23 tourne sur lui-même. Le rythme est
# celui de l'aperçu, pas celui du jeu.
import math, os, sys
from PIL import Image, ImageDraw, ImageFont

A, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FOND = (236, 232, 222, 255)
CASE = (226, 221, 209, 255)
ENCRE = (85, 84, 81)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
K = 2                # agrandissement
IMAGE = 80           # ms par frame
PLAFOND = 120        # frames d'un GIF au plus : au-delà, une rangée peut reprendre avant sa fin
MARGE, ECART = 12, 18

# (numéro, titre, [(rangée, légende)], disposition)
GROUPES = [
    (1, "Visage blanc : il flotte, huit directions", [("g01", "")], "rose"),
    (3, "Visage blanc : il avance vers la gauche", [("g03", "")], "cote"),
    (4, "Visage blanc : la tête se forme, tenue, se dissout", [("g04a", "apparaît"), ("g04b", "tenue"), ("g04c", "disparaît")], "suite"),
    (5, "Visage blanc : le bras, de même", [("g05a", "apparaît"), ("g05b", "tenu"), ("g05c", "disparaît")], "suite"),
    (6, "Visage blanc : la boule, de même", [("g06a", "apparaît"), ("g06b", "tenue"), ("g06c", "disparaît")], "suite"),
    (7, "Visage blanc : la carapace, de même", [("g07a", "apparaît"), ("g07b", "tenue"), ("g07c", "disparaît")], "suite"),
    (8, "Museau beige : il flotte de profil", [("g08a", "droite"), ("g08b", "gauche")], "cote"),
    (9, "Museau beige : il flotte de face", [("g09", "")], "cote"),
    (10, "Museau beige : en garde, de face", [("g10a", ""), ("g10b", "")], "cote"),
    (11, "Museau beige : coup de poing vers le bas-droite", [("g11", "")], "cote"),
    (12, "Museau beige : vers la droite, se prépare, tourbillon de carapace", [("g12a", ""), ("g12b", ""), ("g12c", "")], "cote"),
    (13, "Museau beige : le groupe 12 vers la gauche", [("g13a", ""), ("g13b", ""), ("g13c", "")], "cote"),
    (14, "Museau beige : de face, gueule ouverte", [("g14a", ""), ("g14b", ""), ("g14c", ""), ("g14d", "")], "cote"),
    (15, "Museau beige : vers la droite, se cabre, tête levée", [("g15a", ""), ("g15b", ""), ("g15c", "")], "cote"),
    (16, "Museau beige : le groupe 15 vers la gauche", [("g16a", ""), ("g16b", ""), ("g16c", "")], "cote"),
    (17, "Museau beige : ouvre la gueule ; rentre dans sa carapace", [("g17a", ""), ("g17b", "")], "cote"),
    (18, "Museau beige : gueule ouverte, en flottant puis sur ses jambes", [("g18a", ""), ("g18b", "particules"), ("g18c", ""), ("g18d", "particules")], "cote"),
    (19, "La carapace à pics qui roule, la petite boule à pics", [("g19a", "grosse"), ("g19b", "petite"), ("g19c", "petite, l'autre série")], "cote"),
    (20, "Museau beige : rugit debout, se redresse", [("g20a", ""), ("g20b", "")], "cote"),
    (21, "Museau beige : vers la gauche, trois séquences", [("g21a", ""), ("g21b", ""), ("g21c", "")], "cote"),
    (22, "Museau beige : vers le bas-gauche, puis trois longues séquences vers la gauche", [("g22a", ""), ("g22b", ""), ("g22c", ""), ("g22d", "")], "cote"),
    (23, "Museau beige : un tour sur lui-même, une frame par direction", [("g23", "")], "tour"),
    (24, "Museau beige : de dos", [("g24a", ""), ("g24b", ""), ("g24c", ""), ("g24d", "")], "cote"),
    (25, "Museau beige : de face, bras écartés, rugit", [("g25", "")], "cote"),
]
HUIT = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]
ROSE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}


def serie(anim, prefixe=None):
    frames, n = [], 1
    nom = lambda n: f"{prefixe}_{n}.png" if prefixe else f"{n}.png"
    while os.path.exists(os.path.join(A, anim, nom(n))):
        frames.append(Image.open(os.path.join(A, anim, nom(n))).convert("RGBA"))
        n += 1
    return frames


def agrandi(im):
    return im.resize((im.width * K, im.height * K), Image.NEAREST)


def toile(largeur, hauteur, titre):
    t = Image.new("RGBA", (largeur, hauteur), FOND)
    ImageDraw.Draw(t).text((MARGE, 8), titre, font=FB, fill=ENCRE)
    return t


def case(t, x, y, im, cw, ch, legende):
    """Une frame agrandie, centrée en bas de sa case, et sa légende dessous."""
    d = ImageDraw.Draw(t)
    d.rectangle([x, y, x + cw - 1, y + ch - 1], fill=CASE)
    a = agrandi(im)
    t.alpha_composite(a, (x + (cw - a.width) // 2, y + ch - a.height))
    if legende:
        d.text((x, y + ch + 4), legende, font=F, fill=ENCRE)


def ecrire(images, fichier, duree=IMAGE):
    images = [i.convert("RGB") for i in images]
    images[0].save(os.path.join(OUT, fichier), save_all=True, append_images=images[1:], duration=duree, loop=0)


def cote(num, titre, rangees):
    """Les rangées côte à côte, chacune en boucle sur ses frames."""
    series = [(serie(nom), legende) for nom, legende in rangees]
    tailles = [(s[0].width * K, s[0].height * K) for s, _ in series]
    ch = max(h for _, h in tailles)
    mesure = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    legendes = [f"{chr(97 + i)} · {len(s)} frames" + (f" · {l}" if l else "") for i, (s, l) in enumerate(series)]
    largeurs = [max(w, round(mesure.textlength(lg, font=F))) for (w, _), lg in zip(tailles, legendes)]
    larg = max(sum(largeurs) + ECART * (len(series) - 1) + 2 * MARGE, round(mesure.textlength(titre, font=FB)) + 2 * MARGE)
    haut = 34 + ch + 24 + MARGE
    total = math.lcm(*[len(s) for s, _ in series])
    if total > PLAFOND:
        m = max(len(s) for s, _ in series)
        total = m * max(1, PLAFOND // m)
    images = []
    for i in range(total):
        t = toile(larg, haut, titre)
        x = MARGE
        for (s, _), w, lg in zip(series, largeurs, legendes):
            case(t, x, 34, s[i % len(s)], w, ch, lg)
            x += w + ECART
        images.append(t)
    ecrire(images, f"{num:02d}.gif")


def jonction(a, pa, b):
    """La place de la frame b qui la superpose le mieux à la frame a posée en pa."""
    ma = [[a.getpixel((x, y))[3] > 0 for x in range(a.width)] for y in range(a.height)]
    mb = [[b.getpixel((x, y))[3] > 0 for x in range(b.width)] for y in range(b.height)]
    meilleur = None
    for dy in range(-a.height, a.height + 1):
        for dx in range(-a.width, a.width + 1):
            score = 0
            for y in range(b.height):
                ya = y + dy
                if not 0 <= ya < a.height:
                    continue
                for x in range(b.width):
                    xa = x + dx
                    if mb[y][x] and 0 <= xa < a.width:
                        score += 1 if ma[ya][xa] else -1
            if meilleur is None or score > meilleur[0]:
                meilleur = (score, dx, dy)
    return (pa[0] + meilleur[1], pa[1] + meilleur[2])


def suite(num, titre, rangees):
    """Les rangées à la suite : l'apparition, la tenue trois fois, la disparition, un temps vide.
    Chaque rangée se recadre sur elle-même ; leurs places se retrouvent par les frames qu'elles
    partagent à l'identique, dans les quatre morceaux : la disparition commence par la première
    frame de la tenue, puis redit l'apparition à l'envers, sa deuxième frame étant la dernière de
    l'apparition."""
    series = [serie(nom) for nom, _ in rangees]
    apparition, tenue, disparition = series
    p_disparition = jonction(apparition[-1], (0, 0), disparition[1])
    p_tenue = jonction(disparition[0], p_disparition, tenue[0])
    places = [(0, 0), p_tenue, p_disparition]
    x0 = min(p[0] for p in places)
    y0 = min(p[1] for p in places)
    cw = (max(p[0] + s[0].width for p, s in zip(places, series)) - x0) * K
    ch = (max(p[1] + s[0].height for p, s in zip(places, series)) - y0) * K
    mesure = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    larg = max(cw + 2 * MARGE, round(mesure.textlength(titre, font=FB)) + 2 * MARGE)
    haut = 34 + ch + 24 + MARGE
    plan = [(0, f) for f in series[0]] + [(1, f) for f in series[1]] * 3 + [(2, f) for f in series[2]] + [(2, None)] * 6
    images = []
    for r, f in plan:
        t = toile(larg, haut, titre)
        d = ImageDraw.Draw(t)
        d.rectangle([MARGE, 34, MARGE + cw - 1, 34 + ch - 1], fill=CASE)
        if f is not None:
            px, py = places[r]
            t.alpha_composite(agrandi(f), (MARGE + (px - x0) * K, 34 + (py - y0) * K))
        nom, legende = rangees[r]
        d.text((MARGE, 34 + ch + 4), f"{chr(97 + r)} · {len(series[r])} frames · {legende}", font=F, fill=ENCRE)
        images.append(t)
    ecrire(images, f"{num:02d}.gif")


def rose(num, titre, nom):
    """Les huit directions en rose des vents, chacune en boucle."""
    series = {d: serie(nom, d) for d in HUIT}
    cw = max(f.width for s in series.values() for f in s) * K
    ch = max(f.height for s in series.values() for f in s) * K
    larg, haut = 3 * cw + 2 * ECART + 2 * MARGE, 34 + 3 * (ch + 22) + MARGE
    images = []
    for i in range(len(series["b"])):
        t = toile(larg, haut, titre)
        for d, (c, l) in ROSE.items():
            case(t, MARGE + c * (cw + ECART), 34 + l * (ch + 22), series[d][i], cw, ch, d)
        images.append(t)
    ecrire(images, f"{num:02d}.gif", duree=120)


def tour(num, titre, nom):
    """Les huit frames d'un tour, à la suite, chacune tenue un peu."""
    s = serie(nom)
    cw = max(f.width for f in s) * K
    ch = max(f.height for f in s) * K
    mesure = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    larg = max(cw + 2 * MARGE, round(mesure.textlength(titre, font=FB)) + 2 * MARGE)
    images = []
    for i, f in enumerate(s):
        t = toile(larg, 34 + ch + 24 + MARGE, titre)
        case(t, MARGE, 34, f, cw, ch, f"{HUIT[i]} · frame {i + 1} sur {len(s)}")
        images.append(t)
    ecrire(images, f"{num:02d}.gif", duree=250)


for num, titre, rangees, disposition in GROUPES:
    titre = f"{num} — {titre}"
    if disposition == "rose":
        rose(num, titre, rangees[0][0])
    elif disposition == "tour":
        tour(num, titre, rangees[0][0])
    elif disposition == "suite":
        suite(num, titre, rangees)
    else:
        cote(num, titre, rangees)
print("aperçus écrits sous", OUT)
