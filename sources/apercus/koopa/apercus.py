# Aperçus du koopa (planches 2 et 5, L-0024) : la marche en trois couleurs, la rentrée dans la
# carapace, la carapace qui tourne, et leur enchaînement, lus dans les frames que l'outil écrit.
#   node outils/extraire-planche.js sources/planches/koopa.json <frames>   (ou les frames de assets/)
#   python3 sources/apercus/koopa/apercus.py <frames> <sortie>
# Les directions bg, g et hg ne sont pas stockées : ce sont les retournements de bd, d et hd
# (ADR-0008), que l'aperçu retourne comme le jeu le fera, autour du milieu du cadre.
# Les rythmes sont ceux de l'aperçu, pas encore ceux du jeu.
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


def rentre_et_carapace():
    """La rentrée, sa dernière frame tenue, puis la carapace qui tourne ; et la feuille des frames."""
    rentre = serie("koopa_vert_rentre", "bd_")
    tourne = serie("koopa_vert_carapace")
    sequence = rentre + [rentre[-1]] * 3 + tourne * 3 + [tourne[-1]] * 4
    PW, PH = W * K + 80, H * K + 60
    images = []
    for i, im in enumerate(sequence):
        toile = Image.new("RGBA", (PW, PH), FOND)
        d = ImageDraw.Draw(toile)
        x, y = PW // 2, PH - 16
        d.line((x - W * K, y, x + W * K, y), fill=SOL)
        poser(toile, im, x, y)
        phase = "rentre" if i < len(rentre) + 3 else "tourne"
        d.text((8, 6), phase, font=FB, fill=ENCRE)
        images.append(toile)
    ecrire(images, "2-rentre-et-carapace.gif", 90)
    # la feuille des frames numérotées, telles que l'outil les écrit
    lignes = [("koopa_vert_rentre (bd)", rentre), ("koopa_vert_carapace", tourne)]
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
    feuille.save(os.path.join(OUT, "3-rentre-et-carapace-frames.png"))
    print("3-rentre-et-carapace-frames.png", feuille.size)


def enchainement():
    """Marche en bd (deux pas), arrêt, rentrée, la carapace tourne trois tours : le koopa au même point
    d'une phase à l'autre, ce que le cadre commun et l'appui donnent."""
    marche = direction("koopa_vert", "bd")
    rentre = serie("koopa_vert_rentre", "bd_")
    tourne = serie("koopa_vert_carapace")
    PW, PH = 420, 300
    x0, y0, pas = 90, 90, 4           # départ et pas en pixels de la toile, à chaque frame de marche
    images = []

    def image(im, x, y, phase):
        toile = Image.new("RGBA", (PW, PH), FOND)
        d = ImageDraw.Draw(toile)
        d.text((8, 6), f"marche, rentre, tourne — {phase}", font=FB, fill=ENCRE)
        poser(toile, im, int(x), int(y))
        images.append(toile)

    x, y = x0, y0
    for n in range(16):
        image(marche[n % 8], x, y, "marche")
        x, y = x + pas, y + pas * 0.6
    image(marche[0], x, y, "marche")
    for im in rentre:
        image(im, x, y, "rentre")
    for _ in range(2):
        image(rentre[-1], x, y, "rentre")
    for _ in range(3):
        for im in tourne:
            image(im, x, y, "tourne")
    for _ in range(6):
        image(tourne[-1], x, y, "tourne")
    ecrire(images, "4-marche-rentre-tourne.gif", 90)


marche_trois_couleurs()
rentre_et_carapace()
enchainement()
