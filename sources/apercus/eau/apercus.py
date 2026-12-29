# Les aperçus de l'eau (T-0131, T-0132, T-0133) : la surface, un grand lac, des formes de lacs et une rivière sur le sol du jeu, Bowser puis Mario qui y entrent, y nagent et en sortent, puis les deux eaux, peu profonde et profonde, et la boule à pics dedans. scenes.js les dessine avec eau.js, que le jeu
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
    "07-courant": ("courant", "bowser", 1, "Bowser nage contre le courant, avec lui et en travers"),
    "08-deux-eaux-lac": ("bowser-lac", "bowser", 1, "Les deux eaux, un grand lac : Bowser marche où il a pied, et nage au large"),
    "09-deux-eaux-gue": ("bowser-riviere", "bowser", 1, "Les deux eaux, une rivière : Bowser la passe à pied, aux gués"),
    "10-boule-lac": ("boule-lac", "bowser", 1, "La boule à pics dans un grand lac : elle roule en eau peu profonde, et flotte en eau profonde"),
    "11-boule-riviere": ("boule-riviere", "bowser", 1, "La boule à pics dans une rivière : elle roule aux gués, et flotte dans le virage"),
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
        f.write("# Aperçus de l'eau\n\nL'eau est calculée, sans image. Rien n'est encore dans le jeu. Les deux eaux, peu profonde et profonde, sont dans les aperçus 08 à 11 ; les autres n'en montrent encore qu'une.\n\n")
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
    "07-courant": "Dans la même rivière, le courant et la nage s'ajoutent. Contre le courant, Bowser fait du sur-place ; avec lui, il file à 110 px par seconde environ, vers le bas comme vers la droite, au lieu de 58 dans un lac ; en travers, il avance vers la rive pendant que le courant le fait remonter. "
                  "Le mot sous le titre dit où il en est.",
    "08-deux-eaux-lac": "Nouveau. L'eau claire est peu profonde : Bowser y marche, un peu ralenti, l'eau aux chevilles. L'eau sombre est profonde : il y saute, nage, puis ressort d'un saut là où il a pied. Le rond clair, au large, est un haut-fond : on y a pied au milieu du lac.",
    "09-deux-eaux-gue": "Nouveau. La rivière est profonde dans ses virages et peu profonde entre deux : ce sont des gués. Proposé pour le jeu : là où l'on a pied, le courant n'emporte pas ; en eau profonde, il emporte, comme dans l'aperçu 05.",
    "10-boule-lac": "Nouveau, à la place des propositions A et B. En eau peu profonde, elle roule au fond, presque aussi vite que sur l'herbe, une vague devant elle ; en eau profonde, elle flotte, tourne comme une roue à aubes et va deux fois moins vite. Elle roule de nouveau en passant sur le haut-fond.",
    "11-boule-riviere": "Nouveau. Au gué, elle file tout droit ; dans le virage, elle flotte et le courant l'emporte ; au retour, elle repasse les deux gués tout droit.",
}


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    with ProcessPoolExecutor(2) as p:   # chaque tournage prend déjà quatre processus
        faits = [p.submit(dessiner, os.path.join(sortie, f"{nom}.gif"), *a) for nom, a in APERCUS.items() if nom.startswith(debuts)]
        for f in faits:
            f.result()
    ecrire_page(sortie)
