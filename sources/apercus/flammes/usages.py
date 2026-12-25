# Quatre usages proposés à l'humain pour le lance-flammes, le mélange 1 (T-0087, D-0178, B-0046) : les aperçus 18 à 21. Rien n'en est dans le jeu.
# Les flammes et les Bowser qui soufflent sont ceux de variantes.py ; Bowser qui marche ou glisse vient d'assets/bowser, la boule de Dark Bowser de
# l'aperçu 12 de la planche 9. Se lance comme variantes.py :
#   python3 sources/apercus/flammes/usages.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
import json, math, multiprocessing, os
from PIL import Image, ImageDraw
import variantes as V

jeu = V.jeu
PAS, POSE = V.PAS, jeu.POSE / 1000   # secondes par image du GIF, et par pose
BOWSER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "assets", "bowser")
LARGEUR = 345      # px : la scène où un Bowser se déplace
APERCUS = {
    "18-usage-fin-du-souffle": "La fin du souffle : à bout, le jet nourri finit en lance-flammes et en fumée",
    "19-usage-carapace-fusee": "La carapace-fusée : le feu le pousse, la fumée reste derrière",
    "20-usage-geyser": "Le geyser de feu : la fumée dit que le jet finit, et qu'on peut passer",
    "21-usage-grand-souffle": "Le grand souffle de Dark Bowser : il aspire, puis crache plus fort",
}

# --- 18 : le jet nourri, puis le lance-flammes ------------------------------------------------------------------------
A_BOUT = 0.5       # s : combien de temps dure la fin


def a_bout(qui, s):
    """Un Bowser vers la droite, qui crache le 5, puis le 1 pour finir, la gueule toujours grande ouverte. Les boules les plus vieilles derrière."""
    a, b = jeu.SOUFFLE
    debut, fin = a * POSE, (a + (b - a) * jeu.TENU) * POSE
    s = jeu.tenir(s, jeu.SOUFFLE, jeu.TENU)
    total = math.ceil(len(s) * POSE / PAS)
    images = [[] for _ in range(total)]
    for n, quand in ((5, (debut, fin - A_BOUT)), (1, (fin - A_BOUT, fin))):
        r = {**V.REGLAGE, **V.melange(n, qui)}
        for i, boules in enumerate(V.jet(r, jeu.GUEULE["d"], jeu.AXES["d"], *quand, total, f"{qui} {n}")):
            images[i] += [(u * r["portee"] / r["vitesse"], b) for u, b in boules]
    return [[s[min(int(i * PAS / POSE + 1e-9), len(s) - 1)]] + [b for _, b in sorted(f, key=lambda b: -b[0])] for i, f in enumerate(images)]


# --- 19 : la carapace-fusée ------------------------------------------------------------------------------------------
# Le jet part vers l'arrière de là où il est, et n'y suit plus la carapace : deux fois moins loin que dans une gueule, sinon il la quitterait
FUSEE = {"portee": 70, "vitesse": 130, "ecart": 0.25}
DEPART, ELAN, CROISIERE, VITE = 115, 0.45, 0.45, 190   # px ; secondes ; px par seconde
ROULE = 235        # px par seconde : la boule de Dark Bowser, qui traverse toute la scène
RENTRE, SORT = 3, 33   # les poses de « carapace » : la première qu'on montre, et celle où il commence à en ressortir


def poses(nom, serie):
    """Les poses d'une série d'assets/bowser qui n'est pas un miroir : [(image, (x, y))], toutes de 80 ms."""
    with open(os.path.join(BOWSER, "animations.json")) as f:
        table = json.load(f)
    feuille = Image.open(os.path.join(BOWSER, "images.png")).convert("RGBA")
    sortie = []
    for image, x, y, ms, *retournee in table["animations"][nom]["series"][serie]["poses"]:
        assert ms == jeu.POSE, f"{nom} {serie}"
        u, v, l, h = table["images"][image]
        im = feuille.crop((u, v, u + l, v + h))
        sortie.append((im.transpose(Image.FLIP_LEFT_RIGHT) if retournee else im, (x, y)))
    return sortie


def pousser(s):
    """Il rentre dans sa carapace, le feu le pousse, il finit sur son élan et ressort."""
    glisse = (10 - RENTRE) * POSE                      # quand il est rentré
    freine = glisse + ELAN + CROISIERE
    arret = freine + ELAN
    tourne = s[13:16]                                  # la carapace, qui tourne

    def ou(t):
        """Où il est, en px, à t secondes : il accélère, file, puis ralentit."""
        t = min(max(0, t - glisse), arret - glisse)
        d = VITE * (min(t, ELAN) ** 2 / (2 * ELAN) + max(0, min(t - ELAN, CROISIERE)))
        r = max(0, t - ELAN - CROISIERE)
        return DEPART + d + VITE * (r - r * r / (2 * ELAN))

    fin = arret + (len(s) - SORT) * POSE
    total = math.ceil(fin / PAS)
    feu = V.jet({**V.REGLAGE, **V.melange(1, "bowser"), **FUSEE}, lambda t: (ou(t) - 24, -17), jeu.AXES["g"], glisse, freine, total, "fusée")
    images = []
    for i in range(total):
        t = i * PAS
        k = int(t / POSE + 1e-9)
        im, (x, y) = s[RENTRE + k] if t < glisse else tourne[k % 3] if t < arret else s[min(SORT + int((t - arret) / POSE + 1e-9), len(s) - 1)]
        images.append([b for _, b in feu[i]] + [(im, (ou(t) + x, y))])
    return images


