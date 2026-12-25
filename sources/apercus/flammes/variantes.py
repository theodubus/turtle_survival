# Les trois flammes que l'humain compare pour chacun des deux Bowser (T-0089, D-0180), dans chaque situation du vrai jeu : les aperçus 07 à 16. Le jet nourri, l'ancien
# mélange 5, et le lance-flammes, l'ancien 1, qu'il avait gardés (D-0174 à D-0177) ; et, entre les deux, le lance-flammes aux teintes du jet nourri. ../dark-bowser-combat/flammes.py dit d'où viennent les dessins et ce que fait le vrai jeu ; ici, un mélange y change
# plusieurs réglages à la fois. Se lance comme lui, avec les mêmes frames :
#   python3 sources/apercus/flammes/variantes.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
# Ce qu'il a écarté est dans ce fichier au commit 09c776b (vitesses, densités, directions, images, mélanges, feu au sol), puis b0ef3ec (teintes) ; et dans usages.py au commit
# 4f5c518 (la fin du souffle, la carapace-fusée).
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

# --- Un réglage : ce que fait le vrai jeu, et ce qu'un mélange y change ------------------------------------------------
# etapes : (à tant de px de la gueule, la teinte de la boule, de 0 à 2, sa rampe). Les tables se lisent sur 105 px, étirées à la portée du réglage.
REGLAGE = dict(vitesse=jeu.VITESSE, cadence=jeu.CADENCE, portee=jeu.PORTEE, ecart=jeu.ECART, frein=0, monte=0, echelles=jeu.ECHELLES, tailles=(1, 1),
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


def duel(haut, bas, dark, bowser):
    """Dark Bowser en haut, Bowser en bas, chacun son mélange : par image, ce qui se pose, dans l'ordre. Leurs deux souffles se mêlent, les boules
    les plus vieilles derrière : la fumée ou la braise de l'un ne cache pas le feu de l'autre."""
    milieu = jeu.SOUFFLE[0] + 1
    ecart = jeu.DUEL + haut[milieu][1][1] - bas[milieu][1][1]
    bas = [(im, (x, y + ecart)) for im, (x, y) in bas]
    eux, feux = zip(souffler("dark", "b", haut, {**melange(dark, "dark"), "portee": PORTEE_DUEL}, retard=jeu.RETARD),
                    souffler("bowser", "h", bas, {**melange(bowser, "bowser"), "portee": PORTEE_DUEL}, gueule=(jeu.GUEULE["h"][0], jeu.GUEULE["h"][1] + ecart)))
    images = []
    for i in range(max(map(len, eux))):
        boules = sorted((b for f in feux if i < len(f) for b in f[i]), key=lambda b: -b[0])
        dessus, dessous = (e[min(i, len(e) - 1)] for e in eux)
        images.append([dessus] + [b for _, b in boules] + [dessous])
    return images


# --- Les aperçus -----------------------------------------------------------------------------------------------------
def degrade(*rampes):
    """Une rampe après l'autre, de la gueule au bout, sur les trois teintes de la boule."""
    n = len(rampes)
    return [(jeu.PORTEE * 0.85 * k / n, min(2, 3 * k // n), c) for k, c in enumerate(rampes)]


EN_FUMEE = [(0, 0.8), (20, 1.0), (65, 0.9), (105, 0.0)]
GROSSIT = [(0, 0.35), (20, 0.55), (60, 0.85), (105, 1.05)]

# L'aspiration : comme dans 04, mais il souffle deux fois plus longtemps, qu'on ait le temps de voir les flammes
ASPIRE = {**jeu.ASPIRE, "tenu": 2}
JET, ENTRE, LANCE = 5, 3, 1   # les numéros des mélanges, dans l'ordre où ils se montrent
NOMS = {JET: "Jet nourri", ENTRE: "Entre-deux", LANCE: "Lance-flammes"}
EN_BREF = {JET: "le choix retenu", ENTRE: "le lance-flammes, sans fumée", LANCE: "il finit en fumée"}


def melange(n, qui):
    """Ce que le mélange n, JET, ENTRE ou LANCE, change au vrai jeu, aux couleurs de qui."""
    b = qui == "bowser"
    if n == ENTRE:   # le bout du jet, braise ou bleu nuit, à la place de la fumée
        return {**melange(LANCE, qui), "etapes": melange(JET, qui)["etapes"]}
    if n == LANCE:
        fume = (JAUNE, ORANGE, ROUGE, SUIE) if b else (CLAIR, VIOLET, VIOLET, SUIE_VIOLETTE)
        return dict(vitesse=230, frein=1.6, cadence=1 / 36, ecart=0.2, portee=125, echelles=GROSSIT, tailles=(0.7, 1.15), etapes=degrade(*fume), voile=EN_FUMEE, monte=12)
    fonce = (JAUNE, ORANGE, ORANGE, ROUGE, BRAISE) if b else (CLAIR, VIOLET, VIOLET, INDIGO, NUIT)
    return dict(vitesse=260, cadence=1 / 20, ecart=0.3, echelles=GROSSIT, tailles=(0.6, 1), etapes=degrade(*fonce))


APERCUS = {
    "07-bowser-trois-flammes": "Bowser : les trois flammes, de près",
    "08-dark-bowser-trois-flammes": "Dark Bowser : les trois flammes, de près",
    **{f"{9 + 3 * k + i:02}-{qui}-huit-directions-{NOMS[n].lower().replace(' ', '-')}": f"{NOMS[n]} : {nom}, dans les huit directions"
       for k, (qui, nom) in enumerate((("bowser", "Bowser"), ("dark-bowser", "Dark Bowser, en flottant"))) for i, n in enumerate(NOMS)},
    "15-dark-bowser-aspire-trois-flammes": "Dark Bowser aspire, retient son souffle, puis crache du feu\u00a0: les trois flammes",
    "16-le-duel": "Le duel : Dark Bowser en haut, Bowser en bas",
}
PORTEE_DUEL = 45   # px : où chaque souffle finit, comme dans 05 ; ils se rencontrent au milieu


def empiler(rangees, marge=5):
    """Les rangées l'une sous l'autre, Bowser à la même place dans chacune, chacune sous sa légende : [(légende, images)]. marge : px, à gauche et à droite."""
    boites = [[(x, y, x + im.width, y + im.height) for f in s for im, (x, y) in f] for _, s in rangees]
    x0 = math.floor(min(b[0] for bs in boites for b in bs)) - marge
    x1 = math.ceil(max(b[2] for bs in boites for b in bs)) + marge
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


def ecrire(fichier, titre, images, fin=500, palette=None):
    """Le GIF, sous son titre : une seule palette, dont une place reste libre, que Pillow donne aux pixels qui ne changent pas. Elle se choisit sur des
    images entières : réduites de moitié, comme pour 07 à 14, elles perdaient le rouge des yeux de Dark Bowser. palette : une autre,
    déjà choisie."""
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
    palette = palette or planche.quantize(255, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pages = [p.quantize(palette=palette, dither=Image.Dither.NONE) for p in pages]
    durees = [jeu.IMAGE] * len(pages)
    durees[-1] += fin
    chemin = os.path.join(jeu.OUT, f"{fichier}.gif")
    pages[0].save(chemin, save_all=True, append_images=pages[1:], duration=durees, loop=0, optimize=False)
    print(fichier, pages[0].size, len(pages), "images", os.path.getsize(chemin) // 1024, "Ko")


def les_facons(fichier):
    """Les Bowser d'un aperçu, chacun et sa direction, comme les lit jeu.corps."""
    if fichier[:2] == "15":
        return [("dark", "aspire")]
    if fichier[:2] == "16":
        return [("dark", "b"), ("bowser", "h")]
    return [("dark" if "dark" in fichier else "bowser", d) for d in (HUIT if "huit" in fichier else ["d"])]


def dessiner(fichier, les_corps):
    facons = les_facons(fichier)
    qui = facons[0][0]
    if fichier[:2] in ("07", "08"):
        images = empiler([(f"{NOMS[n]} : {EN_BREF[n]}", souffleur(qui, "d", les_corps[qui, "d"], melange(n, qui))) for n in NOMS])
    elif fichier[:2] == "15":
        images = empiler([(NOMS[n], souffleur(qui, "g", les_corps[qui, "aspire"], melange(n, qui), **ASPIRE)) for n in NOMS])
    elif fichier[:2] == "16":
        haut, bas = (les_corps[f] for f in facons)
        places = [((k * 105, 0), duel(haut, bas, n, n)) for k, n in enumerate(NOMS)]
        pied = max(y + im.height for im, (_, y) in places[0][1][0])
        # un point invisible sous Bowser : la scène s'agrandit jusqu'à lui, et laisse la place des légendes
        places.append(((0, pied + 16), [[(Image.new("RGBA", (1, 1)), (0, 0))]]))
        images = jeu.scene(places, K, [((k * 105, pied + 10), nom) for k, nom in enumerate(NOMS.values())])
    else:
        n = next(n for n, nom in NOMS.items() if fichier.endswith(nom.lower().replace(" ", "-")))
        ou = {d: (c * 100, l * (115 if l > 0 else 95)) for d, (c, l) in jeu.ROSE.items()}
        images = jeu.scene([(ou[d], souffleur(qui, d, les_corps[qui, d], melange(n, qui))) for d in HUIT], 1,
                           [((x, y - 78 if y > 0 else y + 9), d) for d, (x, y) in ou.items()])
    ecrire(fichier, APERCUS[fichier], images)


if __name__ == "__main__":
    os.makedirs(jeu.OUT, exist_ok=True)
    voulus = [f for f in APERCUS if not jeu.QUELS or f.startswith(tuple(jeu.QUELS))]
    facons = sorted({facon for f in voulus for facon in les_facons(f)})
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        les_corps = dict(zip(facons, ouvriers.map(jeu.corps, facons, 1)))
        ouvriers.starmap(dessiner, [(f, les_corps) for f in voulus], 1)
