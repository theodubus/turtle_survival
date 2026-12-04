# Aperçus des blocs (planche 7, L-0030) : les éléments extraits, la grosse brique sans herbe, la
# casse des blocs de brique et l'activation du bloc « ? », créées par outils/creations/blocs.js,
# lus dans les frames que l'outil écrit :
#   node outils/extraire-planche.js sources/planches/blocks.json <frames>   (ou les frames de assets/)
#   python3 sources/apercus/blocs/apercus.py <frames> <sortie>
# Chaque GIF tient le bloc entier, joue l'animation à IMAGE ms par frame (le rythme pour lequel le
# module l'a pensée), tient ce qui reste, puis recommence. Le rythme est celui de l'aperçu, pas
# encore celui du jeu.
import os, sys
from PIL import Image, ImageDraw, ImageFont

A, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FOND = (236, 232, 222, 255)
SOL = (214, 226, 196, 255)
ENCRE = (85, 84, 81)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
K = 3                # agrandissement
IMAGE = 40           # ms par frame de l'animation
TENU_AVANT = 800     # ms : le bloc entier, avant l'animation
TENU_APRES = 800     # ms : ce qui reste, après


def ouvre(anim, nom="1.png"):
    return Image.open(os.path.join(A, anim, nom)).convert("RGBA")


def serie(anim):
    frames, n = [], 1
    while os.path.exists(os.path.join(A, anim, f"{n}.png")):
        frames.append(ouvre(anim, f"{n}.png"))
        n += 1
    return frames


def agrandi(im, k=K):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def elements():
    """Les huit éléments extraits, côte à côte, à leur taille relative."""
    lignes = [
        ("Le gros bloc de brique, sans son herbe, et ses débris",
         ["bloc_brique_gros", "bloc_brique_gros_sans_herbe", "bloc_brique_gros_eclat", "bloc_brique_gros_morceau"]),
        ("Le petit bloc de brique et ses débris", ["bloc_brique_petit", "bloc_brique_petit_eclat", "bloc_brique_petit_morceau"]),
        ("Le bloc « ? » et sa version vide", ["bloc_question", "bloc_vide"]),
    ]
    k, marge, ecart = 4, 24, 28
    mesure = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    # la place de chaque élément : sa largeur agrandie, ou celle de son nom si elle est plus grande
    place = lambda nom: max(ouvre(nom).width * k, round(mesure.textlength(nom, font=F))) + ecart
    hauteurs = [max(ouvre(n).height for n in noms) * k for _, noms in lignes]
    largeur = max(sum(place(n) for n in noms) for _, noms in lignes) - ecart + 2 * marge
    toile = Image.new("RGBA", (largeur, sum(h + 60 for h in hauteurs) + marge), FOND)
    d = ImageDraw.Draw(toile)
    y = marge
    for (titre, noms), h in zip(lignes, hauteurs):
        d.text((marge, y), titre, font=FB, fill=ENCRE)
        x = marge
        for nom in noms:
            im = agrandi(ouvre(nom), k)
            toile.alpha_composite(im, (x, y + 24 + h - im.height))
            d.text((x, y + 28 + h), nom, font=F, fill=ENCRE)
            x += place(nom)
        y += h + 60
    toile.save(os.path.join(OUT, "1-elements.png"))


def gif(anim, titre, fichier):
    """L'animation sur le sol, agrandie : la frame 1 tenue, l'animation, la dernière tenue."""
    frames = serie(anim)
    w, h = frames[0].size
    marge = 12
    sol_l = max(w * K, 300)                     # le sol, au moins assez large pour le titre
    toile_l, toile_h = sol_l + 2 * marge, h * K + 2 * marge + 26
    images, durees = [], []
    for i, f in enumerate(frames):
        toile = Image.new("RGBA", (toile_l, toile_h), FOND)
        d = ImageDraw.Draw(toile)
        d.text((marge, 6), titre, font=FB, fill=ENCRE)
        d.rectangle([marge, marge + 26, marge + sol_l - 1, marge + 26 + h * K - 1], fill=SOL)
        toile.alpha_composite(agrandi(f), (marge + (sol_l - w * K) // 2, marge + 26))
        images.append(toile.convert("RGB"))
        durees.append(TENU_AVANT if i == 0 else TENU_APRES if i == len(frames) - 1 else IMAGE)
    images[0].save(os.path.join(OUT, fichier), save_all=True, append_images=images[1:], duration=durees, loop=0)


elements()
gif("bloc_brique_gros_casse", "Le gros bloc de brique qui se casse", "2-gros-bloc-casse.gif")
gif("bloc_brique_gros_sans_herbe_casse", "Le gros bloc sans herbe qui se casse", "3-gros-bloc-sans-herbe-casse.gif")
gif("bloc_brique_petit_casse", "Le petit bloc de brique qui se casse", "4-petit-bloc-casse.gif")
gif("bloc_question_active", "Le bloc « ? » activé", "5-bloc-question-active.gif")
print("aperçus écrits sous", OUT)
