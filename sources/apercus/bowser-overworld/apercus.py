# Aperçus de la planche 11, le Bowser classique (L-0033, T-0066) : ce que la planche permet de
# faire, une action par GIF, complète du début à la fin, toutes ses directions dedans, titrée par
# ce qu'elle fait (C-0019). Les frames viennent de la recette d'aperçu, qui découpe chaque rangée
# de chaque bloc de la planche en une animation (b001_01 à b176_02), hors de assets/ :
#   node outils/extraire-planche.js sources/apercus/bowser-overworld/possibilites.json <frames>
#   python3 sources/apercus/bowser-overworld/apercus.py <frames> <sortie> [début de nom de GIF…]
# Le script reprend celui de la planche 9 (sources/apercus/dark-bowser/apercus.py) : une action
# réunit les morceaux de rangées qui la font, chacun calé sur la frame déjà posée qui lui
# ressemble le plus ; ce qui n'est pas sur la planche est dit dans la légende (un retour joué à
# l'envers). Le rythme est celui de l'aperçu, pas celui du jeu. Les directions se rangent comme
# celles de Dark Bowser : les rangées d'un bloc en huit directions vont de h à hg.
# Des sprites qui se touchent sur la planche ne font qu'une composante, donc une seule cellule de
# la recette et une seule frame : le script les sépare (JOINTES), la recette et ses tests restent
# tels quels.
import functools, itertools, json, math, os, sys
from collections import deque
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps

A, OUT = sys.argv[1], sys.argv[2]
ICI = os.path.dirname(os.path.abspath(__file__))
QUELS = sys.argv[3:]   # sans rien, tous les GIF ; sinon ceux dont le nom commence ainsi
os.makedirs(OUT, exist_ok=True)
FOND = (236, 232, 222, 255)
CASE = (226, 221, 209, 255)
ENCRE = (85, 84, 81)
CROIX = (40, 110, 220, 255)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
K = 2                # agrandissement
IMAGE = 80           # ms par frame
FIN = 600            # ms : la dernière image d'une action, tenue avant de recommencer
PLAFOND = 120        # frames d'un GIF en boucles au plus
MARGE, ECART = 12, 18
# La page réduit un GIF plus large que sa colonne : Bowser y devenait tout petit (D-0114). Un aperçu ne dépasse
# pas LARGEUR px quand il le peut : son titre et ses légendes se plient, ses cases passent à la ligne ; le titre
# se plie à TITRE px au moins, une légende à LEGENDE px au moins, si sa case est plus étroite.
LARGEUR, TITRE, LEGENDE = 720, 480, 150
# Une rangée garde la place de ses sprites sur la planche ; là où la planche ne les cale pas
# (cellules de hauteurs différentes, ou la même image qui se décale de frame en frame), un morceau
# marqué suit cale chaque frame sur la précédente, au mieux de leur superposition, à SUIT pixels
# au plus de la place qui pose le bas de l'une, en son milieu, sur le bas de l'autre.
SUIT = 10
# ms par frame, quand ce n'est pas IMAGE ; 13, plus lent, pour voir ce qui manque à son demi-tour (D-0111)
RYTHMES = {"00-calage": 400, "02-debout": 600, "13-leve-le-poing": 120}
# La nage, 04, compte en coups de bras (COUP, COUPS, plus bas) : chaque case fait son tour dans le même temps, quel
# que soit son nombre de frames (D-0119). La première nage, où chaque direction faisait sa brasse en 800 ms, sauf d et
# g en 600, est retirée : l'ancien 04 bis l'a remplacée (D-0118, D-0122).
NAGE_EN_COUPS = "04-nage"
# Une action dont les cases reviennent à la pose neutre ensemble, quel que soit leur nombre de frames : 06, de 27
# frames (h, d, g) à 31 (b), où h finissait avant les autres (D-0119) ; chaque case y dure le temps de 30 frames à IMAGE
# ms : ses frames de plus en b (D-0134) ne ralentissent pas les autres, validées
ENSEMBLE = {"06-souffle-de-feu": 30}
# Et ce qu'elles y font au même instant. Étalées d'un bout à l'autre, leurs frames ouvraient la gueule de 1 240 ms, en b, à 1 420, en d : le feu y
# partait avant les autres (D-0186). Par direction, la frame où elle s'ouvre en grand, et celle où elle se referme ; PASSAGES, l'instant de chacune,
# en frames d'IMAGE ms, celui de hd et bd, dont les 30 frames gardent leurs 80 ms. Entre deux, les frames sont à parts égales : de 60 à 100 ms, 120
# en d et g quand elle se referme, qui n'ont que quatre frames pour revenir
GUEULE = {"06-souffle-de-feu": {"h": (15, 21), "hd": (17, 23), "d": (16, 22), "bd": (17, 23), "b": (16, 23)}}
PASSAGES = {"06-souffle-de-feu": (17, 23)}
# ms : la plus courte image d'un GIF ; les navigateurs jouent à 100 ms une image de 10 ms ou moins (D-0116)
GRILLE = 20
# Le point où le jeu centrera Bowser, en pixels de la planche au-dessus de ses pieds : player.js
# dessine chaque image centrée sur la position du joueur, et l'extraction calera les frames par les
# pieds (ADR-0004) ; le milieu de Bowser debout, en moyenne sur ses huit directions (62 à 68 px).
CENTRE = 32
# Ce qui ne touche pas le sol : la case le centre en hauteur sur le repère du centre, et non ses pieds sur
# le bas de la case (D-0111 : la carapace qui culbute en l'air tombait sous le repère).
VOL = {"09-carapace-culbute"}
# Ce qui tient un objet devant lui : la case le centre en x sur ses pieds (CALES, « sol »), et non sur la masse de
# tout ce qu'elle montre, que l'objet tire de son côté (D-0114 : en 22, l'ancien 28, puis 24 et 21, Bowser était décalé à droite du repère,
# le champignon qu'il tient à gauche comptant dans sa masse). De face, ses pieds sont sous son milieu : quand il
# ne tient rien (b039_05), la masse et les pieds tombent sur la même colonne.
PAR_LES_PIEDS = {"10-rit", "21-avale-une-boule", "22-avale-une-carapace"}
# Ce que la case centre en hauteur sur le corps debout, sa masse sur le repère du centre, et non par ses pieds : de face, il est plus
# ramassé, sa masse 28 px au-dessus de ses pieds, et 32 ou 33 ailleurs, et il y paraissait trop bas (« pas centrés verticalement », D-0155). Le
# jeu, lui, le pose toujours par ses pieds (recette.py).
PAR_LE_CORPS = {"05-coup-de-poing"}
# fois=REMPLIR : dans une action, une case qui boucle se répète autant qu'elle tient dans la plus longue des
# autres cases, au lieu de tenir sa dernière image (30, les rages seules, D-0136 ; l'ancien 14, D-0115, supprimé en D-0120)
REMPLIR = "remplir"
HUIT = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]
# La place de chaque direction dans le GIF, en rose des vents (colonne, ligne).
ROSE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}


def T(rangee, debut=None, fin=None, envers=False, fois=1, suit=False, retour=False, cale=None, leve=None, sol=False):
    """Un morceau d'action : les frames debut à fin (comptées depuis 1) d'une rangée, à l'envers
    s'il le faut, répétées fois fois. Avec suit, chaque frame se cale sur la précédente (SUIT),
    la première sur la dernière frame posée, au lieu de garder sa place dans la rangée ; une frame
    qui redit au pixel une frame d'avant du morceau reprend sa place. Avec
    retour, la case revient à la pose du début de l'action : sans suit, la dernière frame du morceau
    se cale sur la première frame posée, et non sa première sur la frame posée qui lui ressemble le
    plus ; avec suit, la dernière frame de la case tombe sur la première, l'écart réparti sur les
    frames qui vont de ce morceau à la fin. Avec cale, chaque frame se pose sur la première du
    morceau par un point de son sprite (CALES), et la première sur la frame posée avant elle. Avec
    leve, une hauteur en pixels par frame jouée du morceau, répétitions comprises : l'aperçu les
    soulève d'autant, sans changer le calage de ce qui suit (un saut tenu en l'air, 07 bis). fois peut
    valoir REMPLIR : le morceau joué une fois, puis toute la case répétée par gif(). Avec sol et suit, les
    pieds restent au sol : chaque frame se cale sur la précédente en x seulement, son bas sur le bas de
    l'autre (05, D-0116 : le corps qui pivote au moment du poing tirait le calage vers le haut). Avec sol sans suit, la
    rangée garde ses places, et la première frame du morceau se pose sur la dernière frame posée, son bas sur le bas de
    l'autre (08 : il s'accroupit, puis rentre dans sa carapace). Avec sol et cale, le morceau se pose sur la première frame de la
    case, et non sur la dernière posée : ses pieds retombent là d'où ils sont partis (04 bis). cale peut valoir « grille » : chaque
    frame est où la planche la met, dans le pas de ses rangées (sur_la_grille, 05)."""
    return (rangee, debut, fin, envers, fois, suit, retour, cale, leve, sol)


GRIFFES = 6   # px : les lignes du bas où CALES cherche les griffes
QUEUE = 8     # px : de dos, la demi-largeur de la queue, au plus, là où CALES cherche les pieds


