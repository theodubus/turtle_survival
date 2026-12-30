# Les aperçus des biomes proposés à l'humain (T-0135), ce que fait chacun de leurs éléments à qui le touche (C-0033), et des débuts et des fins d'une rivière (T-0136), pour qu'il choisisse. Tout est calculé : scenes.js les dessine avec sols.js, decors.js, eaux.js et regles.js, l'eau d'eau.js et les images d'assets/ ;
# le filmeur de l'eau les filme dans Chromium.
# Rien de tout cela n'est dans le jeu. Après npm ci :
#   python3 sources/apercus/biomes/apercus.py <sortie> [début de nom de GIF…]
import importlib.util, io, json, os, struct, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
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
# Par aperçu : sa scène, dans scenes.js, son titre, et, pour une interaction, ce qu'on voit dans chacune de ses quatre cases
APERCUS = {
    "01-marecage": ("marais", "1. Le marécage"),
    "01a-vase": ("vase", "1a. La vase", ("À pied : deux fois moins vite", "En boule : deux fois moins vite", "Au feu : rien", "Les Mario : ralentis aussi")),
    "01b-joncs": ("joncs", "1b. Les joncs", ("À pied : il passe au travers", "En boule : elle passe au travers", "Au feu : ils brûlent", "Les Mario : ils passent au travers")),
    "01c-arbres": ("arbre", "1c. Les arbres : arbre mort, palmier, sapin, grand arbre", ("À pied : il le contourne", "En boule : elle le casse", "Au feu : il brûle, et l'on passe", "Les Mario : ils le contournent")),
    "02-plage": ("plage", "2. La plage et la mer"),
    "03-desert": ("desert", "3. Le désert et son oasis"),
    "03a-cactus": ("cactus", "3a. Le cactus", ("À pied : il s'y pique, un point de vie", "En boule : elle le casse", "Au feu : il brûle, et l'on passe", "Les Mario : ils le contournent")),
    "04-neige": ("neige", "4. La neige et le lac gelé"),
    "04a-glace": ("glace", "4a. La glace", ("À pied : il tourne, et dérape", "En boule : elle dérape plus loin", "Au feu : rien, elle ne fond pas", "Les Mario : ils dérapent aussi")),
    "05-volcan": ("volcan", "5. La terre volcanique et la rivière de lave"),
    "05a-lave": ("lave", "5a. La lave", ("À pied : un point de vie par seconde", "En boule : rien, elle passe", "Au feu : rien", "Les Mario : ils y disparaissent")),
    "05b-rocher": ("rocher", "5b. Le rocher", ("À pied : il le contourne", "En boule : elle le contourne", "Au feu : rien, il arrête le feu", "Les Mario : ils le contournent")),
    "06-foret": ("foret", "6. La forêt sombre"),
    "07-passage": ("passage", "7. D'un biome à l'autre : la prairie, le désert, la terre volcanique"),
    "08-debuts": ("debuts", "8. Deux débuts de rivière : A, une source sous un rocher ; B, un petit lac"),
    "09-fin-lac": ("finlac", "9. Une fin : elle s'élargit dans un lac"),
    "10-fin-mer": ("finmer", "10. Une fin : elle se jette dans la mer"),
    "11-fin-marecage": ("finmarais", "11. Une fin : elle se perd dans un marécage"),
    "12-fin-gouffre": ("fingouffre", "12. Une fin : elle tombe dans un gouffre"),
    "14a-prairie-daujourdhui": ("prairieDAujourdhui", "14A. La prairie, sur le sol d'aujourd'hui"),
    "14b-prairie-calme": ("prairieCalme", "14B. La même prairie, sur le sol plus calme"),
}
CASE, TITRE = 497, 30   # px : la largeur d'une case et la place de son titre, comme dans scenes.js


