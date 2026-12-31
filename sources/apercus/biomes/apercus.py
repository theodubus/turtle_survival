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
# Par aperçu : sa scène, dans scenes.js, ou dans le module qu'elle nomme avant une barre, son titre, et, s'il a quatre cases, ce qu'on voit dans chacune
APERCUS = {
    # ce qui est neuf : des aspects (variantes.js), et ce qu'un geste fait, ou ce qu'on en voit (effets.js)
    "01-melanges": ("variantes/vusDeHaut", "1. Le marécage, vu de haut : quatre façons d'y répartir l'eau", ("Mélange 1. De grandes zones", "Mélange 2. Des zones plus petites", "Mélange 3. Des bras d'eau relient les flaques", "Mélange 4. Plus d'eau partout")),
    "01-promenade": ("variantes/promenade", "1. Le mélange 1, à la taille du jeu"),
    "01-boue": ("effets/boue", "1. La vase, qui ne bouge plus : deux sortes d'empreintes", ("Traces 1. Légères : elles s'effacent en 4 secondes", "Traces 2. Marquées : elles s'effacent en 9 secondes")),
    "01a-vase": ("vase", "1a. La vase, avec les traces 2", ("À pied : ses pas restent, ses jambes sont sales", "En boule : elle laisse une ornière", "Au feu : rien", "Les Mario : la même chose")),
    "02-cactus": ("effets/cactus", "2. Le cactus : la piqûre de Bowser, et la chute des Mario", ("Piqûre 1. Il recule à peine : 10 px", "Piqûre 2. Un petit sursaut : 18 px", "Chute 1. Toujours de côté", "Chute 2. Vers le haut et le bas aussi")),
    "02-fins": ("effets/fins", "2. Le Mario piqué disparaît : quatre façons", ("Fin 1. Il clignote", "Fin 2. Il s'efface, carré par carré", "Fin 3. Il éclate en étoiles", "Fin 4. Il rapetisse")),
    "04-rebonds": ("effets/rebonds", "4. La boule contre un arbre : quatre reculs", ("Recul 1. Court : elle bute, puis repart", "Recul 2. Plus long, avec un petit bond", "Recul 3. Elle ricoche : de côté, elle dévie", "Recul 4. Elle s'arrête net, et perd son élan")),
    "04-surprises": ("effets/surprises", "4. Ce qui tombe d'un arbre, quand la boule y bute", ("Un Toad", "L'étoile", "Le fantôme", "Le plus souvent : rien")),
    "04-limite-fougeres": ("effets/limiteDesFougeres", "4. Les fougères : quatre façons de ne pas s'y cacher sans fin", ("Fougère 1. Elles se couchent sous lui, en 3 s", "Fougère 2. Les Mario y entrent le chercher", "Fougère 3. Un Mario tout près le suit dedans", "Fougère 4. Caché, le score s'arrête")),
    "04-limite-tuyaux": ("effets/limiteDesTuyaux", "4. Les tuyaux : deux façons de ne pas y fuir sans fin", ("Tuyau 1. Les Mario le prennent après lui", "Tuyau 2. Il rentre dans le sol après un passage")),
    # ce qu'il a déjà vu, au choix ou choisi
    "03-neige": ("variantes/neigeParfois", "3. La neige : parfois il neige, parfois non"),
    "03-neiges": ("variantes/neiges", "3. Quatre neiges", ("Neige A. Douce : de gros flocons, lents", "Neige B. Drue : beaucoup de petits flocons", "Neige C. Le blizzard", "Neige D. Le vent, qui la soulève du sol")),
    "04a-fougeres": ("effets/fougeres", "4a. Les fougères", ("À pied : il s'y cache, les Mario le cherchent", "En boule : elle les couche, elles se relèvent", "Au feu : tout le fourré brûle", "Les Mario : eux aussi, on ne les voit plus")),
    "04b-tuyaux": ("effets/tuyaux", "4b. Le tuyau", ("À pied : il y entre, et ressort par l'autre", "En boule : elle aussi", "Au feu : rien, il arrête le feu", "Les Mario : ils le contournent")),
    "04-ambiances": ("variantes/ambiances", "4. La forêt : quatre ambiances de plus", ("4E. Des feuillages au-dessus de tout", "4F. Des taches de soleil, qui bougent", "4G. Des feuilles mortes, qui se soulèvent", "4H. La nuit, et ses lucioles")),
    "05-prairie": ("prairie", "5. La prairie que tu as choisie, en grand"),
    "01-marecage": ("marais", "1A, en grand"),
    "01b-joncs": ("joncs", "1b. Les joncs", ("À pied : il passe au travers", "En boule : elle passe au travers", "Au feu : ils brûlent", "Les Mario : ils passent au travers")),
    "01c-arbres": ("arbre", "1c. Les arbres : arbre mort, palmier, sapin, grand arbre", ("À pied : il le contourne", "En boule : elle rebondit", "Au feu : il brûle, et l'on passe", "Les Mario : ils le contournent")),
    "02-desert": ("desert", "2. Le désert et son oasis"),
    "02a-cactus": ("cactus", "2a. Le cactus", ("À pied : il s'y pique, un point de vie", "En boule : elle le casse", "Au feu : il brûle, et l'on passe", "Les Mario : ils s'y piquent, et disparaissent")),
    "03a-glace": ("effets/glace", "3a. La glace", ("À pied : au demi-tour, il glisse de 55 px", "En boule : de 50 px", "Au feu : rien, elle ne fond pas", "Les Mario : ils dérapent aussi")),
    "04-aspects": ("variantes/aspectsForet", "4. La forêt : quatre aspects", ("4A. Sombre", "4B. En automne", "4C. Claire, le soleil entre les branches", "4D. La nuit, éclairée autour de Bowser")),
    "04-cachette": ("effets/cachette", "4. Derrière un arbre : quatre règles possibles", ("Cachette 1. L'arbre cache qui est derrière", "Cachette 2. Il devient transparent", "Cachette 3. On voit leur silhouette", "Cachette 4. Les Mario y perdent Bowser de vue")),
    "04-foret": ("foret", "4A, en grand"),
    "05a-rocher": ("rocher", "5a. Le rocher", ("À pied : il le contourne", "En boule : elle le contourne", "Au feu : rien, il arrête le feu", "Les Mario : ils le contournent")),
    "06-lande": ("variantes/lande", "6. La lande hantée"),
    "06a-tombe": ("effets/tombe", "6a. La tombe", ("À pied : il la contourne", "En boule : elle la brise", "Au feu : rien, elle arrête le feu", "Les Mario : ils la contournent")),
    "arbres-feu": ("effets/feu", "Les arbres et le feu : quatre règles possibles", ("Feu 1. Il brûle, et l'on passe", "Feu 2. Il en reste un tronc, qui bloque", "Feu 3. Le feu passe aux arbres voisins", "Feu 4. Il ne brûle pas")),
    "07-passage": ("passage", "7. D'un biome à l'autre : la prairie, le désert, la neige"),
    "08-debuts": ("debuts", "8. Deux débuts de rivière : A, une source sous un rocher ; B, un petit lac"),
    "09-fin-lac": ("finlac", "9. Une fin : elle s'élargit dans un lac"),
    "10-fin-marecage": ("finmarais", "10. Une fin : elle se perd dans un marécage"),
    "11-fin-gouffre": ("fingouffre", "11. Une fin : elle tombe dans un gouffre"),
}
CASE, RANGEE, TITRE = 497, 300, 30   # px : la largeur d'une case, la hauteur d'une rangée et la place du titre de ses cases, comme dans scenes.js


