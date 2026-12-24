# Les variantes des flammes des deux Bowser (L-0035, T-0082, D-0174) : les aperçus 07 à 14. ../dark-bowser-combat/flammes.py dit d'où viennent les
# dessins et ce que fait le vrai jeu ; ici, un réglage à la fois change, puis des mélanges. Se lance comme lui, avec les mêmes frames :
#   python3 sources/apercus/flammes/variantes.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
import functools, math, multiprocessing, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dark-bowser-combat"))
import flammes as jeu
from cases import CASE, ENCRE, F, FB, FOND, MARGE, plier

K = 2              # agrandissement
PAS = jeu.IMAGE / 1000   # seconde par image du GIF
FLAMME = 2         # images du GIF par frame du feu couché, qui en a six
TENU = 2           # fois : combien de temps il tient la gueule grande ouverte, d'un réglage à l'autre ; jeu.TENU dans les mélanges

# --- Les couleurs : pour chaque clarté du dessin, sa couleur ----------------------------------------------------------
ORANGE = tuple(jeu.ORANGE)
VIOLET = None      # celles de la planche
CLARTES = (50, 90, 125, 177, 240)
COUCHE = (40, 195)   # les clartés du feu couché, de son bord à sa tête : elles s'étirent sur celles de la boule


def rampe(*couleurs):
    """Cinq couleurs, de la plus sombre à la plus claire, sur les clartés de la boule."""
    return tuple(zip(CLARTES, couleurs))


JAUNE = rampe((255, 190, 0), (255, 220, 20), (255, 240, 90), (255, 250, 180), (255, 255, 255))
ROUGE = rampe((176, 0, 0), (224, 24, 0), (248, 72, 0), (255, 136, 0), (255, 224, 96))
BRAISE = rampe((88, 0, 0), (144, 8, 0), (200, 24, 0), (240, 80, 0), (255, 184, 48))
SUIE = rampe((44, 36, 36), (68, 56, 54), (92, 78, 74), (124, 108, 100), (172, 156, 144))
BLEU = rampe((0, 72, 216), (0, 120, 248), (48, 168, 255), (144, 216, 255), (255, 255, 255))
BLEU_VIF = rampe((0, 24, 152), (0, 64, 208), (24, 112, 248), (96, 184, 255), (232, 248, 255))
VIOLET_FEU = rampe((82, 32, 197), (115, 65, 230), (148, 106, 246), (189, 164, 246), (255, 255, 255))   # le violet de la boule, pour le feu couché
# Celles du rocher en feu et du feu couché de la planche ; sur le feu couché, elles le laissent tel quel
NUIT = rampe((24, 41, 74), (41, 74, 123), (74, 98, 98), (148, 164, 172), (225, 232, 238))
ROSE = rampe((176, 32, 176), (216, 56, 200), (240, 104, 216), (255, 168, 236), (255, 255, 255))
POURPRE = rampe((96, 0, 112), (144, 8, 144), (192, 32, 168), (232, 88, 200), (255, 208, 244))
CLAIR = rampe((150, 104, 246), (176, 140, 248), (200, 172, 250), (226, 208, 255), (255, 255, 255))
OMBRE = rampe((14, 6, 30), (30, 12, 62), (62, 24, 122), (124, 72, 230), (214, 190, 255))
SUIE_VIOLETTE = rampe((30, 24, 44), (48, 40, 68), (72, 62, 96), (104, 94, 130), (150, 142, 172))

# --- Un réglage : ce que fait le vrai jeu, et ce qu'une variante y change ----------------------------------------------
# etapes : (à tant de px de la gueule, le dessin, sa rampe) ; dessin : une boule de 0 à 2, « eclat », « comete » (le feu couché, sa tête
# en avant) ou « langue » (sa tête vers la gueule). Les tables se lisent sur 105 px, étirées à la portée du réglage.
REGLAGE = dict(vitesse=jeu.VITESSE, cadence=jeu.CADENCE, portee=jeu.PORTEE, ecart=jeu.ECART, frein=0, jets=(0,), vise=None, onde=None, monte=0,
               echelles=jeu.ECHELLES, tailles=(1, 1), voile=jeu.PLEINE, etapes=None, alterne=None, salves=None, traine=0, tenu=False, sol=0)