def rouler(s, total):
    """Dark Bowser en boule à pics, qui traverse, le feu derrière lui."""
    ou = lambda t: -45 + ROULE * t
    feu = V.jet({**V.REGLAGE, **V.melange(1, "dark"), **FUSEE}, lambda t: (ou(t) - 24, -28), jeu.AXES["g"], 0, (LARGEUR + 90) / ROULE, total, "fusée dark")
    return [[b for _, b in feu[i]] + [(im, (ou(i * PAS) - im.width / 2, -im.height))] for i in range(total) for im in [s[int(i * PAS / POSE + 1e-9) % len(s)]]]


# --- 20 : les geysers -------------------------------------------------------------------------------------------------
TROUS = (90, 180, 270)      # px
MARCHE = 90                 # px par seconde
CRACHE, REPOS = 0.75, 1.5   # secondes : il crache, puis se tait ; il se tait 0,75 s avant que Bowser arrive


def geysers(s):
    """Trois trous dans le sol, qui crachent l'un après l'autre ; Bowser passe pendant que chacun se tait."""
    trou = Image.new("RGBA", (34, 13))
    ImageDraw.Draw(trou).ellipse((0, 0, 33, 12), fill=(150, 132, 108, 255))
    ImageDraw.Draw(trou).ellipse((4, 3, 29, 10), fill=(52, 38, 34, 255))
    ou = lambda t: -40 + MARCHE * t
    total = math.ceil((LARGEUR + 80) / MARCHE / PAS)
    r = {**V.REGLAGE, **V.melange(1, "bowser")}
    images = [[(trou, (x - 17, -6)) for x in TROUS] for _ in range(total)]
    for x in TROUS:
        passe, tour = (x + 40) / MARCHE, CRACHE + REPOS
        debut = passe - 2 * CRACHE - tour * math.ceil((passe - 2 * CRACHE) / tour)
        while debut < total * PAS:
            for i, f in enumerate(V.jet(r, (x, 0), jeu.AXES["h"], debut, debut + CRACHE, total, f"geyser {x} {debut:.2f}")):
                images[i] += [b for _, b in f]
            debut += tour
    for i in range(total):
        im, (x, y) = s[int(i * PAS / POSE + 1e-9) % len(s)]
        images[i].append((im, (ou(i * PAS) + x, y + 5)))
    return images


# --- 21 : le grand souffle --------------------------------------------------------------------------------------------
def grand():
    """Le mélange 1 de Dark Bowser, sa fumée remplacée par les teintes du bout du 5."""
    return {**V.melange(1, "dark"), "etapes": V.melange(5, "dark")["etapes"]}


# --- Les aperçus ------------------------------------------------------------------------------------------------------
def couper(images):
    """Les images d'une scène où l'on entre et d'où l'on sort : ce qui dépasse de ses bords ne se voit pas."""
    sortie = []
    for f in images:
        dedans = []
        for im, (x, y) in f:
            a, b = max(0, -round(x)), min(im.width, LARGEUR - round(x))
            if a < b:
                dedans.append((im.crop((a, 0, b, im.height)), (round(x) + a, y)))
        sortie.append(dedans + [(Image.new("RGBA", (1, 1)), p) for p in ((0, 0), (LARGEUR - 1, 0))])
    return sortie


def matiere(cle):
    """Les frames d'un aperçu, calculées à part : ce sont elles qui prennent du temps."""
    quoi, *reste = cle
    if quoi == "corps":
        return jeu.corps(tuple(reste))
    if quoi == "poses":
        return poses(*reste)
    return [im for im, _ in jeu.rogner(jeu.apercus.sequence([jeu.apercus.T("g19a", 4, 6)], False))]


BESOINS = {"18": [("corps", "bowser", "d"), ("corps", "dark", "d")], "19": [("poses", "carapace", "d"), ("boule",)], "20": [("poses", "marche", "d")],
           "21": [("corps", "dark", "aspire")]}


def dessiner(fichier, matieres):
    n = fichier[:2]
    s = [matieres[cle] for cle in BESOINS[n]]
    if n == "18":
        images = V.empiler([("Bowser", a_bout("bowser", s[0])), ("Dark Bowser", a_bout("dark", s[1]))])
    elif n == "19":
        lui = pousser(s[0])
        images = V.empiler([("Bowser, dans sa carapace", couper(lui)), ("Dark Bowser, en boule à pics", couper(rouler(s[1], len(lui))))], 0)
    elif n == "20":
        images = V.empiler([("Trois trous dans le sol, dessinés pour l'aperçu", couper(geysers(s[0])))], 0)
    else:
        images = V.empiler([("Le lance-flammes, sa fumée remplacée par du bleu nuit", V.souffleur("dark", "g", s[0], grand(), **V.ASPIRE)),
                            ("Pour comparer : le jet nourri, celui qui est choisi", V.souffleur("dark", "g", s[0], V.melange(5, "dark"), **V.ASPIRE))])
    V.ecrire(fichier, APERCUS[fichier], images)


if __name__ == "__main__":
    os.makedirs(jeu.OUT, exist_ok=True)
    voulus = [f for f in APERCUS if not jeu.QUELS or f.startswith(tuple(jeu.QUELS))]
    cles = list(dict.fromkeys(cle for f in voulus for cle in BESOINS[f[:2]]))
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        matieres = dict(zip(cles, ouvriers.map(matiere, cles, 1)))
        ouvriers.starmap(dessiner, [(f, matieres) for f in voulus], 1)
