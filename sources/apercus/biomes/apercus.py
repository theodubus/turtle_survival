# Les aperçus des biomes proposés à l'humain (T-0135), et des débuts et des fins d'une rivière (T-0136), pour qu'il choisisse. Tout est calculé : scenes.js les dessine avec sols.js, decors.js et eaux.js, l'eau d'eau.js et les images d'assets/ ; le filmeur de l'eau les filme dans Chromium.
# Rien de tout cela n'est dans le jeu. Après npm ci :
#   python3 sources/apercus/biomes/apercus.py <sortie> [début de nom de GIF…]
import importlib.util, io, json, os, struct, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.join(ICI, "..", "..", "..")
_fiche = importlib.util.spec_from_file_location("apercus_de_l_eau", os.path.join(ICI, "..", "eau", "apercus.py"))
eau = importlib.util.module_from_spec(_fiche)
_fiche.loader.exec_module(eau)
en_nombre, en_rvb = eau.en_nombre, eau.en_rvb

ENTETE = 34          # px : la place du titre, au-dessus de l'image
LE_PLUS = 6_000_000  # octets : au-delà, un GIF est trop lourd pour la page
# Par aperçu : sa scène, dans scenes.js, et son titre
APERCUS = {
    "01-marecage": ("marais", "1. Le marécage"),
    "02-plage": ("plage", "2. La plage et la mer"),
    "03-desert": ("desert", "3. Le désert et son oasis"),
    "04-neige": ("neige", "4. La neige et le lac gelé"),
    "05-volcan": ("volcan", "5. La terre volcanique et la rivière de lave"),
    "06-foret": ("foret", "6. La forêt sombre"),
    "07-passage": ("passage", "7. D'un biome à l'autre : la prairie d'aujourd'hui, le désert, la terre volcanique"),
    "08-debuts": ("debuts", "8. Deux débuts de rivière : A, une source sous un rocher ; B, un petit lac"),
    "09-fin-lac": ("finlac", "9. Une fin : elle s'élargit dans un lac"),
    "10-fin-mer": ("finmer", "10. Une fin : elle se jette dans la mer"),
    "11-fin-marecage": ("finmarais", "11. Une fin : elle se perd dans un marécage"),
    "12-fin-gouffre": ("fingouffre", "12. Une fin : elle tombe dans un gouffre"),
    "14-prairie": ("prairies", "14. La prairie : celle d'aujourd'hui à gauche, une plus calme à droite"),
}


def filmer(scene):
    """Les images d'une scène, et le temps de chacune, ms."""
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["node", os.path.join(ICI, "..", "eau", "filmer.mjs"), scene, d, "/sources/apercus/biomes/scenes.js", "2"], check=True)
        with open(os.path.join(d, "film.json")) as f:
            film = json.load(f)
        return [Image.open(os.path.join(d, f"{i}.png")).convert("RGB").copy() for i in range(film["images"])], film["pas"]


def palette(pages):
    """Les 255 couleurs du GIF, au plus : toutes si elles tiennent ; sinon, exactes, celles de Bowser et les plus vues, et les autres réduites. Une place reste libre, pour ce qui ne change pas d'une image à l'autre."""
    vues = eau.couleurs_de(pages)
    if len(vues) <= 255:
        return vues
    rang = np.zeros(1 << 24, np.int32)
    rang[vues] = np.arange(len(vues))
    compte = np.maximum(1, sum(np.bincount(rang[p.ravel()], minlength=len(vues)) for p in pages[::8]))
    t = np.array(Image.open(os.path.join(RACINE, "assets", "bowser", "images.png")).convert("RGBA"))
    exactes = np.isin(vues, en_nombre(t[t[..., 3] > 0]))
    exactes[np.argsort(-compte)[:70]] = True
    return np.unique(np.concatenate([vues[exactes], eau.reduire(vues[~exactes], compte[~exactes], 255 - int(exactes.sum()))]))


def longues(pareil, au_moins):
    """Des pixels pareils à l'image d'avant, ceux qui se suivent sur au moins autant de px dans leur ligne."""
    haut, large = pareil.shape
    bords = np.diff(np.pad(pareil, ((0, 0), (1, 1))).astype(np.int8), axis=1)
    (ligne, debut), (_, fin) = np.nonzero(bords == 1), np.nonzero(bords == -1)
    garde = fin - debut >= au_moins
    traits = np.zeros((haut, large + 1), np.int32)
    np.add.at(traits, (ligne[garde], debut[garde]), 1)
    np.add.at(traits, (ligne[garde], fin[garde]), -1)
    return np.cumsum(traits, 1)[:, :large] > 0