def CALES(im, cale):
    """Le point d'un sprite par lequel cale le pose : « pieds », le milieu de son bas ; « tete », le
    milieu de son haut ; « milieu », le milieu de sa boîte ; « masse », le centre de ses pixels
    pleins (une carapace qui culbute, dont les pics font bouger la boîte) ; « sol », le milieu de ce
    qui touche le sol, ses trois lignes du bas (des pieds qui restent posés, quand les bras, la queue
    ou la tête font bouger la boîte) ; « masse-sol », le centre des pixels pleins en largeur, le bas
    du sprite en hauteur (des pieds qui restent au sol quand il s'accroupit, sans suivre les lignes du
    bas, où la queue ou un pied passent une frame sur deux) ; « griffes-g » et « griffes-d », de profil, tourné à
    gauche ou à droite, le milieu des griffes du pied de devant (les gris de ses GRIFFES lignes du bas), et le bas du sprite : un pied qui reste posé quand la queue touche
    le sol une frame sur deux (30) ; « pieds-dos », de dos, le bas des pieds, de part et d'autre de la queue, et leur milieu : la
    queue descend plus bas qu'eux, et son bout monte et descend (06, h) ; « pied-hd », de trois quarts de dos, le bas et les
    griffes du pied de devant, à droite de la queue ; « pied-bd », de trois quarts de face, le milieu du pied de devant, à
    gauche, et le bas du sprite, ses griffes : un pied qui reste posé quand le corps se penche (06, hd et bd)."""
    b = im.getbbox()
    if cale in ("pied-hd", "pied-bd"):
        a = im.getchannel("A").load()
        y = b[3] - (6 if cale == "pied-hd" else 4)   # une ligne où le pied et la queue sont séparés
        plages = [list(g) for plein, g in itertools.groupby(range(b[0], b[2]), key=lambda x: a[x, y] > 0) if plein]
        if cale == "pied-bd":
            return ((plages[0][0] + plages[0][-1] + 1) / 2, b[3])
        pied = plages[-1]
        bas = 1 + max(j for j in range(b[1], b[3]) for x in pied[3:-1] if a[x, j])
        return (1 + max(x for j in range(bas - 7, bas) for x in range(pied[0], min(im.width, pied[-1] + 5)) if a[x, j]), bas)
    if cale in ("griffes-g", "griffes-d"):
        p = im.load()
        gris = sorted(x for x in range(b[0], b[2]) for y in range(b[3] - GRIFFES, b[3])
                      if p[x, y][3] and p[x, y][0] > 90 and max(p[x, y][:3]) - min(p[x, y][:3]) < 40)
        # les gris proches de leur médiane : la queue et la main en ont un ou deux ; puis leur milieu, un entier, pour qu'un même
        # pied décalé d'un pixel se recale d'un pixel : la médiane, au demi-pixel, le faisait aller et venir (la revue, passe 19)
        pied = [x for x in gris if abs(x - gris[len(gris) // 2]) <= GRIFFES]
        # le demi-pixel arrondi vers le talon : quand le pied dessiné passe de 9 à 8 px de large, sa pointe reste en place
        return ((pied[0] + pied[-1] + (cale == "griffes-g")) // 2, b[3])
    if cale == "pieds-dos":
        a, milieu = im.getchannel("A").load(), (b[0] + b[2]) // 2
        bas = 1 + max(y for y in range(b[1], b[3]) for x in range(b[0], b[2]) if a[x, y] and abs(x - milieu) > QUEUE)
        pleins = [x for y in range(bas - 3, bas) for x in range(b[0], b[2]) if a[x, y]]
        return ((min(pleins) + max(pleins) + 1) / 2, bas)
    if cale in ("masse", "sol", "masse-sol"):
        a = im.getchannel("A").load()
        haut = b[3] - 3 if cale == "sol" else b[1]
        pleins = [(x, y) for y in range(haut, b[3]) for x in range(b[0], b[2]) if a[x, y]]
        x = sum(x for x, _ in pleins) / len(pleins)
        return (x, sum(y for _, y in pleins) / len(pleins)) if cale == "masse" else (x, b[3])
    x = (b[0] + b[2]) / 2
    return (x, {"pieds": b[3], "tete": b[1], "milieu": (b[1] + b[3]) / 2}[cale])


def R(bloc, k):
    """La rangée k (comptée depuis 1) d'un bloc."""
    return f"b{bloc:03d}_{k:02d}"


# La carapace qui glisse, puis dont il ressort, dans chaque direction : la rangée qui glisse
# finit sur la première frame de la rangée qui ressort (b100_02 à b100_09).
GLISSE = {"h": R(80, 1), "hd": R(89, 1), "d": R(88, 1), "bd": R(92, 1), "b": R(97, 1), "bg": R(96, 1), "g": R(101, 1), "hg": R(100, 1)}

# Les rangées où il en ressort de profil, découpées sprite par sprite dans des cellules de hauteurs différentes : leurs
# frames perdaient leur place, et calées l'une sur l'autre, Bowser descendait de 21 px en ressortant (D-0136). Leur
# place sur la planche, le coin de chaque sprite dans sa case (une tous les 90 px, comme les autres rangées de b100) ; la
# septième frame, le sprite d'une autre rangée, n'y est pas.
PLACES = {"b100_04": [(2, 24), (3, 22), (4, 19), (0, 11), (2, 2), (1, 0)],
          "b100_08": [(13, 24), (14, 22), (15, 19), (11, 11), (1, 2), (0, 0)]}
# 08 revient à la pose debout (D-0136) : sa sortie finit accroupi (b100, 6), et la planche a la suite ailleurs, le début du
# saut (07 ; b042, 1 à 3 : il s'accroupit depuis la pose debout), le même dessin, ici joué à l'envers : il se redresse. De
# face, où il est le plus bas (53 px, et 62 debout), les trois frames (57, 58, 60) ; ailleurs, la première suffit : dans
# les suivantes, il redescend, et son bras recule puis revient.
ACCROUPI = {"b": 3}

# Le souffle de feu n'a sur la planche ni son entrée, depuis la pose debout, ni sa sortie, vers elle
# (D-0109, T-0067). Par direction de droite : (avant, après), les frames (rangée, frame) jouées entre la pose debout et
# le souffle. En bd, des frames créées seulement (CREEES), où une seule chose change à la fois : la tête, puis les bras,
# puis les mains, et l'inverse après. En b, à l'entrée comme à la sortie, une frame créée d'une image de la planche aux
# poings fermés (b071_05#15), dont la tête est entre celle de la pose debout et celle du souffle (D-0137) : du même dessin, au
# contraire des autres images d'autres actions que l'aperçu y jouait d'abord (un accroupi au visage sombre, la
# respiration), que l'humain voyait sans rapport (D-0133 : « plein d'images rien a voir ») ; puis, à la sortie, une seconde.
# En d, après le souffle, la carapace tournait de 18 degrés d'un coup vers la pose debout (D-0133 : « la carapace bouge
# d'un coup ») : deux frames créées, un tiers du chemin chacune ; avant, il rugit de profil, le dessin de la pose debout,
# la main qui s'ouvre. En h, une frame créée, à mi-chemin (entre) : l'image où il parle de dos (b047_01#1), jouée là avant,
# le faisait descendre de 2 px, puis remonter (D-0137 : « des déplacements haut/bas vertical quand il se redresse »). hd
# (respire, et la fin du retour du souffle), où l'humain n'a rien repris, ne change pas.
PONTS = {
    "h": ([("cree:souffle_h", 1)], [("cree:souffle_h", 1)]),
    "hd": ([("b061_02", 2), ("b017_18", 4)], [("b061_02", 2), ("b061_02", 1)]),
    "d": ([("b043_02", 1), ("b043_01", 2)], [("cree:souffle_d", 1), ("cree:souffle_d", 2)]),
    "bd": ([("cree:souffle_bd", 3), ("cree:souffle_bd", 1)], [("cree:souffle_bd", 2), ("cree:souffle_bd", 3)]),
    "b": ([("cree:souffle_b", 3)], [("cree:souffle_b", 4), ("cree:souffle_b", 5)]),
}
MIROIR = {"g": "d", "hg": "hd", "bg": "bd"}   # les directions de gauche, miroirs de celles de droite
# Par aperçu, les frames qu'il prend à d'autres actions de la planche pour relier la sienne à la pose debout : ni
# transitions.py ni doublons.py ne les comptent comme les siennes.
EMPRUNTS = {"06-souffle-de-feu": {(r, i) for avant, apres in PONTS.values() for r, i in avant + apres if not r.startswith("cree:")},
            "08-carapace": {(R(42, k + 1), i) for k, d in enumerate(HUIT) for i in range(1, ACCROUPI.get(d, 1) + 1)}}
# 05 : la planche range tout le coup de poing (b016_01 à b016_48) au pas de PAS px, en x et en y : dans son pas, chaque image a
# gardé la place qu'elle a dans le jeu. La recette d'aperçu, elle, découpe chaque rangée à un pas un peu différent (112 à 117 px), et
# Bowser semblait avancer de 1 à 2 px par image (D-0110) ; calées l'une sur l'autre pour l'arrêter, au mieux de leur superposition,
# les images gardaient le corps en place, et les pieds glissaient dessous (« leurs pieds se déplacent pendant le coup », D-0155).
# Au vrai pas, le coup part et revient au même point à 3 px près, le poing tendu ne bouge pas, et un pied reste posé pendant que l'autre fait un pas.
PAS = (115, 81)
COUP_DE_POING = 699   # px : le haut de la rangée b016_01
# Sauf en b et bd : Bowser n'y fait pas de pas, et ses deux pieds glissent ensemble dans le jeu aussi, de 6 px vers le haut de face,
# de 12 px vers l'avant de trois quarts. Par image, de combien la ramener pour que le pied qui le porte reste posé : de face, celui
# de droite ; de trois quarts, celui de devant.
APPUIS = {(f"b016_{r:02d}", i): ou for lignes in (
    # b : ses griffes, le même dessin partout, au même pixel
    {(5, 29): [(1, 1), (0, 0), (0, 0), (-1, 0), (-2, 0), (-2, 0), (-2, 0), (-2, 0)], (13,): [(-2, 0)] * 7 + [(-1, 1), (0, 1)],
     (37,): [(-3, 4), (-3, 6)], (45,): [(-2, 5), (-1, 4), (0, 3)]},
    # bd : le milieu de ses griffes, le pied tournant sur elles, à 2 px près
    {(4, 28): [(-1, 0), (0, 0), (1, 1), (2, 1), (2, 1), (2, 1), (-6, 1), (-9, 1)], (12,): [(-5, 1)] * 7 + [(-8, 0), (-5, -1), (-3, -1)],
     (36,): [(-9, 2), (-9, 2)], (44,): [(-5, 1), (-8, 0), (-5, -1), (-3, -1)]})
    for rangees, places in lignes.items() for r in rangees for i, ou in enumerate(places, 1)}
# Et la même chose entre la pose debout et ces deux coups, par leur première rangée
DEPARTS = {"b016_05": (0, -1), "b016_29": (0, -1), "b016_04": (2, 0), "b016_28": (2, 0)}
# 07 bis : de combien l'aperçu soulève Bowser, en pixels de la planche, à chacune des six frames tenues en
# l'air ; une parabole de 16 px au plus, 4 h t (1 - t), t de 1/7 à 6/7, la réception à t = 1
SAUT = [round(16 * 4 * t / 7 * (1 - t / 7)) for t in range(1, 7)]


def planche(rangee_, i):
    """La frame i (comptée depuis 1) d'une rangée de la recette."""
    return Image.open(os.path.join(A, rangee_, f"{i}.png")).convert("RGBA")


PETITE = 15   # pixels : une région d'entre plus petite suit sa voisine


def entre(a, b, t=0.5, rayon=6, tour=None):
    """Une frame créée entre deux frames a et b d'une même rangée, sur la même toile : a découpée en régions par
    ses contours noirs (chaque contour à la région la plus proche), chacune déplacée en bloc de t fois son
    déplacement vers b, celui qui pose le mieux ses couleurs sur b, à rayon pixels près ; les plus grandes
    d'abord, les petites par-dessus. Les trous qu'elles laissent se remplissent de b, sauf au bord du sprite
    (moins de cinq voisins pleins sur huit). Chaque pixel vient de a ou de b : rien ne se mélange ni ne se brouille.
    Avec tour, (degrés, dx, dy), la plus grande région, avec ses contours, tourne aussi autour de son centre, de t fois
    ces degrés (dans le sens inverse des aiguilles d'une montre), et se déplace de t fois dx, dy, mesurés d'avance."""
    W, H = a.size
    pa, pb = a.load(), b.load()
    vide = (0, 0, 0, 0)
    pixel = lambda p, x, y: p[x, y] if 0 <= x < W and 0 <= y < H and p[x, y][3] else vide
    voisins = lambda x, y: ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
    ordre = lambda q: (q[1], q[0])
    plein = {(x, y) for y in range(H) for x in range(W) if pa[x, y][3]}
    noir = {q for q in plein if sum(pa[q][:3]) < 90}
    region, n = {}, 0
    for q in sorted(plein - noir, key=ordre):
        if q in region:
            continue
        file = deque([q])
        region[q] = n
        while file:
            for v in voisins(*file.popleft()):
                if v in plein and v not in noir and v not in region:
                    region[v] = n
                    file.append(v)
        n += 1
    file = deque(sorted(region, key=ordre))
    while file:
        q = file.popleft()
        for v in voisins(*q):
            if v in plein and v not in region:
                region[v] = region[q]
                file.append(v)
    membres = {}
    for q in sorted(region, key=ordre):
        membres.setdefault(region[q], []).append(q)
    ecart = lambda p, q: sum(abs(i - j) for i, j in zip(p, q))
    sortie = Image.new("RGBA", a.size, vide)
    ps = sortie.load()
    depl, chef = {}, {k: k for k in membres}   # chef : la région que chacune suit, elle-même le plus souvent
    for k in sorted(membres, key=lambda k: -len(membres[k])):
        m = membres[k]
        if len(m) < PETITE:
            # une petite région (une griffe, un reflet) se recalerait au hasard : elle suit sa plus grande voisine
            autour = {region[v] for q in m for v in voisins(*q) if v in region and region[v] != k}
            grandes = [j for j in autour if j in depl]
            if grandes:
                chef[k] = chef[max(grandes, key=lambda j: len(membres[j]))]
                depl[k] = depl[chef[k]]
                continue
        cout = lambda d: (sum(ecart(pa[x, y], pixel(pb, x + d[0], y + d[1])) for x, y in m) / len(m)
                          + 3 * (abs(d[0]) + abs(d[1])))
        depl[k] = min(((dx, dy) for dy in range(-rayon, rayon + 1) for dx in range(-rayon, rayon + 1)), key=cout)
    tourne = max(membres, key=lambda k: len(membres[k])) if tour else None
    for k in sorted(membres, key=lambda k: -len(membres[k])):
        m = membres[k]
        if chef[k] == tourne:
            if k == tourne:
                # chaque pixel d'arrivée va chercher le sien dans a : la région tournée n'a pas de trou
                c, s = math.cos(math.radians(t * tour[0])), math.sin(math.radians(t * tour[0]))
                mx, my = sum(x for x, _ in m) / len(m), sum(y for _, y in m) / len(m)
                for ny in range(H):
                    for nx in range(W):
                        u, v = nx - mx - t * tour[1], ny - my - t * tour[2]
                        q = (round(mx + c * u - s * v), round(my + s * u + c * v))
                        if q in region and chef[region[q]] == tourne:
                            ps[nx, ny] = pa[q]
            continue
        dx, dy = depl[k]
        for x, y in m:
            nx, ny = x + round(t * dx), y + round(t * dy)
            if 0 <= nx < W and 0 <= ny < H:
                ps[nx, ny] = pa[x, y]
    trous = [(x, y) for x, y in sorted(plein, key=ordre) if not ps[x, y][3] and pb[x, y][3]]
    for q in trous:
        ps[q] = pb[q]
    # un trou rempli au bord du sprite, à moins de cinq voisins pleins sur huit, n'était qu'un pixel égaré
    egares = [(x, y) for x, y in trous if sum(1 for i in (-1, 0, 1) for j in (-1, 0, 1) if (i or j) and pixel(ps, x + i, y + j)[3]) < 5]
    for q in egares:
        ps[q] = vide
    return sortie


def tourner_main(im, centre, degres, dx=0):
    """La frame im, la main et le brassard tournés de degres autour de centre, le milieu du haut du bras (dans le sens inverse des
    aiguilles d'une montre), et déplacés de dx pixels : le haut du bras, la région jaune qui contient centre, ne bouge pas, et
    son contour se referme là où ils n'y sont plus (04, hd, D-0137)."""
    p, (cx, cy) = im.load(), centre
    jaune = lambda q: q[3] and q[0] > 90 and q[0] - q[2] > 60
    bras, file = {centre}, deque([centre])
    while file:
        x, y = file.popleft()
        for v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if v not in bras and 0 <= v[0] < im.width and 0 <= v[1] < im.height and jaune(p[v]):
                bras.add(v)
                file.append(v)
    main = {(x, y) for y in range(cy - 13, cy + 10) for x in range(cx - 1, im.width) if p[x, y][3] and (x, y) not in bras}
    sortie = im.copy()
    q = sortie.load()
    for v in main:
        q[v] = (0, 0, 0, 0)
    c, s = math.cos(math.radians(degres)), math.sin(math.radians(degres))
    for y in range(im.height):
        for x in range(im.width):
            # chaque pixel d'arrivée va chercher le sien : la main tournée n'a pas de trou
            u, v = x - dx - cx, y - cy
            source = (round(cx + c * u - s * v), round(cy + s * u + c * v))
            if source in main and (x, y) not in bras:
                q[x, y] = p[source]
    pleins = lambda x, y: sum(1 for i in (-1, 0, 1) for j in (-1, 0, 1)
                              if (i or j) and 0 <= x + i < im.width and 0 <= y + j < im.height and q[x + i, y + j][3])
    for x, y in [(x, y) for y in range(im.height) for x in range(cx, im.width) if q[x, y][3] and pleins(x, y) < 3]:
        q[x, y] = (0, 0, 0, 0)   # un pixel seul au bord, que la rotation a détaché
    for x, y in sorted(bras):
        for v in ((x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
            if not q[v][3]:
                q[v] = (0, 0, 0, 255)
    return sortie


def toile(im, dx=0):
    """Une frame sur une toile de taille fixe, pour entre et assembler : ses pieds et son milieu toujours à la même place, à
    dx pixels près."""
    im = im.crop(im.getbbox())
    sortie = Image.new("RGBA", (100, 80), (0, 0, 0, 0))
    sortie.paste(im, ((100 - im.width) // 2 + dx, 76 - im.height))
    return sortie


def toiles(a, b, dx=0):
    """Deux frames de rangées différentes, chacune sur sa toile, b à dx pixels près."""
    return [toile(a), toile(b, dx)]


def assembler(corps, source, contour, dy=0, pleins=False):
    """Une frame créée de deux frames sur la même toile (toiles) : corps, où l'intérieur de contour, un polygone en pixels
    du sprite de source, est celui de source, posé dy pixels plus bas ; avec pleins, ses seuls pixels pleins : ce que corps
    montre derrière reste."""
    x, y = source.getbbox()[:2]
    dedans = Image.new("L", source.size, 0)
    ImageDraw.Draw(dedans).polygon([(x + i, y + j) for i, j in contour], fill=255, outline=255)
    sortie = corps.copy()
    sortie.paste(source, (0, dy), ImageChops.darker(dedans, masque(source)) if pleins else dedans)
    return sortie


# Le souffle de face (06, b), et la fin du souffle de dos (h) : une rangée « retouche:<rangée> » est celle de la planche,
# retouchée de trois façons (de dos, la dernière seulement).
#
# La crête (D-0134 : « Bas a encore le problème de changement d'image/glitch »). Sur la planche, elle change de dessin quatre
# fois : droite dans la pose debout (b001_09#5), penchée quand il se cabre (b017_05, 1 à 8), droite quand il souffle
# (b017_05#9 à b017_21#1), penchée quand il revient (b017_21, 2 à 4), droite à la fin ; en d et bd, où l'humain ne voit pas
# de défaut, elle ne change pas. La crête penchée est remplacée par la droite de b017_05#9, au même endroit et à la
# même hauteur : les frames ne changent pas de taille.
# CRETE : par ligne du haut du sprite, ses colonnes, comptées depuis le milieu. CRETES : par frame, le nombre de lignes
# de la crête à remplacer, et si la carapace se voit derrière ; CRETE_LIGNES : les lignes gardées quand il y en a moins.
CRETE = [(-1, 1), (-2, 2), (-3, 2), (-3, 5), (-4, 6), (-4, 6), (-5, 6), (-5, 6), (-5, 6), (-5, 6), (-5, 5)]
CRETE_LIGNES = {11: range(11), 10: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10], 8: [0, 1, 2, 3, 4, 6, 8, 10], 7: [0, 1, 2, 4, 6, 8, 9]}
CRETES = {"b017_05": {1: (10, False), 2: (7, False), **{i: (8, False) for i in range(3, 9)}},
          "b017_21": {i: (11, True) for i in (2, 3, 4)}}


def crete(im, lignes, carapace):
    """La frame im, ses premières lignes, celles de la crête, remplacées par la crête droite (CRETE)."""
    source = planche("b017_05", 9)
    sortie = im.copy()
    p, ps = sortie.load(), source.load()
    (x0, y0, x1, _), (sx0, sy0, sx1, _) = im.getbbox(), source.getbbox()
    milieu, smilieu = x0 + (x1 - x0) // 2, sx0 + (sx1 - sx0) // 2
    for y, ligne in enumerate(CRETE_LIGNES[lignes]):
        for x in range(milieu - 7, milieu + 8):
            if not carapace or y < 6:
                p[x, y0 + y] = (0, 0, 0, 0)
            elif p[x, y0 + y][0] > p[x, y0 + y][1] + 40:
                p[x, y0 + y] = (0, 0, 0, 255)   # un rouge de la crête penchée, devant la carapace
        for x in range(CRETE[ligne][0], CRETE[ligne][1] + 1):
            if ps[smilieu + x, sy0 + ligne][3]:
                p[milieu + x, y0 + y] = ps[smilieu + x, sy0 + ligne]
    return sortie


# Le visage (D-0136, D-0137). La planche a deux têtes : celle de la pose debout (b001_09#5 : des narines, un museau en relief,
# les sourcils en V) et celle du souffle (le museau lisse, sans narines, les sourcils plats, la tête renversée en
# arrière). Passer de l'une à l'autre d'un coup se voyait (D-0136) ; poser celle de la pose debout sur tout le souffle allongeait
# la tête, la gueule grande ouverte (D-0137 : « il a une forme bizarre »). La gueule ouverte est de nouveau celle de la
# planche, et le visage change en trois fois, pendant que Bowser bouge : la tête de b071_05#15 (les narines et le
# relief de l'une, les yeux de l'autre) ; la tête du souffle, au museau de celle-là (la première et la dernière frame du
# souffle, MUSEAUX) ; puis la tête du souffle.
#
# La hauteur (D-0137 : « des déplacements haut/bas vertical quand il se redresse de quelques pixels »). Sur la planche, pendant
# qu'il se redresse, la tête redescend d'un pixel deux fois, la carapace une fois. Une ligne des jambes en moins ou en plus
# (PLIS) les fait monter sans jamais redescendre, du souffle à la pose debout ; un pixel ne se voit pas dans les jambes,
# quatre les déformaient (D-0110).
# MUSEAU : par ligne de la toile de b071_05#15, ses colonnes, bornes comprises, le museau et ses crocs.
MUSEAU = {34: [(37, 39), (59, 61)], 35: [(36, 40), (59, 62)], 36: [(35, 40), (42, 56), (58, 62)], **{y: [(35, 63)] for y in range(37, 42)},
          42: [(37, 61)], 43: [(41, 58)], 44: [(43, 45), (53, 55)], 45: [(44, 44), (54, 54)]}
# MUSEAUX : par frame, de combien il se pose plus bas que sur la toile de b071_05#15, sous les yeux de la frame. PLIS : par frame, de
# combien ce qui est au-dessus d'une ligne descend, et cette ligne, au-dessus du bas du sprite : dans les jambes (JAMBES), ou, de
# dos, à la naissance des cornes (NUQUE).
MUSEAUX = {"b017_05": {1: -3}, "b017_21": {4: 2}}
JAMBES, NUQUE = 8, 56
PLIS = {"b017_05": {10: (1, JAMBES)}, "b017_21": {i: (-1, JAMBES) for i in range(1, 5)}, "b017_17": {3: (1, NUQUE)}}


def museau(im, dy):
    """La frame im, sur sa toile, le museau de b071_05#15 (MUSEAU) posé dy pixels plus bas que sur la sienne."""
    source, sortie = toile(planche("b071_05", 15)).load(), im.copy()
    p = sortie.load()
    for y, plages in MUSEAU.items():
        for debut, fin in plages:
            for x in range(debut, fin + 1):
                if source[x, y][3]:
                    p[x, y + dy] = source[x, y]
    return sortie


def plier_sprite(im, n, ligne):
    """La frame im, sur sa toile, tout ce qui est au-dessus de ligne (comptée depuis le bas du sprite) n pixels plus bas, ou
    plus haut si n est négatif : n lignes en moins, ou la même répétée."""
    y = im.getbbox()[3] - ligne
    sortie = im.copy()
    sortie.paste((0, 0, 0, 0), (0, 0, im.width, y))
    if n > 0:
        sortie.paste(im.crop((0, 0, im.width, y - n)), (0, n))
    else:
        sortie.paste(im.crop((0, -n, im.width, y)), (0, 0))
        for k in range(-n):
            sortie.paste(im.crop((0, y - 1, im.width, y)), (0, y - 1 - k))
    return sortie


def retouchees(nom):
    """Les frames d'une rangée de la planche retouchées (CRETES, MUSEAUX, PLIS), chacune sur la toile de sa rangée, une ligne plus
    haute."""
    frames = []
    for i, im in enumerate(rangee(nom), 1):
        b = im.getbbox()
        if i in CRETES.get(nom, {}):
            im = crete(im, *CRETES[nom][i])
        t = toile(im)
        x, y = t.getbbox()[0] - b[0], t.getbbox()[3] - b[3]
        if i in MUSEAUX.get(nom, {}):
            t = museau(t, MUSEAUX[nom][i])
        if i in PLIS[nom]:
            t = plier_sprite(t, *PLIS[nom][i])
        frames.append(t.crop((x, y - 1, x + im.width, y + im.height)))
    return frames


def sur_la_planche(nom):
    """La rangée de la planche dont vient une rangée, « retouche:<rangée> » comprise."""
    return nom.removeprefix("retouche:")


# Les frames créées, qui ne sont pas sur la planche, chacune une rangée « cree:<nom> ».
#
# Le souffle de feu (06, PONTS, D-0133), entre la pose debout et lui. En d (g, son miroir), de la fin du retour
# (b017_19#2) à la pose debout, la carapace est le même dessin tourné de 18 degrés, déplacé de 2 px (la mesure donne le
# même tour dans les deux sens) : deux frames, l'une depuis chaque pose, où elle fait un tiers du tour, et la tête, le bras
# et la queue un tiers de leur chemin (entre). En bd (bg), la tête du souffle (b017_20#4), au même endroit,
# sur deux corps (assembler) : celui de la pose debout, et celui d'une frame aux bras déjà écartés, les poings fermés
# (b002_04#13, sa main du fond à demi ouverte). De la pose debout au souffle, la tête change, puis les bras,
# puis les mains, une chose par image ; à l'entrée, la tête 1 px plus haut, à la hauteur de la pose debout.
# En h (D-0137), une frame à mi-chemin (entre) de la fin du retour (b017_17#4) à la pose debout, jouée aussi à l'entrée.
# En b (D-0137), cinq frames, faites des rangées retouchées. Au milieu, le saut (b017_21#1 sur les jambes de b017_05#8) et la
# gueule qui se ferme (la mâchoire de b017_21#4 sous la tête de la 2 : le visage ne change qu'à l'image suivante, quand les bras
# bougent ; la revue, passe 20). À l'entrée et à la sortie, les poings fermés (b071_05#15), 1 px plus bas, la carapace à la hauteur de la pose
# debout ; à la sortie, puis la pose debout, toutes deux la mâchoire du souffle encore ouverte (celle de b017_05#1) : le menton
# remonte d'un pixel par image, et la dernière ne fait que refermer la gueule.
# L'ancien essai, la fin du retour étirée en hauteur (D-0110), déformait les jambes ; les suivants gardaient la tête du
# souffle, d'abord avec sa crête penchée (D-0133), puis redressée (D-0134), puis relevée par étapes à la fin (D-0135) :
# le visage changeait toujours, une image plus tôt ou plus tard ; la tête de la pose debout posée partout (D-0136) déformait la
# gueule ouverte.
#
# La brasse de face (D-0110, D-0111) : sur la planche, le bras droit de l'image monte en trois frames, reste
# tendu, redescend en trois (b004_05, 2 à 10), quand le gauche sort et rentre d'un coup, une seule frame
# (b004_05#1). Le bras gauche fait ici la brasse du droit, ses frames 3 à 9 retournées en miroir : de face,
# Bowser est presque symétrique (une frame et son miroir, 0,77 de part commune ; la lumière, d'un côté).
#
# La brasse de trois quarts, bd (D-0114) : sur la planche (b004_04), le bras du fond sort d'un coup, de la frame
# 1 à la 4, et rentre de même, de la 8 à la 1 (la 9 redit la 1). De 1 à 4, l'avant-bras et la patte du fond
# descendent de 3 px vers la gauche, le bras de devant avance de 2 px et monte de 3, le reste bouge d'un pixel au
# plus : la frame créée les place à mi-chemin (entre), jouée à l'aller et au retour. bg en est le miroir au pixel,
# toile comprise, comme b004_06 l'est de b004_04.
#
# Le bras qui sort et rentre en une frame (D-0119) : de trois quarts et de profil, la planche fait d'abord un coup
# d'une seule frame (la 2, entre deux 1), puis un coup de plusieurs (4 à 8, ou 4 à 6 de profil). En bd, le bras de
# devant avance d'un coup à la 2 et revient à la 3 ; en hd, le bras se lève d'un coup ; en d, le bras du fond sort
# sous la gueule. Le miroir de l'autre bras, qui a réglé la face (nage_b), n'existe pas ici : de trois quarts et de
# profil, les deux bras ne se voient pas de la même façon. Deux frames créées le font sortir et rentrer (entre), à
# un tiers et deux tiers du chemin, prises de part et d'autre en bd, où la frame à deux tiers depuis la 1 cassait la
# patte ; en d, une seule, la 2 au bras rentré d'un tiers : plus loin, le bras du fond passait sur la gueule (J-2026-12-11-A).
# En hd (D-0137 : « le bras avant [...] avait comme un glitch quand il était tout là haut, manque de frames ? »), entre ne
# déplaçait la main que d'un ou deux pixels : elle passait en une image de baissée, ses griffes en bas, à levée, vue de dos, un
# autre dessin, et n'y restait qu'une image, 67 ms. Les deux frames la font tourner autour du haut du bras
# (tourner_main) : celle de la 1, montée de 22 degrés, puis celle de la 2, baissée d'autant ; la 2 est tenue deux images.
# Les directions de gauche en sont les miroirs au pixel, comme b004_06, b004_07 et b004_08 le sont des rangées de droite.
#
# Le demi-tour de 13 n'en a plus (D-0115) : les deux frames créées en D-0114 glissaient vers le bas le poing et
# l'avant-bras levés de b065_01#4, coupés au coude, et le bras sortait de nulle part. Un bras propre, plié, coude
# écarté, le poing à hauteur d'épaule, n'est pas sur la planche dans ce dessin : b065, plus grand et plus ombré que
# les autres, n'a que ses trois rangées (b065_03 redit l'agitation de b065_02) ; le seul Bowser de face au poing à
# hauteur d'épaule, b021_03#3, est d'un autre dessin, plus petit, et le collage se verrait.
HAUT_SAUT = [(-9, -9), (80, -9), (80, 53), (64, 53), (64, 48), (6, 48), (6, 53), (-9, 53)]   # b017_21#1 sans ses jambes
MACHOIRE = [(18, 28), (42, 28), (41, 29), (41, 32), (40, 33), (40, 35), (39, 36), (38, 37), (38, 38), (37, 39), (23, 39), (22, 38),
            (22, 37), (21, 36), (20, 35), (20, 33), (19, 32), (19, 29)]   # celle de b017_05#1, les joues et le menton compris
MACHOIRE_RETOUR = [(17, 27), (45, 27), (43, 35), (41, 48), (21, 48), (19, 35)]   # celle de b017_21#4, le haut du ventre compris
TETE_BD = [(24, -1), (60, -1), (60, 32), (52, 32), (52, 38), (49, 40), (36, 40), (33, 37), (31, 33), (29, 29), (28, 20),
           (25, 16), (24, 9)]
TOUR_D = (18, -2, 1)   # le tour de la carapace, de b017_19#2 à b001_09#3 (entre)


def souffle_d():
    fin, debout = toiles(planche("b017_19", 2), planche("b001_09", 3), -1)
    return [retoucher(im, retouche) for im, retouche in zip(
        [entre(fin, debout, 1 / 3, 8, TOUR_D), entre(debout, fin, 1 / 3, 8, [-n for n in TOUR_D])], RETOUCHES["souffle_d"])]


def souffle_h():
    fin, debout = toiles(planche("b017_17", 4), planche("b001_09", 1))
    return [entre(debout, fin)]


def souffle_b():
    va, revient = ([toile(im) for im in rangee(f"retouche:{r}")] for r in ("b017_05", "b017_21"))
    debout, poings, souffle, bras = (toile(planche(r, i)) for r, i in (("b001_09", 5), ("b071_05", 15), ("b017_05", 1), ("b017_21", 1)))
    ferme, poings = plier_sprite(toile(planche("b017_21", 4)), -1, JAMBES), plier_sprite(poings, 1, JAMBES)
    return [assembler(va[7], bras, HAUT_SAUT, dy=-5), assembler(revient[1], ferme, MACHOIRE_RETOUR), poings,
            assembler(poings, souffle, MACHOIRE, dy=3), assembler(debout, souffle, MACHOIRE, dy=2)]


def carapace_b():
    """La sortie de carapace de face (08, b ; l'humain l'a préférée à la première, D-0138) : il se redresse de l'accroupi (b100_06#6, 53 px) les bras
    le long du corps. Dans le début du saut (b042_05), que jouait la première, ses coudes s'écartent et montent, l'élan du saut : « ses
    bras se levent haut ». Trois frames, 56, 59 et 62 px : la pose debout aux bras de b071_05#15, les poings fermés, posée de
    plus en plus haut sur ses pieds, qui ne bougent pas ; accroupi, son ventre et ses poings descendent moins que sa tête."""
    corps, debout = plier_sprite(toile(planche("b071_05", 15)), 1, JAMBES), toile(planche("b001_09", 5))
    corps.paste(debout.crop((36, 0, 64, 55)), (36, 0))   # la tête de la pose debout, de la crête au menton
    sortie = []
    for haut, poings, ventre in ((6, 4, 3), (3, 2, 1), (0, 0, 0)):
        im = Image.new("RGBA", corps.size, (0, 0, 0, 0))
        # du fond vers l'avant : les pieds, le ventre et les cuisses, les poings, puis la tête, la carapace et les épaules
        for boite, dy in (((0, 66, 100, 80), 0), ((35, 54, 65, 66), ventre), ((0, 54, 35, 69), poings), ((65, 54, 100, 69), poings),
                          ((0, 0, 100, 54), haut), ((40, 54, 60, 55), haut)):
            morceau = corps.crop(boite)
            im.paste(morceau, (boite[0], boite[1] + dy), masque(morceau))
        sortie.append(im)
    return sortie


def ecarter_pied(im, dx):
    """La frame im (b002_04#13, sur sa toile), le pied du fond dx pixels plus à droite, sa cheville d'un seul (06, bd, D-0138) :
    la planche y dessine ce pied 1 px plus près de l'autre que dans la pose debout, 3 px plus près que dans le souffle, et il
    faisait un aller-retour quand Bowser se redresse."""
    sortie = im.copy()
    sortie.paste((0, 0, 0, 0), (48, 64, 72 + dx, 76))   # pas au-dessus : le contour du ventre y reste fermé
    for haut, bas, droite, d in ((62, 64, 65, 1), (64, 76, 72, dx)):
        sortie.paste(im.crop((48, haut, droite, bas)), (48 + d, haut))
    return sortie


def souffle_bd():
    souffle, poings = toiles(planche("b017_20", 4), planche("b002_04", 13))
    _, debout = toiles(planche("b017_20", 4), planche("b001_09", 4))
    return [assembler(ecarter_pied(poings, 1), souffle, TETE_BD, dy=-1), assembler(ecarter_pied(poings, 2), souffle, TETE_BD),
            retoucher(assembler(debout, souffle, TETE_BD, dy=-1), RETOUCHES["souffle_bd"])]


CREEES = {
    "carapace_b": carapace_b,
    "souffle_h": souffle_h,
    "souffle_d": souffle_d,
    "souffle_b": souffle_b,
    "souffle_bd": souffle_bd,
    "nage_b": lambda: [ImageOps.mirror(im) for im in rangee("b004_05")[2:9]],
    "nage_bd": lambda: [entre(planche("b004_04", 1), planche("b004_04", 4))],
    "nage_bg": lambda: [ImageOps.mirror(im) for im in CREEES["nage_bd"]()],
    "nage_hd_bras": lambda: [tourner_main(planche("b004_02", 1), (51, 40), 22), tourner_main(planche("b004_02", 2), (52, 40), -22, -2)],
    "nage_d_bras": lambda: [entre(planche("b004_03", 2), planche("b004_03", 1), 1 / 3)],
    "nage_bd_bras": lambda: [retoucher(entre(planche("b004_04", 1), planche("b004_04", 2), 1 / 3), RETOUCHES["nage_bd_bras"][0]),
                             retoucher(entre(planche("b004_04", 2), planche("b004_04", 1), 1 / 3), RETOUCHES["nage_bd_bras"][1])],
    "nage_hg_bras": lambda: [ImageOps.mirror(im) for im in CREEES["nage_hd_bras"]()],
    "nage_g_bras": lambda: [ImageOps.mirror(im) for im in CREEES["nage_d_bras"]()],
    "nage_bg_bras": lambda: [ImageOps.mirror(im) for im in CREEES["nage_bd_bras"]()],
}
# Les frames créées sur la toile d'une rangée de la planche, qui se posent à sa place, et non sur la frame posée qui
# leur ressemble le plus.
# Les pixels des frames créées qu'entre laisse de travers, retouchés un à un (D-0120 : « un petit glitch lorsqu'il est
# tout en bas ») : dans la seconde frame du bras de devant de bd, un trait jaune de quatre pixels sur le brassard noir, que
# la frame 2 n'a pas, noirci ; dans la première, un pixel jaune seul au bord de la patte, et sous la patte, cinq pixels
# de la patte brune de la frame 2 (la revue, passe 12) : l'un noirci, au bout des griffes, les quatre autres vidés, sous
# le contour. Dans les deux frames de profil du souffle, des restes de piques dans les trous laissés par la carapace qui
# tourne, un pixel au-dessus d'une pique, et cinq pixels de couleur seuls dans le noir ; dans la dernière de bd, sous la mâchoire, l'épaule du
# souffle sur le brassard, et un bout du brassard qui dépasse (D-0133). Par frame créée, ses pixels « noir » et « vide ».
RETOUCHES = {"nage_bd_bras": [{"noir": [(41, 43), (29, 53)], "vide": [(34, 53), (35, 53), (30, 54), (31, 54)]},
                              {"noir": [(23, 38), (24, 38), (25, 38), (26, 37)], "vide": []}],
             "souffle_d": [{"noir": [(43, 54), (43, 55), (42, 56), (49, 45)], "vide": [(41, 22), (51, 23), (19, 52), (20, 52), (19, 53)]},
                           {"noir": [(54, 33)], "vide": [(42, 17), (34, 22), (33, 23), (34, 23), (33, 24), (34, 24), (48, 24), (49, 24)]}],
             "souffle_bd": {"noir": [(71, 49), (69, 50), (70, 50), (71, 50), (66, 51), (67, 51), (68, 51), (69, 51), (70, 51)],
                            "vide": [(74, 46), (74, 47), (74, 48)]}}


def retoucher(im, retouche):
    """La frame im, ses pixels « noir » passés au noir du contour, ses pixels « vide » vidés (RETOUCHES)."""
    p = im.load()
    for quoi, couleur in (("noir", (0, 0, 0, 255)), ("vide", (0, 0, 0, 0))):
        for q in retouche[quoi]:
            p[q] = couleur
    return im


TOILE_DE = {"nage_bd": "b004_04", "nage_bg": "b004_06", "nage_hd_bras": "b004_02", "nage_d_bras": "b004_03",
            "nage_bd_bras": "b004_04", "nage_hg_bras": "b004_08", "nage_g_bras": "b004_07", "nage_bg_bras": "b004_06"}
# Le point par lequel les frames du souffle de feu se calent l'une sur l'autre (CALES), par direction de
# droite : ce qui touche le sol, ses pieds qui restent posés, de profil et de face ; de dos, ses pieds sans sa queue,
# la planche les garde à leur place, et calé par le bout de sa queue, tout son corps descendait et remontait de 4 px
# avec elle (D-0137 : « des déplacements haut/bas vertical quand il se redresse [...] idem pour haut ») ; de trois
# quarts, où la queue ou un pied entre dans les lignes du bas une frame sur deux (4 à 10 px d'écart), le pied de
# devant : calé par le centre de ses pixels pleins, ses pieds glissaient de 7 ou 8 px quand il se penche (D-0138 : « du
# déplacement latéral au niveau des pieds pour haut côté et bas côté »)
CALE_SOUFFLE = {"h": "pieds-dos", "hd": "pied-hd", "d": "sol", "bd": "pied-bd", "b": "sol"}


def apres_souffle(s, k):
    """Les morceaux de 06 d'après le souffle, par direction de droite s, la k-ième de HUIT : les raccords, puis la pose
    debout. En d et b, chaque frame se cale sur la précédente au plus près en largeur, ses pieds au sol, sans suivre la
    masse que les bras et la carapace déplacent. En h, hd et bd, le calage du souffle."""
    calage = {"cale": CALE_SOUFFLE[s]} if s in ("h", "hd", "bd") else {"suit": True, "sol": True}
    return [T(r, i, i, **calage) for r, i in PONTS[s][1]] + [T(R(1, 9), k + 1, k + 1, **calage)]


def souffle(s, k):
    """Les morceaux du souffle même, 06, par direction de droite s, la k-ième de HUIT : il se cabre, souffle, revient. De face
    (b), ses rangées retouchées (retouchees), et trois sauts d'une image adoucis (D-0134) : quand il se jette en avant
    (b017_05, 8 à 9, le pire des trois quarts, du profil et de la face), une frame créée, la tête et la carapace d'après sur
    les jambes d'avant ; quand il cesse de souffler, b017_05#10 rejouée, la tête qui se relève avant les bras ; quand
    il rentre ses mains (b017_21, 2 à 4), une frame créée, la gueule d'abord, à la place de la 3, où il redescend d'un
    pixel. Le souffle finit sur sa première image, la plus basse : il se relève de là."""
    cale = CALE_SOUFFLE[s]
    if s != "b":
        # de dos, la planche monte la tête d'un pixel de trop à la troisième frame du retour (PLIS)
        return [T(R(17, k + 1), cale=cale), T(R(17, k + 9), fois=3, cale=cale),
                T(f"{'retouche:' if s == 'h' else ''}{R(17, k + 17)}", cale=cale, retour=True)]
    va, tient, revient = f"retouche:{R(17, k + 1)}", R(17, k + 9), f"retouche:{R(17, k + 17)}"
    return [T(va, 1, 8, cale=cale), T("cree:souffle_b", 1, 1, cale=cale), T(va, 9, 10, cale=cale), T(tient, fois=3, cale=cale),
            T(tient, 1, 1, cale=cale), T(va, 10, 10, cale=cale, retour=True), T(revient, 1, 2, cale=cale),
            T("cree:souffle_b", 2, 2, cale=cale), T(revient, 4, 4, cale=cale)]


def carapace(d, k):
    """Les morceaux de 08 pour la direction d, la k-ième de HUIT : debout, il s'accroupit (ACCROUPI), rentre dans sa carapace,
    glisse, en ressort et se redresse ; de face, par des frames créées (carapace_b). Debout plus longtemps quand il
    s'accroupit en moins de frames : les huit directions rentrent, glissent et ressortent ensemble."""
    n, debout, sortie = ACCROUPI.get(d, 1), (R(1, 9), k + 1, k + 1), (R(100, k + 2), 1, 6)
    redresse = T("cree:carapace_b", retour=True) if d == "b" else T(R(42, k + 1), 1, n, envers=True, sol=True)
    return [T(*debout, fois=7 - n), T(R(42, k + 1), 1, n, sol=True), T(*sortie, envers=True, sol=True),
            T(GLISSE[d]), T(*sortie), redresse, T(*debout)]


def rage():
    """Les morceaux de 30, toute la rage à la suite, à gauche (D-0136) : de la pose debout, il baisse la tête, serre le poing
    et grince des dents (b074_01), tremble la tête basse (b074_02), à mi-hauteur (b074_03), levée (b074_04), crie en
    avançant le bras (b079_01, 7), lève le poing au ciel (b074_05), puis l'abaisse (b079_01), et finit sur la première image
    de b074_01, d'où il était parti : la pose debout la suit. Rien que des images de la planche."""
    debout = lambda fois: T(R(1, 9), 7, 7, fois=fois, cale="griffes-g")
    return [debout(4), T(R(74, 1), cale="griffes-g")] + [T(R(74, k), fois=2, cale="griffes-g") for k in (2, 3, 4)] + [
        T(R(79, 1), 7, 7, cale="griffes-g"), T(R(74, 5), 1, 1, cale="griffes-g"), T(R(74, 5), 3, cale="griffes-g"),
        T(R(79, 1), cale="griffes-g"), debout(1)]


def frames(liste):
    """Des frames (rangée, frame) en peu de mots : celles d'une même rangée, qui se suivent, réunies ; les frames créées,
    par leur nombre."""
    groupes = []
    for r, i in liste:
        if groupes and groupes[-1][0] == r:
            groupes[-1][1].append(str(i))
        else:
            groupes.append((r, [str(i)]))
    return " ".join(("une frame créée" if len(n) == 1 else f"{len(n)} frames créées") if r.startswith("cree:")
                    else f"{r}#{','.join(n)}" for r, n in groupes)

# Les actions : (fichier, titre, mode, [(case, légende, [morceaux], miroir)]). Le mode « action »
# joue les cases ensemble et tient leur dernière image ; « boucle » boucle chacune sur elle-même.
# Les cases de la nage, 04. La dernière frame de chaque rangée redit la première : la boucle la saute. De face, la
# rangée est un aller-retour (1 à 6, puis 5 à 1) où le bras droit de l'image monte, reste tendu et redescend (2 à 10)
# et le gauche sort et rentre d'un coup (1) : le bras gauche fait la brasse du droit en miroir, des frames créées
# (CREEES, D-0111). De dos, les deux bras font leur coup ensemble (1 à 4, puis 3 à 2) ; de trois quarts et de profil,
# un coup d'une frame (2), puis un coup de plusieurs (4 à 8, de profil 4 à 6) : en bd et bg (son miroir, au pixel), le
# bras de devant avance d'un coup à la 2, puis le bras du fond sort d'un coup (4 après 1, 1 après 4) : la frame créée
# qui relie la 1 et la 4, à l'aller et au retour (CREEES, D-0114) ; et celles qui font sortir et rentrer le bras de la
# 2 (D-0119), en bd, bg, hd, hg, d et g. De dos (D-0120 : « h nage plus vite que les autres »), les bras tendus et les
# bras le long du corps (1 et 4) tenus deux frames : 8 frames, la brasse en 800 ms comme ailleurs. Les frames créées
# entre ses poses (entre) sortaient identiques à leurs voisines : le dos monte d'un pixel à chaque pose, et ses bras
# changent de dessin, qu'aucune région ne suit.
# En bd et bg, le coup de 4 à 8 est un aller-retour sur la planche (4 5 6 5 4 : la 7 redit la 5, la 8 la 4, au pixel) ;
# à la 6, le bras de devant est au plus loin derrière lui : sa patte recule de 5 px, sur le pied, et se retourne, ses
# griffes cachées. Jouée une seule frame, 60 ms (lu dans le GIF), elle passait comme un éclair (D-0121 : « le bras
# avant glitch une fois tout derrière [...] le glitch ne dure qu'une frame ») : elle est tenue deux frames, comme les
# poses extrêmes de h, 80 ms ; l'humain l'a vue corrigée (D-0122). Les frames créées entre la 5 et la 6 (entre, rayon
# 6 à 14) sortaient brouillées : le bras n'y fait pas que se déplacer, son dessin change.
def nage():
    cases = []
    for k, d in enumerate(HUIT):
        r = R(4, k + 1)
        bras = f"cree:nage_{d}_bras"
        if d == "b":
            legende, m = f"{d} · {r} 2 à 10, puis frames créées : 3 à 9 en miroir", [T(r, 2, 10), T("cree:nage_b", 1, 7)]
        elif d in ("bd", "bg"):
            legende = (f"{d} · {r} 1, 2 frames créées, 2, les mêmes à l'envers, 3, une frame créée, 4, 5, 6 (2 fois), "
                       "7, 8, la même")
            m = [T(r, 1, 1), T(bras, 1, 2), T(r, 2, 2), T(bras, 1, 2, envers=True), T(r, 3, 3), T(f"cree:nage_{d}", 1, 1), T(r, 4, 5),
                 T(r, 6, 6, fois=2), T(r, 7, 8), T(f"cree:nage_{d}", 1, 1)]
        elif d == "h":
            legende = f"{d} · {r} 1 (2 fois), 2, 3, 4 (2 fois), 5, 6"
            m = [T(r, 1, 1, fois=2), T(r, 2, 3), T(r, 4, 4, fois=2), T(r, 5, 6)]
        elif d in ("hd", "hg"):
            legende, m = f"{d} · {r} 1, 2 frames créées, 2 (2 fois), les mêmes à l'envers, 3 à 8", [
                T(r, 1, 1), T(bras, 1, 2), T(r, 2, 2, fois=2), T(bras, 1, 2, envers=True), T(r, 3, 8)]
        else:
            legende, m = f"{d} · {r} 1, une frame créée, 2, la même, 3 à 6", [
                T(r, 1, 1), T(bras, 1, 1), T(r, 2, 2), T(bras, 1, 1), T(r, 3, 6)]
        cases.append((d, legende, m, False))
    return cases


# Chaque coup de bras dure COUP ms, dans toutes les directions, ses frames à parts égales (D-0119 : « ils ne nagent pas
# tous a la meme vitesse selon la direction (un coup de bras ne se fait pas dans la meme durée) »). Les frames de chaque
# coup, par direction : de dos, les deux bras font leur coup ensemble, sortir puis rentrer, la brasse en deux temps de
# COUP ms (D-0120 : en un seul, h nageait deux fois plus vite), ses poses extrêmes tenues deux frames ; ailleurs, deux
# coups l'un après l'autre. Avec 400 ms, la face garde le rythme que l'humain a validé (50 ms par frame, D-0114) ; le
# profil, le plus lent, 100 ms. En bd et bg, le second coup compte la 6 deux fois (D-0121) ; en hd et hg, le premier, la 2 (D-0137).
COUP = 400
COUPS = {"h": [4, 4], "hd": [7, 6], "d": [4, 4], "bd": [6, 9], "b": [8, 8], "bg": [6, 9], "g": [4, 4], "hg": [7, 6]}
NAGE = nage()


# 04 bis (D-0138 : « est ce qu'on aurait une transition neutre-> nage ou nage -> neutre par un saut ou truc dans le genre ? »).
# Entrer : le saut de 07 bis, puis la première image de sa réception (b002, 1), où il retombe les pieds en l'air, les bras
# vers le bas, mains ouvertes, déjà presque la brasse. Sortir : il prend son élan (b042, 5, sans quoi ses bras montaient d'un
# coup), s'élance de l'eau (6 et 7), retombe et se redresse (b002). Rien que des images de la planche, hors les frames créées de la brasse même. Il quitte la nage sur l'image où ses
# bras sont le plus en avant, la plus proche de celles où il s'élance : SORTIE, sa place dans le tour de 04 (NAGE) ; il y entre sur
# la suivante, pour que chaque direction nage TOURS brasses entières, dans le même temps.
SORTIE = {"h": 3, "hd": 5, "d": 3, "bd": 12, "b": 1}   # par direction de droite, les autres en sont les miroirs
TOURS = 2
NAGE_ET_SAUT = "04bis-entre-et-sort-de-la-nage"


def une_a_une(morceaux):
    """Les morceaux d'une boucle, une frame par morceau."""
    sortie = []
    for nom, debut, fin, envers, fois, *_ in morceaux:
        rang = list(range(debut, fin + 1))
        sortie += [T(nom, i, i) for i in (rang[::-1] if envers else rang) * fois]
    return sortie


# Le point par lequel ses pieds restent posés, par direction de droite (CALES) : sur la planche, le pied de devant de bd avance de
# 10 px quand il s'accroupit, puis revenait d'un coup sous la pose debout.
CALE_SAUT = {"h": "pieds-dos", "hd": "pied-hd", "d": "griffes-d", "bd": "pied-bd", "b": "sol"}


def nage_et_saut(d, k):
    """Les morceaux de 04 bis pour la direction de droite d, la k-ième de HUIT."""
    debout, saut, retombe, pieds = (R(1, 9), k + 1, k + 1), R(42, k + 1), R(2, k + 1), CALE_SAUT[d]
    tour = une_a_une(NAGE[k][2])
    tour = tour[SORTIE[d]:] + tour[:SORTIE[d]]
    # en l'air, il se cale par sa masse : au plus près de l'image d'avant (07 bis), les bras qui se baissent d'un coup le
    # poussaient de 4 px sur le côté, de face
    en_l_air = [T(saut, 6, 6, fois=2, leve=SAUT[:2], cale="masse-sol"), T(saut, 7, 7, fois=4, leve=SAUT[2:], cale="masse-sol"),
                T(retombe, 1, 1, cale="masse-sol")]
    # la première image de la nage, son bas sur celui de Bowser qui retombe ; à la fin, il retombe sur ses pieds du début
    return ([T(*debout, fois=4, cale=pieds), T(saut, 1, 5, cale=pieds)] + en_l_air
            + [T(tour[0][0], tour[0][1], tour[0][2], sol=True)] + (tour * TOURS)[1:] + [T(saut, 5, 5, cale="masse-sol")] + en_l_air
            + [T(retombe, 2, 14 if d == "h" else None, cale=pieds, sol=True), T(*debout, cale=pieds)])


def durees_nage_et_saut(d, n):
    """La durée de chacune des n frames de 04 bis : IMAGE, sauf celles de la nage, qui gardent le rythme de 04 (COUP, COUPS)."""
    d, arrondi = MIROIR.get(d, d), lambda t: math.floor(t / GRILLE + 0.5) * GRILLE
    departs = [arrondi(k * COUP + i * COUP / c) for k, c in enumerate(COUPS[d]) for i in range(c)] + [COUP * len(COUPS[d])]
    tour = [fin - debut for debut, fin in zip(departs, departs[1:])]
    tour = (tour[SORTIE[d]:] + tour[:SORTIE[d]]) * TOURS
    avant = 4 + 5 + len(SAUT) + 1
    return [IMAGE] * avant + tour + [IMAGE] * (n - avant - len(tour))


ACTIONS = [
    # pas une action : la réponse à la question du centrage (D-0109), la pose debout dans les huit
    # directions l'une après l'autre, calée de trois façons
    ("00-calage", "Debout, se tourne sur place (h, hd, d, bd, b, bg, g, hg) : calé par les pieds, par le haut de la tête, "
     "par le milieu de sa hauteur",
     "boucle", [(k, legende, [T(R(1, 9), cale=cale)], False)
                for k, (cale, legende) in enumerate([("pieds", "par les pieds : l'aperçu, l'extraction (ADR-0004)"),
                                                     ("tete", "par la tête : le jeu aujourd'hui (assets/player)"),
                                                     ("milieu", "par le milieu de sa hauteur")])]),
    ("01-marche", "Marche, dans les huit directions",
     "boucle", [(d, f"{d} · {R(1, k + 1)}", [T(R(1, k + 1))], False) for k, d in enumerate(HUIT)]),
    ("02-debout", "Debout, immobile, dans les huit directions (une image chacune)",
     "boucle", [(d, f"{d} · b001_09, image {k + 1}", [T(R(1, 9), k + 1, k + 1)], False) for k, d in enumerate(HUIT)]),
    ("03-respire", "Debout, respire sur place, dans les huit directions",
     "boucle", [(d, f"{d} · {R(61, k + 1)}", [T(R(61, k + 1))], False) for k, d in enumerate(HUIT)]),
    # la réception (b002, l'ancien 04) n'est pas une boucle : c'est la fin du saut, réunie à 07 (D-0107).
    # chaque coup de bras dans le même temps (COUP, COUPS), et le coup d'une frame de hd, d, g et hg qui sort et rentre
    # en plusieurs (D-0119) ; l'ancien 04 bis, devenu 04 quand la première nage a été retirée (D-0118, D-0122)
    ("04-nage", "Nage la brasse, dans les huit directions, chaque coup de bras dans le même temps", "boucle", NAGE),
    (NAGE_ET_SAUT, "Entre dans l'eau et en sort par un saut, huit directions : debout, s'accroupit, saute, retombe à la nage, fait "
     f"{TOURS} brasses, s'élance hors de l'eau, retombe accroupi et se redresse",
     "action", [(d, f"{d}{'' if d == s else f' (miroir de {s})'} · {R(42, k + 1)} {R(2, k + 1)}#1, la nage de 04{'' if d == 'h' else ' et ses frames créées'}, {R(42, k + 1)}#5,6,7 "
                    f"{R(2, k + 1)}", nage_et_saut(s, k), d != s)
                for d, s, k in ((d, MIROIR.get(d, d), HUIT.index(MIROIR.get(d, d))) for d in HUIT)]),
    ("05-coup-de-poing", "Coup de poing, huit directions, de deux façons : en haut glissé (arme, frappe, tient le poing en "
     "glissant en avant, revient), en bas sur place (arme, frappe, tient, revient) ; de la pose debout à la pose debout",
     # chaque image du coup est où la planche la met (PAS, APPUIS), et la pose debout, avant et après, à la même place. La tenue du
     # glissé est de deux ou trois images qui reviennent, le poing qui vibre ; celle du sur place n'en a que deux sur la
     # planche, la frappe (il se fend en avant) puis le poing tenu : la frappe une fois, le poing tenu cinq,
     # six frames comme le glissé ; son bras revenait aussitôt (D-0111). Rejouées ensemble, les deux images
     # le faisaient frapper trois fois (la revue, passe 6). Le sur place sous le glissé, et non à côté : côte à
     # côte, le GIF était si large que la page le réduisait (D-0114). La pose debout l'encadre (D-0138 : « C'est pas neutre au
     # debut/fin toujours ? ») : l'aperçu passait de la fin au début du coup sans elle, et la page disait rouge un passage plus
     # doux, dans les huit directions, que deux de ceux que le coup fait lui-même
     "action", [((ROSE[d][0], ROSE[d][1]), f"glissé · {d} · {R(16, k + 1)} {R(16, k + 9)}",
                 [T(R(1, 9), k + 1, k + 1, fois=4), T(R(16, k + 1), cale="grille"), T(R(16, k + 9), cale="grille"), T(R(1, 9), k + 1, k + 1)], False)
                for k, d in enumerate(HUIT)]
               + [((ROSE[d][0], ROSE[d][1] + 3), f"sur place · {d} · {R(16, k + 25)} {R(16, k + 33)} (2 : 5 fois) {R(16, k + 41)}",
                   [T(R(1, 9), k + 1, k + 1, fois=4), T(R(16, k + 25), cale="grille"), T(R(16, k + 33), 1, 1, cale="grille"),
                    T(R(16, k + 33), 2, 2, cale="grille", fois=5), T(R(16, k + 41), cale="grille"), T(R(1, 9), k + 1, k + 1)], False)
                  for k, d in enumerate(HUIT)]),
    ("06-souffle-de-feu", "Souffle du feu, huit directions, de la pose debout à la pose debout (se cabre, inspire, souffle, "
     "revient) ; avant et après le souffle, des frames créées ou d'autres actions ; les flammes manquent",
     # une direction de gauche est le miroir de celle de droite, comme sur la planche (b001_09, b017, b061).
     # Les pieds restent posés : chaque frame calée sur la précédente par ce qui touche le sol (la planche
     # fait glisser les pieds de 9 px pendant qu'il se cabre, en d)
     "action", [(d, f"{d}{'' if d == s else f' (miroir de {s})'} · {R(17, k + 1)} {R(17, k + 9)} {R(17, k + 17)}{', retouchées, 2 frames créées' if s == 'b' else ', la 3 retouchée' if s == 'h' else ''}\n"
                    f"avant : {frames(PONTS[s][0])}\naprès : {frames(PONTS[s][1])}",
                 [T(R(1, 9), k + 1, k + 1, fois=4, cale=CALE_SOUFFLE[s])] + [T(r, i, i, cale=CALE_SOUFFLE[s]) for r, i in PONTS[s][0]]
                 + souffle(s, k) + apres_souffle(s, k), d != s)
                for d, s, k in ((d, MIROIR.get(d, d), HUIT.index(MIROIR.get(d, d))) for d in HUIT)]),
    ("07-saute", "S'accroupit, saute bras levés, retombe accroupi, fléchit plusieurs fois sur ses jambes, puis se "
     "redresse, huit directions",
     # la réception, b002 (l'ancien 04), suit l'élan b042 ; la dernière frame de b002_01 est une icône
     "action", [(d, f"{d} · {R(42, k + 1)} {R(2, k + 1)}", [T(R(42, k + 1)), T(R(2, k + 1), 1, 14 if k == 0 else None)], False)
                for k, d in enumerate(HUIT)]),
    ("07bis-saute-plus-longtemps", "Le même saut, huit directions, plus longtemps en l'air : l'envol et le haut du saut "
     "tenus, Bowser soulevé par l'aperçu",
     # sur la planche, le saut ne dure que deux frames (b042, 6 et 7), dessinées sans quitter le sol : en jeu,
     # c'est le déplacement du sprite qui le montrera. Ici, l'envol tenu deux fois, le haut du saut quatre, et
     # Bowser soulevé sur une parabole de 16 px au plus (D-0111). La planche dessine le haut du saut plus ou moins
     # haut dans sa case selon la direction, de 9 px au-dessus du sol (hd) à 5 px en dessous (g) : en hd, il sautait
     # plus haut (D-0116). L'envol et le haut du saut se calent sur la frame d'avant par leur bas (sol), et seule
     # la parabole les soulève
     "action", [(d, f"{d} · {R(42, k + 1)} (6 : 2 fois, 7 : 4 fois) {R(2, k + 1)}",
                 [T(R(42, k + 1), 1, 5), T(R(42, k + 1), 6, 6, fois=2, leve=SAUT[:2], suit=True, sol=True),
                  T(R(42, k + 1), 7, 7, fois=4, leve=SAUT[2:], suit=True, sol=True),
                  T(R(2, k + 1), 1, 14 if k == 0 else None)], False)
                for k, d in enumerate(HUIT)]),
    ("08-carapace", "Debout, s'accroupit, rentre dans sa carapace, glisse, en ressort et se redresse, huit directions ; rentrer est "
     "ressortir joué à l'envers",
     # de face, l'humain a préféré la sortie où ses bras restent le long du corps (08 bis, D-0137, D-0138), des frames créées
     "action", [(d, f"{d} · {R(100, k + 2)} {GLISSE[d]}\navant{'' if d == 'b' else ' et après'} : "
                    f"{frames([(R(42, k + 1), i + 1) for i in range(ACCROUPI.get(d, 1))])}{chr(10) + 'après : 3 frames créées' if d == 'b' else ''}",
                 carapace(d, k), False) for k, d in enumerate(HUIT)]),
    ("09-carapace-culbute", "La carapace seule, qui culbute en l'air, huit séries",
     # la planche déplace la carapace dans sa case (jusqu'à 12 px) : chaque frame calée sur son centre
     "boucle", [(k, R(42, k + 9), [T(R(42, k + 9), cale="masse")], False) for k in range(8)]),
    # le rire de profil (b025) n'y est plus : sans rapport avec celui de face (D-0111)
    # 10 et l'ancien 10 bis dans le même GIF (D-0119). À droite, la rangée b039 suit la planche : il tient le
    # champignon (b039_02, qui boucle avec b039_01), le mange (b039_03), serre les poings (b039_04), puis porte les
    # mains à son visage (b039_05), le début du rire ; ses cases sont mal posées sur la planche (tout le sprite, pieds
    # compris, bouge de 4 px) : calées par les pieds. Les deux cases sont centrées sur les pieds (PAR_LES_PIEDS) : à
    # gauche, sans rien dans les mains, les pieds et la masse tombent sur la même colonne
    ("10-rit", "Rit, de face : porte les mains à son visage, glousse derrière, puis rit la tête renversée, gueule grande "
     "ouverte ; à droite, mange d'abord un champignon et serre les poings",
     "action", [(0, "rit · b039_05 b046_01 b024_01 b024_02",
                 [T(R(39, 5), cale="sol"), T(R(46, 1), fois=2), T(R(24, 1)), T(R(24, 2), fois=2)], False),
                (1, "mange un champignon, puis rit · b039_02 b039_03 b039_04 b039_05 b046_01 b024_01 b024_02",
                 [T(R(39, 2), cale="sol"), T(R(39, 3), cale="sol"), T(R(39, 4), cale="sol"), T(R(39, 5), cale="sol"),
                  T(R(46, 1), fois=2), T(R(24, 1)), T(R(24, 2), fois=2)], False)]),
    ("11-tombe-a-plat-ventre", "Bras en l'air, tombe à plat ventre, puis reste étendu (de face)",
     "action", [(0, "b069_01 b069_02 b069_03", [T(R(69, 1), fois=2), T(R(69, 2)), T(R(69, 3), fois=2)], False)]),
    ("12-livre", "Se retourne, sort un livre rouge, le feuillette, le lit, puis le range",
     "action", [(0, "b071_01 b071_02 b071_04 b071_03 b071_05", [T(R(71, 1)), T(R(71, 2)), T(R(71, 4)), T(R(71, 3)), T(R(71, 5))], False)]),
    ("13-leve-le-poing", "Se tourne vers nous et lève le poing, puis l'agite",
     # le bras monte en une frame, de trois quarts à de face (b065_01, 3 à 4) : la planche n'a rien entre les deux,
     # et l'aperçu n'y met plus de frames créées (D-0115, CREEES)
     "action", [(0, "b065_01 b065_02", [T(R(65, 1)), T(R(65, 2), fois=3)], False)]),
    # 14, les Bowser gros réunis (D-0115 à D-0117), supprimé à la demande de l'humain (D-0120) : la planche n'a pas de
    # Bowser gros qui marche, ni qui se déplace dans huit directions ; ses Bowser gros sont de face, sauf à quatre pattes,
    # de profil (b107, b121)
    # b073_01 à b073_04 : leurs trois dernières frames sont 4 px plus loin sur la planche (D-0111) ; chaque
    # frame calée sur le centre de ses pixels pleins, la boule tourne sur place. Le jeu a déjà les quatre
    # premières (D-0114) : les 48 images d'assets/boule sont, au pixel, les trois frames de b073_01 à b073_04,
    # chaque rangée jouée à l'endroit dans une direction, à l'envers dans l'opposée (h : 1, 2, 3 ; b : 1, 3, 2),
    # et posées par le centre de leurs pixels pleins, à 0,4 px près ; des trois autres, le jeu n'a que la
    # première frame, la même que celle des quatre.
    ("14-boule-a-pics", "Roulé en boule à pics, roule sur lui-même, sept séries",
     "boucle", [(k, f"{n}\n{jeu}", [T(n, cale="masse")], False)
                for k, (n, jeu) in enumerate([(R(73, 1), "dans le jeu : h\net b, à l'envers"),
                                              (R(73, 2), "dans le jeu : hd\net bg, à l'envers"),
                                              (R(73, 3), "dans le jeu : d\net g, à l'envers"),
                                              (R(73, 4), "dans le jeu : bd\net hg, à l'envers"),
                                              (R(73, 10), "pas dans le jeu"), (R(73, 11), "pas dans le jeu"),
                                              (R(73, 12), "pas dans le jeu")])]),
    ("15-culbute", "Culbute en l'air, roulé sur lui-même, dans les huit directions",
     "boucle", [(d, f"{d} · {R(73, k + 17)}", [T(R(73, k + 17))], False) for k, d in enumerate(HUIT)]),
    ("16-tombe-du-ciel", "Tombe du ciel, vu de dessus, en agitant les bras, et s'écrase à plat",
     "action", [(0, "b077_02 b082_01", [T(R(77, 2)), T(R(82, 1))], False)]),
    ("17-se-releve", "Étendu à plat ventre, se relève (de face, deux versions)",
     "action", [(0, "b175_01 b175_02", [T(R(175, 1)), T(R(175, 2))], False),
                (1, "b166_01 b169_01", [T(R(166, 1)), T(R(169, 1))], False)]),
    ("18-pousse", "De profil, se met en position, puis pousse devant lui, à droite et à gauche",
     "action", [(0, "d · b020_01 b006_01", [T(R(20, 1)), T(R(6, 1), fois=2)], False),
                (1, "g · b020_02 b006_02", [T(R(20, 2)), T(R(6, 2), fois=2)], False)]),
    # retirés (D-0111) : l'ancien 23, b139_01, deux poses sans lien, à plat ventre puis roulé en boule ; l'ancien 24.
    # Supprimés à la demande de l'humain (D-0119) : 20, rugit tête levée de profil (b043_02, b043_06) ; 21, le buisson
    # (b118_01, b126_01, b127, b136_01) ; 22, étendu à plat ventre, se débat (b147_02 à b147_06)
    # 19 et 20 étaient un seul aperçu, l'ancien 19 : « en réalité il y a deux groupes : bowser énervé dand 4
    # directions, et bowser qui tire un truc, tu peux séparer en deux » (D-0122)
    # b056_01, de face, les poings serrés et baissés, vient de 30 (D-0135 : « il ne devrait pas plutot etre en variante b
    # du 19 ? »), dont les autres cases sont de profil, la main ouverte devant lui ; elle est sous l'autre b
    ("19-poings-serres", "Énervé, serre les poings et les dents, dans quatre directions ; de face, de deux façons, les "
     "poings levés ou baissés",
     "boucle", [((k, 0), f"{d} · {R(21, k + 1)}", [T(R(21, k + 1))], False) for k, d in enumerate(["h", "d", "b", "g"])]
               + [((2, 1), f"b, poings baissés · {R(56, 1)}", [T(R(56, 1))], False)]),
    # de trois quarts (bd), arc-bouté, les poings l'un devant l'autre, comme sur une corde : b124_01 tire les dents
    # serrées, les yeux levés ; b125_01, la gueule fermée, les yeux plissés ; b131_01 commence comme b124_01, puis
    # rejette la tête en arrière, un poing devant le visage, gueule ouverte. Ses pieds fixes (D-0120, D-0121) : la planche
    # le dessine de plus en plus à droite dans sa case, ses pieds de 15 px, puis il revenait d'un coup au début de la
    # boucle ; chaque frame se cale sur la première par ses pieds, la version que l'humain a validée (l'ancien 19 bis)
    ("20-tire-arc-boute", "Tire quelque chose vers lui, arc-bouté, de trois quarts (bd) : les dents serrées, les yeux "
     "plissés, puis en rejetant la tête en arrière",
     "boucle", [(0, "dents serrées · bd · b124_01", [T(R(124, 1))], False),
                (1, "yeux plissés · bd · b125_01", [T(R(125, 1))], False),
                (2, "tête rejetée · bd · b131_01, calée par les pieds", [T(R(131, 1), cale="sol")], False)]),
    # l'ancien 27 retiré (D-0114) : de profil, il sautait en tendant le bras vers le haut (b038_01, b038_02)
    ("21-avale-une-boule", "Tient un champignon contre lui, le porte à sa bouche et l'avale (de face) ; le début de la case de droite de 10",
     # ses cases sont mal posées sur la planche (tout le sprite bouge, pieds compris, de 1 à 4 px) : calées
     # par les pieds (D-0111), comme 22 ; centré sur ses pieds, sans le champignon (PAR_LES_PIEDS)
     "action", [(0, "b039_02 b039_03", [T(R(39, 2), cale="sol"), T(R(39, 3), cale="sol")], False)]),
    ("22-avale-une-carapace", "Sort une carapace verte, la tient, la porte à sa bouche et l'avale (de face)",
     "action", [(0, "b143_02 b143_03 b143_04", [T(R(143, 2), cale="sol"), T(R(143, 3), cale="sol"), T(R(143, 4), cale="sol")],
                 False)]),
    ("23-bouffees-de-profil", "De profil, souffle de petites bouffées, puis porte la main à sa bouche, à droite et à gauche",
     "action", [(0, "d · b138_02 b138_01", [T(R(138, 2)), T(R(138, 1))], False),
                (1, "g · b141_02 b141_01", [T(R(141, 2)), T(R(141, 1))], False)]),
    ("24-pleure", "Assis par terre, de face, pleure en se frottant les yeux avec les poings",
     "boucle", [(0, "b142_03", [T(R(142, 3))], False)]),
    # l'ancien 32 retiré (D-0111)
    ("25-joint-les-mains-et-ricane", "Joint les mains devant lui, l'air rusé, ricane, puis rit gueule ouverte (de face)",
     "action", [(0, "b008_01 b008_02 b008_03 b008_04",
                 [T(R(8, 1)), T(R(8, 2), fois=2), T(R(8, 3)), T(R(8, 4), fois=2)], False)]),
    # quand il décroise les bras, la planche le dessine de plus en plus à droite dans sa case, de 3 px (b012_02) à 6
    # (b050_02), la tête, la carapace et les pieds ensemble : il glissait sur le côté (D-0116). Chaque frame se cale sur
    # la précédente par le centre de sa masse en largeur, et par son bas en hauteur (masse-sol)
    ("26-bras-croises", "Bras croisés, hoche la tête, puis décroise les bras (de face, deux versions)",
     "action", [(0, "b012_01 b012_02", [T(R(12, 1), cale="masse-sol"), T(R(12, 2), cale="masse-sol")], False),
                (1, "b051_01 b050_01 b050_02", [T(R(51, 1), cale="masse-sol"), T(R(50, 1), cale="masse-sol"),
                                                T(R(50, 2), cale="masse-sol")], False)]),
    # l'ancien 35 retiré : b015_01 redit la marche de face de 01 (b001_05), frame pour frame, au contour près (0,92 à
    # 0,98 de part commune) ; ce qui semblait agiter les poings, ce sont les bras de la marche (D-0111). De face, quand
    # il tend le bras, la planche le dessine de plus en plus à gauche dans sa case, de 6 à 7 px (b054_01, 1 à 5 ; b054_02),
    # ses pieds avec lui : il glissait sur le côté (D-0117). Chaque frame se cale sur la première par ses pieds (sol), et
    # non par sa masse, que le bras tendu tire à droite
    # la case de dos, de trois quarts (hg · b094_01 b094_02), supprimée à la demande de l'humain (D-0119)
    ("27-tend-le-bras", "Se tourne et tend le bras sur le côté, puis le garde tendu (de face)",
     "action", [(0, "b · b054_01 b054_02", [T(R(54, 1), cale="sol"), T(R(54, 2), fois=2, cale="sol")], False)]),
    # 28, rugit accroupi (b035, b044, b162, b072), supprimé à la demande de l'humain (D-0120)
    # les mains sur les joues (b153_01, b153_02, b154_01) retiré, à la demande de l'humain (D-0115)
    # ses autres cases retirées à la demande de l'humain (D-0120) : h (b036_01, b047_01), d (b045_01), b (b036_02,
    # b047_02, b053_03, b059_01), g (b045_02), bd (b052_02, b052_03)
    ("28-parle", "Parle, la gueule qui s'ouvre et se ferme (de face)",
     "boucle", [(0, "b · b053_02", [T(R(53, 2))], False)]),
    # l'ancien 41, assis par terre (b066_01, b163_01, b133_03, b120_01) : des Bowser gros, réunis à l'ancien 14 (D-0115), supprimé en D-0120
    # chaque rangée : la garde (1), le premier coup (2), puis quatre images qui reviennent (3 à 6 : C D E D, jusqu'à 18).
    # Après la rangée, l'aperçu repartait de la 2, et les poings sautaient de la fin du cycle à la garde (D-0120 : « ses
    # points partent et reviennent d'un coup ») : il reprend maintenant le cycle à la 3, qui suit la 18
    ("29-boxe", "Se met en garde et enchaîne les coups de poing, dans quatre directions",
     "action", [(d, f"{d} · {R(70, k + 1)}, puis 3 à 18 deux fois", [T(R(70, k + 1)), T(R(70, k + 1), 3, fois=2)], False)
                for k, d in enumerate(["h", "d", "b", "g"])]),
    # chaque frame calée sur la première par les griffes du pied de devant : la planche le fait glisser de 1 à 5 px par
    # frame quand le poing monte et descend, et de 1 px par frame dans deux des trois rages (b074_03, b074_04 et leurs
    # miroirs), avant de le ramener d'un coup (D-0136 : « fixe aussi les pieds »). En haut, tout à la suite (D-0136), rage() ; à droite, son miroir : les rangées de droite sont, au pixel,
    # les miroirs de celles de gauche (b108 de b074_01 et b074_02, b112_01 de b074_03, b111_01 de b074_04, b111_02 et
    # b116_01 de b074_05 et b079_01). Deux des trois rages seules, en bas, bouclent (REMPLIR)
    ("30-poing-au-ciel-et-rage", "De profil, à gauche et à droite. En haut, toute la rage à la suite : debout, serre le poing, grince "
     "des dents, la tête de plus en plus haute, lève le poing au ciel, l'abaisse, puis revient debout. Au milieu, lève le poing "
     "au ciel, l'abaisse en criant, puis grince des dents. En bas, il grince des dents, seul : la tête à mi-hauteur, puis levée",
     "action", [((0, 0), "g · tout à la suite · b074_01 b074_02 b074_03 b074_04 b079_01#7 b074_05 b079_01", rage(), False),
                ((1, 0), "d · tout à la suite (miroir de g) · b108_01 b108_02 b112_01 b111_01 b111_02 b116_01", rage(), True),
                ((0, 1), "g · b074_05 b079_01 b074_01 b074_02",
                 [T(R(74, 5), 1, 1, cale="griffes-g"), T(R(74, 5), 3, cale="griffes-g"), T(R(79, 1), cale="griffes-g"),
                  T(R(74, 1), cale="griffes-g"), T(R(74, 2), fois=2, cale="griffes-g")], False),
                ((1, 1), "d · b111_02 b116_01 b111_02 b108_01 b108_02",
                 [T(R(111, 2), 1, 1, cale="griffes-d"), T(R(116, 1), cale="griffes-d"), T(R(111, 2), 2, cale="griffes-d"),
                  T(R(108, 1), cale="griffes-d"), T(R(108, 2), fois=2, cale="griffes-d")], False)]
               + [((x, y), f"{d} · {r}", [T(r, fois=REMPLIR, cale=f"griffes-{d}")], False)
                  for x, y, d, r in ((0, 2, "g", R(74, 3)), (1, 2, "d", R(112, 1)), (0, 3, "g", R(74, 4)), (1, 3, "d", R(111, 1)))]),
    ("31-grand-coup-de-poing", "Grand coup de poing de profil : arme le poing derrière lui, frappe de bas en haut dans une "
     "traînée jaune, puis garde le poing levé en criant, à gauche et à droite",
     "action", [("g", "g · b157_01", [T(R(157, 1))], False), ("d", "d · b157_02", [T(R(157, 2))], False)]),
    ("32-saute-sur-place", "De face, s'accroupit, saute sur place bras écartés (son ombre au sol), puis retombe accroupi",
     "action", [(0, "b176_01", [T(R(176, 1))], False)]),
    ("33-blesse", "Blessé, couvert de pansements, un bras dans le plâtre (de face) : se redresse en criant, la tête d'abord "
     "renversée ; crie ; parle ; regarde autour de lui ; tourne la tête ; ouvre la main",
     "boucle", [((0, 0), "se redresse · b146_01", [T(R(146, 1))], False), ((1, 0), "crie · b170_01", [T(R(170, 1))], False),
                ((2, 0), "parle · b170_05", [T(R(170, 5))], False), ((0, 1), "regarde · b170_02", [T(R(170, 2))], False),
                ((1, 1), "tourne la tête · b170_04", [T(R(170, 4))], False),
                ((2, 1), "ouvre la main · b170_03", [T(R(170, 3))], False)]),
    ("34-regarde-a-gauche-et-a-droite", "Debout, de face, regarde à gauche et à droite",
     "boucle", [(0, "b137_01", [T(R(137, 1))], False)]),
    ("35-se-tourne-et-crie", "De face, crie, les mains devant lui, puis se tourne vers sa droite en criant, et crie de "
     "profil en se penchant en avant",
     "action", [(0, "d · b155_01 b156_01 b158_01 b152_01", [T(R(155, 1)), T(R(156, 1)), T(R(158, 1)), T(R(152, 1))], False)]),
    # 37, abat le bras de profil (b159_01, et sa droite en miroir), supprimé à la demande de l'humain (D-0120)
    ("36-rugit-bras-ecartes", "Accroupi, bras écartés, rugit, la gueule qui s'ouvre grand : de dos et de face, deux versions ; "
     "puis de face, la gueule grande ouverte",
     "boucle", [((0, 0), "h · b055_01", [T(R(55, 1))], False), ((1, 0), "b · b055_02", [T(R(55, 2))], False),
                ((2, 0), "h · b102_01", [T(R(102, 1))], False), ((3, 0), "b · b102_02", [T(R(102, 2))], False),
                ((0, 1), "b · b167_01", [T(R(167, 1))], False)]),
    ("37-se-gonfle-et-se-tourne", "De face, bras écartés, serre les dents en se gonflant, puis se tourne vers sa gauche en "
     "rugissant, et reste penché en avant, de profil",
     "action", [(0, "g · b135_03 b135_04", [T(R(135, 3), fois=2), T(R(135, 4))], False)]),
    # 40, sursaute et sourit (b164_01), supprimé à la demande de l'humain (D-0120)
    # l'ancien 55 (D-0115, D-0116) : b151_01 enchaîne des boucles de trois images, chacune jouée trois fois ou plus : il se
    # débat en tombant, tourné à gauche (1 à 9), assis de face, les dents serrées (10 à 18), étalé par terre (19 à 27), se
    # débat en tombant, tourné à droite (28 à 36, au pixel le miroir de 1 à 9), puis étalé (37 à 49, les images de 19 à 21).
    # L'étalé ouvre 38 : la première frame de b142_01 est au pixel la sienne (b151_01#19). La chute (l'ancien 38) et l'assis
    # (l'ancien 40), supprimés à la demande de l'humain (D-0133) ; 38 est l'ancien 39. La fin de b142_01, assis les poings
    # au sol, est celle de 22 (b143_04, 17 et 18)
    ("38-etale-se-redresse-et-boude", "Étalé par terre, de face, se soulève et se redresse assis, les poings au sol, "
     "détourne longuement la tête, puis revient de face",
     "action", [(0, "b151_01, 19 à 27 · b142_01", [T(R(151, 1), 19, 27), T(R(142, 1))], False)]),
]


# Les frames de la recette qui portent plusieurs sprites joints : {rangée: {frame: (sprites, pas)}},
# frames comptées depuis 1, le pas en pixels de la planche. Trouvées en cherchant, dans les cellules
# seules, un motif qui se répète à un pas fixe, puis vues une à une. b158_02 (frame 15) et b160_01
# (frame 1) n'y sont pas : leurs sprites se chevauchent, aucune coupe ne les sépare.
JOINTES = {
    "b011_01": {1: (2, 55)}, "b012_02": {4: (2, 55)}, "b031_01": {2: (3, 73)}, "b049_01": {1: (2, 55)},
    "b053_01": {1: (6, 61)}, "b059_01": {1: (6, 61)}, "b062_01": {1: (2, 55)}, "b063_02": {4: (2, 55)},
    **{f"b067_0{k}": {1: (6, 63)} for k in range(1, 6)}, "b067_11": {1: (11, 63)}, "b068_01": {4: (5, 75)},
    "b109_01": {1: (6, 63)}, "b109_02": {1: (32, 63)}, "b119_01": {8: (3, 73)}, "b124_01": {1: (2, 68)},
    "b125_01": {1: (2, 67)}, "b127_03": {2: (6, 69)}, "b128_01": {3: (3, 71)}, "b128_02": {4: (3, 71)},
    "b136_01": {1: (5, 69), 2: (2, 69)}, "b155_01": {1: (2, 49)},
}
# Les frames de la recette qui portent deux sprites l'un au-dessus de l'autre : {rangée: [frames]},
# frames comptées depuis 1. Chacune devient deux frames, celui du haut puis celui du bas.
EMPILEES = {"b074_05": [1], "b111_02": [1]}
JEU = 8      # px : de combien une coupe peut s'écarter du pas, pour passer entre deux sprites
MARGE_J = 8  # px laissés à gauche des sprites séparés, qui peuvent déborder un peu de leur pas


def couture(alpha, largeur, hauteur, centre):
    """La coupe entre deux sprites joints : une colonne par ligne, autour de centre, qui bouge d'au
    plus un pixel d'une ligne à l'autre et sépare le moins de pixels pleins voisins (chemin le
    moins coûteux, ligne après ligne). Un pixel dont x est à gauche de la coupe va à gauche."""
    xs = range(max(1, centre - JEU), min(largeur - 1, centre + JEU) + 1)
    cout = lambda x, y: (1 if alpha[x, y] and alpha[x - 1, y] else 0) + abs(x - centre) / 1000
    total = {x: cout(x, 0) for x in xs}
    retour = []
    for y in range(1, hauteur):
        nouveau, venu = {}, {}
        for x in xs:
            p = min((q for q in (x - 1, x, x + 1) if q in total), key=lambda q: total[q])
            nouveau[x], venu[x] = total[p] + cout(x, y), p
        total = nouveau
        retour.append(venu)
    x = min(total, key=lambda q: total[q])
    chemin = [x]
    for venu in reversed(retour):
        x = venu[x]
        chemin.append(x)
    return chemin[::-1]


def separer(im, sprites, pas):
    """Les sprites d'une frame jointe, chacun ramené à la place du premier, sur une toile élargie de
    MARGE_J à gauche ; chaque pixel plein de la frame tombe dans un seul."""
    alpha = im.getchannel("A").load()
    boite = im.getbbox()
    gauche = boite[0]
    coutures = [couture(alpha, im.width, im.height, gauche + k * pas) for k in range(1, sprites)]
    morceaux = []
    for k in range(sprites):
        masque_k = Image.new("L", im.size, 0)
        m = masque_k.load()
        for y in range(im.height):
            de = coutures[k - 1][y] if k else 0
            a = coutures[k][y] if k < sprites - 1 else im.width
            for x in range(de, a):
                if alpha[x, y]:
                    m[x, y] = 255
        piece = Image.new("RGBA", im.size, (0, 0, 0, 0))
        piece.paste(im, (0, 0), masque_k)
        toile = Image.new("RGBA", (im.width + MARGE_J, im.height), (0, 0, 0, 0))
        decalage = MARGE_J - k * pas
        b = piece.getbbox()
        if b is None or b[0] + decalage < 0:
            raise SystemExit(f"un sprite joint sort de sa place (sprite {k + 1}, pas {pas})")
        toile.paste(piece, (decalage, 0))
        morceaux.append(toile)
    pleins = lambda i: i.getchannel("A").point(lambda v: 255 if v else 0).histogram()[255]
    if sum(pleins(m) for m in morceaux) != pleins(im):
        raise SystemExit("la séparation des sprites joints perd ou double des pixels")
    return morceaux


def empiler(im):
    """Les deux sprites d'une frame empilée, qui se touchent presque : coupée par la couture la moins
    coûteuse d'une ligne à l'autre, autour de la ligne la moins remplie entre eux ; chacun gardé à
    sa colonne, celui du haut descendu pour que ses pieds tombent sur ceux du bas."""
    alpha = im.getchannel("A")
    vides = [alpha.crop((0, y, im.width, y + 1)).histogram()[0] for y in range(im.height)]   # pixels vides par ligne
    pleines = [y for y in range(im.height) if vides[y] < im.width]
    milieu = range(pleines[0] + 20, pleines[-1] - 20)
    centre = max(milieu, key=lambda y: (vides[y], -abs(y - (pleines[0] + pleines[-1]) // 2)))
    t = im.transpose(Image.Transpose.TRANSPOSE)
    chemin = couture(t.getchannel("A").load(), t.width, t.height, centre)
    a = alpha.load()
    haut = Image.new("RGBA", im.size, (0, 0, 0, 0))
    bas = Image.new("RGBA", im.size, (0, 0, 0, 0))
    mh, mb = Image.new("L", im.size, 0), Image.new("L", im.size, 0)
    ph, pb = mh.load(), mb.load()
    for x in range(im.width):
        for y in range(im.height):
            if a[x, y]:
                if y < chemin[x]:
                    ph[x, y] = 255
                else:
                    pb[x, y] = 255
    haut.paste(im, (0, 0), mh)
    bas.paste(im, (0, 0), mb)
    toile = Image.new("RGBA", im.size, (0, 0, 0, 0))
    toile.paste(haut, (0, bas.getbbox()[3] - haut.getbbox()[3]))
    return [toile, bas]


POUSSIERE = 6   # pixels pleins au plus


def sans_poussiere(im):
    """La frame sans ses poussières : quelques pixels isolés sous les pieds, séparés du sprite par des
    lignes vides (b138, 5 px plus bas : ils faisaient poser la case de 30, à droite, 5 px plus haut que
    celle de gauche, D-0111)."""
    a = im.getchannel("A")
    pleines = [y for y in range(im.height) if a.crop((0, y, im.width, y + 1)).getbbox()]
    if not pleines:
        return im
    # la dernière ligne vide entre des lignes pleines : ce qui est en dessous, s'il est assez petit, s'en va
    trous = [y for y in range(pleines[0], pleines[-1]) if y not in set(pleines)]
    if not trous:
        return im
    bas = a.crop((0, trous[-1], im.width, im.height))
    if bas.point(lambda v: 255 if v else 0).histogram()[255] > POUSSIERE:
        return im
    propre = im.copy()
    propre.paste((0, 0, 0, 0), (0, trous[-1], im.width, im.height))
    return propre


def rangee(nom):
    """Les frames d'une rangée, sans leurs poussières, ses sprites joints séparés (JOINTES) ; « g01:b »
    prend la direction b de l'animation g01."""
    if nom.startswith("cree:"):
        return CREEES[nom[5:]]()
    if nom.startswith("retouche:"):
        return retouchees(sur_la_planche(nom))
    dossier, _, serie = nom.partition(":")
    frames, n = [], 1
    while True:
        f = os.path.join(A, dossier, f"{serie}_{n}.png" if serie else f"{n}.png")
        if not os.path.exists(f):
            break
        frames.append(sans_poussiere(Image.open(f).convert("RGBA")))
        n += 1
    if nom in PLACES:
        sprites = [im.crop(im.getbbox()) for im in frames]
        frames = [Image.new("RGBA", (max(x + im.width for im, (x, _) in zip(sprites, PLACES[nom])),
                                     max(y + im.height for im, (_, y) in zip(sprites, PLACES[nom]))), (0, 0, 0, 0)) for _ in PLACES[nom]]
        for grande, im, place in zip(frames, sprites, PLACES[nom]):
            grande.paste(im, place)
    jointes = JOINTES.get(nom, {})
    empilees = EMPILEES.get(nom, [])
    if not (jointes or empilees) or not frames:
        return frames
    sortie = []
    for i, im in enumerate(frames):
        if i + 1 in empilees:
            for piece in empiler(im):
                toile = Image.new("RGBA", (piece.width + MARGE_J, piece.height), (0, 0, 0, 0))
                toile.paste(piece, (MARGE_J, 0))
                sortie.append(toile)
        elif i + 1 in jointes:
            sortie += separer(im, *jointes[i + 1])
        else:
            toile = Image.new("RGBA", (im.width + MARGE_J, im.height), (0, 0, 0, 0))
            toile.paste(im, (MARGE_J, 0))
            sortie.append(toile)
    # toutes recadrées sur la boîte qui les contient toutes, pour garder leur calage
    largeur = max(im.width for im in sortie)
    hauteur = max(im.height for im in sortie)
    toiles = []
    for im in sortie:
        t = Image.new("RGBA", (largeur, hauteur), (0, 0, 0, 0))
        t.paste(im, (0, hauteur - im.height))
        toiles.append(t)
    boites = [t.getbbox() for t in toiles if t.getbbox()]
    boite = (min(b[0] for b in boites), min(b[1] for b in boites), max(b[2] for b in boites), max(b[3] for b in boites))
    return [t.crop(boite) for t in toiles]


def masque(im):
    return im.getchannel("A").point(lambda v: 255 if v else 0)


def superposition(a, b, rayon=None, sol=False):
    """Le décalage de b sur a qui fait coïncider le plus de leurs pixels, et la part commune ; le
    décalage cherché dans un tiers de leur taille, ou dans ±rayon pixels autour de celui qui pose
    le bas de b, en son milieu, sur le bas de a ; avec sol, en x seulement, le bas de b sur le bas de a."""
    ma, mb = masque(a), masque(b)
    na = ma.histogram()[255]
    nb = mb.histogram()[255]
    meilleur = (-1, 0, 0)
    pas_x, pas_y = max(a.width, b.width) // 3, max(a.height, b.height) // 3
    xs, ys = range(-pas_x, pas_x + 1), range(-pas_y, pas_y + 1)
    if rayon is not None:
        ba, bb = a.getbbox(), b.getbbox()
        x0 = (ba[0] + ba[2]) // 2 - (bb[0] + bb[2]) // 2 - (a.width - b.width) // 2
        y0 = ba[3] - bb[3] - (a.height - b.height)
        xs, ys = range(x0 - rayon, x0 + rayon + 1), range(y0, y0 + 1) if sol else range(y0 - rayon, y0 + rayon + 1)
    for dy in ys:
        for dx in xs:
            toile = Image.new("L", ma.size, 0)
            toile.paste(mb, (dx + (a.width - b.width) // 2, dy + a.height - b.height))
            commun = ImageChops.logical_and(ma.convert("1"), toile.convert("1")).convert("L").histogram()[255]
            if commun > meilleur[0]:
                meilleur = (commun, dx + (a.width - b.width) // 2, dy + a.height - b.height)
    commun, x, y = meilleur
    return (x, y), commun / max(1, na + nb - commun)


@functools.cache
def cellules(nom):
    """Les cases d'une rangée dans la recette d'aperçu, (x, y, largeur, hauteur) sur la planche."""
    recette = json.load(open(os.path.join(ICI, "possibilites.json")))["animations"]
    grilles = next(a["grilles"] for a in recette if a["nom"] == nom)
    return [(g["x"] + c * g.get("pasX", 0), g["y"], g["largeur"], g["hauteur"]) for g in grilles for c in range(g["colonnes"])]


@functools.cache
def feuille():
    return Image.open(os.path.join(ICI, "../../planches/bowser-overworld.png")).convert("RGB")


def sur_la_grille(nom, i, im):
    """La place de l'image im, la frame i (comptée depuis 1) d'une rangée du coup de poing, comptée depuis le coin de son pas (PAS), son
    appui posé (APPUIS) : son sprite est cherché sur la planche, l'outil ayant rogné la case de la recette."""
    x, y, l, h = cellules(nom)[i - 1]
    case = feuille().crop((x, y, x + l, y + h))
    b, bi = ImageChops.difference(case, Image.new("RGB", case.size, feuille().getpixel((0, 0)))).getbbox(), im.getbbox()
    if (b[2] - b[0], b[3] - b[1]) != (bi[2] - bi[0], bi[3] - bi[1]):
        raise SystemExit(f"{nom}, {i} : son sprite n'est pas celui de la planche")
    x, y = x + b[0], y + b[1]
    colonne = (x + (b[2] - b[0]) // 2) // PAS[0]
    ax, ay = APPUIS.get((nom, i), (0, 0))
    return x - colonne * PAS[0] - bi[0] + ax, y - COUP_DE_POING - (int(nom[5:]) - 1) * PAS[1] - bi[1] + ay


def entre_deux(neutre, premiere, derniere):
    """Où poser le coin du pas pour que la première et la dernière image du coup, (image, sa place dans le pas), tombent au mieux sur la
    pose debout qui l'encadre, elle en (0, 0) : en y, la première, et ses pieds restent au sol ; en x, les deux à la fois."""
    def communs(im, place, dx, dy):
        toile = Image.new("L", neutre.size, 0)
        toile.paste(masque(im), (place[0] + dx, place[1] + dy))
        return ImageChops.logical_and(masque(neutre).convert("1"), toile.convert("1")).convert("L").histogram()[255]

    (x, y), _ = superposition(neutre, premiere[0], rayon=SUIT)
    x, y = x - premiere[1][0], y - premiere[1][1]
    return max(((x + i, y) for i in range(-4, 5)), key=lambda d: communs(*premiere, *d) + communs(*derniere, *d))


def signature(im):
    """Le sprite d'une frame, rogné : deux frames de même signature montrent la même image au pixel, même
    si la planche la place ailleurs dans sa case (le poing tenu du glissé, qui avance)."""
    b = im.getbbox()
    return (b[2] - b[0], b[3] - b[1], im.crop(b).tobytes())


def sequence(morceaux, miroir):
    """Les frames d'une case, chacune avec sa place : [(image, (x, y))]."""
    places, posees, sortie = {}, [], []
    depuis = None   # la première frame d'un morceau suit marqué retour : la case revient à son début
    au_sol = False  # ce morceau marqué retour garde les pieds au sol (sol)
    levees = []     # de combien chaque frame de la sortie est soulevée (leve)
    for nom, debut, fin, envers, fois, suit, retour, cale, leve, sol in morceaux:
        frames = rangee(nom)
        if not frames:
            raise SystemExit(f"la rangée {nom} manque sous {A}")
        choisies = frames[(debut or 1) - 1:fin or len(frames)]
        if envers:
            choisies = choisies[::-1]
        if cale == "grille":
            numerotees = lambda n, d, f: list(enumerate(rangee(n), 1))[(d or 1) - 1:f]
            if "grille" not in places and not posees:   # le coup seul, sans la pose debout (transitions.py)
                places["grille"] = (0, 0)
            if "grille" not in places:
                dernier = [m for m in morceaux if m[7] == "grille"][-1]
                deux = [(im, sur_la_grille(n, i, im)) for n, (i, im) in ((nom, numerotees(nom, debut, fin)[0]), (dernier[0], numerotees(*dernier[:3])[-1]))]
                (x, y), (px, py), (ex, ey) = entre_deux(posees[-1][0], *deux), posees[-1][1], DEPARTS.get(nom, (0, 0))
                places["grille"] = (px + x + ex, py + y + ey)
            x, y = places["grille"]
            for i, im in numerotees(nom, debut, fin) * fois:
                gx, gy = sur_la_grille(nom, i, im)
                sortie.append((im, (x + gx, y + gy)))
                posees.append(sortie[-1])
                levees.append(0)
            continue
        point = None
        if cale:
            # chaque frame posée sur la première par son point (CALES), et la première sur la dernière
            # frame posée par ce même point
            points = [CALES(im, cale) for im in choisies]
            point = (cale, points[0])
            suit, cale = True, [(round(points[0][0] - x), round(points[0][1] - y)) for x, y in points]
        # une chaîne (suit) se calcule à chaque morceau : le même morceau, plus loin, se cale sur ce qui
        # le précède alors, pas sur sa première place ; une frame créée sur la toile d'une rangée prend sa place
        cle = (len(sortie), nom, debut, fin, envers) if suit else TOILE_DE.get(nom[5:], nom) if nom.startswith("cree:") else nom
        if cle not in places:
            if not posees:
                debut_place = (0, 0)
            elif point:
                im, place = posees[0 if sol else -1]
                (x, y), (px, py) = CALES(im, point[0]), point[1]
                debut_place = (round(place[0] + x - px), round(place[1] + y - py))
            elif suit or sol:
                # une chaîne part de la dernière frame posée ; avec retour, elle est ramenée ensuite
                (dx, dy), _ = superposition(posees[-1][0], choisies[0], rayon=SUIT, sol=sol)
                debut_place = (posees[-1][1][0] + dx, posees[-1][1][1] + dy)
            elif retour:
                # les frames d'une rangée partagent leur toile : poser la dernière pose le morceau
                (dx, dy), _ = superposition(posees[0][0], choisies[-1], rayon=SUIT)
                debut_place = (posees[0][1][0] + dx, posees[0][1][1] + dy)
            else:
                # la frame déjà posée qui ressemble le plus au début de ce morceau
                essais = [(superposition(im, choisies[0]), p) for im, p in posees]
                ((dx, dy), _), p = max(essais, key=lambda e: e[0][1])
                debut_place = (p[0] + dx, p[1] + dy)
            if suit:
                if cale:
                    chaine = [(debut_place[0] + dx, debut_place[1] + dy) for dx, dy in cale]
                else:
                    # chaque frame calée sur la précédente, au plus près (SUIT) ; une frame qui en redit
                    # une d'avant au pixel reprend sa place : une tenue qui vibre ne glisse pas (D-0111)
                    chaine = [debut_place]
                    sig = [signature(im) for im in choisies]
                    for j in range(1, len(choisies)):
                        if sig[j] in sig[:j]:
                            # son sprite là où était celui de la frame qu'elle redit
                            i = sig.index(sig[j])
                            bi, bj = choisies[i].getbbox(), choisies[j].getbbox()
                            chaine.append((chaine[i][0] + bi[0] - bj[0], chaine[i][1] + bi[1] - bj[1]))
                            continue
                        (dx, dy), _ = superposition(choisies[j - 1], choisies[j], rayon=SUIT, sol=sol)
                        chaine.append((chaine[-1][0] + dx, chaine[-1][1] + dy))
                places[cle] = chaine
            else:
                places[cle] = debut_place
        if retour and suit and posees and depuis is None:
            depuis, au_sol = len(sortie), sol
        for f in range(1 if fois == REMPLIR else fois):
            for k, im in enumerate(choisies):
                place = places[cle][k] if suit else places[cle]
                sortie.append((im, place))
                posees.append((im, place))
                levees.append(leve[f * len(choisies) + k] if leve else 0)
    if depuis is not None:
        # depuis le morceau marqué retour, les frames ramenées pour que la dernière tombe sur la première
        # de la case : l'écart réparti sur elles, un peu à chacune, plutôt qu'un saut (D-0110)
        (dx, dy), _ = superposition(sortie[0][0], sortie[-1][0], rayon=SUIT, sol=au_sol)
        ex, ey = sortie[0][1][0] + dx - sortie[-1][1][0], sortie[0][1][1] + dy - sortie[-1][1][1]
        n = len(sortie) - depuis
        sortie = sortie[:depuis] + [(im, (x + round(ex * (k + 1) / n), y + round(ey * (k + 1) / n)))
                                    for k, (im, (x, y)) in enumerate(sortie[depuis:])]
    # les frames soulevées (leve) le sont à la fin, pour que rien ne se cale sur elles
    sortie = [(im, (x, y - h)) for (im, (x, y)), h in zip(sortie, levees)]
    if miroir:
        droite = max(p[0] + im.width for im, p in sortie)
        sortie = [(ImageOps.mirror(im), (droite - p[0] - im.width, p[1])) for im, p in sortie]
    x0 = min(p[0] for _, p in sortie)
    y0 = min(p[1] for _, p in sortie)
    return [(im, (p[0] - x0, p[1] - y0)) for im, p in sortie]


def masse(im):
    """Le centre des pixels pleins d'une frame, dans sa toile."""
    return CALES(im, "masse")


def recentrer(s, mode, vol=False, pieds=False, corps=False):
    """Les frames d'une case, déplacées pour que Bowser soit au milieu de la case en x, et ses pieds sur
    son bas en y (le bas de la plus basse frame en y = 0). Le milieu : le centre de ses pixels pleins, sa
    masse, et non le milieu de sa boîte, qu'un bras tendu élargit (D-0111) ; dans une action, celui de
    la première frame, Bowser tel qu'il commence ; dans une boucle, leur moyenne sur toutes ses frames,
    qu'aucune ne compte plus qu'une autre. Avec pieds, le milieu de ce qui touche le sol, et non la masse :
    un objet qu'il tient ne la tire plus de son côté (PAR_LES_PIEDS). En vol, la masse moyenne tombe sur le
    repère du centre (CENTRE au-dessus du bas) : ce qui culbute en l'air ne pose rien sur le bas de la case. Avec corps, c'est celle
    de la première frame, la pose debout (PAR_LE_CORPS)."""
    centres = [(p[0] + x, p[1] + y) for (im, p), (x, y) in zip(s, (masse(im) for im, _ in s))]
    if pieds:
        centres = [(p[0] + CALES(im, "sol")[0], y) for (im, p), (_, y) in zip(s, centres)]
    if mode == "action":
        milieu = centres[0][0]
    else:
        milieu = sum(x for x, _ in centres) / len(centres)
    if vol:
        bas = sum(y for _, y in centres) / len(centres) + CENTRE
    elif corps:
        bas = round(centres[0][1]) + CENTRE
    else:
        bas = max(p[1] + im.getbbox()[3] for im, p in s)
    return [(im, (p[0] - milieu, p[1] - bas)) for im, p in s]


def plier(texte, largeur, police):
    """Le texte en lignes d'au plus largeur pixels, coupées entre les mots ; ses sauts de ligne gardés. Un mot
    plus long que largeur reste seul sur sa ligne."""
    mesure = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    lignes = []
    for paragraphe in texte.split("\n"):
        ligne = ""
        for mot in paragraphe.split(" "):
            essai = f"{ligne} {mot}" if ligne else mot
            if ligne and mesure.textlength(essai, font=police) > largeur:
                lignes.append(ligne)
                ligne = mot
            else:
                ligne = essai
        lignes.append(ligne)
    return "\n".join(lignes)


def disposer(cases, largeur_case):
    """La place de chaque case dans le GIF, (colonne, ligne) : en rose des vents pour des directions ; sinon à
    sa place dans la grille donnée, ou l'une après l'autre. Une grille ou une file qui passerait LARGEUR va à la
    ligne : chacune de ses lignes coupée en lignes d'autant de cases que LARGEUR en tient (D-0114)."""
    if all(isinstance(c, str) for c in cases):
        colonnes, lignes = sorted({ROSE[c][0] for c in cases}), sorted({ROSE[c][1] for c in cases})
        return {c: (colonnes.index(ROSE[c][0]), lignes.index(ROSE[c][1])) for c in cases}
    grille = {c: c if isinstance(c, tuple) else (i, 0) for i, c in enumerate(cases)}
    colonnes, lignes = sorted({x for x, _ in grille.values()}), sorted({y for _, y in grille.values()})
    tient = max(1, (LARGEUR - 2 * MARGE + ECART) // (largeur_case + ECART))
    if len(colonnes) <= tient:
        return {c: (colonnes.index(x), lignes.index(y)) for c, (x, y) in grille.items()}
    pos, ligne = {}, 0
    for y in lignes:
        rang = sorted((c for c in cases if grille[c][1] == y), key=lambda c: grille[c][0])
        for k in range(0, len(rang), tient):
            for i, c in enumerate(rang[k:k + tient]):
                pos[c] = (i, ligne)
            ligne += 1
    return pos


def rythme(fichier, noms, longueurs):
    """Pour chaque case, l'instant où commence chacune de ses frames, en ms, et la durée d'un tour, sa dernière frame comprise :
    ce que le GIF joue, et ce que l'extraction garde (recette.py)."""
    au_pas = lambda t: math.floor(t / GRILLE + 0.5) * GRILLE
    if fichier == NAGE_EN_COUPS:
        coups = [COUPS[c] for c in noms]
        if [sum(c) for c in coups] != longueurs:
            raise SystemExit(f"{fichier} : les coups de bras ne comptent pas les frames des cases")
        return [([au_pas(k * COUP + i * COUP / n) for k, n in enumerate(c) for i in range(n)], COUP * len(c)) for c in coups]
    if fichier == NAGE_ET_SAUT:
        durees = [durees_nage_et_saut(d, n) for d, n in zip(noms, longueurs)]
        return [([0, *itertools.accumulate(d[:-1])], sum(d)) for d in durees]
    if fichier in ENSEMBLE:
        derniere = ENSEMBLE[fichier] - 1
        instants = [IMAGE * t for t in (0, *PASSAGES[fichier], derniere)]
        frames = [(0, *GUEULE[fichier][MIROIR.get(d, d)], n - 1) for d, n in zip(noms, longueurs)]
        return [([au_pas(float(np.interp(j, f, instants))) for j in range(n)], (derniere + 1) * IMAGE) for f, n in zip(frames, longueurs)]
    pas = RYTHMES.get(fichier, IMAGE)
    return [([i * pas for i in range(n)], n * pas) for n in longueurs]


def gif(fichier, titre, mode, cases):
    seqs = [(case, legende, recentrer(sequence(m, miroir), mode, fichier in VOL, fichier in PAR_LES_PIEDS, fichier in PAR_LE_CORPS))
            for case, legende, m, miroir in cases]
    # une case marquée REMPLIR se répète autant qu'elle tient dans la plus longue des autres
    remplit = [any(mo[4] == REMPLIR for mo in m) for _, _, m, _ in cases]
    longue = max([len(s) for (_, _, s), r in zip(seqs, remplit) if not r] or [1])
    seqs = [(c, l, s * max(1, longue // len(s)) if r else s) for (c, l, s), r in zip(seqs, remplit)]
    # la case : assez large pour la plus grande demi-largeur de part et d'autre du milieu, assez haute pour la plus haute frame
    # au-dessus du bas, et pour ce qui descend dessous (PAR_LE_CORPS : le poing, quand il se fend en avant)
    demi = max(max(max(-p[0], p[0] + im.width) for im, p in s) for _, _, s in seqs)
    cw = math.ceil(2 * demi) * K + 2 * K
    dessous = max(0, max(p[1] + im.getbbox()[3] for _, _, s in seqs for im, p in s)) * K if fichier in PAR_LE_CORPS else 0
    ch = math.ceil(max(max(-p[1] for im, p in s) for _, _, s in seqs)) * K + 2 * K + dessous
    rose = all(isinstance(c, str) for c, _, _ in seqs)
    mesure = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    # une légende peut tenir sur plusieurs lignes : sa largeur est celle de la plus longue
    long = lambda l: max(round(mesure.textlength(ligne, font=F)) for ligne in l.split("\n"))
    # chaque légende pliée à la largeur de sa case, LEGENDE au moins : une longue légende n'élargit plus sa
    # colonne au point que la page réduise le GIF (D-0114)
    seqs = [(c, plier(l, max(cw, LEGENDE), F), s) for c, l, s in seqs]
    lignes_legende = max(l.count("\n") + 1 for _, l, _ in seqs)
    bande = ch + 10 + 14 * lignes_legende   # une rangée de cases, et leurs légendes dessous
    largeur_case = max(cw, max(long(l) for _, l, _ in seqs))
    if not rose:
        cw = largeur_case   # hors de la rose des vents, la case aussi large que sa colonne
    pos = disposer([c for c, _, _ in seqs], largeur_case)
    colonnes, lignes = 1 + max(c for c, _ in pos.values()), 1 + max(l for _, l in pos.values())
    larg = colonnes * (largeur_case + ECART) - ECART + 2 * MARGE
    # le titre plié à la largeur des cases, TITRE au moins, LARGEUR au plus
    titre = plier(titre, min(max(larg, TITRE), LARGEUR) - 2 * MARGE, FB)
    larg = max(larg, max(round(mesure.textlength(l, font=FB)) for l in titre.split("\n")) + 2 * MARGE)
    entete = 34 + 19 * titre.count("\n")   # le titre, une ligne de 19 px de plus par ligne pliée
    haut = entete + lignes * bande + MARGE
    longueurs = [len(s) for _, _, s in seqs]
    debuts, tours = zip(*rythme(fichier, [c for c, _, _ in seqs], longueurs))
    # le plan du GIF : pour chacune de ses images, la frame de chaque case et sa durée
    if fichier == NAGE_EN_COUPS:
        # chaque coup de bras dure COUP ms, ses frames à parts égales (COUPS) : un tour, ses coups ; une image du
        # GIF dure jusqu'au prochain changement d'une case. Les changements tombent sur une grille de GRILLE ms :
        # au centième de seconde près (la précision du GIF), deux cases changeaient à 10 ms l'une de l'autre, et
        # les navigateurs jouent à 100 ms une image de 10 ms ou moins ; en d, g et h, le bras tendu restait 310 ms
        # au lieu de 130 (D-0116). Le GIF dure le plus petit multiple commun des tours, où chaque case fait des
        # tours entiers.
        periode = math.lcm(*tours)
        departs = [[c * tour + t for c in range(periode // tour) for t in d] for d, tour in zip(debuts, tours)]
        instants = sorted({t for d in departs for t in d})
        plan = [([max(j for j, t in enumerate(d) if t <= debut) % n for d, n in zip(departs, longueurs)], fin - debut)
                for debut, fin in zip(instants, instants[1:] + [periode])]
    elif fichier == NAGE_ET_SAUT:
        # chaque frame a sa durée (durees_nage_et_saut) ; une image du GIF dure jusqu'au prochain changement d'une case
        instants = sorted({t for d in debuts for t in d})
        plan = [([max(j for j, t in enumerate(d) if t <= debut) for d in debuts], fin - debut)
                for debut, fin in zip(instants, instants[1:] + [instants[-1] + FIN])]
    elif fichier in ENSEMBLE:
        # une action dont toutes les cases durent le temps d'ENSEMBLE frames à IMAGE ms, sur la grille de GRILLE ms :
        # elles partent ensemble, passent ensemble par PASSAGES, et leur dernière frame, la pose neutre, tombe au même
        # instant
        instants = sorted({t for d in debuts for t in d})
        plan = [([max(j for j, t in enumerate(d) if t <= debut) for d in debuts], fin - debut)
                for debut, fin in zip(instants, instants[1:] + [tours[0]])]
        plan[-1] = (plan[-1][0], FIN)
    else:
        # une boucle dure le plus petit multiple commun de ses cases, aucune ne repart au milieu ; s'il
        # passe PLAFOND, chaque case joue ses tours entiers, puis tient sa dernière image
        total = max(longueurs) if mode == "action" else math.lcm(*longueurs)
        if total > PLAFOND:
            total = max(longueurs) * max(1, PLAFOND // max(longueurs))
        plan = [([min(i, n - 1) if mode == "action" else i % n if i < total // n * n else n - 1 for n in longueurs],
                 RYTHMES.get(fichier, IMAGE)) for i in range(total)]
        if mode == "action":
            plan[-1] = (plan[-1][0], FIN)
    images = []
    for indices, _ in plan:
        t = Image.new("RGBA", (larg, haut), FOND)
        d = ImageDraw.Draw(t)
        d.multiline_text((MARGE, 8), titre, font=FB, fill=ENCRE, spacing=3)
        for (case, legende, s), j in zip(seqs, indices):
            c, l = pos[case]
            x = MARGE + c * (largeur_case + ECART) + (largeur_case - cw) // 2
            y = entete + l * bande
            d.rectangle([x, y, x + cw - 1, y + ch - 1], fill=CASE)
            # des repères sur les bords de la case : la ligne de ses pieds (le bas), et le point où
            # le jeu centrera Bowser (CENTRE au-dessus), à la croisée des quatre traits
            cx, cy = x + cw // 2, y + ch - K - dessous - CENTRE * K
            d.line([cx, y, cx, y + 6], fill=CROIX)
            d.line([cx, y + ch - 7, cx, y + ch - 1], fill=CROIX)
            if cy > y:
                d.line([x, cy, x + 6, cy], fill=CROIX)
                d.line([x + cw - 7, cy, x + cw - 1, cy], fill=CROIX)
            im, (px, py) = s[j]
            # le milieu de la case en x, son bas (moins un pixel de marge) en y
            t.alpha_composite(im.resize((im.width * K, im.height * K), Image.NEAREST),
                              (x + cw // 2 + round(px * K), y + ch - K - dessous + round(py * K)))
            # la légende sous le bord gauche de la case, ramenée à gauche si elle dépasse de sa colonne
            gauche = min(x, MARGE + c * (largeur_case + ECART) + largeur_case - long(legende))
            d.multiline_text((gauche, y + ch + 4), legende, font=F, fill=ENCRE, spacing=1)
        images.append(t.convert("RGB"))
    durees = [duree for _, duree in plan]
    if min(durees) < GRILLE:
        raise SystemExit(f"{fichier} : une image de {min(durees)} ms, que les navigateurs joueraient à 100 ms")
    images[0].save(os.path.join(OUT, f"{fichier}.gif"), save_all=True, append_images=images[1:], duration=durees, loop=0)


# La page des aperçus, README.md : chacun dans l'ordre sous son titre, et ses transitions depuis et vers
# la pose neutre (C-0020), que transitions.py mesure et range dans transitions.json ; les deux scripts la
# refont, apercus.py avec le dernier transitions.json, transitions.py avec le sien.
MOTS = {"oui": "directe", "proche": "en une image, un pas comme l'action en fait elle-même",
        "emprunt": "par des images de la planche prises à une autre action", "cree": "par des frames créées, que la planche n'a pas",
        "non": "aucune, ni sur la planche, ni dans l'aperçu"}


def nom_court(legende):
    """Le nom d'une case dans la page : sa légende sans les rangées qu'elle joue ni son miroir
    (« glissé · hd »). Une légende faite des seules rangées reste entière."""
    parties = sans_miroir(legende).split(" · ")
    while len(parties) > 1 and parties[-1][:1] == "b" and parties[-1][1:4].isdigit():
        parties.pop()
    return " · ".join(parties)


def sans_miroir(legende):
    """La première ligne d'une légende, sans le miroir qu'elle nomme (« g · b017_03 … »)."""
    premiere = legende.split("\n")[0]
    debut, miroir, reste = premiere.partition(" (miroir de ")
    return debut + (reste.partition(")")[2] if miroir else "")


def noms_cases(legendes):
    """Les noms des cases d'un aperçu dans la page : nom_court, sauf pour deux cases qui auraient le même ;
    elles gardent alors leurs rangées, pour que la page dise laquelle est jugée comment (30, 36)."""
    courts = [nom_court(l) for l in legendes]
    return [c if courts.count(c) == 1 else sans_miroir(l) for c, l in zip(courts, legendes)]


def liste(noms):
    """Des noms de cases en peu de mots : ceux qui partagent un début réunis (« glissé (h, hd) »)."""
    groupes = []
    for nom in noms:
        debut, _, fin = nom.rpartition(" · ")
        if groupes and groupes[-1][0] == debut:
            groupes[-1][1].append(fin)
        else:
            groupes.append((debut, [fin]))
    return ", ".join(f"{d} ({', '.join(f)})" if d else ", ".join(f) for d, f in groupes)


ICONES = {"oui": "🟢", "emprunt": "🔵", "cree": "🟣", "proche": "🟡", "non": "🔴"}


def grille(cles, cases):
    """Les transitions d'un aperçu en tableau (D-0119 : « une manière plus visuelle »), chaque case à sa place dans la
    grille de l'aperçu : en rose des vents pour des directions, à sa place dans la grille donnée, sinon quatre par ligne ;
    sans les retours à la ligne que le GIF fait pour tenir en LARGEUR px (disposer). Dans chaque
    case, son nom, puis la couleur de son entrée depuis la pose neutre et celle de sa sortie vers elle (ICONES), et ↻
    pour une case qui boucle dans un aperçu d'actions."""
    if all(isinstance(c, str) for c in cles):
        places = [ROSE[c] for c in cles]
    elif all(isinstance(c, tuple) for c in cles):
        places = list(cles)
    else:
        places = [(i % 4, i // 4) for i in range(len(cles))]
    colonnes, lignes = sorted({x for x, _ in places}), sorted({y for _, y in places})
    # dans un aperçu qui joue ensemble des actions et des boucles (l'ancien 14), une case qui boucle est marquée ↻
    melange = len({c["mode"] for c in cases}) > 1
    tableau = {(colonnes.index(x), lignes.index(y)): f"**{c['case']}**{' ↻' if melange and c['mode'] == 'boucle' else ''}"
                                                     f"<br>{ICONES[c['avant']]} → {ICONES[c['apres']]}"
               for (x, y), c in zip(places, cases)}
    n = len(colonnes)
    sortie = ["|" + "   |" * n, "|" + ":-:|" * n]
    for y in range(len(lignes)):
        sortie.append("| " + " | ".join(tableau.get((x, y), " ") for x in range(n)) + " |")
    return "\n".join(sortie) + "\n"


def neutre(cases, cles):
    """Ce que la page dit des transitions d'un aperçu (C-0020), d'après transitions.json : le tableau de ses cases
    (grille), ce qu'il est (une boucle, une action, ou les deux, l'ancien 14), puis ce que la planche n'a pas."""
    lignes = []
    boucles = [c for c in cases if c["mode"] == "boucle"]
    actions = [c for c in cases if c["mode"] != "boucle"]
    if not actions:
        lignes.append("- une boucle : on y entre et on en sort par sa frame la plus proche de la pose neutre, que ses deux "
                      "couleurs jugent")
    elif not boucles:
        lignes.append("- une action : la première couleur dit comment elle part de la pose neutre, la seconde comment elle "
                      "y revient")
    else:
        lignes.append("- des actions, et des cases qui bouclent, marquées ↻, où l'on entre et dont on sort par leur frame la "
                      "plus proche de la pose neutre")
    # les cases concernées, entre parenthèses ; rien à distinguer dans un aperçu d'une seule case
    quelles = lambda noms: f" ({liste(noms)})" if len(cases) > 1 else ""
    envers = [c["case"] for c in cases if c["entree_envers"]]
    if envers:
        lignes.append(f"- l'entrée n'est pas sur la planche : c'est la sortie jouée à l'envers{quelles(envers)}")
    envers = [c["case"] for c in cases if c["sortie_envers"]]
    if envers:
        lignes.append(f"- la sortie n'est pas sur la planche : c'est l'entrée jouée à l'envers{quelles(envers)}")
    empruntees = [c["case"] for c in cases if c["empruntees"]]
    if empruntees:
        lignes.append("- l'aperçu fait ces transitions d'images empruntées à d'autres actions, nommées dans la légende de "
                      f"chaque case{quelles(empruntees)}")
    creees = [c["case"] for c in cases if c["creees"]]
    if creees:
        debut = "et de frames créées" if empruntees else "l'aperçu fait ces transitions de frames créées"
        lignes.append(f"- {debut}, qui ne sont pas sur la planche, marquées dans la légende{quelles(creees)}")
    # des frames créées au milieu de l'action, ou dans une boucle : elles ne font aucune de ces transitions
    dedans = [c["case"] for c in cases if c["creees_dedans"]]
    if dedans:
        lignes.append("- des frames créées dans l'action même, qui ne sont pas sur la planche et ne font aucune de ces "
                      f"transitions, marquées dans la légende{quelles(dedans)}")
    return grille(cles, cases) + "\n" + "\n".join(lignes) + "\n"


# Les aperçus que l'humain a validés : leur GIF et leur recette restent, pour l'extraction, mais ils sortent de la page,
# qui ne garde que ce qui est peut-être à retravailler (C-0022) ; la page les nomme, avec leur lien. Par aperçu, la
# décision qui le valide, numéros d'aujourd'hui (J-2026-12-10-L et -P donnent les anciens).
VALIDES = {"00-calage": "D-0110", "07-saute": "D-0114", "11-tombe-a-plat-ventre": "D-0119", "12-livre": "D-0119",
           "13-leve-le-poing": "D-0119", "14-boule-a-pics": "D-0114", "16-tombe-du-ciel": "D-0119",
           "17-se-releve": "D-0119", "24-pleure": "D-0120", "25-joint-les-mains-et-ricane": "D-0120",
           "26-bras-croises": "D-0120", "27-tend-le-bras": "D-0120", "31-grand-coup-de-poing": "D-0120",
           "34-regarde-a-gauche-et-a-droite": "D-0120", "21-avale-une-boule": "D-0121", "28-parle": "D-0121",
           "29-boxe": "D-0121", "32-saute-sur-place": "D-0121", "33-blesse": "D-0121", "35-se-tourne-et-crie": "D-0121",
           "10-rit": "D-0122", "37-se-gonfle-et-se-tourne": "D-0122", "01-marche": "D-0135", "02-debout": "D-0135",
           "03-respire": "D-0135", "07bis-saute-plus-longtemps": "D-0135", "09-carapace-culbute": "D-0135",
           "15-culbute": "D-0135", "18-pousse": "D-0135", "20-tire-arc-boute": "D-0135",
           "22-avale-une-carapace": "D-0135", "19-poings-serres": "D-0136", "23-bouffees-de-profil": "D-0136",
           "30-poing-au-ciel-et-rage": "D-0137", "04-nage": "D-0138", "08-carapace": "D-0138",
           "36-rugit-bras-ecartes": "D-0138", "38-etale-se-redresse-et-boude": "D-0138",
           "04bis-entre-et-sort-de-la-nage": "D-0140", "06-souffle-de-feu": "D-0140",
           "05-coup-de-poing": "D-0165"}


def numero(fichier):
    """Le numéro d'un aperçu dans la page : « 07 bis » pour 07bis-…"""
    return fichier.split("-")[0].replace("bis", " bis")


def ecrire_page(dossier, transitions):
    """README.md dans dossier, la page des aperçus : une introduction courte, puis une section par aperçu ;
    explications.md, à côté, tout ce qui se dit de tous les aperçus. transitions, ce que transitions.py a rangé dans
    transitions.json, ou None. Les aperçus validés n'ont pas de section (VALIDES). Le long texte commun ouvrait la
    page : dans l'application GitHub de l'humain, il la faisait se couper d'un trou à mi-texte, puis clignoter, dès
    que les animations suivaient, quand ni le texte seul ni les animations seules ne le faisaient (J-2026-12-13-L)."""
    valides = ", ".join(f"[{numero(f)}]({f}.gif) ({d})" for f, _, _, _ in ACTIONS for g, d in VALIDES.items() if f == g)
    with open(os.path.join(dossier, "explications.md"), "w") as page:
        page.write("# Aperçus de la planche 11 : les explications\n\n"
                   "Ce qui vaut pour tous les aperçus de [la page des aperçus](README.md).\n\n"
                   "Faits par `apercus.py` (L-0033, T-0066), hors de `assets/` : ce que la planche permet de faire,\n"
                   "une action par GIF, ses directions dedans. La page ne montre que ce qui est peut-être encore à\n"
                   f"retravailler (C-0022) ; validés, leurs GIF restent dans ce dossier : {valides}.\n\n"
                   f"**Les transitions.** Sous chaque aperçu, un tableau disposé comme la grille de ses cases (le GIF\n"
                   "passe à la ligne celles qui ne tiennent pas dans 720 px, en 36) : dans\n"
                   "chacune, son nom, puis comment elle part de la pose neutre (debout, ou qui respire) et comment\n"
                   f"elle y revient (C-0020, D-0138) : {ICONES['oui']} **{MOTS['oui']}** ;\n"
                   f"{ICONES['proche']} **{MOTS['proche']}**, vers une pose debout qui en diffère par la gueule,\n"
                   f"un bras, une flexion ; {ICONES['emprunt']} **{MOTS['emprunt']}**, que\n"
                   f"l'aperçu joue et que la légende nomme (D-0136) ; {ICONES['cree']} **{MOTS['cree']}** : l'aperçu les\n"
                   f"joue, la légende les nomme ; {ICONES['non']} **{MOTS['non']}** : une autre\n"
                   "posture, à relier par des frames prises ailleurs ou créées. Une boucle se juge par sa frame la plus\n"
                   "proche de la pose neutre, par où l'on y entre et l'on en sort : ses deux couleurs sont les mêmes.\n"
                   "Une mesure, faite par `transitions.py`, dont `transitions.md` donne le détail, case par case.\n\n"
                   "Sous chaque case du GIF, sa direction et les rangées de la recette `possibilites.json` qu'elle\n"
                   "joue. Chaque case est centrée sur le centre des pixels pleins de Bowser, sa masse, et non sur le\n"
                   "milieu de sa boîte, qu'un bras tendu élargit : dans une action, Bowser tel qu'il commence ; dans\n"
                   "une boucle, en moyenne sur toutes ses frames. En 10, 21 et 22, où il tient quelque chose devant\n"
                   "lui, la case est centrée sur ses pieds : l'objet ne compte pas (D-0114). Ses pieds sont sur le bas\n"
                   "de la case, sauf en 05, centré en hauteur sur son corps debout, et en 09, où la carapace qui culbute en l'air l'est sur le repère\n"
                   "du centre.\n\n"
                   "Un aperçu ne dépasse pas 720 px de large, pour que la page ne le réduise pas : son titre et ses\n"
                   "légendes se plient, ses cases passent à la ligne ; en 05, le coup de poing sur place est sous le\n"
                   "glissé (D-0114).\n\n"
                   "Les traits bleus sur les bords d'une case : en haut et en bas, le milieu de Bowser ; à gauche\n"
                   "et à droite, la hauteur du point où le jeu centrerait son image, 32 px au-dessus de ses pieds\n"
                   "(le milieu de Bowser debout), une proposition que l'extraction fixera. Le jeu dessine chaque\n"
                   "image centrée sur la position du joueur, et l'extraction calera les frames par les pieds\n"
                   "(ADR-0004) : debout, de profil ou de face, Bowser mesure 62 px, de dos 68, ses piques au-dessus\n"
                   "de la tête ; ses pieds ne bougent pas quand il se tourne, sa tête si. 00, validé, le montre, avec\n"
                   "les deux autres calages possibles (D-0109).\n\n"
                   "Le rythme est celui de l'aperçu, pas celui du jeu. Dans 04, chaque coup de bras dure 400 ms,\n"
                   "dans toutes les directions, ses frames à parts égales (D-0119) : de dos, les deux bras font leur\n"
                   "coup ensemble, 400 ms pour sortir et 400 pour rentrer, leurs poses extrêmes tenues deux frames\n"
                   "(D-0120) ; ailleurs, un bras puis l'autre : la brasse dure 800 ms partout ; de face, 50 ms par\n"
                   "frame, le rythme validé en D-0114 ; de profil, 100 ms. En bd et bg, la frame 6 de la planche, le\n"
                   "bras de devant au plus loin derrière lui, est tenue deux frames, 80 ms : jouée une seule, 60 ms,\n"
                   "elle passait comme un éclair, le glitch d'une frame que l'humain y voyait (D-0121, D-0122) ; en hd et\n"
                   "hg, de même, la frame 2, le bras levé (D-0137). Dans\n"
                   "06, les huit cases durent le même temps, et reviennent ensemble à la pose debout : leurs frames\n"
                   "vont de 80 à 100 ms (D-0119), de 60 à 80 en b, qui en a plus (D-0134). Aucune image du GIF ne dure moins de 20 ms : les\n"
                   "navigateurs jouent à 100 ms une image de 10 ms (D-0116).\n\n"
                   "En 05, chaque image est où la planche la met, sur la grille de 115 × 81 px où elle range tout le coup : un\n"
                   "pied reste posé pendant que l'autre fait un pas ; en b et bd, où il n'y a pas de pas et où ses deux\n"
                   "pieds glissaient, celui qui le porte est tenu en place. Il y est centré en hauteur sur son corps debout, et non par\n"
                   "ses pieds : de face, plus ramassé, il paraissait trop bas (D-0155). En 07 bis, l'envol et le\n"
                   "haut du saut partent du sol, et seul l'aperçu les soulève ; en 20, la dernière case (tête rejetée)\n"
                   "se cale par ses pieds, que la planche décale de 15 px pendant qu'il rejette la tête (D-0120,\n"
                   "D-0121) ; en 30, chaque case se cale par les griffes du pied de devant, que la planche fait glisser\n"
                   "(D-0136) ; en 08, il s'accroupit et se redresse avec le début du saut de 07, que la planche dessine\n"
                   "dans la même pose (D-0136), sauf de face quand il se redresse (D-0138) ; en 06, de dos, il se cale par\n"
                   "ses pieds, et non par le bout de sa queue, qui bouge (D-0137), et de trois quarts par son pied de\n"
                   "devant, et non par sa masse, qui faisait glisser ses pieds quand il se penche (D-0138) ; en 29,\n"
                   "après la garde et le premier coup, les coups reprennent leur cycle sans repasser par la garde\n"
                   "(D-0120).\n\n"
                   "Les aperçus sont numérotés à la suite (D-0115, C-0021) ; 07 bis est une version de 07, et garde\n"
                   "son numéro ; 04 bis, la nage de 04 reliée à la pose debout par le saut de 07 bis, avec les seules images\n"
                   "de la planche, hors les frames créées de la brasse (D-0138, D-0140) ; 08 bis, une autre sortie\n"
                   "de face, a pris la place de la sienne dans 08 (D-0137, D-0138). 04 est l'ancien 04 bis (D-0118, D-0122) ; 19 bis, la dernière case de l'ancien 19\n"
                   "calée par ses pieds, a pris sa place (D-0121), puis l'ancien 19 s'est séparé en deux, 19 et 20,\n"
                   "les suivants décalés d'un numéro (D-0122). Retirés : la réception, la fin du saut, réunie à\n"
                   "07 (D-0107) ; deux poses sans lien (`b139_01`, à plat ventre, puis roulé en boule) et la marche de\n"
                   "face de 01 redite (`b015_01`, frame pour frame, au contour près) (D-0111) ; et à la demande de\n"
                   "l'humain, deux aperçus en D-0111, le saut bras tendu vers le haut en D-0114, les mains sur les\n"
                   "joues en D-0115 ; en D-0119, rugit tête levée de profil, le buisson et étendu, se débat, et la\n"
                   "case de dos de 27 (hg) ; en D-0120, les Bowser gros (l'ancien 14 : la planche n'a pas de Bowser\n"
                   "gros qui marche), rugit accroupi, abat le bras, sursaute et sourit, et dans 28 toutes les cases\n"
                   "sauf `b053_02` ; en D-0122, la première nage, où chaque direction faisait sa brasse en 800 ms,\n"
                   "sauf d et g, en 600. L'ancien 10 bis est la case de droite de 10 (D-0119). Retirés aussi, en\n"
                   "D-0133 : la chute (l'ancien 38) et l'assis aux dents serrées (l'ancien 40) ; 38 est l'ancien 39.\n\n"
                   "Des frames créées, qui ne sont pas sur la planche, et que la légende de leur case nomme : en 04,\n"
                   "la brasse de face (b), et en bd et bg, le bras du fond à mi-chemin, quand il sort et quand il\n"
                   "rentre, et le bras de devant qui avance et revient en trois frames au lieu d'une, dix de leurs\n"
                   "pixels retouchés (D-0120) ; en hd et hg, la main qui tourne autour du bras pour se lever et\n"
                   "redescendre, deux frames entre la main baissée et la main levée (D-0137), et en\n"
                   "d et g, le bras du fond qui sort et rentre en deux (D-0119). En 06 (D-0133), en bd et bg,\n"
                   "la tête, les bras, puis les mains passent l'un après l'autre de la pose debout au souffle, et\n"
                   "l'inverse après, son pied du fond écarté de 1 ou 2 px, pour qu'il n'aille ni ne vienne (D-0138) ; en d et g, après le souffle, la carapace qui tourne en trois fois, et non d'un\n"
                   "coup ; en h, une frame à mi-chemin de la pose debout (D-0137). En b (D-0137), la gueule ouverte est\n"
                   "celle de la planche ; la planche y dessine un autre visage que debout (un museau lisse, sans\n"
                   "narines, les yeux blancs), et l'on passe de l'un à l'autre en trois fois, par une tête de la\n"
                   "planche entre les deux (`b071_05`, 15), puis par la tête du souffle au museau de\n"
                   "celle-là. Pendant le souffle, la crête garde le même dessin, et la tête et la carapace montent sans redescendre\n"
                   "quand il se redresse : des rangées de la planche retouchées, un pixel de jambes en plus ou en moins.\n"
                   "Deux frames créées au milieu, quand il se jette en avant et quand il referme la gueule (D-0134).\n"
                   "En 08, de face, trois frames où il se redresse les bras le long du corps (D-0137, D-0138).\n")
    with open(os.path.join(dossier, "README.md"), "w") as page:
        if all(fichier in VALIDES for fichier, _, _, _ in ACTIONS):
            page.write("# Aperçus de la planche 11, le Bowser classique\n\n"
                       f"Une action par GIF, ses directions dedans ; plus rien à retravailler : les {len(ACTIONS)} sont validés.\n"
                       "Leurs liens, la lecture des cases et des repères, les rythmes, ce qui a été retiré :\n"
                       "[les explications](explications.md).\n")
            return
        page.write("# Aperçus de la planche 11, le Bowser classique\n\n"
                   "Une action par GIF, ses directions dedans ; seuls ceux qui sont peut-être encore à retravailler.\n"
                   "Les validés, la lecture des cases et des repères, les rythmes, ce qui a été retiré :\n"
                   "[les explications](explications.md).\n\n"
                   "Sous chaque aperçu, comment chaque case part de la pose neutre et y revient :\n"
                   f"{ICONES['oui']} {MOTS['oui']} ; {ICONES['proche']} {MOTS['proche']} ;\n"
                   f"{ICONES['emprunt']} {MOTS['emprunt']} ;\n"
                   f"{ICONES['cree']} {MOTS['cree']} ; {ICONES['non']} {MOTS['non']}.\n")
        for fichier, titre, mode, cases in ACTIONS:
            if fichier in VALIDES:
                continue
            page.write(f"\n## {numero(fichier)} — {titre}\n\n![{titre}]({fichier}.gif)\n")
            if transitions and fichier in transitions:
                page.write("\n" + neutre(transitions[fichier], [c for c, _, _, _ in cases]))


if __name__ == "__main__":
    for fichier, titre, mode, cases in ACTIONS:
        if not QUELS or fichier.startswith(tuple(QUELS)):
            gif(fichier, titre, mode, cases)
    mesure = os.path.join(OUT, "transitions.json")
    ecrire_page(OUT, json.load(open(mesure)) if os.path.exists(mesure) else None)
    print("aperçus écrits sous", OUT)
