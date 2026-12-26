# La flamme que l'humain garde pour les deux Bowser (D-0182), le lance-flammes sans sa fumée, dans chaque situation du vrai jeu : les aperçus 07 à 12, 16 et 17 ; et le lance-flammes
# de chacun, qu'il n'a pas voulu jeter (D-0177), et dont celui de Bowser sert au geyser, dans reference/, où un test les compare à assets/. ../dark-bowser-combat/flammes.py dit d'où viennent les dessins et ce que fait le vrai jeu ;
# ici, un mélange y change plusieurs réglages à la fois. Se lance comme lui, avec les mêmes frames :
#   python3 sources/apercus/flammes/variantes.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
# Ce qu'il a écarté est dans ce fichier au commit 09c776b (vitesses, densités, directions, images, mélanges, feu au sol), puis b0ef3ec (teintes), puis 7f6566c (le jet nourri) ; et dans usages.py au commit 4f5c518 (la fin du souffle, la carapace-fusée).
import functools, math, multiprocessing, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dark-bowser-combat"))
import flammes as jeu
from cases import CASE, ENCRE, F, FB, FOND, HUIT, MARGE, plier

K = 2              # agrandissement
PAS = jeu.IMAGE / 1000   # seconde par image du GIF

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
CLAIR = rampe((150, 104, 246), (176, 140, 248), (200, 172, 250), (226, 208, 255), (255, 255, 255))
INDIGO = rampe((28, 16, 92), (44, 32, 140), (64, 56, 184), (104, 104, 224), (200, 208, 255))
NUIT = rampe((8, 10, 44), (16, 22, 76), (28, 40, 112), (56, 76, 160), (150, 172, 232))
SUIE_VIOLETTE = rampe((30, 24, 44), (48, 40, 68), (72, 62, 96), (104, 94, 130), (150, 142, 172))



def meler(a, b, part):
    """La rampe entre a et b, à cette part de b."""
    lire = lambda table, c: [np.interp(c, [q for q, _ in table], [v[k] for _, v in table]) for k in range(3)]
    return rampe(*(tuple(round(u + (v - u) * part) for u, v in zip(lire(a, c), lire(b, c))) for c in CLARTES))


# --- Un réglage : ce que fait le vrai jeu, et ce qu'un mélange y change ------------------------------------------------
# etapes : (à tant de px de la gueule, la teinte de la boule, de 0 à 2, sa rampe). Les tables se lisent sur 105 px, étirées à la portée du réglage.
# ouvre : au bout de combien de boules l'écart est entier ; 0, dès la première
REGLAGE = dict(vitesse=jeu.VITESSE, cadence=jeu.CADENCE, portee=jeu.PORTEE, ecart=jeu.ECART, ouvre=0, frein=0, monte=0, echelles=jeu.ECHELLES, tailles=(1, 1),
               voile=jeu.PLEINE)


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
    """Par image, les boules à poser, la plus vieille d'abord : [(son âge, de 0 à 1, (image, son coin))]. debut et fin, en secondes : quand il
    souffle. Une boule se voit d'abord à l'image du GIF qui suit sa naissance : si la gueule s'y referme déjà, elle ne naît pas. depart peut bouger : une
    fonction du temps, qui dit où chaque boule naît ; elle n'y suit pas celui qui la crache."""
    hasard = random.Random(graine)
    vie = r["portee"] / r["vitesse"]
    nees = []
    t = debut
    while math.ceil(t / PAS - 1e-9) * PAS < fin - 1e-9:
        ecart, angle, taille = hasard.uniform(-r["ecart"], r["ecart"]), hasard.randrange(0, 360, 15), hasard.uniform(*r["tailles"])
        ecart *= min(1, len(nees) / r["ouvre"]) if r["ouvre"] else 1
        nees.append((t, depart(t) if callable(depart) else depart, tourner(axe, ecart), angle, taille))
        t += r["cadence"]
    images = [[] for _ in range(total)]
    for i in range(total):
        for ne, (x, y), (ax, ay), angle, taille in nees:
            u = (i * PAS - ne) / vie
            if not 0 <= u < 1:
                continue
            d = r["portee"] * (u if not r["frein"] else (1 - math.exp(-r["frein"] * u)) / (1 - math.exp(-r["frein"])))
            loin = u * jeu.PORTEE
            teinte, couleurs = [e[1:] for e in r["etapes"] if loin >= e[0]][-1]
            voile = round(jeu.selon(r["voile"], loin) * 10) * 10
            if voile > 0:
                im = boule(teinte, couleurs, round(jeu.selon(r["echelles"], loin) * taille * 50) * 2, angle, voile)
                images[i].append((u, (im, (x + ax * d - im.width / 2, y + ay * d - r["monte"] * u * u - im.height / 2))))
    return images