def bloc(rangs, x, y):
    """Les octets d'une image dans un GIF : son cadre, puis ses pixels, comme Pillow les comprime."""
    image = Image.fromarray(rangs)
    image.putpalette(bytes(768))
    seul = io.BytesIO()
    image.save(seul, "GIF", optimize=False, interlace=False)
    donnees = seul.getvalue()
    debut = donnees.index(b"\x2c", 13 + 768) + 10   # après l'entête, la palette commune et le cadre
    return b"\x2c" + struct.pack("<HHHHB", x, y, *reversed(rangs.shape), 0) + donnees[debut:-1]


def ecrire(chemin, pages, couleurs, pas):
    """Un GIF qui boucle. De l'image d'avant, on ne garde que ce qui allège : rien quand tout défile, où les pixels pareils par hasard ne feraient que du grain."""
    haut, large = pages[0].shape
    table = np.zeros((256, 3), np.uint8)
    table[:len(couleurs)] = en_rvb(couleurs)
    with open(chemin, "wb") as f:
        f.write(b"GIF89a" + struct.pack("<HHBBB", large, haut, 0xF7, 0, 0) + table.tobytes() + b"\x21\xff\x0bNETSCAPE2.0\x03\x01\x00\x00\x00")
        avant = None
        for page in pages:
            essais = [bloc(page, 0, 0)]
            if avant is not None and (page != avant).any():
                lignes, colonnes = [np.flatnonzero((page != avant).any(axe)) for axe in (1, 0)]
                la = np.s_[lignes[0]:lignes[-1] + 1, colonnes[0]:colonnes[-1] + 1]
                essais += [bloc(np.where(longues(page[la] == avant[la], n), 255, page[la]).astype(np.uint8), colonnes[0], lignes[0]) for n in (1, 6, 16)]
            f.write(b"\x21\xf9\x04" + struct.pack("<BHB", 0x05, pas // 10, 255) + b"\x00" + min(essais, key=len))
            avant = page
        f.write(b"\x3b")


def dessiner(chemin, scene, titre):
    """Un aperçu : son titre, puis la scène, à la taille du jeu."""
    film, pas = filmer(scene)
    pages = []
    for im in film:
        page = Image.new("RGB", (im.width, ENTETE + im.height), eau.FOND[:3])
        ImageDraw.Draw(page).text((eau.MARGE, 8), titre, font=eau.FB, fill=eau.ENCRE[:3])
        page.paste(im, (0, ENTETE))
        pages.append(en_nombre(np.asarray(page)))
    couleurs = palette(pages)
    vues = eau.couleurs_de(pages)
    proche = np.zeros(1 << 24, np.uint8)
    proche[vues] = [((en_rvb(couleurs) - v) ** 2).sum(1).argmin() for v in en_rvb(vues)]
    ecrire(chemin, [proche[p] for p in pages], couleurs, pas)
    poids = os.path.getsize(chemin)
    print(f"{os.path.basename(chemin)} : {len(pages)} images, {len(pages) * pas / 1000:.1f} s, {len(vues)} couleurs, {poids / 1e6:.2f} Mo", flush=True)
    if poids > LE_PLUS:
        print(f"  trop lourd : {LE_PLUS / 1e6:.0f} Mo au plus", flush=True)


# Par aperçu : ce qu'on y voit, et ce qu'il pourrait changer à la partie, une idée
NOTES = {
    "01-marecage": ("De la mousse et de la vase, deux arbres morts, des massettes, un étang vert où Bowser patauge.",
                    "la vase ralentirait tout le monde, toi comme les ennemis ; on pourrait s'en servir pour les semer."),
    "02-plage": ("Deux vagues montent sur le sable, l'une plus loin que l'autre, et le laissent mouillé. Deux palmiers, un parasol, un crabe.",
                 "une grande vague pourrait repousser ce qui est au bord de l'eau, ennemis compris."),
    "03-desert": ("Du sable à peine ridé, deux cactus, deux colonnes en ruine, et une oasis.",
                  "l'oasis serait le seul endroit où boire et reprendre de la vie ; les cactus blesseraient ceux qu'on y pousse."),
    "04-neige": ("Quatre sapins, un bonhomme de neige, et un lac gelé avec un trou d'eau. Bowser laisse des traces et se reflète sur la glace.",
                 "sur la glace, tout glisserait ; elle pourrait se fendre sous les gros ennemis."),
    "05-volcan": ("De grandes plaques de roche, de la braise entre quelques-unes, un volcan, et une rivière de lave. Le geyser est celui que le jeu a déjà en images.",
                  "la lave brûlerait au lieu de porter : on ne la passerait qu'en sautant, ou sur une croûte."),
    "06-foret": ("Quatre grands arbres, dont un qui a un visage, des champignons qui éclairent autour d'eux, un ruisseau.",
                 "on ne verrait bien que près des lueurs ; les ennemis sortiraient de l'ombre."),
    "07-passage": ("La vue suit Bowser. L'herbe finit en touffes sur le sable, la roche finit plaque par plaque : ni ligne droite, ni fondu. Il va ici deux fois plus vite que dans le jeu, et chaque biome est bien plus petit qu'il ne le serait.",
                   "on changerait de biome en marchant, sans coupure, et les vagues d'ennemis changeraient avec lui."),
    "08-debuts": ("À gauche (A), l'eau sort d'un rocher creux, en bouillonnant. À droite (B), elle sourd au fond d'un petit lac calme, qui déborde. Les deux grossissent en descendant.",
                  "la source serait un endroit à trouver en remontant la rivière, avec peut-être quelque chose à y prendre."),
    "09-fin-lac": ("Le courant s'éteint peu à peu entre deux bancs de sable, et la surface devient calme.",
                   "le courant te déposerait au large, en eau profonde."),
    "10-fin-mer": ("Elle traverse la plage et avance en langues bleues dans la mer. Elle ne va qu'avec le biome 2.",
                   "le courant t'emporterait vers la mer, et les vagues te ramèneraient."),
    "11-fin-marecage": ("Elle se divise en trois bras, verdit, et s'arrête dans des mares. Elle ne va qu'avec le biome 1.",
                        "le courant faiblirait, et l'on finirait à pied dans la vase."),
    "12-fin-gouffre": ("Le sol s'ouvre, et elle y tombe en cascade. Elle irait dans n'importe quel biome.",
                       "le courant deviendrait un piège : trop près du bord, on tomberait, les ennemis aussi."),
    "14-prairie": ("À côté de biomes calmes, le sol d'aujourd'hui paraît chargé : c'est lui, maintenant, qui a le plus de détails. À droite, la même herbe et les mêmes dalles, redessinées comme les autres sols. Les aperçus 7 à 12 montrent celle de droite.",
                   "rien, sinon que l'on distinguerait mieux ce qui bouge."),
}
AVANT = "https://github.com/theodubus/turtle_survival/blob/b36d57cd60a277a2c0a2811678a12464f7b1da25/sources/apercus/biomes/README.md"
INTRODUCTION = f"Des propositions : rien n'est dans le jeu. Deuxième version, moins chargée : des sols presque unis, deux à trois fois moins d'éléments, une eau plus douce ([la première]({AVANT})). Réponds par les numéros ; les trois questions sont tout en bas."
QUESTIONS = """## Est-ce léger ?

Aucune image à créer ni à télécharger : tout se calcule. Mesuré dans Chromium, pour un écran de 1000 sur 600 :

| | première version | celle-ci |
| --- | --- | --- |
| préparer un sol, une fois | 0,5 s ; la roche, 2 s | 0,1 s ; la roche, 0,2 s |
| préparer tout l'écran, eau et éléments compris | 1,1 à 2,3 s | 0,4 à 0,7 s |
| puis dessiner une image, toutes les 80 ms | 6 à 19 ms | 6 à 14 ms, la mer en tête |

Sur un processeur quatre fois plus lent, à peu près un téléphone, tout prend quatre fois plus de temps, sur le même grand écran. Il reste donc à préparer l'eau d'avance, pendant que tu joues, pour que rien ne s'arrête : c'est prévu.

## Les trois choix

**Quels biomes garder ?** Les numéros de 1 à 6 qui te plaisent, ce que tu y changerais, et si le passage de l'un à l'autre (7) te va. Encore trop chargé, ou trop vide maintenant ? Dis lequel.

**Comment une rivière commence et finit ?** Un début, 8A ou 8B, et une ou plusieurs fins, de 9 à 12 : elles peuvent changer selon le biome. Ou bien **13, elle ne finit jamais** : elle continue toujours au-delà de l'écran, sans source ni fin, comme dans les aperçus de l'eau ; c'est le plus simple.

**Quelle prairie ?** Celle d'aujourd'hui, 14 à gauche, ou la plus calme, 14 à droite.
"""


def ecrire_page(sortie):
    """README.md : une introduction courte, un long texte avant les images les ferait clignoter dans l'application GitHub (F-0009), puis chaque aperçu et sa note, puis ce que tout cela coûte, et les trois choix."""
    with open(os.path.join(sortie, "README.md"), "w") as f:
        f.write(f"# Les biomes, et les bouts d'une rivière\n\n{INTRODUCTION}\n\n")
        for nom, (_, titre) in APERCUS.items():
            vu, change = NOTES[nom]
            f.write(f"## {titre}\n\n![{titre}]({nom}.gif)\n\n{vu}\n\n*Dans la partie* : {change}\n\n")
        f.write(QUESTIONS)


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    for nom, (scene, titre) in APERCUS.items():   # l'un après l'autre : chaque tournage prend déjà deux processus
        if nom.startswith(debuts):
            dessiner(os.path.join(sortie, f"{nom}.gif"), scene, titre)
    ecrire_page(sortie)
