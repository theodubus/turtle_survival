# Les aperçus de l'eau (T-0131, T-0132, T-0133) : la surface, un grand lac, des formes de lacs et une rivière sur le sol du jeu, Bowser puis Mario qui y entrent, y nagent et en sortent, et la boule à pics. scenes.js les dessine avec eau.js, que le jeu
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
    "05-riviere": ("riviere", "bowser", 1, "Une rivière, au même écran : Bowser y saute, et le courant lui fait prendre le virage"),
    "06-formes": ("formes", "bowser", 1, "Des lacs de formes différentes, au même écran"),
    "07-boule-flotte": ("flotte", "bowser", 2, "La boule à pics, proposition A : elle flotte, et tourne comme une roue à aubes"),
    "08-boule-fend": ("fend", "bowser", 2, "La boule à pics, proposition B : elle roule au fond et fend l'eau"),
    "09-courant": ("courant", "bowser", 1, "Bowser nage contre le courant, avec lui et en travers"),
    "10-flotte-grand-lac": ("flotte-lac", "bowser", 1, "Proposition A, elle flotte : la boule traverse un grand lac"),
    "11-fend-grand-lac": ("fend-lac", "bowser", 1, "Proposition B, elle fend l'eau : la boule traverse un grand lac"),
    "12-flotte-riviere": ("flotte-traverse", "bowser", 1, "Proposition A, elle flotte : la boule franchit la rivière, puis revient"),
    "13-fend-riviere": ("fend-traverse", "bowser", 1, "Proposition B, elle fend l'eau : la boule franchit la rivière, puis revient"),
    "14-flotte-courant": ("flotte-courant", "bowser", 1, "Proposition A, elle flotte : la boule suit la rivière, puis la remonte"),
    "15-fend-courant": ("fend-courant", "bowser", 1, "Proposition B, elle fend l'eau : la boule suit la rivière, puis la remonte"),
}

en_nombre = lambda t: t[..., :3].astype(np.int64) @ (1 << 16, 1 << 8, 1)
en_rvb = lambda c: np.stack([c >> k & 255 for k in (16, 8, 0)], -1)


def filmer(scene):
    """Les images d'une scène, le temps de chacune, ms, et ce que l'aperçu écrit sur chacune."""
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["node", os.path.join(ICI, "filmer.mjs"), scene, d], check=True)
        with open(os.path.join(d, "film.json")) as f:
            film = json.load(f)
        return [Image.open(os.path.join(d, f"{i}.png")).convert("RGBA").copy() for i in range(film["images"])], film["pas"], film["dits"]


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
    """Un aperçu : le titre, ce que la scène dit à chaque instant, s'il y a lieu, puis la scène, agrandie."""
    film, pas, dits = filmer(scene)
    larg, haut = film[0].width * k, film[0].height * k
    entete = 58 if any(dits) else 34
    pages = []
    for im, dit in zip(film, dits):
        page = Image.new("RGBA", (max(larg, round(FB.getlength(titre))) + 2 * MARGE, entete + haut + MARGE), FOND)
        pinceau = ImageDraw.Draw(page)
        pinceau.text((MARGE, 8), titre, font=FB, fill=ENCRE)
        pinceau.text((page.width / 2, 32), dit, font=FB, fill=ENCRE, anchor="ma")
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
    "01-surface": "Le motif fait 256 px de côté et recommence toutes les 3,2 secondes : on ne doit voir ni bord entre deux motifs, ni saut quand il recommence.",
    "02-lac": "L'image est l'écran du jeu sur un ordinateur, 1 000 px sur 600, et le lac en prend les quatre cinquièmes en largeur : Bowser y nage treize secondes.",
    "03-bowser-nage": "De dos et de face, il sort de l'eau de 2 px de plus qu'au cinquième jet. Les six autres directions n'ont pas bougé.",
    "04-mario-nage": "Il s'enfonce de 21 px, et de 22 de dos, où ses mains sortiraient de l'eau à 21.",
    "05-riviere": "La rivière descend, tourne et remonte. Bowser y saute à gauche, nage un peu, puis s'arrête au milieu : pendant douze secondes, le courant seul le fait descendre, prendre le virage et remonter. Il nage enfin vers l'autre rive et en sort. "
                  "Le courant va à 54 px par seconde, un peu moins vite que sa nage, 58 ; cette force se réglera avec les autres constantes.",
    "06-formes": "Six familles, le lac arrondi des autres aperçus, puis le croissant, les deux bassins reliés par un passage, le bras long et étroit, les anses, et l'île. Le jeu tirera la famille au hasard, puis la forme dans la famille : deux croissants ne se ressemblent pas. "
                 "Ils sont petits ici pour tenir côte à côte ; Bowser, sur l'île, donne l'échelle.",
    "07-boule-flotte": "Un gros quart d'elle est sous l'eau ; elle tourne sur place, et ses pics jettent l'eau derrière elle. Dans le jeu : l'eau la ralentit de moitié, elle écrase les Mario qu'elle touche, comme à terre, et le courant d'une rivière l'emporte comme Bowser.",
    "08-boule-fend": "Seuls ses pics du haut dépassent, comme un aileron ; elle pousse une vague devant elle et laisse un sillage qui s'ouvre. Dans le jeu : l'eau ne la ralentit presque pas, elle écrase les Mario qui nagent sur sa route, et le courant ne l'emporte pas, puisqu'elle roule au fond.",
    "09-courant": "Dans la même rivière, le courant et la nage s'ajoutent. Contre le courant, Bowser fait du sur-place ; avec lui, il file à 110 px par seconde environ, vers le bas comme vers la droite, au lieu de 58 dans un lac ; en travers, il avance vers la rive pendant que le courant le fait remonter. "
                  "Le mot sous le titre dit où il en est.",
    "10-flotte-grand-lac": "Nouveau. Les aperçus 10 à 15 vont par deux, le même trajet pour chaque proposition, à l'écran du jeu. Sur l'herbe, la boule va à 210 px par seconde, sa vitesse dans le jeu ; les vitesses dans l'eau sont proposées et se régleront. "
                           "Ici, l'eau la ralentit de moitié, 105 px par seconde : elle met neuf secondes à traverser.",
    "11-fend-grand-lac": "Nouveau. Le même trajet : l'eau la ralentit à peine, 190 px par seconde, et elle traverse en cinq secondes.",
    "12-flotte-riviere": "Nouveau. Elle roule droit vers la droite, puis droit vers la gauche : à chaque passage dans l'eau, le courant la déporte, vers le bas à gauche de l'écran, vers le haut à droite.",
    "13-fend-riviere": "Nouveau. Le même aller-retour : elle file droit, le courant ne la déporte pas.",
    "14-flotte-courant": "Nouveau. Elle suit la rivière à 158 px par seconde, puis la remonte aussi longtemps, à 54 seulement : elle ne refait qu'un tiers du chemin, et sort en haut.",
    "15-fend-courant": "Nouveau. Le même départ, aussi longtemps dans chaque sens : 190 px par seconde avec le courant comme contre lui, donc elle revient d'où elle est partie.",
}


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    with ProcessPoolExecutor(2) as p:   # chaque tournage prend déjà quatre processus
        faits = [p.submit(dessiner, os.path.join(sortie, f"{nom}.gif"), *a) for nom, a in APERCUS.items() if nom.startswith(debuts)]
        for f in faits:
            f.result()
    ecrire_page(sortie)
