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
    # les variantes : l'aspect de chaque biome (variantes.js), puis ce qu'un même geste y ferait (effets.js)
    "01-aspects": ("variantes/aspectsMarais", "1. Le marécage : quatre aspects", ("1A. Vert et brun, celui que tu as vu", "1B. Gris, sous la brume", "1C. La mangrove : de l'eau partout, on y a pied", "1D. La tourbière, en automne")),
    "01-vase": ("effets/vase", "1. La vase : quatre règles possibles", ("Vase 1. Deux fois moins vite, pour tous", "Vase 2. On s'y enfonce, de plus en plus lent", "Vase 3. Elle colle : lent encore 2,5 s après", "Vase 4. Elle ne retient que les Mario")),
    "02-aspects": ("variantes/aspectsPlage", "2. La plage : quatre aspects", ("2A. Sable doré, celle que tu as vue", "2B. Le lagon : sable blanc, eau turquoise", "2C. La côte rocheuse, et une mer froide", "2D. Au soleil couchant")),
    "02-vagues": ("effets/vague", "2. Les vagues : quatre règles possibles", ("Vague 1. Un décor : elle ne pousse personne", "Vague 2. Elle pousse vers le sable en montant", "Vague 3. Elle tire vers le large en repartant", "Vague 4. Elle emporte les Mario, pas Bowser")),
    "03-aspects": ("variantes/aspectsDesert", "3. Le désert : quatre aspects", ("3A. Sable orange, celui que tu as vu", "3B. Le désert de sel", "3C. Le canyon rouge", "3D. La nuit")),
    "03-cactus": ("effets/cactus", "3. Le cactus : quatre règles possibles", ("Cactus 1. Il pique Bowser : un point de vie", "Cactus 2. Il ne pique personne", "Cactus 3. Il pique aussi les Mario", "Cactus 4. Sa fleur rend un point, une fois")),
    "04-aspects": ("variantes/aspectsNeige", "4. La neige : quatre aspects", ("4A. De jour, celle que tu as vue", "4B. La nuit polaire, et son aurore", "4C. La banquise", "4D. Il neige")),
    "04-glace": ("effets/glace", "4. La glace : quatre règles possibles", ("Glace 1. On dérape en tournant", "Glace 2. On file tout droit jusqu'au bord", "Glace 3. On va plus vite, sans déraper", "Glace 4. Seuls les Mario dérapent")),
    "05-aspects": ("variantes/aspectsVolcan", "5. La terre volcanique : quatre aspects", ("5A. Violette, celle que tu as vue", "5B. Noire, la lave sous une croûte", "5C. Grise, sous une pluie de cendres", "5D. Le soufre, et une rivière d'acide")),
    "05-lave": ("effets/lave", "5. La lave : quatre règles possibles", ("Lave 1. Un point par seconde, mortelle aux Mario", "Lave 2. Personne n'y entre", "Lave 3. On en bondit, un point en moins", "Lave 4. Rien pour Bowser, mortelle aux Mario")),
    "06-aspects": ("variantes/aspectsForet", "6. La forêt : quatre aspects", ("6A. Sombre, celle que tu as vue", "6B. En automne", "6C. Claire, le soleil entre les branches", "6D. La nuit, éclairée autour de Bowser")),
    "06-cachette": ("effets/cachette", "6. Derrière un arbre : quatre règles possibles", ("Cachette 1. L'arbre cache qui est derrière", "Cachette 2. Il devient transparent", "Cachette 3. On voit leur silhouette", "Cachette 4. Les Mario y perdent Bowser de vue")),
    "arbres-boule": ("effets/boule", "Les arbres et la boule à pics : quatre règles possibles", ("Boule 1. Elle le casse", "Boule 2. Elle rebondit dessus", "Boule 3. Elle passe au travers, il tremble", "Boule 4. Il tombe, il en reste une souche")),
    "arbres-feu": ("effets/feu", "Les arbres et le feu : quatre règles possibles", ("Feu 1. Il brûle, et l'on passe", "Feu 2. Il en reste un tronc, qui bloque", "Feu 3. Le feu passe aux arbres voisins", "Feu 4. Il ne brûle pas")),
    "14c-prairies": ("variantes/prairies", "14. La prairie : quatre sols de plus", ("14C. Fleurie", "14D. En damier, comme chez Mario", "14E. Le vent dans l'herbe", "14F. Avec des sentiers")),
    "15-chateau": ("variantes/chateau", "15. Le château de Bowser"),
    "16-champignons": ("variantes/champignons", "16. Les champignons géants"),
    "16a-rebond": ("effets/rebond", "16a. Le champignon géant", ("À pied : il renvoie Bowser", "En boule : il la renvoie aussi", "Au feu : il brûle, et l'on passe", "Les Mario : il les renvoie aussi")),
    "17-lande": ("variantes/lande", "17. La lande hantée"),
    "17a-pierres": ("effets/pierres", "15a et 17a. La colonne et la tombe", ("La colonne, à pied : tous la contournent", "La colonne, en boule : elle la brise", "La tombe, à pied : tous la contournent", "La tombe, en boule : elle la brise")),
    # la version d'avant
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
    "01-aspects": "Mon avis : **1B**. Il se confond le moins avec la prairie et la forêt, vertes toutes les deux.",
    "01-vase": "Mon avis : **1**, la plus facile à comprendre. La 4 fait de la vase un refuge ; la 2 peut agacer, on finit au tiers de sa vitesse.",
    "02-aspects": "Mon avis : **2B**. Le sable de 2A ressemble à celui du désert.",
    "02-vagues": "Mon avis : **1**. La mer a déjà la règle de l'eau, où l'on nage. Si tu veux des vagues qui comptent, la 4 : le bord de mer devient une arme.",
    "03-aspects": "Mon avis : **3C**, qui se distingue le mieux de la plage.",
    "03-cactus": "Mon avis : **3**, la même règle pour tout le monde. Les Mario vont droit vers toi : tu peux les attirer dessus.",
    "04-aspects": "Mon avis : **4B**. En 4D, les flocons ne sont que dessinés par-dessus : on peut les garder pour n'importe quel aspect.",
    "04-glace": "Mon avis : **1**. Avec la 2, entouré de Mario, on ne pourrait plus rien faire avant le bord.",
    "05-aspects": "Mon avis : **5A** ou **5C**, où la lave se voit le mieux ; celle de 5B est belle, mais moins claire comme danger.",
    "05-lave": "Mon avis : **3**, comme dans les jeux de Mario. Avec la 2 ou la 4, il suffit de se mettre du bon côté de la lave pour que les Mario ne t'atteignent plus.",
    "06-aspects": "Mon avis : **6B**. La nuit de 6D peut aller avec n'importe quel biome.",
    "06-cachette": "Mon avis : **2**. Avec la 1, on peut perdre Bowser de vue au milieu des Mario. La 4 ajoute une vraie façon de leur échapper ; elle peut s'ajouter à la 2.",
    "arbres-boule": "Mon avis : **1** ou **4**. Avec la 2, la boule se bloquerait souvent en forêt.",
    "arbres-feu": "Mon avis : **1**. La 3 est la plus spectaculaire, mais une forêt entière y passe. Le souffle de feu n'est toujours pas dans le jeu.",
    "14c-prairies": "Aucun ne reprend l'image d'aujourd'hui. Mon avis : **14C**, la plus calme, ou **14D**, la plus proche de Mario.",
    "15-chateau": "Mon préféré des trois : c'est chez lui, et il n'ajoute aucune règle. Des colonnes (15a) et de la lave, la même qu'en 5.",
    "16-champignons": "Une seule règle de plus, le rebond (16a), et aucun autre élément.",
    "16a-rebond": "On est renvoyé d'où l'on vient, un peu de côté, si bien qu'on finit par passer.",
    "17-lande": "Aucune règle de plus : des tombes (17a) et des arbres morts. Le fantôme est celui du jeu, et pourrait venir plus souvent ici.",
    "17a-pierres": "Comme un arbre, sauf qu'elles ne brûlent pas.",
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
INTRODUCTION = "Quatrième version : des variantes. Rien n'est dans le jeu. Chaque biome a deux aperçus de quatre cases : son **aspect**, de A à D, et une **règle**, de 1 à 4. La case A ou 1 est ce que tu avais vu. Tu peux mélanger, par exemple « 1B, vase 4 »."
# La page, dans l'ordre : le titre d'une partie, ce qu'on y voit, puis ce qui s'y replie, de la version d'avant, et comment on l'appelle
PARTIES = [
    ("1. Le marécage", ["01-aspects", "01-vase"], ["01-marecage", "01a-vase", "01b-joncs"], "le marécage en grand, la vase et les joncs"),
    ("2. La plage et la mer", ["02-aspects", "02-vagues"], ["02-plage"], "la plage en grand"),
    ("3. Le désert", ["03-aspects", "03-cactus"], ["03-desert", "03a-cactus"], "le désert en grand, et le cactus"),
    ("4. La neige", ["04-aspects", "04-glace"], ["04-neige", "04a-glace"], "la neige en grand, et la glace"),
    ("5. La terre volcanique", ["05-aspects", "05-lave"], ["05-volcan", "05a-lave", "05b-rocher"], "la terre volcanique en grand, la lave et le rocher"),
    ("6. La forêt", ["06-aspects", "06-cachette"], ["06-foret"], "la forêt en grand"),
    ("Les arbres, dans tous les biomes", ["arbres-boule", "arbres-feu"], ["01c-arbres"], "les quatre arbres"),
    ("La prairie", ["14c-prairies"], ["14a-prairie-daujourdhui", "14b-prairie-calme"], "14A, le sol d'aujourd'hui, et 14B, le plus calme"),
    ("Trois biomes de plus", ["15-chateau", "16-champignons", "16a-rebond", "17-lande", "17a-pierres"], [], ""),
    ("Le passage et les rivières, inchangés", ["07-passage", "08-debuts", "09-fin-lac", "10-fin-mer", "11-fin-marecage", "12-fin-gouffre"], [], ""),
]
QUESTIONS = """## Est-ce facile, et est-ce lourd ?

Oui, c'est facile. Aujourd'hui, un Mario avance tout droit vers Bowser. Il continuera : seulement, s'il touche un obstacle, il glisse le long, du côté où il allait déjà. Il ne cherche aucun chemin. Pour une zone (vase, glace, lave), on regarde le sol sous ses pieds, et sa vitesse change.

%(cout)s

Une limite : des obstacles collés les uns aux autres peuvent coincer un Mario. On les espacera donc, d'au moins 90 px de pied à pied. Sur 800 trajets simulés ainsi, aucun ne s'est coincé.

## À toi de choisir

1. **Par biome** : un aspect et une règle, par exemple « 1B, vase 1 ». Tu peux aussi dire ce qui ne va dans aucun.
2. **Les arbres** : boule 1 à 4, feu 1 à 4.
3. **La prairie** : 14A à 14F.
4. **Les biomes de plus** : 15, 16, 17, ou aucun.
5. **Le passage** (7) et **les rivières** : un début (8A ou 8B), une ou plusieurs fins (9 à 12), ou bien **13, elle ne finit jamais**.
"""
COUT = "Le calcul, pour 70 Mario et 30 obstacles, prend au plus %s ms par image du jeu, processeur ralenti quatre fois, à peu près un téléphone ; une image en dure 16. Les zones seules en prennent au moins cinq fois moins."