def flotter(d, s):
    """Les sept images où Dark Bowser flotte vers d (03), à la place de s, son souffle, dont la première est la sixième d'entre elles."""
    images = jeu.rogner(jeu.apercus.flotte(d))
    (im, (u, v)), (premiere, (x, y)) = images[5], s[0]
    if im.size != premiere.size:
        raise SystemExit(f"la première pose vers {d} n'est plus la sixième de 03")
    return [(im, (px + x - u, py + y - v)) for im, (px, py) in images]


def boucler(qui, d, s):
    """s, sans arrêt sur image à la fin : Dark Bowser y flotte encore, jusqu'à la pose d'où la boucle repart. Après l'aspiration (aspire), sa crête finit de se poser sur les trois
    premières de s ; la boucle commence donc sur les mêmes, une fois posée."""
    if d == "aspire":
        return s[7:10] + s[3:] + s[:7]
    return s + flotter(d, s)[1:5] if qui == "dark" else s   # sur ses jambes, comme Bowser, il se tient debout


def souffler(qui, d, s, change, tenu=jeu.TENU, quand=jeu.SOUFFLE, gueule=None, retard=0):
    """Un Bowser et ses flammes, au réglage du jeu changé par change : son image à chaque image du GIF, et les boules de jet. Le reste, comme jeu.souffleur."""
    r = {**REGLAGE, **change}
    a, b = quand
    s = jeu.tenir(s, quand, tenu)
    debut, fin = (retard + n * jeu.POSE / 1000 for n in (a, a + (b - a) * tenu))
    total = math.ceil(max(retard + len(s) * jeu.POSE / 1000, fin + r["portee"] / r["vitesse"]) / PAS)
    x, y = jeu.GUEULE[jeu.MIROIR.get(d, d)]
    feu = jet(r, gueule or (-x if d in jeu.MIROIR else x, y), jeu.AXES[d], debut, fin, total, f"{qui} {d}")
    return [s[min(max(0, int((i * jeu.IMAGE - retard * 1000) // jeu.POSE)), len(s) - 1)] for i in range(total)], feu


def souffleur(qui, d, s, change, **autres):
    """Le même : par image, ce qui se pose, dans l'ordre."""
    lui, feu = souffler(qui, d, s, change, **autres)
    boules = [[b for _, b in f] for f in feu]
    return [f + [im] if d in jeu.DERRIERE else [im] + f for im, f in zip(lui, boules)]


def duel(haut, bas):
    """Dark Bowser en haut, Bowser en bas, par image, ce qui se pose, dans l'ordre. Leurs deux souffles se mêlent, les boules
    les plus vieilles derrière : la fumée ou la braise de l'un ne cache pas le feu de l'autre."""
    milieu = jeu.SOUFFLE[0] + 1
    ecart = jeu.DUEL + haut[milieu][1][1] - bas[milieu][1][1]
    bas = [(im, (x, y + ecart)) for im, (x, y) in bas]
    eux, feux = zip(souffler("dark", "b", haut, {**melange(FEU, "dark"), "portee": PORTEE_DUEL}, retard=jeu.RETARD),
                    souffler("bowser", "h", bas, {**melange(FEU, "bowser"), "portee": PORTEE_DUEL}, gueule=(jeu.GUEULE["h"][0], jeu.GUEULE["h"][1] + ecart)))
    images = []
    for i in range(max(map(len, eux))):
        boules = sorted((b for f in feux if i < len(f) for b in f[i]), key=lambda b: -b[0])
        dessus, dessous = (e[min(i, len(e) - 1)] for e in eux)
        images.append([dessus] + [b for _, b in boules] + [dessous])
    return images


# --- Les mélanges ----------------------------------------------------------------------------------------------------
def degrade(*rampes):
    """Une rampe après l'autre, de la gueule au bout, sur les trois teintes de la boule."""
    n = len(rampes)
    return [(jeu.PORTEE * 0.85 * k / n, min(2, 3 * k // n), c) for k, c in enumerate(rampes)]


EN_FUMEE = [(0, 0.8), (20, 1.0), (65, 0.9), (105, 0.0)]
GROSSIT = [(0, 0.35), (20, 0.55), (60, 0.85), (105, 1.05)]
FEU, LANCE, DOUX = "sans fumée", "lance-flammes", "lance-flammes adouci"
# Le lance-flammes passait « vite du jaune clair au rouge » (D-0182) : quatre couleurs, dont une fumée. Le même, où le feu en a neuf, du blanc au rouge, que l'humain garde pour le
# geyser (D-0184) ; (à quelle part des trois quarts où il brûle, le dessin de la boule, sa rampe). La fumée commence au même endroit
BLANC = rampe((255, 236, 110), (255, 244, 160), (255, 250, 205), (255, 253, 235), (255, 255, 255))
FEUX = [(0, 0, BLANC), (0.12, 0, JAUNE), (0.24, 0, meler(JAUNE, ORANGE, 0.5)), (0.36, 0, ORANGE), (0.48, 1, meler(ORANGE, ROUGE, 0.25)), (0.6, 1, meler(ORANGE, ROUGE, 0.5)),
        (0.72, 1, meler(ORANGE, ROUGE, 0.75)), (0.84, 2, ROUGE), (0.93, 2, meler(ROUGE, BRAISE, 0.5))]


# Le souffle s'ouvre en éventail sur ses premières boules : tirée vers le bas quand les suivantes l'étaient toutes vers le haut, la première de 11 « part toute seule en bas ça fait
# bizarre » (D-0185). Sur 5 000 tirages, à 0, elle passait jusqu'à 2,5 rayons à côté de la plus proche ; à 6, moins d'un, et plus ne change rien
OUVRE = 6


def melange(n, qui):
    """Ce que le mélange n, FEU, LANCE ou DOUX, change au vrai jeu, aux couleurs de qui. DOUX, celui du geyser, n'a que celles de Bowser."""
    if n == FEU:   # son bout passe à la braise, ou au bleu nuit, à la place de la fumée
        etapes = degrade(*((JAUNE, ORANGE, ORANGE, ROUGE, BRAISE) if qui == "bowser" else (CLAIR, VIOLET, VIOLET, INDIGO, NUIT)))
    else:
        etapes = degrade(*((JAUNE, ORANGE, ROUGE, SUIE) if qui == "bowser" else (CLAIR, VIOLET, VIOLET, SUIE_VIOLETTE)))
        if n == DOUX:
            etapes = [(part * etapes[-1][0], teinte, c) for part, teinte, c in FEUX] + etapes[-1:]
    return dict(vitesse=230, frein=1.6, cadence=1 / 36, ecart=0.2, ouvre=OUVRE, portee=125, echelles=GROSSIT, tailles=(0.7, 1.15), etapes=etapes, voile=EN_FUMEE, monte=12)


# --- Les aperçus -----------------------------------------------------------------------------------------------------
# L'aspiration : comme dans 04, mais il souffle deux fois plus longtemps, qu'on ait le temps de voir les flammes
ASPIRE = {**jeu.ASPIRE, "tenu": 2}
APERCUS = {
    "07-bowser-de-pres": "Bowser : le lance-flammes sans fumée, de près",
    "08-dark-bowser-de-pres": "Dark Bowser : le lance-flammes sans fumée, de près",
    "09-bowser-huit-directions": "Bowser : le lance-flammes sans fumée, dans les huit directions",
    "10-dark-bowser-huit-directions": "Dark Bowser, en flottant : le lance-flammes sans fumée, dans les huit directions",
    "11-dark-bowser-aspire-puis-crache": "Dark Bowser aspire, retient son souffle, puis crache du feu",
    "12-le-duel": "Le duel : Dark Bowser en haut, Bowser en bas",
    "16-dark-bowser-sur-ses-jambes-de-pres": "Dark Bowser, sur ses jambes : le lance-flammes sans fumée, de près",
    "17-dark-bowser-sur-ses-jambes-huit-directions": "Dark Bowser, sur ses jambes : le lance-flammes sans fumée, dans les huit directions",
    "reference/lance-flammes-de-bowser": "Bowser : le lance-flammes, au dégradé adouci, que joue le geyser, dans les huit directions",
    "reference/lance-flammes-de-dark-bowser": "Dark Bowser, en flottant : le lance-flammes, dans les huit directions",
}
PORTEE_DUEL = 45   # px : où chaque souffle finit, comme dans 05 ; ils se rencontrent au milieu


def ecrire(fichier, titre, images, palette=None):
    """Le GIF, sous son titre : une seule palette, dont une place reste libre, que Pillow donne aux pixels qui ne changent pas. Elle se choisit sur des
    images entières : réduites de moitié, comme pour 07 à 14, elles perdaient le rouge des yeux de Dark Bowser. palette : une autre,
    déjà choisie. La dernière image ne se tient pas plus que les autres : tout s'y figeait (« comme un bug », D-0182)."""
    larg = images[0].width + 2 * MARGE
    titre = plier(titre, larg - 2 * MARGE, FB)
    entete = 34 + 19 * titre.count("\n")
    pages = []
    for im in images:
        t = Image.new("RGB", (larg, entete + im.height + MARGE), FOND[:3])
        ImageDraw.Draw(t).multiline_text((MARGE, 8), titre, font=FB, fill=ENCRE, spacing=3)
        t.paste(im.convert("RGB"), (MARGE, entete))
        pages.append(t)
    temoins = [pages[k * (len(pages) - 1) // 9] for k in range(10)]
    planche = Image.new("RGB", (temoins[0].width, temoins[0].height * 10))
    for k, p in enumerate(temoins):
        planche.paste(p, (0, k * p.height))
    if not palette:   # le rouge de ses yeux, quelques pixels, a ses places : dans une grande image, les flammes les prenaient toutes
        vues = set(map(tuple, np.unique(np.array(planche).reshape(-1, 3), axis=0).tolist()))
        yeux = [c for c in jeu.apercus.poing.OEIL if c in vues]
        choisies = planche.quantize(255 - len(yeux), Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).getpalette()[:3 * (255 - len(yeux))]
        palette = Image.new("P", (1, 1))
        palette.putpalette(choisies + [v for c in yeux for v in c])
    pages = [p.quantize(palette=palette, dither=Image.Dither.NONE) for p in pages]
    chemin = os.path.join(jeu.OUT, f"{fichier}.gif")
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    pages[0].save(chemin, save_all=True, append_images=pages[1:], duration=jeu.IMAGE, loop=0, optimize=False)
    print(fichier, pages[0].size, len(pages), "images", os.path.getsize(chemin) // 1024, "Ko")


def les_facons(fichier):
    """Les Bowser d'un aperçu, chacun et sa direction, comme les lit jeu.corps."""
    if fichier[:2] == "11":
        return [("dark", "aspire")]
    if fichier[:2] == "12":
        return [("dark", "b"), ("bowser", "h")]
    return [("dark_debout" if "jambes" in fichier else "dark" if "dark" in fichier else "bowser", d) for d in (["d"] if "pres" in fichier else HUIT)]


def dessiner(fichier, les_corps):
    facons = les_facons(fichier)
    qui = facons[0][0]
    feu = melange(FEU if not fichier.startswith("reference") else DOUX if qui == "bowser" else LANCE, qui)
    corps = {d: boucler(q, d, les_corps[q, d]) for q, d in facons}
    if "de-pres" in fichier:
        images = jeu.scene([((0, 0), souffleur(qui, "d", corps["d"], feu))], K)
    elif fichier[:2] == "11":
        images = jeu.scene([((0, 0), souffleur(qui, "g", corps["aspire"], feu, **ASPIRE))], K)
    elif fichier[:2] == "12":
        images = jeu.scene([((0, 0), duel(corps["b"], corps["h"]))], K)
    else:
        ou = {d: (c * 100, l * (115 if l > 0 else 95)) for d, (c, l) in jeu.ROSE.items()}
        images = jeu.scene([(ou[d], souffleur(qui, d, corps[d], feu)) for d in HUIT], 1, [((x, y - 78 if y > 0 else y + 9), d) for d, (x, y) in ou.items()])
    ecrire(fichier, APERCUS[fichier], images)


if __name__ == "__main__":
    os.makedirs(jeu.OUT, exist_ok=True)
    voulus = [f for f in APERCUS if not jeu.QUELS or f.startswith(tuple(jeu.QUELS))]
    facons = sorted({facon for f in voulus for facon in les_facons(f)})
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        les_corps = dict(zip(facons, ouvriers.map(jeu.corps, facons, 1)))
        ouvriers.starmap(dessiner, [(f, les_corps) for f in voulus], 1)
