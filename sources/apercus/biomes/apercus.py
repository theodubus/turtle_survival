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
    "01-promenade-1": ("variantes/promenade1", "1. Le mélange 1, à la taille et à la vitesse du jeu : dans l'eau"),
    "01-promenade-2": ("variantes/promenade2", "1. La suite : de l'eau à la terre"),
    "01a-vase": ("vase", "1a. La vase, où la boule roule sans à-coups", ("À pied : ses pas restent, ses jambes sont sales", "En boule : elle roule, et laisse une ornière", "En boule, en tournant", "Les Mario : la même chose qu'à pied")),
    "02-fins": ("effets/fins", "2. Le Mario piqué, allongé, puis sa fin : deux façons", ("Fin 1. Il clignote", "Fin 2. Le nuage d'avant", "Fin 1, trois fois plus près", "Fin 2, trois fois plus près")),
    "02-sables": ("effets/sables", "2. Des sables mouvants, dans le désert", ("Sables 1. Il s'enfonce, surtout s'il s'arrête", "Sables 2. Un tourbillon tire vers son milieu", "Sables 1, en boule : elle passe", "Sables 1, les Mario : ils y disparaissent")),
    "04-rebonds": ("effets/rebonds", "4. La boule contre un arbre : deux reculs, et leur trace", ("Recul 1, de côté : elle bute, deux fois", "Recul 2, de côté : elle dévie, comme une bille", "Recul 1, de face : 30 px en arrière", "Recul 2, de face : 75 px en arrière")),
    "04-fougeres": ("effets/fougeres", "4. Les fougères : quatre autres idées", ("Fougère 1. Elle freine les Mario, pas lui", "Fougère 2. Un Toad s'y cache, ou un Mario", "Fougère 3. Ses spores étourdissent les Mario", "Fougère 4. Il s'y cache 2 s, puis elle mord")),
    "04-tuyau": ("effets/tuyau", "4. Le tuyau 2 : il rentre dans le sol, puis revient", ("À pied : il le prend, et le reprend au retour", "En boule : pareil")),
    "04-tuyau-decor": ("effets/decosDuTuyau", "4. Le tuyau redessiné, deux fois plus grand : quatre décors", ("Décor 1. Rien", "Décor 2. De l'herbe au pied", "Décor 3. Du lierre", "Décor 4. Des champignons")),
    # ce qu'il a déjà vu, au choix ou choisi
    "03-neige": ("variantes/neigeParfois", "3. La neige : parfois il neige, parfois non"),
    "03-neiges": ("variantes/neiges", "3. Quatre neiges", ("Neige A. Douce : de gros flocons, lents", "Neige B. Drue : beaucoup de petits flocons", "Neige C. Le blizzard", "Neige D. Le vent, qui la soulève du sol")),
    "04-ambiances": ("variantes/ambiances", "4. La forêt : quatre ambiances de plus", ("4E. Des feuillages au-dessus de tout", "4F. Des taches de soleil, qui bougent", "4G. Des feuilles mortes, qui se soulèvent", "4H. La nuit, et ses lucioles")),
    "05-prairie": ("prairie", "5. La prairie que tu as choisie, en grand"),
    "01-marecage": ("marais", "1A, en grand"),
    "01b-joncs": ("joncs", "1b. Les joncs", ("À pied : il passe au travers", "En boule : elle passe au travers", "Au feu : ils brûlent", "Les Mario : ils passent au travers")),
    "01c-arbres": ("arbre", "1c. Les arbres : arbre mort, palmier, sapin, grand arbre", ("À pied : il le contourne", "En boule : elle rebondit", "Au feu : il brûle, et l'on passe", "Les Mario : ils le contournent")),
    "02-desert": ("desert", "2. Le désert et son oasis"),
    "04-surprises": ("effets/surprises", "4. Ce qui tombe d'un arbre, quand la boule y bute", ("Un Toad", "L'étoile", "Le fantôme", "Le plus souvent : rien")),
    "02a-cactus": ("effets/cactus", "2a. Le cactus", ("À pied : il s'y pique, un point de vie", "En boule : elle le casse", "Au feu : il brûle, et l'on passe", "Les Mario : ils s'y piquent, et disparaissent")),
    "03a-glace": ("effets/glace", "3a. La glace", ("À pied : au demi-tour, il glisse de 55 px", "En boule : de 50 px", "Au feu : rien, elle ne fond pas", "Les Mario : ils dérapent aussi")),
    "04-aspects": ("variantes/aspectsForet", "4. La forêt : quatre aspects", ("4A. Sombre", "4B. En automne", "4C. Claire, le soleil entre les branches", "4D. La nuit, éclairée autour de Bowser")),
    "04-cachette": ("effets/cachette", "4. Derrière un arbre : quatre règles possibles", ("Cachette 1. L'arbre cache qui est derrière", "Cachette 2. Il devient transparent", "Cachette 3. On voit leur silhouette", "Cachette 4. Les Mario y perdent Bowser de vue")),
    "04-foret": ("foret", "4A, en grand"),
    "05a-rocher": ("rocher", "5a. Le rocher", ("À pied : il le contourne", "En boule : elle le contourne", "Au feu : rien, il arrête le feu", "Les Mario : ils le contournent")),
    "06-lande": ("variantes/lande", "6. La lande hantée"),
    "06a-tombe": ("effets/tombe", "6a. La tombe", ("À pied : il la contourne", "En boule : elle la brise", "Au feu : rien, elle arrête le feu", "Les Mario : ils la contournent")),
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
    "01-promenade-1": "Oui, l'aperçu d'avant était accéléré, deux fois et demie, pour qu'un tour tienne dans un GIF. Ici, rien ne l'est.",
    "01-promenade-2": "Elle reprend où la première finit. Le passage (7), plus bas, était accéléré aussi : il ne l'est plus.",
    "01a-vase": "Tu avais raison, c'était un défaut du roulement. Dans la vase, chaque pose de la boule restait affichée deux images de suite, et elle s'enfonçait d'un coup au bord. Elle tourne maintenant juste de ce qu'elle avance, et s'enfonce peu à peu.",
    "02-fins": "Allongé vers le haut ou le bas, il a maintenant ses jambes entières et ses semelles : rien n'est plus raccourci. Mon avis : **1**, le nuage blanc se voit moins bien sur la neige.",
    "02-sables": "Ta question : oui, le désert. Il n'avait que le cactus, alors que les autres biomes ont un sol à eux ; et dans le marécage, la vase fait déjà ce travail. **1** : jusqu'au cou, il perd un point par seconde ; en marchant tout droit, il s'en sort. **2** : au milieu, il est avalé, perd un point et ressort plus loin ; au bord, on passe. Mon avis : **1**, un piège où attirer les Mario.",
    "04-rebonds": "Tu avais raison, ils se ressemblaient trop : je les ai écartés. Pointillés jaunes, son chemin ; orange, son recul ; croix, le choc. **1** la repousse loin du tronc et la freine. **2** (le 3 d'avant) la renvoie de biais, plus loin, et elle garde son élan. Mon avis : **2** en pleine course, **1** si tu veux une forêt où la boule est plus difficile.",
    "04-fougeres": "Plus moyen de s'y cacher sans fin. **1** : il n'y est plus caché, mais les Mario y vont trois fois moins vite. **2** : ce sont elles qui cachent quelque chose, et la touffe remue. **3** : elles ne servent qu'une fois, puis refont leurs spores, en vingt secondes dans le jeu. **4** : une plante piranha y vit. Mon avis : **1**, la plus simple ; **4** garde la cachette que tu aimais.",
    "04-tuyau": "Il revenait bien, mais à la toute fin du GIF, une seconde et demie : on ne le voyait pas. Ici, il revient au bout de quatre secondes, vingt dans le jeu ; la terre tremble juste avant.",
    "04-tuyau-decor": "Les boules de mousse sont parties ; le tuyau a des reflets, un rebord épais et un vrai fond. Mon avis : **3** dans la forêt ; **1** irait partout.",
    "01-marecage": "L'aspect que tu aimes, d'où part tout le reste.",
    "01b-joncs": "Ils ne gênent personne et s'écartent au passage : le seul élément qui ne sert qu'à habiller. On en trouve aussi au bord des rivières.",
    "01c-arbres": "La même règle pour les quatre arbres. Le feu 1, que tu as choisi, attendra le souffle de feu ; tu reverras alors à quoi ressemble ce qui brûle.",
    "03-neige": "Le ciel se couvre un peu, la neige vient, épaissit, puis s'arrête. Ta question : ce n'est pas lourd. Sur un ordinateur, ces 420 flocons prennent 1 ms sur les 17 d'une image du jeu, moins que le sol ; sur un téléphone simulé, 6 ms, et 3 si on les prépare d'avance.",
    "03-neiges": "Mon avis : **A** et **B** au hasard, et **C** de temps en temps, comme un événement.",
    "04-ambiances": "Mon avis : **4G** ; **4F** est la plus douce. En 4E, les feuillages s'effacent là où l'on passe.",
    "04-aspects": "Les quatre premiers.",
    "04-cachette": "Mon avis : **2**. Avec la 1, on peut perdre Bowser de vue au milieu des Mario.",
    "04-foret": "Le grand arbre (1c), et le ruisseau, qui suit la règle des rivières.",
    "05a-rocher": "Le plus simple : il ne craint rien.",
    "06-lande": "Aucune règle de plus : des tombes (6a) et des arbres morts. Le fantôme est celui du jeu, et pourrait venir plus souvent ici.",
    "06a-tombe": "Comme un arbre, sauf qu'elle ne brûle pas.",
    "07-passage": "À la vitesse du jeu ; chaque biome est bien plus petit qu'il ne le serait.",
    "08-debuts": "A : l'eau sort d'un rocher creux, qu'on contourne. B : elle sourd au fond d'un petit lac, qui déborde.",
    "09-fin-lac": "Le courant s'éteint peu à peu, et la surface devient calme.",
    "10-fin-marecage": "Elle se divise en trois bras, verdit, et s'arrête dans des mares. Elle ne va qu'avec le marécage (1).",
    "11-fin-gouffre": "Celle dont l'interaction serait la plus lourde : il faudrait décider ce qui arrive à qui tombe. Je l'écarterais, sauf si elle te plaît.",
}
INTRODUCTION = "Septième version. En premier, ce que tu m'as demandé de refaire, et des sables mouvants."
# La page, dans l'ordre : le titre d'une partie, ce qu'on y voit, puis ce qui s'y replie, qu'il a déjà vu, et comment on l'appelle
PARTIES = [
    ("1. Le marécage", ["01-promenade-1", "01-promenade-2", "01a-vase"], ["01-marecage", "01b-joncs"], "1A en grand, et les joncs"),
    ("2. Le désert", ["02-fins", "02-sables"], [], ""),
    ("4. La forêt", ["04-rebonds", "04-fougeres", "04-tuyau", "04-tuyau-decor"], ["01c-arbres"], "les arbres, à pied, en boule, au feu et avec les Mario"),
    ("Pour plus tard : la neige (3), et l'allure de la forêt (4)", [], ["03-neige", "03-neiges", "04-ambiances", "04-aspects", "04-cachette", "04-foret"], "les neiges, les ambiances et les aspects de la forêt, derrière un arbre"),
    ("Pas encore commenté : le rocher, le passage et les rivières", ["05a-rocher", "07-passage", "08-debuts", "09-fin-lac", "10-fin-marecage", "11-fin-gouffre"], [], ""),
    ("6. La lande hantée : gardée, à revoir plus tard", [], ["06-lande", "06a-tombe"], "la lande, et la tombe"),
]
FIN = """## Déjà choisi

Ces aperçus restent, hors de la page : [le désert 3A](02-desert.gif), [le cactus, avec la piqûre 2](02a-cactus.gif), [la glace, avec le demi-tour C](03a-glace.gif), [ce qui tombe d'un arbre](04-surprises.gif), [la prairie](05-prairie.gif). Et le mélange 1, les traces 2, le tuyau 2 et le feu 1.

## À toi de choisir

1. **Le désert** : la fin des Mario, 1 ou 2 ; les sables mouvants, 1, 2 ou aucun.
2. **La forêt** : le recul de la boule, 1 ou 2 ; les fougères, 1 à 4 ; le décor du tuyau, 1 à 4.
3. Et, quand tu voudras : **la neige**, **l'allure de la forêt**, **le rocher**, **le passage** (7), et **les rivières** : un début (8A ou 8B), une ou plusieurs fins (9 à 11), ou bien **12, elle ne finit jamais**.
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