def cout():
    """Ce que coûtent les règles à chaque image du jeu, ms, mesuré par mesurer.mjs."""
    ms = float(subprocess.run(["node", os.path.join(ICI, "mesurer.mjs"), "4", "regles"], check=True, capture_output=True, text=True).stdout.split()[1])
    return COUT % f"{max(0.4, np.ceil(ms * 10) / 10):.1f}".replace(".", ",")


def ecrire_page(sortie):
    """README.md : une introduction courte, un long texte avant les images les ferait clignoter dans l'application GitHub (F-0009), puis chaque partie, ses aperçus et leur note, la version d'avant repliée dessous (C-0025), ce que les règles coûtent, et les choix."""
    montrer = lambda nom, titre: f"{titre}![{APERCUS[nom][1]}]({nom}.gif)\n\n{NOTES[nom]}\n\n"
    with open(os.path.join(sortie, "README.md"), "w") as f:
        f.write(f"# Les biomes, et les bouts d'une rivière\n\n{INTRODUCTION}\n\n")
        for titre, neufs, anciens, quoi in PARTIES:
            f.write(f"## {titre}\n\n")
            for nom in neufs:
                f.write(montrer(nom, "" if titre[0] in "123456" or titre == "La prairie" else f"### {APERCUS[nom][1]}\n\n"))
            if anciens:
                f.write(f"<details><summary>Ce que tu avais déjà vu : {quoi}</summary>\n\n" + "".join(montrer(nom, f"**{APERCUS[nom][1]}**\n\n") for nom in anciens) + "</details>\n\n")
        f.write(QUESTIONS % {"cout": cout()})


if __name__ == "__main__":
    sortie, debuts = sys.argv[1], tuple(sys.argv[2:]) or ("",)
    os.makedirs(sortie, exist_ok=True)
    with ProcessPoolExecutor(3) as p:   # chaque tournage prend déjà deux processus
        for fait in [p.submit(dessiner, os.path.join(sortie, f"{nom}.gif"), *apercu) for nom, apercu in APERCUS.items() if nom.startswith(debuts)]:
            fait.result()
    ecrire_page(sortie)
