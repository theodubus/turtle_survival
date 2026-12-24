# Les variantes des flammes des deux Bowser entre lesquelles l'humain n'a pas encore choisi (L-0035, T-0082, D-0174, D-0175) : les aperçus 07 à 11.
# ../dark-bowser-combat/flammes.py dit d'où viennent les dessins et ce que fait le vrai jeu ; ici, un réglage à la fois change, puis des mélanges. Se
# lance comme lui, avec les mêmes frames :
#   python3 sources/apercus/flammes/variantes.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
# Celles qu'il a écartées (d'autres vitesses, densités, directions, images et mélanges, le feu au sol) sont dans ce fichier au commit 09c776b.
import functools, math, multiprocessing, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dark-bowser-combat"))
import flammes as jeu
from cases import CASE, ENCRE, F, FB, FOND, MARGE, plier

K = 2              # agrandissement
PAS = jeu.IMAGE / 1000   # seconde par image du GIF
TENU = 2           # fois : combien de temps il tient la gueule grande ouverte, d'un réglage à l'autre ; jeu.TENU dans les mélanges

# --- Les couleurs : pour chaque clarté du dessin, sa couleur ----------------------------------------------------------
ORANGE = tuple(jeu.ORANGE)
VIOLET = None      # celles de la planche
CLARTES = (50, 90, 125, 177, 240)


def rampe(*couleurs):
    """Cinq couleurs, de la plus sombre à la plus claire, sur les clartés de la boule."""
    return tuple(zip(CLARTES, couleurs))


JAUNE = rampe((255, 190, 0), (255, 220, 20), (255, 240, 90), (255, 250, 180), (255, 255, 255))
ROUGE = rampe((176, 0, 0), (224, 24, 0), (248, 72, 0), (255, 136, 0), (255, 224, 96))
BRAISE = rampe((88, 0, 0), (144, 8, 0), (200, 24, 0), (240, 80, 0), (255, 184, 48))
SUIE = rampe((44, 36, 36), (68, 56, 54), (92, 78, 74), (124, 108, 100), (172, 156, 144))
BLEU = rampe((0, 72, 216), (0, 120, 248), (48, 168, 255), (144, 216, 255), (255, 255, 255))
BLEU_VIF = rampe((0, 24, 152), (0, 64, 208), (24, 112, 248), (96, 184, 255), (232, 248, 255))
# Celles du rocher en feu et du feu couché de la planche
NUIT = rampe((24, 41, 74), (41, 74, 123), (74, 98, 98), (148, 164, 172), (225, 232, 238))
ROSE = rampe((176, 32, 176), (216, 56, 200), (240, 104, 216), (255, 168, 236), (255, 255, 255))
POURPRE = rampe((96, 0, 112), (144, 8, 144), (192, 32, 168), (232, 88, 200), (255, 208, 244))
CLAIR = rampe((150, 104, 246), (176, 140, 248), (200, 172, 250), (226, 208, 255), (255, 255, 255))
OMBRE = rampe((14, 6, 30), (30, 12, 62), (62, 24, 122), (124, 72, 230), (214, 190, 255))
SUIE_VIOLETTE = rampe((30, 24, 44), (48, 40, 68), (72, 62, 96), (104, 94, 130), (150, 142, 172))

# --- Un réglage : ce que fait le vrai jeu, et ce qu'une variante y change ----------------------------------------------
# etapes : (à tant de px de la gueule, la teinte de la boule, de 0 à 2, sa rampe). Les tables se lisent sur 105 px, étirées à la portée du réglage.
REGLAGE = dict(vitesse=jeu.VITESSE, cadence=jeu.CADENCE, portee=jeu.PORTEE, ecart=jeu.ECART, frein=0, monte=0, echelles=jeu.ECHELLES, tailles=(1, 1),
               voile=jeu.PLEINE, etapes=None)


def etapes(qui):
    """Les trois teintes de la boule, aux couleurs de qui, là où elles changent dans le vrai jeu."""
    return [(d, teinte, ORANGE if qui == "bowser" else VIOLET) for teinte, d in enumerate((0, *jeu.TEINTES))]


@functools.cache
def dessin(teinte, couleurs):
    im = jeu.sans_lisere(jeu.lire("boule", teinte + 1))
    if not couleurs:
        return im
    a = np.array(im)
    c = jeu.clarte(a.astype(float))
    clartes, teintes = zip(*couleurs)
    for k in range(3):
        a[..., k] = np.where(a[..., 3] > 0, np.interp(c, clartes, [t[k] for t in teintes]).round(), 0)
    return Image.fromarray(a)


