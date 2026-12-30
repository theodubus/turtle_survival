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
    "01-melanges": ("variantes/melanges", "1. Le marécage : quatre façons de mêler 1A et 1C", ("1E. Entre les deux : des bras d'eau, et de la vase", "1F. On entre par 1A, on s'enfonce dans 1C", "1G. La crue : tantôt 1A, tantôt 1C", "1H. 1C, et un chenal profond, où l'on nage")),
    "01-entre-deux": ("variantes/entreDeux", "1E, en grand : entre 1A et 1C"),
    "01-lisiere": ("variantes/lisiere", "1F, en grand : de 1A à 1C"),
    "01-boue": ("effets/boue", "1. La vase : quatre façons de la voir", ("Boue A. Un sillon, qui se referme", "Boue B. Des éclaboussures, à chaque pas", "Boue C. Des bulles, qui crèvent", "Boue D. Elle reste sur les jambes")),
    "01a-vase": ("vase", "1a. La vase, avec les quatre effets à la fois", ("À pied : il en ressort sale", "En boule : elle en jette derrière elle", "Au feu : rien", "Les Mario : la même chose")),
    "02-cactus": ("effets/cactus", "2. Le cactus pique tout le monde : quatre façons de le montrer", ("Cactus A. La barre baisse, et c'est tout", "Cactus B. On sursaute, et Bowser rougit", "Cactus C. Les épines restent plantées", "Cactus D. Un éclat, et le Mario s'envole")),
    "03-neige": ("variantes/neigeParfois", "3. La neige : parfois il neige, parfois non"),
    "03-neiges": ("variantes/neiges", "3. Quatre neiges", ("Neige A. Douce : de gros flocons, lents", "Neige B. Drue : beaucoup de petits flocons", "Neige C. Le blizzard", "Neige D. Le vent, qui la soulève du sol")),
    "03-demi-tour": ("effets/demiTour", "3. La glace : le demi-tour", ("Glace A. Celle que tu as vue : 18 px de trop", "Glace B. Deux fois plus : 36 px", "Glace C. Trois fois plus : 55 px", "La boule, sur la glace A : 50 px")),
    "04-idees": ("effets/idees", "4. La forêt : quatre idées pour ce qui s'y passe", ("Forêt 1. Les fougères cachent Bowser", "Forêt 2. Un tuyau mène à un autre", "Forêt 3. Un Toad se cache dans l'arbre", "Forêt 4. L'arbre abattu écrase les Mario")),
    "04-ambiances": ("variantes/ambiances", "4. La forêt : quatre ambiances de plus", ("4E. Des feuillages au-dessus de tout", "4F. Des taches de soleil, qui bougent", "4G. Des feuilles mortes, qui se soulèvent", "4H. La nuit, et ses lucioles")),
    "04a-fougeres": ("effets/fougeres", "4a. Les fougères", ("À pied : il s'y cache, les Mario le cherchent", "En boule : elle les couche, elles se relèvent", "Au feu : tout le fourré brûle", "Les Mario : eux aussi, on ne les voit plus")),
    "04b-tuyaux": ("effets/tuyaux", "4b. Le tuyau", ("À pied : il y entre, et ressort par l'autre", "En boule : elle aussi", "Au feu : rien, il arrête le feu", "Les Mario : ils le contournent")),
    "05-prairie": ("prairie", "5. La prairie que tu as choisie, en grand"),
    # ce qu'il a déjà vu, au choix ou choisi
    "01-marecage": ("marais", "1A, en grand"),
    "01b-joncs": ("joncs", "1b. Les joncs", ("À pied : il passe au travers", "En boule : elle passe au travers", "Au feu : ils brûlent", "Les Mario : ils passent au travers")),
    "01c-arbres": ("arbre", "1c. Les arbres : arbre mort, palmier, sapin, grand arbre", ("À pied : il le contourne", "En boule : elle le casse", "Au feu : il brûle, et l'on passe", "Les Mario : ils le contournent")),
    "02-desert": ("desert", "2. Le désert et son oasis"),
    "02a-cactus": ("cactus", "2a. Le cactus", ("À pied : il s'y pique, un point de vie", "En boule : elle le casse", "Au feu : il brûle, et l'on passe", "Les Mario : ils s'y piquent, et disparaissent")),
    "03a-glace": ("glace", "3a. La glace", ("À pied : il tourne, et dérape", "En boule : elle dérape plus loin", "Au feu : rien, elle ne fond pas", "Les Mario : ils dérapent aussi")),
    "04-aspects": ("variantes/aspectsForet", "4. La forêt : quatre aspects", ("4A. Sombre", "4B. En automne", "4C. Claire, le soleil entre les branches", "4D. La nuit, éclairée autour de Bowser")),
    "04-cachette": ("effets/cachette", "4. Derrière un arbre : quatre règles possibles", ("Cachette 1. L'arbre cache qui est derrière", "Cachette 2. Il devient transparent", "Cachette 3. On voit leur silhouette", "Cachette 4. Les Mario y perdent Bowser de vue")),
    "04-foret": ("foret", "4A, en grand"),
    "05a-rocher": ("rocher", "5a. Le rocher", ("À pied : il le contourne", "En boule : elle le contourne", "Au feu : rien, il arrête le feu", "Les Mario : ils le contournent")),
    "06-lande": ("variantes/lande", "6. La lande hantée"),
    "06a-tombe": ("effets/tombe", "6a. La tombe", ("À pied : il la contourne", "En boule : elle la brise", "Au feu : rien, elle arrête le feu", "Les Mario : ils la contournent")),
    "arbres-boule": ("effets/boule", "Les arbres et la boule à pics : quatre règles possibles", ("Boule 1. Elle le casse", "Boule 2. Elle rebondit dessus", "Boule 3. Elle passe au travers, il tremble", "Boule 4. Il tombe, il en reste une souche")),
    "arbres-feu": ("effets/feu", "Les arbres et le feu : quatre règles possibles", ("Feu 1. Il brûle, et l'on passe", "Feu 2. Il en reste un tronc, qui bloque", "Feu 3. Le feu passe aux arbres voisins", "Feu 4. Il ne brûle pas")),
    "07-passage": ("passage", "7. D'un biome à l'autre : la prairie, le désert, la neige"),
    "08-debuts": ("debuts", "8. Deux débuts de rivière : A, une source sous un rocher ; B, un petit lac"),
    "09-fin-lac": ("finlac", "9. Une fin : elle s'élargit dans un lac"),
    "10-fin-marecage": ("finmarais", "10. Une fin : elle se perd dans un marécage"),
    "11-fin-gouffre": ("fingouffre", "11. Une fin : elle tombe dans un gouffre"),
}
CASE, TITRE = 497, 30   # px : la largeur d'une case et la place de son titre, comme dans scenes.js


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
    "01-melanges": "Mon avis : **1F**, qui garde les deux, et où l'on sent qu'on s'enfonce. **1E** est la plus simple à semer partout. 1G est la plus vivante, mais la plus lourde à calculer, l'eau changeant de forme. En 1H, on nage comme dans les lacs.",
    "01-entre-deux": "Chaque sol a sa vitesse : la mousse, l'eau, un peu plus lente, et la vase, deux fois plus lente.",
    "01-lisiere": "L'eau s'éclaircit et la mousse verdit à mesure qu'on avance.",
    "01-boue": "La règle est la tienne, deux fois moins vite pour tous. Dans les quatre, on s'enfonce aussi plus qu'avant. Tu peux en garder plusieurs ; mon avis : **les quatre**, comme ci-dessous.",
    "01a-vase": "Une fois sorti, la boue sèche et tombe en cinq secondes, et ses pas marquent l'herbe.",
    "02-cactus": "Plus de « -1 » : la seule chose que le jeu montre est la petite barre verte sous Bowser, elle est donc là. Mon avis : **B**, la plus lisible ; **D** est la plus drôle.",
    "03-neige": "Le ciel se couvre un peu, la neige vient, épaissit, puis s'arrête. Dans le jeu, chaque état durerait bien plus longtemps.",
    "03-neiges": "Plus il neige, plus vite les traces de pas se comblent. Mon avis : **A** et **B** au hasard, et **C** de temps en temps, comme un événement.",
    "03-demi-tour": "Ta question : oui, on continue dans l'ancienne direction, mais à peine, une demi-seconde. Trait rouge : là où l'on change de touche ; trait bleu : jusqu'où l'on glisse. Mon avis : **B**, où cela se sent, une seconde pour repartir. En boule, trois fois plus rapide, A suffit.",
    "04-idees": "Mon avis : **1** et **3**, qui donnent une raison d'y entrer : se cacher, et se nourrir. La 2 est la plus Mario ; il faudrait placer les tuyaux par deux. La 4 remplacerait « Boule 4 », plus bas.",
    "04-ambiances": "Elles se combinent avec 4A à 4D, plus bas. Mon avis : **4G** ; **4F** est la plus douce. En 4E, les feuillages s'effacent là où l'on passe.",
    "04a-fougeres": "Les Mario s'arrêtent où ils ont perdu Bowser, et cherchent, de la tête.",
    "04b-tuyaux": "Sous terre, il est à l'abri une demi-seconde.",
    "05-prairie": "14C, avec un lac, le rocher (5a), des Mario et la boule. Rien à répondre si elle te va.",
    "01-marecage": "Celui dont partent les quatre mélanges ; 1C est à droite de 1F.",
    "01b-joncs": "Ils ne gênent personne et s'écartent au passage : le seul élément qui ne sert qu'à habiller. On en trouve aussi au bord des rivières.",
    "01c-arbres": "La même règle pour les quatre arbres, un par case. Brûlé ou cassé, il ne revient pas.",
    "04-aspects": "Les anciens 6A à 6D.",
    "04-cachette": "Mon avis : **2**. Avec la 1, on peut perdre Bowser de vue au milieu des Mario.",
    "04-foret": "Le grand arbre (1c), et le ruisseau, qui suit la règle des rivières.",
    "05a-rocher": "Le plus simple : il ne craint rien.",
    "06-lande": "Aucune règle de plus : des tombes (6a) et des arbres morts. Le fantôme est celui du jeu, et pourrait venir plus souvent ici.",
    "06a-tombe": "Comme un arbre, sauf qu'elle ne brûle pas.",
    "arbres-boule": "Mon avis : **1** ou **4**. Avec la 2, la boule se bloquerait souvent en forêt.",
    "arbres-feu": "Mon avis : **1**. La 3 est la plus spectaculaire, mais une forêt entière y passe. Le souffle de feu n'est toujours pas dans le jeu.",
    "07-passage": "Refait avec la prairie, le désert et la neige que tu as choisis. Bowser va ici deux fois plus vite que dans le jeu, et chaque biome est bien plus petit qu'il ne le serait.",
    "08-debuts": "A : l'eau sort d'un rocher creux, qu'on contourne. B : elle sourd au fond d'un petit lac, qui déborde.",
    "09-fin-lac": "Le courant s'éteint peu à peu, et la surface devient calme.",
    "10-fin-marecage": "Elle se divise en trois bras, verdit, et s'arrête dans des mares. Elle ne va qu'avec le marécage (1).",
    "11-fin-gouffre": "Celle dont l'interaction serait la plus lourde : il faudrait décider ce qui arrive à qui tombe. Je l'écarterais, sauf si elle te plaît.",
}
INTRODUCTION = "Cinquième version. La plage, la terre volcanique, le château et les champignons sont partis, et les numéros se suivent de nouveau. Le neuf est en premier ; ce que tu n'as pas commenté est replié, ou plus bas."
# La page, dans l'ordre : le titre d'une partie, ce qu'on y voit, puis ce qui s'y replie, qu'il a déjà vu, et comment on l'appelle
PARTIES = [
    ("1. Le marécage", ["01-melanges", "01-entre-deux", "01-lisiere", "01-boue", "01a-vase"], ["01-marecage", "01b-joncs"], "1A en grand, et les joncs"),
    ("2. Le désert (avant, le 3)", ["02-cactus"], [], ""),
    ("3. La neige (avant, la 4)", ["03-neige", "03-neiges", "03-demi-tour"], [], ""),
    ("4. La forêt (avant, la 6)", ["04-idees", "04a-fougeres", "04b-tuyaux", "04-ambiances"], ["04-aspects", "04-cachette", "04-foret"], "les quatre premiers aspects, derrière un arbre, et la forêt en grand"),
    ("5. La prairie (avant, la 14)", ["05-prairie"], ["05a-rocher"], "le rocher"),
    ("Pas encore commenté : les arbres, dans tous les biomes", ["arbres-boule", "arbres-feu"], ["01c-arbres"], "les quatre arbres"),
    ("Pas encore commenté : le passage et les rivières", ["07-passage", "08-debuts", "09-fin-lac", "10-fin-marecage", "11-fin-gouffre"], [], ""),
    ("6. La lande hantée (avant, la 17) : gardée, à revoir plus tard", [], ["06-lande", "06a-tombe"], "la lande, et la tombe"),
]
FIN = """## Déjà choisi

Ces aperçus restent, hors de la page : [le désert 3A](02-desert.gif), [le cactus](02a-cactus.gif), [la glace](03a-glace.gif).

## À toi de choisir

1. **Le marécage** : 1E à 1H, un ou plusieurs ; et la boue, A à D, une ou plusieurs.
2. **Le cactus** : A à D.
3. **La neige** : A à D, une ou plusieurs ; la glace, A, B ou C.
4. **La forêt** : des idées, 1 à 4 ; une ambiance, 4A à 4H ; la cachette, 1 à 4.
5. Et, quand tu voudras : **les arbres** (boule 1 à 4, feu 1 à 4), **le passage** (7), et **les rivières** : un début (8A ou 8B), une ou plusieurs fins (9 à 11), ou bien **12, elle ne finit jamais**.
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