def filmer(scene):
    """Les images d'une scène, le temps de chacune, ms, et ce que l'aperçu écrit sur chacune."""
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["node", os.path.join(ICI, "..", "eau", "filmer.mjs"), scene, d, "/sources/apercus/biomes/scenes.js", "2"], check=True)
        with open(os.path.join(d, "film.json")) as f:
            film = json.load(f)
        return [Image.open(os.path.join(d, f"{i}.png")).convert("RGB").copy() for i in range(film["images"])], film["pas"], film["dits"]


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


def dessiner(chemin, scene, titre, cases=()):
    """Un aperçu : son titre, ce que la scène dit à chaque instant, à droite, puis la scène, à la taille du jeu, et le titre de ses cases."""
    film, pas, dits = filmer(scene)
    pages = []
    for im, dit in zip(film, dits):
        page = Image.new("RGB", (im.width, ENTETE + im.height), eau.FOND[:3])
        pinceau = ImageDraw.Draw(page)
        page.paste(im, (0, ENTETE))
        pinceau.text((eau.MARGE, 8), titre, font=eau.FB, fill=eau.ENCRE[:3])
        pinceau.text((im.width - eau.MARGE, 8), dit, font=eau.FB, fill=eau.ENCRE[:3], anchor="ra")
        for k, case in enumerate(cases):
            pinceau.text(((k % 2) * (im.width - CASE) + 8, ENTETE + (k // 2) * im.height // 2 + (TITRE - 18) // 2), case, font=eau.FB, fill=eau.ENCRE[:3])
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


# Par aperçu : sa note
NOTES = {
    "01-marecage": "Reste : l'arbre mort (1c), les joncs (1b), la vase (1a), et l'étang, qui suit la règle de l'eau que tu as déjà validée.",
    "01a-vase": "Une seule règle : la moitié de la vitesse, pour tout le monde.",
    "01b-joncs": "Ils ne gênent personne et s'écartent au passage : le seul élément qui ne sert qu'à habiller. On en trouve aussi au bord des rivières.",
    "01c-arbres": "La même règle pour les quatre arbres, un par case. Brûlé ou cassé, il ne revient pas.",
    "02-plage": "Reste : le palmier (1c) et la mer, qui suit la règle de l'eau. Les vagues ne poussent personne.",
    "03-desert": "Reste : le cactus (3a), le palmier (1c), et l'oasis, de l'eau comme ailleurs.",
    "03a-cactus": "Comme un arbre, mais il pique : un point de vie, puis un autre si l'on reste contre lui une seconde. Les Mario ne s'y piquent pas.",
    "04-neige": "Reste : le sapin (1c) et la glace (4a). Le trou d'eau est parti.",
    "04a-glace": "On met presque une seconde à changer de direction.",
    "05-volcan": "Reste : le rocher (5b) et la lave (5a). La braise entre les plaques n'est qu'un dessin du sol : on marche dessus sans rien perdre.",
    "05a-lave": "Elle blesse comme le contact d'un Mario : un point, puis un autre à chaque seconde. Les Mario, qui vont tout droit vers toi, y disparaissent : elle peut donc te servir d'arme. À toi de dire si c'est trop.",
    "05b-rocher": "Le plus simple : il ne craint rien. Le même dans la prairie.",
    "06-foret": "Reste : le grand arbre (1c), qui cache celui qui passe derrière, et le ruisseau, qui suit la règle des rivières.",
    "07-passage": "Bowser va ici deux fois plus vite que dans le jeu, et chaque biome est bien plus petit qu'il ne le serait.",
    "08-debuts": "A : l'eau sort d'un rocher creux, qu'on contourne. B : elle sourd au fond d'un petit lac, qui déborde.",
    "09-fin-lac": "Le courant s'éteint peu à peu, et la surface devient calme.",
    "10-fin-mer": "Elle ne va qu'avec la plage (2).",
    "11-fin-marecage": "Elle se divise en trois bras, verdit, et s'arrête dans des mares. Elle ne va qu'avec le marécage (1).",
    "12-fin-gouffre": "Celle dont l'interaction serait la plus lourde : il faudrait décider ce qui arrive à qui tombe. Je l'écarterais, sauf si elle te plaît.",
    "14a-prairie-daujourdhui": "Bowser marche, a pied dans l'eau claire, nage dans la foncée, prend l'étoile, et revient en boule : elle roule, puis flotte. Quatre Mario le suivent, par l'herbe et à la nage ; la boule en touche trois, qui disparaissent.",
    "14b-prairie-calme": "Tout est pareil, à l'image près, sauf le sol.",
}
INTRODUCTION = "Troisième version. Rien n'est dans le jeu. Chaque biome n'a plus que deux ou trois éléments, et chacun a son aperçu, en quatre cases : à pied, en boule, au feu, et les Mario. Le feu est le souffle de Bowser, qui n'est pas encore dans le jeu. La prairie que tu voulais mieux voir : 14A et 14B."
QUESTIONS = """## Ce que j'ai retiré

Aucun n'avait d'interaction simple, ou elle aurait été une fonctionnalité de plus : champignons, nénuphars, lucioles et bulles ; parasol, crabe, étoile de mer et rocher dans la mer ; colonnes, crâne, buisson qui roule et petit cactus ; bonhomme de neige, cristaux, flocons et trou dans la glace ; volcan, geyser, croûtes sur la lave et arbre brûlé ; fougères, yeux, visage de l'arbre et obscurité de la forêt ; fleurs et souche.

## Est-ce lourd ?

Tout tient en quatre réglages d'obstacle (on le contourne, la boule le casse, il brûle, il pique) et trois de sol (il freine, il fait glisser, il blesse). %(cout)s Il manque au jeu le souffle de feu, commandé par le joueur : c'est lui le plus gros travail, et sans lui, les cases « Au feu » n'existent pas.

## À toi de juger

1. **Les éléments** : lesquels gardes-tu, de 1a à 5b ? Ceux que tu retires partent de tous les biomes.
2. **Les biomes** : lesquels, de 1 à 6, et le passage (7) ?
3. **Les rivières** : un début (8A ou 8B), une ou plusieurs fins (9 à 12), ou bien **13, elle ne finit jamais**, le plus simple ?
4. **La prairie** : 14A ou 14B ?
"""
COUT = "Les calculer pour 70 Mario et 30 éléments prend moins de %s ms par image du jeu, processeur ralenti quatre fois, à peu près un téléphone ; une image en dure 16."


def cout():
    """Ce que coûtent les règles à chaque image du jeu, ms, mesuré par mesurer.mjs."""
    ms = float(subprocess.run(["node", os.path.join(ICI, "mesurer.mjs"), "4", "regles"], check=True, capture_output=True, text=True).stdout.split()[1])
    return COUT % f"{np.ceil(ms * 10) / 10:.1f}".replace(".", ",")


def ecrire_page(sortie):
    """README.md : une introduction courte, un long texte avant les images les ferait clignoter dans l'application GitHub (F-0009), puis chaque aperçu et sa note, ce qui est retiré, ce que les règles coûtent, et les choix."""
    with open(os.path.join(sortie, "README.md"), "w") as f:
        f.write(f"# Les biomes, et les bouts d'une rivière\n\n{INTRODUCTION}\n\n")
        for nom, (_, titre, *_) in APERCUS.items():
            f.write(f"{'###' if nom[2] in 'abc' and nom < '14' else '##'} {titre}\n\n![{titre}]({nom}.gif)\n\n{NOTES[nom]}\n\n")
        f.write(QUESTIONS % {"cout": cout()})


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    with ProcessPoolExecutor(2) as p:   # chaque tournage prend déjà deux processus
        for fait in [p.submit(dessiner, os.path.join(sortie, f"{nom}.gif"), *apercu) for nom, apercu in APERCUS.items() if nom.startswith(debuts)]:
            fait.result()
    ecrire_page(sortie)
