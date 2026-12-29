# Les aperçus de l'eau (T-0131, T-0132) : la surface, un lac sur le sol du jeu, Bowser puis Mario qui y entrent, y nagent et en sortent. scenes.js les dessine avec eau.js, que le jeu
# pourra prendre tel quel, et les images d'assets/ ; filmer.mjs les filme dans Chromium. Après npm ci :
#   python3 sources/apercus/eau/apercus.py <sortie> [début de nom de GIF…]
import json, os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.join(ICI, "..", "..", "..")
sys.path.insert(0, os.path.join(ICI, "..", "dark-bowser"))
from cases import ENCRE, FB, FOND, MARGE

K = 2             # l'agrandissement
SOL, PLONGE = 44, 60   # les couleurs gardées pour l'herbe, presque une photo, et pour ce qu'on voit à travers l'eau ; celles des personnages et de l'eau restent exactes
# Par aperçu : sa scène, dans scenes.js, l'image d'où viennent ses couleurs exactes, et son titre
APERCUS = {
    "01-surface": ("surface", None, "La surface de l'eau, au large : le motif, trois fois en largeur et deux en hauteur"),
    "02-lac": ("lac", None, "Un lac, posé sur le sol du jeu : la rive, l'écume et les vagues du bord"),
    "03-bowser-nage": ("bowser", "bowser", "Bowser entre dans l'eau, nage et en sort, dans les huit directions"),
    "04-mario-nage": ("mario", "mario", "Mario entre dans l'eau, nage et en sort, dans les huit directions"),
}

en_nombre = lambda t: t[..., :3].astype(np.int64) @ (1 << 16, 1 << 8, 1)
en_rvb = lambda c: np.stack([c >> k & 255 for k in (16, 8, 0)], -1)


def filmer(scene):
    """Les images d'une scène, et le temps de chacune, ms."""
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["node", os.path.join(ICI, "filmer.mjs"), scene, d], check=True)
        with open(os.path.join(d, "film.json")) as f:
            film = json.load(f)
        return [Image.open(os.path.join(d, f"{i}.png")).convert("RGBA").copy() for i in range(film["images"])], film["pas"]


def reduire(couleurs, poids, combien):
    """Au plus `combien` couleurs pour celles-ci, chacune comptée selon son poids."""
    if len(couleurs) <= combien:
        return couleurs
    fois = np.maximum(1, poids * 40000 // poids.sum())
    ligne = Image.fromarray(np.repeat(en_rvb(couleurs), fois, 0).astype(np.uint8)[None])
    return np.unique(en_nombre(np.array(ligne.quantize(combien, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB"))))


def palette(pages, personnage):
    """Les 256 couleurs du GIF : exactes, celles de la page, de l'eau et du personnage ; réduites, celles de l'herbe et du corps sous l'eau, plus bleues que rouges."""
    vues, compte = np.unique(np.concatenate([p.ravel() for p in pages]), return_counts=True)
    exactes = [en_nombre(np.array([FOND[:3], ENCRE[:3]]))]
    with open(os.path.join(ICI, "eau.js")) as f:   # TEINTES, tel que le script l'écrit
        lignes = f.read().split("TEINTES = {")[1].split("};")[0]
    exactes.append(en_nombre(np.array([json.loads(m.split(": ", 1)[1] + "]") for m in lignes.replace("\n", " ").split("],") if ": [" in m])))
    if personnage:
        t = np.array(Image.open(os.path.join(RACINE, "assets", personnage, "images.png")).convert("RGBA"))
        exactes.append(np.unique(en_nombre(t[t[..., 3] > 0])))
    exactes = np.intersect1d(np.concatenate(exactes), vues)
    reste = ~np.isin(vues, exactes)
    rvb = en_rvb(vues)
    bleu = rvb[:, 2] > rvb[:, 0]
    return np.unique(np.concatenate([exactes, *(reduire(vues[m], compte[m], n) for m, n in ((reste & ~bleu, SOL), (reste & bleu, PLONGE)) if m.any())]))


def dessiner(chemin, scene, personnage, titre):
    """Un aperçu : le titre, puis la scène, agrandie."""
    film, pas = filmer(scene)
    larg, haut = film[0].width * K, film[0].height * K
    entete = 34
    pages = []
    for im in film:
        page = Image.new("RGBA", (max(larg, round(FB.getlength(titre))) + 2 * MARGE, entete + haut + MARGE), FOND)
        ImageDraw.Draw(page).text((MARGE, 8), titre, font=FB, fill=ENCRE)
        page.alpha_composite(im.resize((larg, haut), Image.NEAREST), ((page.width - larg) // 2, entete))
        pages.append(en_nombre(np.asarray(page)))
    couleurs = palette(pages, personnage)
    vues = np.unique(np.concatenate([p.ravel() for p in pages]))
    proche = np.array([((en_rvb(couleurs) - v) ** 2).sum(1).argmin() for v in en_rvb(vues)], np.uint8)
    images = []
    for p in pages:
        image = Image.fromarray(proche[np.searchsorted(vues, p)])
        image.putpalette(en_rvb(couleurs).astype(np.uint8).ravel().tolist())
        images.append(image)
    durees = [pas] * len(images)
    images[0].save(chemin, save_all=True, append_images=images[1:], duration=durees, loop=0)


def ecrire_page(sortie):
    """La page que l'on donne à l'humain : une introduction courte (F-0009), puis chaque aperçu."""
    with open(os.path.join(sortie, "README.md"), "w") as f:
        f.write("# Aperçus de l'eau\n\nL'eau est calculée, sans image. Rien n'est encore dans le jeu.\n\n")
        for nom, note in NOTES.items():
            f.write(f"## {nom[:2]} — {APERCUS[nom][2]}\n\n![{APERCUS[nom][2]}]({nom}.gif)\n\n{note}\n\n")


NOTES = {
    "01-surface": "Le motif fait 128 px de côté et recommence toutes les 3,2 secondes : on ne doit voir ni bord entre deux motifs, ni saut quand il recommence.",
    "02-lac": "Au sol du jeu, à sa taille sur un ordinateur. L'eau est un peu plus basse que l'herbe : la rive du haut montre sa terre. L'écume avance et recule, et une vague s'en détache. "
              "La forme est tirée au hasard : chaque lac peut avoir la sienne.",
    "03-bowser-nage": "La caméra le suit, comme dans le jeu. Son saut et sa brasse sont ceux déjà validés, au même rythme. Sous la surface, son corps se voit bleui, à travers l'eau ; "
                      "un rond part de lui à chaque coup de bras et reste derrière.",
    "04-mario-nage": "Sa brasse est l'animation nommée « court », au rythme déjà validé. Il entre et sort par son saut, le poing en l'air.",
}


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    with ProcessPoolExecutor() as p:
        faits = [p.submit(dessiner, os.path.join(sortie, f"{nom}.gif"), *a) for nom, a in APERCUS.items() if nom.startswith(debuts)]
        for f in faits:
            f.result()
    ecrire_page(sortie)