@functools.cache
def boule(teinte, couleurs, echelle, angle, voile):
    """Une boule à son échelle, en centièmes, tournée, plus ou moins transparente. Au plus proche pixel, comme la DS."""
    im = dessin(teinte, couleurs)
    im = im.resize([max(2, round(n * echelle / 100)) for n in im.size], Image.NEAREST).rotate(angle, Image.NEAREST, expand=True)
    a = np.array(im)
    a[..., 3] = (a[..., 3].astype(int) * voile // 100).astype(np.uint8)
    return Image.fromarray(a)


def tourner(axe, a):
    return axe[0] * math.cos(a) - axe[1] * math.sin(a), axe[0] * math.sin(a) + axe[1] * math.cos(a)


def jet(r, depart, axe, debut, fin, total, graine):
    """Par image, les boules à poser : [(image, son coin)]. debut et fin, en secondes : quand il souffle."""
    hasard = random.Random(graine)
    vie = r["portee"] / r["vitesse"]
    nees = []
    t = debut
    while t < fin - 1e-9:
        ecart, angle, taille = hasard.uniform(-r["ecart"], r["ecart"]), hasard.randrange(0, 360, 15), hasard.uniform(*r["tailles"])
        nees.append((t, tourner(axe, ecart), angle, taille))
        t += r["cadence"]
    images = [[] for _ in range(total)]
    for i in range(total):
        for ne, (ax, ay), angle, taille in nees:
            u = (i * PAS - ne) / vie
            if not 0 <= u < 1:
                continue
            d = r["portee"] * (u if not r["frein"] else (1 - math.exp(-r["frein"] * u)) / (1 - math.exp(-r["frein"])))
            loin = u * jeu.PORTEE
            teinte, couleurs = [e[1:] for e in r["etapes"] if loin >= e[0]][-1]
            voile = round(jeu.selon(r["voile"], loin) * 10) * 10
            if voile > 0:
                im = boule(teinte, couleurs, round(jeu.selon(r["echelles"], loin) * taille * 50) * 2, angle, voile)
                images[i].append((im, (depart[0] + ax * d - im.width / 2, depart[1] + ay * d - r["monte"] * u * u - im.height / 2)))
    return images


def souffleur(qui, d, s, change, tenu):
    """Un Bowser et ses flammes, au réglage du jeu changé par change : par image, ce qui se pose, dans l'ordre."""
    r = {**REGLAGE, **change}
    r["etapes"] = r["etapes"] or etapes(qui)
    a, b = jeu.SOUFFLE
    s = jeu.tenir(s, jeu.SOUFFLE, tenu)
    debut, fin = (n * jeu.POSE / 1000 for n in (a, a + (b - a) * tenu))
    total = math.ceil(max(len(s) * jeu.POSE / 1000, fin + r["portee"] / r["vitesse"]) / PAS)
    m = jeu.MIROIR.get(d, d)
    x, y = jeu.GUEULE[m]
    feu = jet(r, (-x if d in jeu.MIROIR else x, y), jeu.AXES[d], debut, fin, total, f"{qui} {d}")
    images = []
    for i in range(total):
        lui = [s[min(int(i * jeu.IMAGE // jeu.POSE), len(s) - 1)]]
        images.append(feu[i] + lui if d in jeu.DERRIERE else lui + feu[i])
    return images


# --- Les aperçus -----------------------------------------------------------------------------------------------------
def degrade(*rampes):
    """Une rampe après l'autre, de la gueule au bout, sur les trois teintes de la boule."""
    n = len(rampes)
    return [(jeu.PORTEE * 0.85 * k / n, min(2, 3 * k // n), c) for k, c in enumerate(rampes)]


EN_FUMEE = [(0, 0.8), (20, 1.0), (65, 0.9), (105, 0.0)]
GROSSIT = [(0, 0.35), (20, 0.55), (60, 0.85), (105, 1.05)]

DENSITES = [
    ("A · le vrai jeu : 12 boules par seconde", {}),
    ("C · serrées : 24 par seconde", dict(cadence=1 / 24)),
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


def melanges(qui):
    b = qui == "bowser"
    chaud = (JAUNE, ORANGE, ORANGE, ROUGE, BRAISE) if b else (CLAIR, VIOLET, VIOLET, ROSE, POURPRE)
    fume = (JAUNE, ORANGE, ROUGE, SUIE) if b else (CLAIR, VIOLET, VIOLET, SUIE_VIOLETTE)
    return [
        ("1 · Lance-flammes : serré, freine, finit en fumée",
         dict(vitesse=230, frein=1.6, cadence=1 / 36, ecart=0.2, portee=125, echelles=GROSSIT, tailles=(0.7, 1.15), etapes=degrade(*fume), voile=EN_FUMEE, monte=12)),
        ("5 · Jet nourri : il grossit et fonce",
         dict(vitesse=260, cadence=1 / 20, ecart=0.3, echelles=GROSSIT, tailles=(0.6, 1), etapes=degrade(*chaud))),
    ]


APERCUS = {
    "07-variantes-densite": ("La densité", "bowser", "d", DENSITES),
    "08-variantes-teintes-de-bowser": ("Les teintes de Bowser", "bowser", "d", TEINTES_BOWSER),
    "09-variantes-teintes-de-dark-bowser": ("Les teintes de Dark Bowser", "dark", "d", TEINTES_DARK),
    "10-melanges-de-bowser": ("Des mélanges, pour Bowser", "bowser", "d", melanges("bowser")),
    "11-melanges-de-dark-bowser": ("Des mélanges, pour Dark Bowser", "dark", "d", melanges("dark")),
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
