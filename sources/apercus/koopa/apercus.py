# Aperçus du koopa (planches 2 et 5, L-0024) : la marche en trois couleurs, la rentrée dans la
# carapace, la carapace qui tourne, puis vite, et leur enchaînement, lus dans les frames que l'outil écrit.
# La rentrée dans les huit directions (T-0050), créée par outils/creations/koopa.js, quand les frames
# l'ont : la recette avec sa création (`"creation": "koopa"`).
#   node outils/extraire-planche.js sources/planches/koopa.json <frames>   (ou les frames de assets/)
#   python3 sources/apercus/koopa/apercus.py <frames> <sortie>
# Les directions bg, g et hg ne sont pas stockées : ce sont les retournements de bd, d et hd
# (ADR-0008), que l'aperçu retourne comme le jeu le fera, autour du milieu du cadre.
# Les rythmes sont ceux de l'aperçu, pas encore ceux du jeu. La rentrée et les carapaces, rouges et
# bleues, sont dérivées de la verte par les palettes de la recette.
import os, sys
from PIL import Image, ImageDraw, ImageFont

A, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FOND = (236, 232, 222, 255)
ENCRE = (85, 84, 81)
SOL = (200, 194, 180)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
K = 3                                   # agrandissement
MIROIR = {"bg": "bd", "g": "d", "hg": "hd"}
GRILLE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}
COULEURS = [("koopa_vert", "vert"), ("koopa_rouge", "rouge"), ("koopa_bleu", "bleu")]


def ouvre(anim, nom):
    return Image.open(os.path.join(A, anim, nom)).convert("RGBA")


def serie(anim, prefixe=""):
    """Les frames d'une série, dans l'ordre : <prefixe>1.png, <prefixe>2.png…"""
    frames, n = [], 1
    while os.path.exists(os.path.join(A, anim, f"{prefixe}{n}.png")):
        frames.append(ouvre(anim, f"{prefixe}{n}.png"))
        n += 1
    return frames


def direction(anim, s):
    """La marche dans une direction : ses frames, ou celles de sa direction miroir retournées."""
    if s in MIROIR:
        return [f.transpose(Image.FLIP_LEFT_RIGHT) for f in serie(anim, MIROIR[s] + "_")]
    return serie(anim, s + "_")


