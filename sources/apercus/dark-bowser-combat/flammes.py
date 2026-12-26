# Aperçus des flammes des deux Bowser (L-0035, T-0082), de la planche de combat de Dark Bowser, posées dans la gueule des
# Bowser des planches 9 et 11 comme le vrai jeu les pose. Les frames viennent des recettes, hors de assets/ :
#   node outils/extraire-planche.js sources/apercus/dark-bowser-combat/possibilites.json <effets>
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames9>
#   node outils/extraire-planche.js sources/apercus/bowser-overworld/possibilites.json <frames11>
#   python3 sources/apercus/dark-bowser-combat/flammes.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
# Ce que dit le vrai jeu vient de deux captures à la taille de l'écran de la DS (256 × 192), sur Super Mario Wiki, et d'une vidéo :
#   CARTE  https://www.mariowiki.com/File:MLBIS_Fire_Breath_screenshot.png   Bowser brûle un arbre
#   DUEL   https://www.mariowiki.com/File:Dark_Bowser_Fire.png               les deux Bowser se crachent dessus
#   VIDEO  https://archive.org/details/mario-luigi-bowsers-inside-story-boss-1-stone-blooper   le combat final, de 2 min 24,4 s à 2 min 27,6 s :
#          les deux Bowser se crachent dessus, 30 images par seconde. Chaque boule y est suivie d'une image à l'autre, calée sur celle de la planche
import functools, math, multiprocessing, os, random, sys
import numpy as np
from PIL import Image, ImageDraw

EFFETS, NEUF, ONZE, OUT = sys.argv[1:5]
QUELS = sys.argv[5:]
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "dark-bowser"))
sys.argv = [sys.argv[0], NEUF, ONZE, OUT]   # ce que lit apercus.py, celui de la planche 9, dont viennent les deux Bowser
import apercus
from cases import CASE, ENCRE, F, FB, FOND, HUIT, LARGEUR, MARGE, TITRE, plier

# --- Mesuré sur les captures -----------------------------------------------------------------------------------------
# La boule de feu du jeu est, chez les deux Bowser, un seul dessin, celui de la planche : tournée et mise à l'échelle, elle retombe sur la
# boule orange du DUEL (corrélation des clartés : 0,94). Les couleurs de celle de Bowser se lisent donc pixel à pixel : à chaque clarté de la
# violette, sa couleur orange, relevée là. Sous 80, rien à relever sur elle : le rouge des boules plus loin sur la CARTE.
ORANGE = [(50, (255, 60, 0)), (80, (248, 128, 0)), (90, (248, 152, 0)), (96, (248, 160, 0)), (106, (248, 184, 0)), (125, (248, 208, 0)),
          (149, (248, 224, 0)), (177, (248, 248, 0)), (224, (248, 248, 184)), (255, (255, 255, 255))]
