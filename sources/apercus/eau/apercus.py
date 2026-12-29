# Les aperçus de l'eau (T-0131, T-0132) : la surface, un grand lac et une rivière sur le sol du jeu, Bowser puis Mario qui y entrent, y nagent et en sortent. scenes.js les dessine avec eau.js, que le jeu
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

SOL, PLONGE = 44, 60   # les couleurs gardées pour l'herbe, presque une photo, et pour ce qu'on voit à travers l'eau ; celles des personnages et de l'eau restent exactes
# Par aperçu : sa scène, dans scenes.js, l'image d'où viennent ses couleurs exactes, son agrandissement, et son titre
APERCUS = {
    "01-surface": ("surface", None, 2, "La surface de l'eau, au large : le motif, une fois et demie en largeur et en hauteur"),
    "02-lac": ("lac", "bowser", 1, "Un grand lac, à l'écran du jeu sur un ordinateur : Bowser le traverse à la nage"),
    "03-bowser-nage": ("bowser", "bowser", 2, "Bowser entre dans l'eau, nage et en sort, dans les huit directions"),
    "04-mario-nage": ("mario", "mario", 2, "Mario entre dans l'eau, nage et en sort, dans les huit directions"),
    "05-riviere": ("riviere", "bowser", 1, "Une rivière, au même écran : son courant, et Bowser qui la traverse"),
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


def dessiner(chemin, scene, personnage, k, titre):
    """Un aperçu : le titre, puis la scène, agrandie."""
    film, pas = filmer(scene)
    larg, haut = film[0].width * k, film[0].height * k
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
            f.write(f"## {nom[:2]} — {APERCUS[nom][3]}\n\n![{APERCUS[nom][3]}]({nom}.gif)\n\n{note}\n\n")


NOTES = {
    "01-surface": "Le motif fait 256 px de côté, deux fois plus qu'au premier jet, pour qu'un grand lac ne le montre pas répété ; il recommence toutes les 3,2 secondes : on ne doit voir ni bord entre deux motifs, ni saut quand il recommence.",
    "02-lac": "L'image est l'écran du jeu sur un ordinateur, 1 000 px sur 600, et le lac en prend les quatre cinquièmes en largeur : Bowser y nage treize secondes. Il peut être plus grand encore. "
              "La forme est tirée au hasard : chaque lac peut avoir la sienne.",
    "03-bowser-nage": "La caméra le suit, comme dans le jeu. Il nage deux fois plus longtemps qu'au premier jet, et s'élance pour sortir quand son corps touche la rive, plus avant. Son saut et sa brasse sont ceux déjà validés, au même rythme. Sous la surface, son corps se voit bleui, à travers l'eau ; "
                      "un rond part de lui à chaque coup de bras et reste derrière.",
    "04-mario-nage": "Sa brasse est l'animation nommée « court », au rythme déjà validé. Il entre et sort par son saut, le poing en l'air, et s'élance lui aussi contre la rive.",
    "05-riviere": "Elle est large de 200 px environ : trois secondes de nage. Le courant va vers la droite, un peu moins vite que Bowser ne nage ; ici, il ne l'emporte pas.",
}


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    with ProcessPoolExecutor(2) as p:   # chaque tournage prend déjà quatre processus
        faits = [p.submit(dessiner, os.path.join(sortie, f"{nom}.gif"), *a) for nom, a in APERCUS.items() if nom.startswith(debuts)]
        for f in faits:
            f.result()
    ecrire_page(sortie)
