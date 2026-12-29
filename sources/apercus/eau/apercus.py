# Les aperçus de l'eau (T-0131, T-0132, T-0133) : la surface, un grand lac, des formes de lacs et une rivière sur le sol du jeu, tous avec les deux eaux, peu profonde et profonde ; Bowser et Mario y marchent où ils ont pied, y nagent où ils ne l'ont pas, et la boule à pics y roule, puis y flotte. scenes.js les dessine avec eau.js, que le jeu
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
# Par aperçu : sa scène, dans scenes.js, les personnages d'où viennent ses couleurs exactes, son agrandissement, et son titre
APERCUS = {
    "01-surface": ("surface", None, 2, "La surface : l'eau peu profonde à gauche, la profonde à droite"),
    "02-lac": ("lac", ("bowser", "mario"), 1, "Un grand lac, à l'écran du jeu sur un ordinateur : Bowser, puis Mario, ont pied dans l'anse et nagent au large"),
    "03-bowser-nage": ("bowser", ("bowser",), 2, "Bowser entre dans l'eau à pied, saute dans la profonde, y nage et en ressort, dans les huit directions"),
    "04-mario-nage": ("mario", ("mario",), 2, "Mario fait de même, dans les huit directions"),
    "05-riviere": ("virage", ("bowser",), 1, "Une rivière, au même écran : Bowser y entre par la plage, et le courant l'emporte dans le chenal"),
    "06-formes": ("formes", ("bowser",), 1, "Des lacs de formes différentes, au même écran, et là où chacun est profond"),
    "07-courant": ("courant", ("bowser",), 1, "Bowser nage contre le courant, avec lui, puis en travers"),
    "08-gue": ("gue", ("bowser", "mario"), 1, "La même rivière, passée deux fois par Bowser, puis Mario : à la nage dans le chenal, à pied au gué"),
    "09-boule-lac": ("boule-lac", ("bowser",), 1, "La boule à pics dans le grand lac : elle roule dans l'anse et flotte au large"),
    "10-boule-riviere": ("boule-riviere", ("bowser",), 1, "La boule à pics dans la rivière : elle flotte dans le chenal et roule au gué"),
    "11-rivieres": ("rivieres", ("bowser",), 1, "À choisir : huit rivières, chacune à l'écran du jeu, en réduction"),
    "12-sable": ("sable", ("bowser",), 1, "La rivière H en taille réelle : Bowser nage d'une plage de sable à l'autre"),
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


def couleurs_de(pages):
    """Toutes les couleurs des pages, une fois chacune, dans l'ordre : une table de toutes les couleurs va bien plus vite qu'un tri."""
    vue = np.zeros(1 << 24, bool)
    for p in pages:
        vue[p.ravel()] = True
    return np.flatnonzero(vue)


def palette(pages, personnages):
    """Les 256 couleurs du GIF : exactes, celles de la page, de l'eau et des personnages ; réduites, celles de l'herbe et du corps sous l'eau, plus bleues que rouges."""
    vues = couleurs_de(pages)
    rang = np.zeros(1 << 24, np.int32)
    rang[vues] = np.arange(len(vues))
    compte = np.maximum(1, sum(np.bincount(rang[p.ravel()], minlength=len(vues)) for p in pages[::8]))   # leur poids, sur une page sur huit
    exactes = [en_nombre(np.array([FOND[:3], ENCRE[:3]]))]
    with open(os.path.join(ICI, "eau.js")) as f:   # TEINTES, tel que le script l'écrit
        lignes = f.read().split("TEINTES = {")[1].split("};")[0]
    exactes.append(en_nombre(np.array([json.loads(m.split(": ", 1)[1] + "]") for m in lignes.replace("\n", " ").split("],") if ": [" in m])))
    for personnage in personnages or ():
        t = np.array(Image.open(os.path.join(RACINE, "assets", personnage, "images.png")).convert("RGBA"))
        exactes.append(np.unique(en_nombre(t[t[..., 3] > 0])))
    exactes = np.intersect1d(np.concatenate(exactes), vues)
    reste = ~np.isin(vues, exactes)
    rvb = en_rvb(vues)
    bleu = rvb[:, 2] > rvb[:, 0]
    return np.unique(np.concatenate([exactes, *(reduire(vues[m], compte[m], n) for m, n in ((reste & ~bleu, SOL), (reste & bleu, PLONGE)) if m.any())]))


def dessiner(chemin, scene, personnages, k, titre):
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
    couleurs = palette(pages, personnages)
    vues = couleurs_de(pages)
    proche = np.zeros(1 << 24, np.uint8)
    proche[vues] = [((en_rvb(couleurs) - v) ** 2).sum(1).argmin() for v in en_rvb(vues)]
    images = []
    for p in pages:
        image = Image.fromarray(proche[p])
        image.putpalette(en_rvb(couleurs).astype(np.uint8).ravel().tolist())
        images.append(image)
    durees = [pas] * len(images)
    images[0].save(chemin, save_all=True, append_images=images[1:], duration=durees, loop=0)


def ecrire_page(sortie):
    """La page que l'on donne à l'humain : une introduction courte (F-0009), puis chaque aperçu."""
    with open(os.path.join(sortie, "README.md"), "w") as f:
        f.write("# Aperçus de l'eau\n\nL'eau est calculée, sans image. Rien n'est encore dans le jeu. Claire, on y a pied ; sombre, on y nage. À choisir : la rivière, dans l'aperçu 11.\n\n")
        for nom, note in NOTES.items():
            f.write(f"## {nom[:2]} — {APERCUS[nom][3]}\n\n![{APERCUS[nom][3]}]({nom}.gif)\n\n{note}\n\n")


NOTES = {
    "01-surface": "C'est le même motif des deux côtés, plus sombre et plus calme dans la profonde. Il recommence tous les 256 px et toutes les 3,2 secondes : on ne doit voir ni bord entre deux motifs, ni saut quand il recommence.",
    "02-lac": "Le lac a une forme nouvelle. À gauche, une anse en pente douce, où l'on a pied longtemps, et une petite île entourée d'eau claire ; à droite, le large, et une rive raide où l'eau devient profonde tout de suite. Mario suit la même règle que Bowser.",
    "03-bowser-nage": "Les pauses sont coupées : il reste au sol un quart de seconde avant son saut, au lieu de trois, et autant une fois ressorti. Le saut et la nage n'ont pas changé.",
    "04-mario-nage": "Il saute presque sans s'arrêter : moins d'un dixième de seconde, au lieu d'un quart. Le saut et la nage n'ont pas changé.",
    "05-riviere": "C'est la rivière A de l'aperçu 11 : le même tracé, mais profond sur 61 % de sa surface, au lieu de 39 %. Il reste une plage à l'intérieur de chaque virage, et un gué à droite. "
                  "Bowser y saute, ne nage plus, et le courant l'emporte le long du chenal ; il nage enfin vers la plage et en sort à pied.",
    "06-formes": "Un petit lac sans eau profonde, puis le croissant, les deux bassins reliés par un passage, le bras long et étroit, les anses, et l'île. L'eau reste basse au fond des anses, au bout des bras, dans les passages étroits et autour de l'île. Bowser donne l'échelle.",
    "07-courant": "Dans le chenal, le courant et la nage s'ajoutent, comme avant : contre lui, Bowser fait du sur-place ; avec lui, il va presque deux fois plus vite. Dès qu'il a pied, le courant ne l'emporte plus.",
    "08-gue": "À gauche, le chenal se nage, et le courant déporte celui qui le traverse ; à droite, au gué, on passe à pied.",
    "09-boule-lac": "Elle roule au fond de l'eau claire, presque aussi vite que sur l'herbe, une vague devant elle ; au large, elle flotte et va deux fois moins vite.",
    "10-boule-riviere": "Dans le chenal, elle flotte, et le courant l'emporte dans le virage ; au gué, elle roule de nouveau et sort. Au retour, elle passe le gué tout droit, puis le chenal, qui la déporte.",
    "11-rivieres": "Tu peux en garder plusieurs : le jeu tirerait alors au hasard parmi elles.\n\n"
                   "- **A**, 61 % de profond : le tracé d'avant, celui des aperçus 05, 07, 08 et 10.\n"
                   "- **B**, 81 % : le même, où l'on nage presque dès la rive ; on ne passe à pied qu'au gué.\n"
                   "- **C**, 83 % : large et presque droit ; pas de gué, mais des bancs où reprendre pied au milieu.\n"
                   "- **D**, 68 % : plus étroit, avec beaucoup de virages et des gués rapprochés.\n"
                   "- **E**, 69 % : large et profond dans les fosses, étroit et à pied entre deux.\n"
                   "- **F**, 56 % : on contourne l'île à la nage d'un côté, à pied de l'autre.\n"
                   "- **G**, 72 % : d'après ton croquis. De l'eau peu profonde en croissant à l'intérieur de certains virages, ici les deux premiers ; du profond d'une rive à l'autre partout ailleurs.\n"
                   "- **H**, 74 % : la même, avec une plage de sable avant l'eau peu profonde ; l'aperçu 12 la montre de près.",
    "12-sable": "De l'herbe au profond : le sable, au sec, où il marche comme sur l'herbe, puis l'eau peu profonde, puis le profond, serré contre la rive d'en face. Le bord du sable est mouillé par les vagues.",
}


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    with ProcessPoolExecutor(2) as p:   # chaque tournage prend déjà quatre processus
        faits = [p.submit(dessiner, os.path.join(sortie, f"{nom}.gif"), *a) for nom, a in APERCUS.items() if nom.startswith(debuts)]
        for f in faits:
            f.result()
    ecrire_page(sortie)