# Le liseré blanc de la planche n'est sur aucune des deux captures : il s'enlève
LISERE = 170       # la clarté d'un pixel du bord, au moins, pour en être
# Une boule naît à la gueule, petite, claire et translucide ; elle grossit, fonce et devient pleine en s'éloignant. Chacune a son angle, et le garde.
# Son échelle, à tant de px de la gueule : 0,5 à 0, 0,58 à 12 et 0,62 à 30 sur la VIDEO ; 0,53 à 0, 0,78 à 30 et 0,8 à 57 sur la CARTE ; 0,82 au DUEL
ECHELLES = [(0, 0.5), (12, 0.58), (30, 0.7), (60, 0.82)]
VITESSE = 360      # px par seconde : 12 par image de la VIDEO (149, 161, 173 pour l'une ; 142, 155 pour une autre)
CADENCE = 1 / 12   # seconde d'une boule à la suivante : 2,5 images de la VIDEO. Elles sont donc à 30 px l'une de l'autre, comme sur la CARTE (de 28 à 31)
ECART = 0.4        # radian : de combien une boule s'écarte au plus de l'axe, vu de la gueule (12 px à 29, sur la CARTE)
RETARD = 0.23      # seconde : au duel, Dark Bowser souffle 7 images de la VIDEO après Bowser
# Où naît une boule, en px depuis le point au sol de Bowser, debout. À droite, mesuré : ses frames du dépôt recouvrent celles de la CARTE à
# 97 % ; de face et de dos, celles du DUEL. De trois quarts, au milieu de sa gueule, avancé d'autant
GUEULE = {"d": (37, -19), "bd": (31, -11), "b": (0, -9), "h": (0, -58), "hd": (31, -52)}
DUEL = 115         # px du haut de Dark Bowser au haut de Bowser, quand ils soufflent, au DUEL
DERRIERE = {"h", "hd", "hg"}   # Bowser cache sa gueule : les flammes passent derrière lui, comme au DUEL
# --- Choisi ----------------------------------------------------------------------------------------------------------
IMAGE = 30         # ms par image du GIF : 11 px de l'une à l'autre pour une boule, comme sur la VIDEO
POSE = 80          # ms par frame des Bowser, le rythme des autres aperçus
SOUFFLE = (16, 24) # les frames où il souffle, la gueule grande ouverte de la première à la dernière, dans les huit directions ; à 15, elle s'ouvre encore
TOUR = 4           # frames : à partir de 18, elles reviennent toutes les quatre, crête et fumée de Dark Bowser comprises ; ce sont elles qui se répètent
TENU = 3           # fois : combien de temps il la tient, de plus que les aperçus 06 et 09 ; il souffle alors 1,9 s, et 2 au duel de la VIDEO
ASPIRE = {"quand": (66, 82), "tenu": 1, "gueule": (-46, 43)}   # les mêmes, dans l'aperçu 08 de la planche 9, qui a son propre point de départ
TEINTES = (12, 45) # px : où la boule passe à sa deuxième teinte, puis à la plus foncée
PORTEE = 105       # px : où une boule a fini de s'effacer. Sur la CARTE, la plus loin est à 92, déjà translucide ; sur la VIDEO, elles se heurtent avant
PLEINE = [(0, 0.8), (20, 1.0), (75, 1.0), (105, 0.0)]   # ce qu'on en voit, de 0 à 1

AXES = {"h": (0, -1), "hd": (0.707, -0.707), "d": (1, 0), "bd": (0.707, 0.707), "b": (0, 1), "bg": (-0.707, 0.707), "g": (-1, 0), "hg": (-0.707, -0.707)}
MIROIR = {"g": "d", "bg": "bd", "hg": "hd"}
clarte = lambda a: a[..., :3] @ np.array([0.3, 0.59, 0.11])


def lire(nom, k):
    return Image.open(os.path.join(EFFETS, nom, f"{k}.png")).convert("RGBA")


def selon(table, x):
    """La valeur de la table en x, entre ses deux points voisins."""
    return float(np.interp(x, *zip(*table)))


def sans_lisere(im):
    """La boule sans son bord blanc : ses pixels clairs qui touchent le vide, deux fois."""
    a = np.array(im)
    for _ in range(2):
        plein = np.pad(a[..., 3] > 0, 1)
        dedans = plein[:-2, 1:-1] & plein[2:, 1:-1] & plein[1:-1, :-2] & plein[1:-1, 2:]
        a[(a[..., 3] > 0) & ~dedans & (clarte(a) >= LISERE)] = 0
    return Image.fromarray(a)


def en_orange(im):
    """La violette aux couleurs de celle de Bowser."""
    a = np.array(im)
    c = clarte(a.astype(float))
    clartes, couleurs = zip(*ORANGE)
    for k in range(3):
        a[..., k] = np.where(a[..., 3] > 0, np.interp(c, clartes, [q[k] for q in couleurs]).round(), 0)
    return Image.fromarray(a)


@functools.cache
def boules(qui):
    """Les trois teintes de la boule, de la plus claire à la plus foncée, puis l'éclat."""
    s = [sans_lisere(lire("boule", k)) for k in (1, 2, 3, 4)]
    return [en_orange(im) for im in s] if qui == "bowser" else s