def etapes(qui, *rampes):
    """Les trois teintes de la boule, aux couleurs de qui, ou aux rampes données, aux mêmes endroits."""
    r = rampes or ((ORANGE if qui == "bowser" else VIOLET),) * 3
    return [(0, 0, r[0]), (jeu.TEINTES[0], 1, r[1]), (jeu.TEINTES[1], 2, r[2])]


@functools.cache
def dessin(quoi, frame, couleurs):
    couche = quoi in ("comete", "langue")
    if couche:
        im = jeu.lire("feu_couche", frame + 1)
        couleurs = None if couleurs == NUIT else couleurs or VIOLET_FEU
    else:
        im = jeu.sans_lisere(jeu.lire("boule", 4 if quoi == "eclat" else quoi + 1))
    if not couleurs:
        return im
    a = np.array(im)
    c = jeu.clarte(a.astype(float))
    if couche:
        c = np.interp(c, COUCHE, (CLARTES[0], CLARTES[-1]))
    clartes, teintes = zip(*couleurs)
    for k in range(3):
        a[..., k] = np.where(a[..., 3] > 0, np.interp(c, clartes, [t[k] for t in teintes]).round(), 0)
    return Image.fromarray(a)


@functools.cache
def piece(quoi, frame, couleurs, echelle, angle, voile, miroir=False):
    """Un dessin à son échelle, en centièmes, tourné, plus ou moins transparent. Au plus proche pixel, comme la DS."""
    im = dessin(quoi, frame, couleurs)
    if miroir:
        im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    im = im.resize([max(2, round(n * echelle / 100)) for n in im.size], Image.NEAREST).rotate(angle, Image.NEAREST, expand=True)
    a = np.array(im)
    a[..., 3] = (a[..., 3].astype(int) * voile // 100).astype(np.uint8)
    return Image.fromarray(a)


def tourner(axe, a):
    return axe[0] * math.cos(a) - axe[1] * math.sin(a), axe[0] * math.sin(a) + axe[1] * math.cos(a)


def poser(quoi, couleurs, echelle, voile, rotation, axe, i, ou):
    """Une flamme à sa place : (image, son coin). Une boule garde sa rotation ; le feu couché suit son axe."""
    if quoi in ("comete", "langue"):
        # la tête du dessin est à gauche ; tourné de moins d'un quart de tour, il ne se retrouve pas la tête en bas
        gauche = axe[0] < -1e-6
        angle = -math.degrees(math.atan2(axe[1], axe[0])) + (180 if gauche else 0)
        im = piece(quoi, (i // FLAMME + rotation) % 6, couleurs, round(echelle * 25) * 4, round(angle / 5) * 5, voile, miroir=gauche != (quoi == "comete"))
    else:
        im = piece(quoi, 0, couleurs, round(echelle * 50) * 2, rotation, voile)
    return im, (ou[0] - im.width / 2, ou[1] - im.height / 2)


def au_sol(r, qui, axe, debut, fin, total, hasard):
    """Le feu qui reste au sol, le feu couché redressé : il prend quand le souffle y passe, et s'éteint sol secondes après la fin."""
    couleurs = ORANGE if qui == "bowser" else VIOLET
    images = [[] for _ in range(total)]
    for n in range(7):
        d = 62 + n * (r["portee"] - 40) / 6
        cote = hasard.uniform(-9, 9)
        x, y = axe[0] * d - axe[1] * cote, axe[1] * d + axe[0] * cote
        prend, eteint, phase = debut + 0.15 + n * 0.09, fin + r["sol"] * hasard.uniform(0.5, 1), hasard.randrange(6)
        for i in range(total):
            t = i * PAS
            taille = 0.62 * min(1, (t - prend) / 0.2, (eteint - t) / 0.3)
            if taille > 0.12:
                im = piece("langue", (i // FLAMME + phase) % 6, couleurs, round(taille * 25) * 4, 90, 100)
                images[i].append((im, (x - im.width / 2, y + 4 - im.height)))
    return [sorted(s, key=lambda p: p[1][1] + p[0].height) for s in images]


def jet_tenu(r, depart, axe, debut, fin, total):
    """Un seul souffle, tenu à la gueule : des langues qui se chevauchent, s'allongent au départ et s'envolent à la fin."""
    images = [[] for _ in range(total)]
    rangs = [(12, 0.5), (34, 0.75), (62, 1.0), (94, 1.2)]
    for i in range(total):
        t = i * PAS
        if t < debut:
            continue
        sorti = min(1, (t - debut) / 0.2)
        parti = max(0, t - fin)
        for n, (d, echelle) in reversed(list(enumerate(rangs))):
            loin = d * sorti * r["portee"] / 105 + parti * 260
            voile = round(max(0, 1 - parti / 0.3) * 10) * 10
            if voile and (n == 0 or sorti * 4 > n):
                quoi, couleurs = [e[1:] for e in r["etapes"] if d >= e[0]][-1]
                tremble = math.sin(i * 1.7 + n * 2) * (1 + n)
                ou = (depart[0] + axe[0] * loin - axe[1] * tremble, depart[1] + axe[1] * loin + axe[0] * tremble)
                images[i].append(poser(quoi, couleurs, echelle * (0.5 + sorti / 2), voile, n * 2, axe, i, ou))
    return images


def jet(r, depart, axe, debut, fin, total, graine):
    """Par image, les flammes à poser. debut et fin, en secondes : quand il souffle."""
    if r["tenu"]:
        return jet_tenu(r, depart, axe, debut, fin, total)
    hasard = random.Random(graine)
    vie = r["portee"] / r["vitesse"]
    nees = []
    n, t = 0, debut
    while t < fin - 1e-9:
        for k, cote in enumerate(r["jets"]):
            ecart, rotation, taille = hasard.uniform(-r["ecart"], r["ecart"]), hasard.randrange(0, 360, 15), hasard.uniform(*r["tailles"])
            vise = r["vise"]((t - debut) / (fin - debut)) if r["vise"] else 0
            for queue in range(r["traine"], -1, -1):   # derrière une boule, d'autres, de plus en plus petites
                nees.append((t + queue * 0.045, tourner(axe, ecart + cote + vise), rotation + 45 * queue, taille * (1 - 0.22 * queue), k, n, queue))
        n += 1
        t += r["cadence"]
        if r["salves"] and n % r["salves"][0] == 0:
            t += r["salves"][1]
    images = [[] for _ in range(total)]
    for i in range(total):
        for ne, (ax, ay), rotation, taille, k, rang, queue in nees:
            u = (i * PAS - ne) / vie
            if not 0 <= u < 1:
                continue
            d = r["portee"] * (u if not r["frein"] else (1 - math.exp(-r["frein"] * u)) / (1 - math.exp(-r["frein"])))
            loin = u * jeu.PORTEE
            quoi, couleurs = [e[1:] for e in r["etapes"] if loin >= e[0]][-1]
            if r["alterne"] and rang % 2 and quoi != "eclat":
                quoi = r["alterne"]
            cote = r["onde"][0] * min(1, u * 2) * math.sin(math.tau * (d / r["onde"][1]) + math.pi * k) if r["onde"] else 0
            ou = (depart[0] + ax * d - ay * cote, depart[1] + ay * d + ax * cote - r["monte"] * u * u)
            voile = round(jeu.selon(r["voile"], loin) * (1 - 0.2 * queue) * 10) * 10
            if voile > 0:
                if quoi in ("comete", "langue"):
                    rotation = rotation // 15 % 6
                images[i].append(poser(quoi, couleurs, jeu.selon(r["echelles"], loin) * taille, voile, rotation, (ax, ay), i, ou))
    return images


def souffleur(qui, d, s, change, tenu):
    """Un Bowser et ses flammes, au réglage du jeu changé par change : par image, ce qui se pose, dans l'ordre."""
    r = {**REGLAGE, **change}
    r["etapes"] = r["etapes"] or etapes(qui)
    a, b = jeu.SOUFFLE
    s = s[:a] + s[a:b] * tenu + s[b:]
    debut, fin = (n * jeu.POSE / 1000 for n in (a, a + (b - a) * tenu))
    total = math.ceil(max(len(s) * jeu.POSE / 1000, fin + max(r["portee"] / r["vitesse"] + r["traine"] * 0.045, r["sol"])) / PAS)
    m = jeu.MIROIR.get(d, d)
    x, y = jeu.GUEULE[m]
    axe, graine = jeu.AXES[d], f"{qui} {d}"
    feu = jet(r, (-x if d in jeu.MIROIR else x, y), axe, debut, fin, total, graine)
    sol = au_sol(r, qui, axe, debut, fin, total, random.Random(graine)) if r["sol"] else [[]] * total
    images = []
    for i in range(total):
        lui = [s[min(int(i * jeu.IMAGE // jeu.POSE), len(s) - 1)]]
        images.append(sol[i] + feu[i] + lui if d in jeu.DERRIERE else lui + sol[i] + feu[i])
    return images


# --- Les aperçus -----------------------------------------------------------------------------------------------------
def degrade(*rampes):
    """Une rampe après l'autre, de la gueule au bout, sur les trois teintes de la boule."""
    n = len(rampes)
    return [(jeu.PORTEE * 0.85 * k / n, min(2, 3 * k // n), c) for k, c in enumerate(rampes)]


EN_FUMEE = [(0, 0.8), (20, 1.0), (65, 0.9), (105, 0.0)]
GROSSIT = [(0, 0.35), (20, 0.55), (60, 0.85), (105, 1.05)]
PLEIN_AU_BOUT = [(0, 0.9), (15, 1.0), (92, 1.0), (105, 0.3)]


def balaye(amplitude, tours):
    return lambda u: amplitude * math.sin(math.tau * tours * u)


VITESSES = [
    ("A · le vrai jeu : 360 px par seconde", {}),
    ("B · trois fois plus lente : 120", dict(vitesse=120, cadence=30 / 120)),
    ("C · un peu plus lente : 220", dict(vitesse=220, cadence=30 / 220)),
    ("D · moitié plus rapide : 540", dict(vitesse=540, cadence=30 / 540)),
    ("E · jaillit, puis freine", dict(vitesse=190, frein=3)),
]
DENSITES = [
    ("A · le vrai jeu : 12 boules par seconde", {}),
    ("B · espacées : 6 par seconde", dict(cadence=1 / 6)),
    ("C · serrées : 24 par seconde", dict(cadence=1 / 24)),
    ("D · un jet continu : 40 par seconde", dict(cadence=1 / 40)),
    ("E · par salves de trois", dict(cadence=1 / 14, salves=(3, 0.3))),
    ("F · petites et grosses mêlées : 30 par seconde", dict(cadence=1 / 30, tailles=(0.4, 1.25))),
]
DIRECTIONS = [
    ("A · le vrai jeu : chacune s'écarte un peu", {}),
    ("B · tout droit", dict(ecart=0.05)),
    ("C · en gerbe large, plus serrée", dict(ecart=0.75, cadence=1 / 20)),
    ("D · il balaie de haut en bas", dict(ecart=0.05, vise=balaye(0.6, 1))),
    ("E · en serpentant, plus serrée", dict(ecart=0.0, onde=(14, 70), cadence=1 / 20)),
    ("F · trois jets en éventail", dict(ecart=0.04, jets=(-0.5, 0, 0.5))),
    ("G · le bout s'élève, comme un vrai feu", dict(ecart=0.15, monte=42)),
]
TEINTES_BOWSER = [
    ("A · le vrai jeu : du jaune à l'orange", {}),
    ("B · cœur blanc, bout rouge", dict(etapes=degrade(JAUNE, ORANGE, ORANGE, ROUGE, BRAISE))),
    ("C · rouge braise", dict(etapes=degrade(ORANGE, ROUGE, BRAISE))),
    ("D · finit en fumée", dict(etapes=degrade(JAUNE, ORANGE, ROUGE, SUIE, SUIE), voile=EN_FUMEE)),
    ("E · bleu", dict(etapes=degrade(BLEU, BLEU, BLEU_VIF))),
]
TEINTES_DARK = [
    ("A · le vrai jeu : violet", {}),
    ("B · bleu nuit, comme son rocher en feu", dict(etapes=degrade(NUIT, NUIT, NUIT))),
    ("C · cœur blanc, bout magenta", dict(etapes=degrade(CLAIR, VIOLET, ROSE, POURPRE))),
    ("D · flammes d'ombre, presque noires", dict(etapes=degrade(VIOLET, OMBRE, OMBRE))),
    ("E · finit en fumée", dict(etapes=degrade(CLAIR, VIOLET, VIOLET, SUIE_VIOLETTE, SUIE_VIOLETTE), voile=EN_FUMEE)),
]


def couche(quoi, *r):
    return [(jeu.PORTEE * 0.8 * k / len(r), quoi, c) for k, c in enumerate(r)]


FRAMES = [
    ("A · le vrai jeu : la boule, trois teintes", {}),
    ("B · la boule la plus foncée, seule", dict(etapes=[(0, 2, ORANGE)])),
    ("C · la boule, qui finit en éclat", dict(etapes=etapes("bowser") + [(80, "eclat", ORANGE)], voile=PLEIN_AU_BOUT)),
    ("D · le feu couché, en comètes", dict(etapes=couche("comete", ORANGE))),
    ("E · le feu couché, en langues, plus serrées", dict(etapes=couche("langue", ORANGE), cadence=1 / 16)),
    ("F · boules et langues mêlées, plus serrées", dict(alterne="langue", cadence=1 / 20)),
    ("G · le feu couché, tenu à la gueule", dict(etapes=couche("langue", ORANGE), tenu=True)),
]


def melanges(qui):
    b = qui == "bowser"
    chaud = (JAUNE, ORANGE, ORANGE, ROUGE, BRAISE) if b else (CLAIR, VIOLET, VIOLET, ROSE, POURPRE)
    fume = (JAUNE, ORANGE, ROUGE, SUIE) if b else (CLAIR, VIOLET, VIOLET, SUIE_VIOLETTE)
    sien = ORANGE if b else VIOLET
    feu = (JAUNE, ORANGE, ROUGE) if b else (CLAIR, VIOLET, POURPRE)
    comete = (JAUNE, ORANGE) if b else (NUIT,)
    sombre = (JAUNE, ORANGE, ORANGE, ROUGE, BRAISE) if b else (CLAIR, VIOLET, VIOLET, OMBRE)
    return [
        ("1 · Lance-flammes : serré, freine, finit en fumée",
         dict(vitesse=230, frein=1.6, cadence=1 / 36, ecart=0.2, portee=125, echelles=GROSSIT, tailles=(0.7, 1.15), etapes=degrade(*fume), voile=EN_FUMEE, monte=12)),
        ("2 · Boules de feu une à une, avec leur traîne",
         dict(vitesse=210, cadence=0.36, ecart=0.03, portee=150, echelles=[(0, 0.5), (15, 0.85), (105, 0.95)], traine=3, etapes=etapes(qui) + [(92, "eclat", sien)], voile=PLEIN_AU_BOUT)),
        ("3 · Souffle tenu : de grandes langues à la gueule", dict(etapes=couche("langue", *feu), tenu=True, portee=115)),
        ("4 · Il balaie, en jet serré",
         dict(vitesse=300, cadence=1 / 36, ecart=0.07, vise=balaye(0.6, 1.5), portee=120, echelles=GROSSIT, tailles=(0.7, 1.05), etapes=degrade(*sombre))),
        ("5 · Tapis de feu : le sol brûle après lui",
         dict(vitesse=260, cadence=1 / 20, ecart=0.3, echelles=GROSSIT, tailles=(0.6, 1), etapes=degrade(*chaud), sol=1.4)),
        ("6 · Deux jets qui se croisent en vrille",
         dict(vitesse=260, cadence=1 / 22, ecart=0.0, portee=140, jets=(0, 0), onde=(19, 95), tailles=(0.5, 0.6), etapes=degrade(*chaud))),
        ("7 · Trois comètes en éventail, par salves",
         dict(vitesse=240, cadence=0.4, ecart=0.02, portee=140, jets=(-0.42, 0, 0.42), echelles=[(0, 0.5), (20, 0.85), (105, 0.95)], etapes=couche("comete", *comete), voile=PLEIN_AU_BOUT)),
    ]


APERCUS = {
    "07-variantes-vitesse": ("La vitesse", "bowser", "d", VITESSES),
    "08-variantes-densite": ("La densité", "bowser", "d", DENSITES),
    "09-variantes-direction": ("La direction que prennent les flammes", "bowser", "d", DIRECTIONS),
    "10-variantes-teintes-de-bowser": ("Les teintes de Bowser", "bowser", "d", TEINTES_BOWSER),
    "11-variantes-teintes-de-dark-bowser": ("Les teintes de Dark Bowser", "dark", "d", TEINTES_DARK),
    "12-variantes-images": ("Les images de flammes utilisées", "bowser", "d", FRAMES),
    "13-melanges-de-bowser": ("Des mélanges, pour Bowser", "bowser", "d", melanges("bowser")),
    "14-melanges-de-dark-bowser": ("Des mélanges, pour Dark Bowser", "dark", "d", melanges("dark")),
}


def empiler(rangees):
    """Les rangées l'une sous l'autre, Bowser à la même place dans chacune, chacune sous sa légende : [(légende, images)]."""
    boites = [[(x, y, x + im.width, y + im.height) for f in s for im, (x, y) in f] for _, s in rangees]
    x0 = math.floor(min(b[0] for bs in boites for b in bs)) - 5
    x1 = math.ceil(max(b[2] for bs in boites for b in bs)) + 5
    total = max(len(s) for _, s in rangees)
    colonnes = []
    for (legende, s), bs in zip(rangees, boites):
        y0, y1 = math.floor(min(b[1] for b in bs)) - 3, math.ceil(max(b[3] for b in bs)) + 3
        images = []
        for i in range(total):
            t = Image.new("RGBA", (x1 - x0, y1 - y0), CASE)
            for im, (x, y) in s[i] if i < len(s) else s[-1][-1:]:
                t.alpha_composite(im, (round(x) - x0, round(y) - y0))
            t = t.resize((t.width * K, t.height * K), Image.NEAREST)
            page = Image.new("RGBA", (t.width, t.height + 24), CASE)
            page.paste(t, (0, 24))
            ImageDraw.Draw(page).text((8, 5), legende, font=F, fill=ENCRE)
            images.append(page)
        colonnes.append(images)
    haut = sum(c[0].height + 6 for c in colonnes) - 6
    pages = []
    for i in range(total):
        p, y = Image.new("RGBA", (colonnes[0][0].width, haut), FOND), 0
        for c in colonnes:
            p.paste(c[i], (0, y))
            y += c[i].height + 6
        pages.append(p)
    return pages


def ecrire(fichier, titre, images, fin=500):
    """Le GIF, sous son titre : une seule palette, dont une place reste libre, que Pillow donne aux pixels qui ne changent pas."""
    larg = images[0].width + 2 * MARGE
    titre = plier(titre, larg - 2 * MARGE, FB)
    entete = 34 + 19 * titre.count("\n")
    pages = []
    for im in images:
        t = Image.new("RGB", (larg, entete + im.height + MARGE), FOND[:3])
        ImageDraw.Draw(t).multiline_text((MARGE, 8), titre, font=FB, fill=ENCRE, spacing=3)
        t.paste(im.convert("RGB"), (MARGE, entete))
        pages.append(t)
    temoins = [pages[k * (len(pages) - 1) // 9].reduce(2) for k in range(10)]
    planche = Image.new("RGB", (temoins[0].width, temoins[0].height * 10))
    for k, p in enumerate(temoins):
        planche.paste(p, (0, k * p.height))
    palette = planche.quantize(255, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pages = [p.quantize(palette=palette, dither=Image.Dither.NONE) for p in pages]
    durees = [jeu.IMAGE] * len(pages)
    durees[-1] += fin
    chemin = os.path.join(jeu.OUT, f"{fichier}.gif")
    pages[0].save(chemin, save_all=True, append_images=pages[1:], duration=durees, loop=0, optimize=False)
    print(fichier, pages[0].size, len(pages), "images", os.path.getsize(chemin) // 1024, "Ko")


def dessiner(fichier, les_corps):
    titre, qui, d, variantes = APERCUS[fichier]
    ecrire(fichier, titre, empiler([(legende, souffleur(qui, d, les_corps[qui, d], change, jeu.TENU if "melanges" in fichier else TENU)) for legende, change in variantes]))


if __name__ == "__main__":
    os.makedirs(jeu.OUT, exist_ok=True)
    voulus = [f for f in APERCUS if not jeu.QUELS or f.startswith(tuple(jeu.QUELS))]
    facons = sorted({APERCUS[f][1:3] for f in voulus})
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        les_corps = dict(zip(facons, ouvriers.map(jeu.corps, facons, 1)))
        ouvriers.starmap(dessiner, [(f, les_corps) for f in voulus], 1)