W, H = ouvre("koopa_vert", "b_1.png").size
APPUI = (W // 2, H)                     # le milieu du cadre, sous les pieds


def agrandi(im):
    return im.resize((im.width * K, im.height * K), Image.NEAREST)


def poser(toile, im, x, y):
    """Pose une frame agrandie, son appui en (x, y) de la toile."""
    g = agrandi(im)
    toile.alpha_composite(g, (x - APPUI[0] * K, y - APPUI[1] * K))


def ecrire(images, nom, ms):
    """Écrit un GIF ; `ms`, la durée de chaque image, ou une liste, une durée par image."""
    q = [im.convert("RGB").quantize(colors=255, method=Image.MEDIANCUT, dither=Image.NONE) for im in images]
    q[0].save(os.path.join(OUT, nom), save_all=True, append_images=q[1:], duration=ms, loop=0, disposal=1)
    print(nom, images[0].size, len(images), "images")


def marche_trois_couleurs():
    """Trois rosaces de huit directions, une par couleur, à 100 ms par frame."""
    CW, CH = W * K + 16, H * K + 26
    PW = 3 * CW + 10
    images = []
    for i in range(8):
        toile = Image.new("RGBA", (3 * PW, 3 * CH + 34), FOND)
        d = ImageDraw.Draw(toile)
        d.text((8, 6), "La marche du koopa, planche 2 — bg, g, hg retournées de bd, d, hd", font=FB, fill=ENCRE)
        for c, (anim, couleur) in enumerate(COULEURS):
            ox = c * PW
            d.text((ox + PW // 2 - 20, 3 * CH + 14), couleur, font=FB, fill=ENCRE)
            for s, (gx, gy) in GRILLE.items():
                x = ox + gx * CW + CW // 2
                y = 30 + gy * CH + H * K + 4
                d.line((x - W * K // 2, y, x + W * K // 2, y), fill=SOL)
                poser(toile, direction(anim, s)[i], x, y)
                d.text((ox + gx * CW + 4, 30 + gy * CH), s, font=F, fill=ENCRE)
        images.append(toile)
    ecrire(images, "1-marche-trois-couleurs.gif", 100)


# Les rythmes de l'aperçu, en ms par frame.
MS = {"marche": 100, "rentre": 90, "tourne": 90, "vite": 40}


def phases(anim):
    """La rentrée, sa dernière frame tenue, la carapace qui tourne deux tours, puis vite cinq tours :
    des couples (frame, phase)."""
    rentre = serie(f"{anim}_rentre", "bd_")
    tourne = serie(f"{anim}_carapace")
    vite = serie(f"{anim}_carapace_vite")
    return ([(im, "rentre") for im in rentre] + [(rentre[-1], "rentre")] * 3
            + [(im, "tourne") for im in tourne] * 2 + [(im, "vite") for im in vite] * 5)


def rentre_et_carapaces():
    """Les trois couleurs côte à côte : rentre, tourne, tourne vite ; et la feuille des frames."""
    PW, PH = W * K + 60, H * K + 60
    suites = [phases(anim) for anim, _ in COULEURS]
    images, durees = [], []
    for i in range(len(suites[0])):
        toile = Image.new("RGBA", (3 * PW, PH + 24), FOND)
        d = ImageDraw.Draw(toile)
        for c, (_, couleur) in enumerate(COULEURS):
            im, phase = suites[c][i]
            x, y = c * PW + PW // 2, PH
            d.line((x - W * K // 2 - 10, y, x + W * K // 2 + 10, y), fill=SOL)
            poser(toile, im, x, y)
            d.text((c * PW + 8, 6), f"{couleur} — {phase}", font=FB, fill=ENCRE)
        images.append(toile)
        durees.append(MS[suites[0][i][1]])
    ecrire(images, "5-rentre-tourne-vite-trois-couleurs.gif", durees)
    # la feuille des frames numérotées, telles que l'outil les écrit
    lignes = []
    for anim, couleur in COULEURS:
        lignes += [(f"{anim}_rentre (bd)", serie(f"{anim}_rentre", "bd_")),
                   (f"{anim}_carapace", serie(f"{anim}_carapace")),
                   (f"{anim}_carapace_vite", serie(f"{anim}_carapace_vite"))]
    CW = W * K + 8
    feuille = Image.new("RGBA", (12 * CW + 16, len(lignes) * (H * K + 44) + 10), FOND)
    d = ImageDraw.Draw(feuille)
    for l, (titre, frames) in enumerate(lignes):
        oy = 6 + l * (H * K + 44)
        d.text((8, oy), titre, font=FB, fill=ENCRE)
        for n, im in enumerate(frames):
            x = 8 + n * CW + CW // 2
            y = oy + 22 + H * K
            d.rectangle((x - W * K // 2, y - H * K, x + W * K // 2 - 1, y - 1), outline=SOL)
            poser(feuille, im, x, y)
            d.text((x - 4, y + 2), str(n + 1), font=F, fill=ENCRE)
    feuille.save(os.path.join(OUT, "6-rentre-et-carapaces-frames.png"))
    print("6-rentre-et-carapaces-frames.png", feuille.size)


def enchainement():
    """Les trois couleurs côte à côte : marche en bd (deux pas), arrêt, rentrée, la carapace tourne,
    puis vite ; le koopa au même point d'une phase à l'autre, ce que le cadre commun et l'appui donnent."""
    PW, PH = 300, 250
    x0, y0, pas = 70, 90, 4           # départ et pas en pixels de la toile, à chaque frame de marche
    suites = []
    for anim, _ in COULEURS:
        marche = direction(anim, "bd")
        x, y, suite = x0, y0, []
        for n in range(16):
            suite.append((marche[n % 8], x, y, "marche"))
            x, y = x + pas, y + pas * 0.6
        suite.append((marche[0], x, y, "marche"))
        suite += [(im, x, y, phase) for im, phase in phases(anim)]
        suite += [(serie(f"{anim}_carapace")[-1], x, y, "tourne")] * 8
        suites.append(suite)
    images, durees = [], []
    for i in range(len(suites[0])):
        toile = Image.new("RGBA", (3 * PW, PH), FOND)
        d = ImageDraw.Draw(toile)
        for c, (_, couleur) in enumerate(COULEURS):
            im, x, y, phase = suites[c][i]
            poser(toile, im, c * PW + int(x), int(y))
            d.text((c * PW + 8, 6), f"{couleur} — {phase}", font=FB, fill=ENCRE)
        images.append(toile)
        durees.append(MS[suites[0][i][3]])
    ecrire(images, "7-marche-rentre-tourne-vite.gif", durees)


def rentre_huit_directions():
    """Trois rosaces de huit directions, une par couleur : un pas de marche, la rentrée, la carapace
    tenue ; puis la feuille des frames, la marche (sa frame 1) en tête de chaque direction."""
    CW, CH = W * K + 16, H * K + 26
    PW = 3 * CW + 10
    suite = [("marche", n) for n in range(8)] + [("rentre", n) for n in range(5)] + [("tenue", 4)] * 8
    MS_R = {"marche": 100, "rentre": 90, "tenue": 90}
    images = []
    for phase, n in suite:
        toile = Image.new("RGBA", (3 * PW, 3 * CH + 34), FOND)
        d = ImageDraw.Draw(toile)
        d.text((8, 6), "La rentrée du koopa en huit directions — h, hd, d, b créées ; bg, g, hg retournées",
               font=FB, fill=ENCRE)
        for c, (anim, couleur) in enumerate(COULEURS):
            ox = c * PW
            d.text((ox + PW // 2 - 20, 3 * CH + 14), couleur, font=FB, fill=ENCRE)
            for s, (gx, gy) in GRILLE.items():
                x = ox + gx * CW + CW // 2
                y = 30 + gy * CH + H * K + 4
                d.line((x - W * K // 2, y, x + W * K // 2, y), fill=SOL)
                frames = direction(anim, s) if phase == "marche" else direction(f"{anim}_rentre", s)
                poser(toile, frames[n], x, y)
                d.text((ox + gx * CW + 4, 30 + gy * CH), s, font=F, fill=ENCRE)
        images.append(toile)
    ecrire(images, "8-rentre-huit-directions.gif", [MS_R[p] for p, _ in suite])
    # la feuille : par couleur, une ligne par direction stockée, la marche puis les cinq frames
    CW2 = W * K + 8
    BW = 6 * CW2 + 20
    lignes = ["h", "hd", "d", "bd", "b"]
    feuille = Image.new("RGBA", (3 * BW + 16, len(lignes) * (H * K + 24) + 40), FOND)
    d = ImageDraw.Draw(feuille)
    for c, (anim, couleur) in enumerate(COULEURS):
        ox = 8 + c * BW
        d.text((ox, 6), f"{couleur} : marche 1, rentrée 1 à 5", font=FB, fill=ENCRE)
        for l, s in enumerate(lignes):
            oy = 30 + l * (H * K + 24)
            frames = [direction(anim, s)[0]] + direction(f"{anim}_rentre", s)
            for n, im in enumerate(frames):
                x = ox + n * CW2 + CW2 // 2
                y = oy + H * K
                d.rectangle((x - W * K // 2, y - H * K, x + W * K // 2 - 1, y - 1), outline=SOL)
                poser(feuille, im, x, y)
            d.text((ox - 2 + 2, oy + H * K + 2), s, font=F, fill=ENCRE)
    feuille.save(os.path.join(OUT, "9-rentre-huit-directions-frames.png"))
    print("9-rentre-huit-directions-frames.png", feuille.size)


marche_trois_couleurs()
rentre_et_carapaces()
enchainement()
if os.path.exists(os.path.join(A, "koopa_vert_rentre", "h_1.png")):
    rentre_huit_directions()