@functools.cache
def tournee(qui, teinte, echelle, angle, voile):
    """Une boule à son échelle, tournée, plus ou moins transparente. Au plus proche pixel, comme la DS."""
    im = boules(qui)[teinte]
    n = max(2, round(im.width * echelle / 100))
    im = im.resize((n, n), Image.NEAREST).rotate(angle, Image.NEAREST, expand=True)
    a = np.array(im)
    a[..., 3] = (a[..., 3].astype(int) * voile // 100).astype(np.uint8)
    return Image.fromarray(a)


def jet(qui, depart, axe, debut, fin, total, graine, portee=PORTEE):
    """Par image, les boules à poser : [(image, (x, y) de son milieu)]. debut et fin, en secondes : quand il souffle."""
    hasard = random.Random(graine)
    nees = []
    for n in range(math.ceil((fin - debut) / CADENCE)):
        ecart = hasard.uniform(-ECART, ECART)
        c, s = math.cos(ecart), math.sin(ecart)
        nees.append((debut + n * CADENCE, (axe[0] * c - axe[1] * s, axe[0] * s + axe[1] * c), hasard.randrange(0, 360, 15)))
    images = [[] for _ in range(total)]
    for i in range(total):
        for ne, (ax, ay), angle in nees:
            d = (i * IMAGE / 1000 - ne) * VITESSE
            if not 0 <= d < portee:
                continue
            loin = d * PORTEE / portee
            im = tournee(qui, sum(loin >= t for t in TEINTES), round(selon(ECHELLES, loin) * 50) * 2, angle, round(selon(PLEINE, loin) * 10) * 10)
            images[i].append((im, (depart[0] + ax * d, depart[1] + ay * d)))
    return images


def rogner(s):
    return [(im.crop(b), (p[0] + b[0], p[1] + b[1])) for im, p in s for b in [im.getbbox()]]


def recaler(s, modele):
    """La place de s qui la met au mieux sur modele, la même pose, d'après leur frame du milieu du souffle : 09 flotte, elle n'a pas de point au sol."""
    (a, pa), (b, pb) = s[SOUFFLE[0] + 2], modele[SOUFFLE[0] + 2]
    ta, tb = np.array(a).astype(int), np.array(b).astype(int)
    meilleur = (-1, 0, 0)
    for dy in range(-30, 31):
        for dx in range(-12, 13):
            x0, y0 = max(0, dx), max(0, dy)
            x1, y1 = min(tb.shape[1], dx + ta.shape[1]), min(tb.shape[0], dy + ta.shape[0])
            u, v = ta[y0 - dy:y1 - dy, x0 - dx:x1 - dx], tb[y0:y1, x0:x1]
            meilleur = max(meilleur, (int(((u[..., 3] > 0) & (v[..., 3] > 0) & (np.abs(u - v)[..., :3].sum(-1) < 40)).sum()), dx, dy))
    _, dx, dy = meilleur
    ex, ey = pb[0] + dx - pa[0], pb[1] + dy - pa[1]
    return [(im, (x + ex, y + ey)) for im, (x, y) in s]


def corps(facon):
    """Un Bowser qui souffle, ses frames rognées, posées depuis son point au sol."""
    qui, d = facon
    if d == "aspire":
        return rogner(apercus.creer("souffle g"))
    if qui == "bowser":
        return rogner(apercus.creer(f"souffle du classique {d}"))
    if qui == "dark_debout":
        return rogner(apercus.creer(f"cri debout {d}"))
    return recaler(rogner(apercus.creer(f"cri en flottant {d}")), rogner(apercus.creer(f"cri debout {d}")))


def tenir(s, quand, tenu):
    """Les frames de s, la gueule grande ouverte tenue tenu fois plus longtemps, sans qu'elle se referme : ses dernières se répètent, un tour après l'autre."""
    a, b = quand
    return s[:b] + s[b - TOUR:b] * ((tenu - 1) * (b - a) // TOUR) + s[b:]


def souffleur(qui, d, s, portee=PORTEE, quand=SOUFFLE, tenu=TENU, gueule=None, retard=0):
    """Un Bowser et ses flammes : par image, ce qui se pose, dans l'ordre, chaque image à sa place, (x, y) de son coin. La gueule grande
    ouverte tient tenu fois plus longtemps que dans s ; il commence retard secondes après le début."""
    a, b = quand
    s = tenir(s, quand, tenu)
    debut, fin = (retard + n * POSE / 1000 for n in (a, a + (b - a) * tenu))
    total = math.ceil(max(retard + len(s) * POSE / 1000, fin + portee / VITESSE) * 1000 / IMAGE)
    m = MIROIR.get(d, d)
    x, y = GUEULE[m]
    feu = jet(qui, gueule or (-x if d in MIROIR else x, y), AXES[d], debut, fin, total, f"{qui} {d}", portee)
    images = []
    for i in range(total):
        flammes = [(im, (px - im.width / 2, py - im.height / 2)) for im, (px, py) in feu[i]]
        lui = [s[min(max(0, int((i * IMAGE - retard * 1000) // POSE)), len(s) - 1)]]
        images.append(flammes + lui if d in DERRIERE else lui + flammes)
    return images


def scene(places, k, legendes=()):
    """Des souffleurs dans une même scène, chacun à sa place : les images, agrandies k fois, sur le fond d'une case."""
    total = max(len(s) for _, s in places)
    boites = [(px + x, py + y, px + x + im.width, py + y + im.height) for (px, py), s in places for f in s for im, (x, y) in f]
    x0, y0 = math.floor(min(b[0] for b in boites)) - 4, math.floor(min(b[1] for b in boites)) - 4
    x1, y1 = math.ceil(max(b[2] for b in boites)) + 4, math.ceil(max(b[3] for b in boites)) + 4
    images = []
    for i in range(total):
        t = Image.new("RGBA", (x1 - x0, y1 - y0), CASE)
        for (px, py), s in places:
            for im, (x, y) in s[min(i, len(s) - 1)]:
                t.alpha_composite(im, (round(px + x) - x0, round(py + y) - y0))
        t = t.resize((t.width * k, t.height * k), Image.NEAREST)
        for (lx, ly), texte in legendes:
            ImageDraw.Draw(t).text(((lx - x0) * k, (ly - y0) * k), texte, font=F, fill=ENCRE, anchor="mm")
        images.append(t)
    return images


def cote_a_cote(series, ecart=18):
    """Des boucles côte à côte, chacune sous sa légende : [(légende, images, combien d'images du GIF chacune tient)]."""
    larg = [max(max(im.width for im in s), 110) for _, s, _ in series]
    haut = max(im.height for _, s, _ in series for im in s)
    plis = [plier(l, w + ecart - 6, F) for (l, _, _), w in zip(series, larg)]
    bas = 8 + 16 * max(p.count("\n") + 1 for p in plis)
    images = []
    for i in range(math.lcm(*(len(s) * n for _, s, n in series))):
        t = Image.new("RGBA", (sum(larg) + ecart * (len(series) + 1), haut + bas + 16), CASE)
        x = ecart
        for (_, s, n), w, pli in zip(series, larg, plis):
            im = s[i // n % len(s)]
            t.alpha_composite(im, (x + (w - im.width) // 2, 8 + (haut - im.height) // 2))
            ImageDraw.Draw(t).multiline_text((x, haut + 16), pli, font=F, fill=ENCRE, spacing=1)
            x += w + ecart
        images.append(t)
    return images


def ecrire(fichier, titre, images):
    """Le GIF, sous son titre, une seule palette pour toutes ses images. La dernière ne se tient pas : tout s'y figeait (D-0182)."""
    larg = max(images[0].width + 2 * MARGE, min(TITRE, LARGEUR))
    titre = plier(titre, larg - 2 * MARGE, FB)
    entete = 34 + 19 * titre.count("\n")
    pages = []
    for im in images:
        t = Image.new("RGB", (larg, entete + im.height + MARGE), FOND[:3])
        ImageDraw.Draw(t).multiline_text((MARGE, 8), titre, font=FB, fill=ENCRE, spacing=3)
        t.paste(im.convert("RGB"), ((larg - im.width) // 2, entete))
        pages.append(t)
    # la palette se choisit sur huit images à la fois, prises d'un bout à l'autre
    temoins = [pages[k * (len(pages) - 1) // 7] for k in range(8)]
    planche = Image.new("RGB", (larg, pages[0].height * 8))
    for k, p in enumerate(temoins):
        planche.paste(p, (0, k * p.height))
    palette = planche.quantize(256, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pages = [p.quantize(palette=palette, dither=Image.Dither.NONE) for p in pages]
    pages[0].save(os.path.join(OUT, f"{fichier}.gif"), save_all=True, append_images=pages[1:], duration=IMAGE, loop=0, optimize=False)
    print(fichier, pages[0].size, len(pages), "images", os.path.getsize(os.path.join(OUT, f"{fichier}.gif")) // 1024, "Ko")


def grandir(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


ROSE = {"hg": (-1, -1), "h": (0, -1), "hd": (1, -1), "g": (-1, 0), "d": (1, 0), "bg": (-1, 1), "b": (0, 1), "bd": (1, 1)}
TITRES = {
    "01-les-boules-de-feu": "Les boules de feu : celles de la planche, et les mêmes aux couleurs de Bowser",
    "02-bowser-crache-du-feu": "Bowser crache du feu, dans les huit directions",
    "03-dark-bowser-crache-du-feu": "Dark Bowser crache du feu, en flottant, dans les huit directions",
    "04-dark-bowser-aspire-et-souffle": "Dark Bowser aspire, retient son souffle, puis crache du feu",
    "05-le-duel": "Le duel du vrai jeu, refait : les deux Bowser se crachent dessus",
    "06-les-autres-effets": "Les autres effets de la planche : le rocher en feu, les flammes couchées, la lumière bleue, le rocher qui s'éloigne",
}


def dessiner(fichier, les_corps):
    if fichier.startswith("01"):
        ecrire(fichier, TITRES[fichier], cote_a_cote(
            [("planche : ses quatre images", [grandir(lire("boule", k), 3) for k in (1, 2, 3, 4)], 14),
             ("Dark Bowser : sans le liseré", [grandir(im, 3) for im in boules("dark")], 14),
             ("Bowser : ses couleurs du vrai jeu", [grandir(im, 3) for im in boules("bowser")], 14)]))
    elif fichier.startswith(("02", "03")):
        qui = "bowser" if fichier.startswith("02") else "dark"
        ou = {d: (c * 100, l * (115 if l > 0 else 95)) for d, (c, l) in ROSE.items()}
        ecrire(fichier, TITRES[fichier], scene([(ou[d], souffleur(qui, d, les_corps[qui, d])) for d in HUIT], 1, [((x, y - 78 if y > 0 else y + 9), d) for d, (x, y) in ou.items()]))
    elif fichier.startswith("04"):
        ecrire(fichier, TITRES[fichier], scene([((0, 0), souffleur("dark", "g", les_corps["dark", "aspire"], **ASPIRE))], 2))
    elif fichier.startswith("05"):
        haut, bas = (les_corps[q] for q in (("dark", "b"), ("bowser", "h")))
        milieu = SOUFFLE[0] + 1
        ecart = DUEL + haut[milieu][1][1] - bas[milieu][1][1]
        ecrire(fichier, TITRES[fichier], scene([((0, 0), souffleur("dark", "b", haut, 45, retard=RETARD)), ((0, ecart), souffleur("bowser", "h", bas, 45))], 2))
    else:
        ecrire(fichier, TITRES[fichier], cote_a_cote(
            [("le rocher en feu", [grandir(lire("rocher_en_feu", k), 2) for k in range(1, 7)], 3),
             ("les flammes couchées", [grandir(lire("feu_couche", k), 2) for k in range(1, 7)], 3),
             ("la lumière bleue : ses trois tailles", [lire("lumiere", k) for k in (11, 9, 1, 9)], 3),
             ("le rocher : ses douze tailles", [lire("rocher", k) for k in range(1, 13)], 3)]))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    voulus = [f for f in TITRES if not QUELS or f.startswith(tuple(QUELS))]
    facons = {(q, d) for f in voulus for q, d in ([("bowser", d) for d in HUIT] if f[:2] == "02" else [("dark", d) for d in HUIT] if f[:2] == "03" else [("dark", "aspire")] if f[:2] == "04" else [("dark", "b"), ("bowser", "h")] if f[:2] == "05" else [])}
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        les_corps = dict(zip(facons, ouvriers.map(corps, facons, 1)))
        ouvriers.starmap(dessiner, [(f, les_corps) for f in voulus], 1)