def filmer(scene):
    """Les images d'une scène, le temps de chacune, ms, et ce que l'aperçu écrit sur chacune."""
    with tempfile.TemporaryDirectory() as d:
        module, _, nom = scene.rpartition("/")
        subprocess.run(["node", os.path.join(ICI, "..", "eau", "filmer.mjs"), nom, d, f"/sources/apercus/biomes/{module or 'scenes'}.js", "2"], check=True)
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
            pinceau.text(((k % 2) * (im.width - CASE) + 8, ENTETE + (k // 2) * RANGEE + (TITRE - 18) // 2), case, font=eau.FB, fill=eau.ENCRE[:3])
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
    "01-melanges": "Chaque case montre plus de cinq écrans ; le cadre blanc en est un. Une seule carte décide de tout, de l'eau, de la mousse, de la vase et des arbres : d'une zone à l'autre, rien ne s'arrête d'un coup. Mon avis : **1**, où l'on sent qu'on change d'endroit.",
    "01-promenade": "D'une zone d'eau (1C) à une zone de terre (1A), et retour. Bowser va ici deux fois et demie plus vite que dans le jeu.",
    "01-boue": "Plus d'éclaboussures, de bulles ni de sillon qui bouge : des pas, qui restent où ils sont. La boue ne monte plus que jusqu'où il s'enfonçait. Mon avis : **2**.",
    "01a-vase": "Une fois sorti, elle sèche et tombe en cinq secondes.",
    "02-cactus": "Il reculait de 44 px, d'un saut de 20 px. Ta question : non, ses deux planches n'ont Mario allongé que de côté. La chute 2 se sert d'une pose que j'ai refaite : son dos quand il nage, raccourci, et le même à l'envers. Mon avis : **piqûre 1**, **chute 2**.",
    "02-fins": "Celle que tu choisis servirait partout où un Mario disparaît. Mon avis : **1**, la plus claire en pleine mêlée ; **3** est la plus gaie.",
    "04-rebonds": "Un premier arbre de face, un second de côté. Mon avis : **3**, la plus naturelle : la boule doit alors se faufiler. **4** la punit le plus. Je ferais pareil sur les rochers, qu'elle contourne aujourd'hui.",
    "04-surprises": "La boule ne traverse plus l'arbre. Le Toad se décroche, rebondit deux fois, reste sonné un instant, puis s'enfuit. Les deux autres objets sont ceux du jeu ; le fantôme, lui, descend.",
    "04-limite-fougeres": "Tu as raison, et c'est même pire : le score monte de 5 points par seconde, se cacher rapporterait. Mon avis : **1**, qui se voit sans rien expliquer ; elles se relèvent au bout de vingt secondes. **3** s'y ajoute bien : il faut semer les Mario avant d'entrer.",
    "04-limite-tuyaux": "Mon avis : **2**, plus d'aller-retour possible ; il ressort au bout de vingt secondes, cinq ici. Avec 1, les Mario sortent juste derrière lui, mais l'aller-retour reste possible.",
    "01-marecage": "L'aspect que tu aimes, d'où part tout le reste.",
    "01b-joncs": "Ils ne gênent personne et s'écartent au passage : le seul élément qui ne sert qu'à habiller. On en trouve aussi au bord des rivières.",
    "01c-arbres": "La même règle pour les quatre arbres, un par case. Brûlé, il ne revient pas.",
    "03-neige": "Le ciel se couvre un peu, la neige vient, épaissit, puis s'arrête. Ta question : ce n'est pas lourd. Sur un ordinateur, ces 420 flocons prennent 1 ms sur les 17 d'une image du jeu, moins que le sol ; sur un téléphone simulé, 6 ms, et 3 si on les prépare d'avance.",
    "03-neiges": "Mon avis : **A** et **B** au hasard, et **C** de temps en temps, comme un événement.",
    "04-ambiances": "Mon avis : **4G** ; **4F** est la plus douce. En 4E, les feuillages s'effacent là où l'on passe.",
    "04a-fougeres": "Les Mario s'arrêtent où ils ont perdu Bowser, et cherchent, de la tête.",
    "04b-tuyaux": "Sous terre, il est à l'abri une demi-seconde.",
    "04-aspects": "Les quatre premiers.",
    "04-cachette": "Mon avis : **2**. Avec la 1, on peut perdre Bowser de vue au milieu des Mario.",
    "04-foret": "Le grand arbre (1c), et le ruisseau, qui suit la règle des rivières.",
    "05a-rocher": "Le plus simple : il ne craint rien.",
    "06-lande": "Aucune règle de plus : des tombes (6a) et des arbres morts. Le fantôme est celui du jeu, et pourrait venir plus souvent ici.",
    "06a-tombe": "Comme un arbre, sauf qu'elle ne brûle pas.",
    "arbres-feu": "Mon avis : **1**. La 3 est la plus spectaculaire, mais une forêt entière y passe. Le souffle de feu n'est toujours pas dans le jeu.",
    "07-passage": "Bowser va ici deux fois plus vite que dans le jeu, et chaque biome est bien plus petit qu'il ne le serait.",
    "08-debuts": "A : l'eau sort d'un rocher creux, qu'on contourne. B : elle sourd au fond d'un petit lac, qui déborde.",
    "09-fin-lac": "Le courant s'éteint peu à peu, et la surface devient calme.",
    "10-fin-marecage": "Elle se divise en trois bras, verdit, et s'arrête dans des mares. Elle ne va qu'avec le marécage (1).",
    "11-fin-gouffre": "Celle dont l'interaction serait la plus lourde : il faudrait décider ce qui arrive à qui tombe. Je l'écarterais, sauf si elle te plaît.",
}
INTRODUCTION = "Sixième version. En premier, ce que tu m'as demandé de refaire : le marécage, le cactus et la forêt. Ce que tu verras plus tard est plus bas, replié."
# La page, dans l'ordre : le titre d'une partie, ce qu'on y voit, puis ce qui s'y replie, qu'il a déjà vu, et comment on l'appelle
PARTIES = [
    ("1. Le marécage", ["01-melanges", "01-promenade", "01-boue", "01a-vase"], ["01-marecage", "01b-joncs"], "1A en grand, et les joncs"),
    ("2. Le désert", ["02-cactus", "02-fins"], [], ""),
    ("4. La forêt", ["04-rebonds", "04-surprises", "04-limite-fougeres", "04-limite-tuyaux"], ["04a-fougeres", "04b-tuyaux", "01c-arbres"], "les fougères, le tuyau et les arbres, à pied, en boule, au feu et avec les Mario"),
    ("Pour plus tard : la neige (3), et l'allure de la forêt (4)", [], ["03-neige", "03-neiges", "04-ambiances", "04-aspects", "04-cachette", "04-foret"], "les neiges, les ambiances et les aspects de la forêt, derrière un arbre"),
    ("Pas encore commenté : le feu, le rocher, le passage et les rivières", ["arbres-feu", "05a-rocher", "07-passage", "08-debuts", "09-fin-lac", "10-fin-marecage", "11-fin-gouffre"], [], ""),
    ("6. La lande hantée : gardée, à revoir plus tard", [], ["06-lande", "06a-tombe"], "la lande, et la tombe"),
]
FIN = """## Déjà choisi

Ces aperçus restent, hors de la page : [le désert 3A](02-desert.gif), [le cactus](02a-cactus.gif), [la glace, avec le demi-tour C](03a-glace.gif), [la prairie](05-prairie.gif).

## À toi de choisir

1. **Le marécage** : un mélange, 1 à 4 ; les traces, 1 ou 2.
2. **Le cactus** : la piqûre, 1 ou 2 ; la chute, 1 ou 2 ; la fin, 1 à 4.
3. **La forêt** : le recul de la boule, 1 à 4 ; ce qui tombe des arbres, un, deux ou les trois objets ; les fougères, 1 à 4, une ou plusieurs ; les tuyaux, 1 ou 2.
4. Et, quand tu voudras : **la neige**, **l'allure de la forêt**, **le feu** (1 à 4), **le passage** (7), et **les rivières** : un début (8A ou 8B), une ou plusieurs fins (9 à 11), ou bien **12, elle ne finit jamais**.
"""


def ecrire_page(sortie):
    """README.md : une introduction courte, un long texte avant les images les ferait clignoter dans l'application GitHub (F-0009), puis chaque partie, ses aperçus et leur note, ce qu'il a déjà vu replié dessous (C-0025), ce qu'il a choisi, en liens (C-0022), et les choix."""
    montrer = lambda nom, titre: f"{titre}![{APERCUS[nom][1]}]({nom}.gif)\n\n{NOTES[nom]}\n\n"
    with open(os.path.join(sortie, "README.md"), "w") as f:
        f.write(f"# Les biomes, et les bouts d'une rivière\n\n{INTRODUCTION}\n\n")
        for titre, neufs, anciens, quoi in PARTIES:
            f.write(f"## {titre}\n\n" + "".join(montrer(nom, "") for nom in neufs))
            if anciens:
                f.write(f"<details><summary>Ce que tu avais déjà vu : {quoi}</summary>\n\n" + "".join(montrer(nom, f"**{APERCUS[nom][1]}**\n\n") for nom in anciens) + "</details>\n\n")
        f.write(FIN)


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    with ProcessPoolExecutor(3) as p:   # chaque tournage prend déjà deux processus
        for fait in [p.submit(dessiner, os.path.join(sortie, f"{nom}.gif"), *apercu) for nom, apercu in APERCUS.items() if nom.startswith(debuts)]:
            fait.result()
    ecrire_page(sortie)
