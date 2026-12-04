# Les scènes d'animations (B-0036) : les animations de assets/ qui s'enchaînent, comme le jeu les
# jouera — la cage des goombas qui casse, le magikoopa qui attaque un goomba puis s'envole, la
# chenille qui s'énerve, le koopa dont la carapace renverse des goombas. Un GIF par scène dans
# scenes/, et une page, scenes/README.md, qui les montre. Refaites depuis assets/ :
#   python3 outils/scenes.py [dossier de sortie]
# Le script ne dessine aucun pixel de personnage : il pose les frames de assets/ par leur appui,
# les déplace, et les retourne comme le jeu le fera (ADR-0004, ADR-0008) ; il ne dessine que le sol
# et les ombres. scenes/scenes.json garde, pour chaque scène, l'empreinte des animations qu'elle
# emploie : un test la recalcule sur assets/.
import hashlib, json, math, os, sys
from PIL import Image, ImageDraw

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(RACINE, "assets")
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RACINE, "scenes")

LARGEUR, HAUTEUR = 320, 180   # la scène, en pixels des frames
K = 2                         # l'agrandissement du GIF
FOND = (214, 226, 196, 255)   # le sol
OMBRE = (0, 0, 0, 60)
TIC = 10                      # le pas de temps de la simulation, en ms
# La plus courte image du GIF, en ms : 25 images par seconde au plus. Une image plus courte que
# 20 ms, les visionneuses la tiennent 100 ms, et la scène saccade (D-0089) ; celle qui durerait
# moins que IMAGE_MIN se fond dans la suivante.
IMAGE_MIN = 40

# Les appuis des cadres (ADR-0004) : le point des frames qui se pose au sol.
CADRES = {"koopa": (15, 37), "magikoopa": (37, 52), "wiggler": (30, 50), "goomba_feu": (17, 70)}
FAMILLE_FEU = {"goomba_feu", "goomba_feu_envol", "goomba_feu_monte", "goomba_feu_tombe",
               "goomba_feu_bascule", "goomba_feu_renverse", "bouffee", "goomba_face"}
# Les directions que le jeu retourne, faute de les stocker (ADR-0008, D-0078).
MIROIR = {"bg": "bd", "g": "d", "hg": "hd", "bd": "bg", "d": "g", "hd": "hg"}
HUIT = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]

_images, _employees = {}, set()


def appui(nom, im):
    if nom.startswith("koopa_"):
        return CADRES["koopa"]
    if nom.startswith("magikoopa"):
        return CADRES["magikoopa"]
    if nom.startswith("wiggler"):
        return CADRES["wiggler"]
    if nom in FAMILLE_FEU:
        return CADRES["goomba_feu"]
    if nom in ("boule_de_feu", "formes_magiques"):
        return (im.width // 2, im.height // 2)
    return (im.width // 2, im.height)   # sans cadre : en bas, au milieu


def chemin(nom, serie, n):
    return os.path.join(ASSETS, nom, f"{serie}_{n}.png" if serie else f"{n}.png")


def nombre(nom, serie=""):
    """Le nombre de frames d'une série (ou de sa direction miroir, si le jeu la retourne)."""
    n = 0
    while os.path.exists(chemin(nom, serie, n + 1)):
        n += 1
    if n == 0 and serie in MIROIR:
        return nombre(nom, MIROIR[serie])
    return n


def image(nom, serie, n):
    """La frame n (à partir de 1, en boucle) d'une série ; une direction non stockée est celle de sa
    direction miroir, retournée, comme le jeu la dessinera. Rend (image, appui)."""
    cle = (nom, serie, n)
    if cle not in _images:
        total = nombre(nom, serie)
        k = (n - 1) % total + 1
        if os.path.exists(chemin(nom, serie, k)):
            im = Image.open(chemin(nom, serie, k)).convert("RGBA")
            _images[cle] = (im, appui(nom, im))
        else:
            im = Image.open(chemin(nom, MIROIR[serie], k)).convert("RGBA").transpose(Image.FLIP_LEFT_RIGHT)
            ax, ay = appui(nom, im)
            _images[cle] = (im, (im.width - ax, ay))
    _employees.add(nom)
    return _images[cle]


class Pose:
    """Une frame posée : son appui en (x, y) au sol, levée de `z` pixels ; `ombre`, la largeur de
    l'ombre au sol (0 : sans ombre) ; `devant`, pour l'ordre de dessin à y égal."""
    def __init__(self, nom, serie, n, x, y, z=0, ombre=0, devant=0):
        self.nom, self.serie, self.n = nom, serie, n
        self.x, self.y, self.z, self.ombre, self.devant = x, y, z, ombre, devant

    def cle(self):
        return (self.nom, self.serie, self.n, round(self.x), round(self.y), round(self.z), self.ombre)


def dessiner(poses):
    toile = Image.new("RGBA", (LARGEUR, HAUTEUR), FOND)
    calque = Image.new("RGBA", (LARGEUR, HAUTEUR), (0, 0, 0, 0))
    d = ImageDraw.Draw(calque)
    for p in poses:
        if p.ombre:
            x, y, w = round(p.x), round(p.y), p.ombre
            e = max(2, w // 7)
            d.ellipse((x - w // 2, y - e - 1, x + w // 2, y + e - 1), fill=OMBRE)
    toile.alpha_composite(calque)
    for p in sorted(poses, key=lambda p: (getattr(p, "y_dessin", p.y), p.devant)):
        im, (ax, ay) = image(p.nom, p.serie, p.n)
        toile.alpha_composite(im, (round(p.x) - ax, round(p.y - p.z) - ay))
    return toile


def debordements(nom, etat, duree):
    """Les poses en l'air (levées : le vol, la parabole) dont le sprite sort par le haut ou par le bas
    de la scène : aucune ne le doit ; au sol, entrer et sortir par un bord est voulu."""
    vus = set()
    for t in range(0, duree, TIC):
        for p in etat(t):
            im, (ax, ay) = image(p.nom, p.serie, p.n)
            b = im.getbbox()
            if not b:
                continue
            haut = round(p.y - p.z) - ay + b[1]
            bas = round(p.y - p.z) - ay + b[3]
            gauche, droite = round(p.x) - ax + b[0], round(p.x) - ax + b[2]
            dedans = droite > 0 and gauche < LARGEUR
            if p.z > 0 and dedans and (haut < 0 or bas > HAUTEUR) and (p.nom, t // 1000) not in vus:
                vus.add((p.nom, t // 1000))
                print(f"  {nom} : {p.nom} sort {'par le haut' if haut < 0 else 'par le bas'} à {t} ms")
    return len(vus)


def ecrire(nom, etat, duree):
    """Écrit le GIF d'une scène : `etat(t)` rend les poses à l'instant t (ms), de 0 à `duree` ; une
    image par changement, de la durée qu'elle tient, et jamais moins de IMAGE_MIN : un changement
    qui suit le début de l'image de moins de IMAGE_MIN la remplace, qui montre ainsi la scène
    jusqu'à IMAGE_MIN - TIC ms plus tôt."""
    cles, debuts, vues = [], [], []
    for t in range(0, duree, TIC):
        poses = etat(t)
        cle = tuple(p.cle() for p in poses)
        if cles and cle == cles[-1]:
            continue
        if debuts and t - debuts[-1] < IMAGE_MIN:
            cles[-1], vues[-1] = cle, poses
            if len(cles) > 1 and cles[-2] == cle:   # revenue à la précédente : elle se prolonge
                del cles[-1], debuts[-1], vues[-1]
            continue
        cles.append(cle)
        debuts.append(t)
        vues.append(poses)
    if len(debuts) > 1 and duree - debuts[-1] < IMAGE_MIN:   # la dernière, trop courte
        del cles[-1], debuts[-1], vues[-1]
    durees = [b - a for a, b in zip(debuts, debuts[1:] + [duree])]
    images = [dessiner(poses) for poses in vues]
    grandes = [im.resize((LARGEUR * K, HAUTEUR * K), Image.NEAREST).convert("RGB") for im in images]
    q = [im.quantize(colors=255, method=Image.MEDIANCUT, dither=Image.NONE) for im in grandes]
    q[0].save(os.path.join(SORTIE, f"{nom}.gif"), save_all=True, append_images=q[1:], duration=durees,
              loop=0, disposal=1)
    return len(images), duree


# --- Les mouvements.
def vers(d):
    """Le vecteur unitaire d'une direction ; l'écran a son y vers le bas."""
    a = {"d": 0, "bd": 45, "b": 90, "bg": 135, "g": 180, "hg": 225, "h": 270, "hd": 315}[d]
    return math.cos(math.radians(a)), math.sin(math.radians(a))


def direction_de(dx, dy):
    """La plus proche des huit directions d'un déplacement."""
    a = math.degrees(math.atan2(dy, dx)) % 360
    return ["d", "bd", "b", "bg", "g", "hg", "h", "hd"][round(a / 45) % 8]


def pas(t, debut, ms):
    """Le rang (0, 1, …) de l'image d'une animation au rythme `ms`, commencée à `debut`."""
    return max(0, (t - debut) // ms)


# --- 1. La cage des goombas (T-0052) : l'enchaînement que l'humain a jugé propre (J-2026-12-02-AZ,
# D-0043), à 90 ms par frame : cinq poussées, chacune culminant à la frame 8 ; la cage fermée plie à
# la deuxième, casse à la quatrième, cède à la cinquième ; le groupe retombe au repos (libre_1) ; les
# huit goombas qui le font le remplacent, chacun la frame b_5 de la marche à sa place (mesurée :
# posés de l'arrière vers l'avant, ils redonnent libre_1 à 9 pixels près) ; puis chacun se tourne
# et part dans la direction de sa place, à 2,5 pixels par frame, les plus au bord d'abord.
PLACES_CAGE = [(21, 19), (2, 22), (38, 26), (7, 31), (26, 34), (-1, 36), (39, 36), (14, 37)]


def cage():
    G = 90
    cx, cy = 160, 112
    un = list(range(1, 15))
    poussees = [[("fermee", n) for n in un],
                [("fermee", n) for n in un[:7]] + [("tordue", n) for n in un[7:]],
                [("tordue", n) for n in un],
                [("tordue", n) for n in un[:7]] + [("cassee", n) for n in un[7:]],
                [("cassee", n) for n in un[:7]] + [("libre", n) for n in un[7:]],
                [("libre", 1)] * 3]
    suite = [f for p in poussees for f in p]
    fin_cage = len(suite) * G
    # les goombas : leur appui dans la scène, celui de b_5 posé à sa place dans libre_1
    im_cage, (acx, acy) = image("goomba_cage", "libre", 1)
    im_g, (agx, agy) = image("goomba", "b", 5)
    places = [(cx - acx + x + agx, cy - acy + y + agy) for x, y in PLACES_CAGE]
    mx = sum(x for x, _ in places) / 8
    my = sum(y for _, y in places) / 8
    # chacun sa direction, celle de sa place vue du milieu, les huit toutes différentes
    angles = sorted(range(8), key=lambda i: math.atan2(places[i][1] - my, places[i][0] - mx) % (2 * math.pi))
    ordre_dirs = ["d", "bd", "b", "bg", "g", "hg", "h", "hd"]
    def ecart(r):
        return sum(abs(((math.degrees(math.atan2(places[i][1] - my, places[i][0] - mx)) - 45 * ((k + r) % 8)) + 180) % 360 - 180)
                   for k, i in enumerate(angles))
    r = min(range(8), key=ecart)
    dirs = {i: ordre_dirs[(k + r) % 8] for k, i in enumerate(angles)}
    # les plus au bord partent d'abord, une frame après l'autre, après trois frames au repos
    loin = sorted(range(8), key=lambda i: -math.dist(places[i], (mx, my)))
    depart = {i: 3 + 2 * rang for rang, i in enumerate(loin)}
    vitesse = 2.5
    duree = fin_cage + 60 * G

    def etat(t):
        if t < fin_cage:
            e, n = suite[t // G]
            return [Pose("goomba_cage", e, n, cx, cy)]
        k = pas(t, fin_cage, G)
        poses = []
        for i, (x, y) in enumerate(places):
            a = k - depart[i]
            if a < 0:
                poses.append(Pose("goomba", "b", 5, x, y))
                continue
            ux, uy = vers(dirs[i])
            poses.append(Pose("goomba", dirs[i], a + 1, x + ux * vitesse * a, y + uy * vitesse * a))
        return poses

    return etat, duree


# --- 2. Le magikoopa (T-0053) : il marche, s'arrête et attaque au feu un goomba qui approche ; la
# boule de feu le touche ; le goomba s'enflamme, décolle en parabole et s'écrase en bouffée ; puis le
# magikoopa monte sur son balai et s'envole, en changeant plusieurs fois de direction.
# L'attaque au feu vers la droite et sa boule de feu (settings.js, entities.magikoopa.attaques.feu).
M_FEU = {"preparation": 1000, "coup": 175, "apres": 175, "tir": 16, "vitesse": 150, "image": 40}


def magikoopa():
    from_settings = M_FEU
    # le sol, assez bas pour que le goomba en feu, haut sauté et la flamme de sa chute au-dessus
    # de lui, ne sorte pas par le haut (D-0091 ; 128 avant)
    sol = 150
    # la marche : 8 frames à 100 ms, 3 pixels par frame (aperçus validés)
    x0, x_arret, pas_marche = 34, 100, 3
    n_marche = (x_arret - x0) // pas_marche
    # arrivé, il se tient un instant debout avant d'attaquer (D-0092)
    t_arrive = n_marche * 100
    t_attaque = t_arrive + 300
    # l'attaque au feu vers la droite (settings.js, entities.magikoopa.attaques.feu) : les frames
    # d'avant le coup se partagent la préparation, le coup tient `coup`, chaque frame après le tir
    # `apres` ; le tir à la frame 16
    P, C, A, TIR = from_settings["preparation"], from_settings["coup"], from_settings["apres"], from_settings["tir"]
    n_attaque = nombre("magikoopa_attaque_feu", "d")
    debuts = [t_attaque + round((P - C) * i / (TIR - 2)) for i in range(TIR - 2)]
    debuts += [t_attaque + P - C] + [t_attaque + P + A * i for i in range(n_attaque - TIR + 1)]
    t_tir = t_attaque + P
    t_fin_attaque = t_attaque + P + A * (n_attaque - TIR + 1)
    # la montée sur le balai, vers la droite : 16 frames à 70 ms (aperçu validé), une fois le
    # goomba retombé et sa bouffée finie (D-0088)
    n_montee = nombre("magikoopa_monte_balai", "d")
    # le vol : 3 frames à 120 ms (aperçu validé), 80 pixels par seconde (D-0090), à 14 pixels du
    # sol après s'être levé ; la place suit le temps et non les frames, pour qu'il glisse au lieu
    # d'avancer par sauts de 7 pixels (D-0090) ; un trajet qui tourne, chaque segment dans la
    # direction la plus proche
    # (le haut du magikoopa en vol est à 41 pixels au-dessus de son appui : le trajet reste sous
    # y = 70, pour qu'il ne sorte pas par le haut, D-0088) ; il se compte depuis le sol, pour garder
    # sa forme quand le sol descend (D-0091)
    trajet = [(x_arret, sol), (175, sol - 6), (235, sol - 32), (240, sol - 54), (170, sol - 54),
              (110, sol - 28), (-50, sol - 16)]
    longueurs = [math.dist(a, b) for a, b in zip(trajet, trajet[1:])]
    v_vol, z_vol = 80, 14
    duree_vol = int(sum(longueurs) / v_vol * 1000)
    # le goomba vient de la droite, 2 pixels par frame à 90 ms ; la boule de feu part devant le bout
    # de la baguette, mesuré sur la frame du tir (13 pixels devant l'appui, 14 au-dessus, D-0088) :
    # son milieu 27 pixels devant l'appui, pour qu'elle ne couvre pas la main (D-0089, D-0090)
    gx0, g_pas, G = 300, 2, 90
    bx0, bz = x_arret + 27, 13

    def x_goomba(t):
        return gx0 - g_pas * pas(t, 0, G)

    def x_boule(t):
        k = pas(t, t_tir, from_settings["image"])
        return bx0 + from_settings["vitesse"] * k * from_settings["image"] / 1000

    # l'impact : la première image où la boule atteint le goomba
    t_impact = t_tir
    while x_boule(t_impact) < x_goomba(t_impact) - 8:
        t_impact += TIC
    gx_impact = x_goomba(t_impact)
    # le saut embrasé (J-2026-12-02-BH) : une frame en feu debout, pour qu'il décolle presque
    # aussitôt touché (D-0090 ; l'aperçu en avait 3), puis 18 frames en l'air : l'envol aux trois
    # premières, la montée, en feu aux trois du sommet, la descente ; puis la bouffée, 6 frames.
    # Sa place suit le temps et non ses frames, pour qu'il glisse au lieu d'avancer par bonds ; il
    # monte à H pixels en T_MONTEE ms, freiné comme sous la pesanteur, puis retombe en T_DESCENTE,
    # de plus en plus vite : un décollage bien plus vif que l'atterrissage, et plus haut que l'aperçu
    # (h = 64, 18 frames de 90 ms) (D-0091) ; la descente en 800 ms et non 700, l'atterrissage un
    # peu moins vif (D-0092). Les huit frames de l'envol et de la montée se partagent
    # la montée hors du sommet, les trois du sommet tiennent SOMMET ms de part et d'autre, les sept
    # de la descente le reste ; 63 pixels vers la droite en tout (3,5 par frame dans l'aperçu).
    H, AV = 80, 63
    T_MONTEE, T_DESCENTE, SOMMET = 400, 800, 80
    if gx_impact + AV > LARGEUR - 24:
        raise SystemExit("le goomba en feu retomberait hors de la scène")
    t_saut = t_impact + G
    debuts_saut = ([t_saut + round((T_MONTEE - SOMMET) * i / 8, -1) for i in range(8)]
                   + [t_saut + T_MONTEE - SOMMET + round(2 * SOMMET * i / 3, -1) for i in range(3)]
                   + [t_saut + T_MONTEE + SOMMET + round((T_DESCENTE - SOMMET) * i / 7, -1) for i in range(7)])
    t_sol = t_saut + T_MONTEE + T_DESCENTE

    def z_saut(t):
        e = t - t_saut
        if e < T_MONTEE:
            return H * (1 - (1 - e / T_MONTEE) ** 2)
        return H * (1 - ((e - T_MONTEE) / T_DESCENTE) ** 2)

    t_fin_bouffee = t_sol + 6 * G
    t_montee = max(t_fin_attaque, t_fin_bouffee + G)
    t_vol = t_montee + n_montee * 70
    duree = t_vol + duree_vol + 600

    def etat(t):
        poses = []
        # le magikoopa
        if t < t_arrive:
            k = pas(t, 0, 100)
            poses.append(Pose("magikoopa", "d", k + 1, x0 + pas_marche * k, sol, ombre=22))
        elif t < t_attaque:
            poses.append(Pose("magikoopa", "d", 1, x_arret, sol, ombre=22))
        elif t < t_fin_attaque:
            k = max(i for i, d in enumerate(debuts) if d <= t)
            poses.append(Pose("magikoopa_attaque_feu", "d", k + 1, x_arret, sol, ombre=22))
        elif t < t_montee:
            poses.append(Pose("magikoopa", "d", 1, x_arret, sol, ombre=22))
        elif t < t_vol:
            k = pas(t, t_montee, 70)
            poses.append(Pose("magikoopa_monte_balai", "d", k + 1, x_arret, sol, ombre=22))
        else:
            k = pas(t, t_vol, 120)
            parcouru = min(sum(longueurs), v_vol * (t - t_vol) / 1000)
            i, reste = 0, parcouru
            while i < len(longueurs) - 1 and reste > longueurs[i]:
                reste -= longueurs[i]
                i += 1
            (ax, ay), (bx, by) = trajet[i], trajet[i + 1]
            f = min(1, reste / longueurs[i])
            x, y = ax + (bx - ax) * f, ay + (by - ay) * f
            z = min(z_vol, z_vol * (t - t_vol) / 1000)
            poses.append(Pose("magikoopa_vol", direction_de(bx - ax, by - ay), k + 1, x, y, z=z, ombre=26))
        # le goomba
        if t < t_impact:
            poses.append(Pose("goomba", "g", pas(t, 0, G) + 1, x_goomba(t), sol, ombre=14))
        elif t < t_saut:
            poses.append(Pose("goomba_feu", "", pas(t, t_impact, G) + 1, gx_impact, sol, ombre=14))
        elif t < t_sol:
            i = max(k for k, d in enumerate(debuts_saut) if d <= t)
            z = z_saut(t)
            x = gx_impact + AV * (t - t_saut) / (t_sol - t_saut)
            if i < 3:
                nom, n = "goomba_feu_envol", i + 1
            elif i < 8:
                nom, n = "goomba_feu_monte", i - 2
            elif i < 11:
                nom, n = "goomba_feu", i - 7
            else:
                nom, n = "goomba_feu_tombe", i - 10
            poses.append(Pose(nom, "", n, x, sol, z=z, ombre=12))
        elif t < t_fin_bouffee:
            poses.append(Pose("bouffee", "", pas(t, t_sol, G) + 1, gx_impact + AV, sol))
        # la boule de feu, du tir à l'impact
        if t_tir <= t < t_impact:
            k = pas(t, t_tir, from_settings["image"])
            poses.append(Pose("boule_de_feu", "", k + 1, x_boule(t), sol, z=bz, ombre=8, devant=1))
        return poses

    return etat, duree


# --- 3. La chenille (T-0054), assemblée comme le jeu la posera (ADR-0007, settings.js,
# entities.wiggler) : elle se promène au calme, s'énerve (l'arrêt, le clignotement, le saut de
# rage), puis repart en colère, la foulée doublée (W_PAS_COLERE) à une cadence plus rapide : 117
# pixels par seconde, 4,7 fois le calme (D-0092).
# Les valeurs de settings.js, entities.wiggler, qu'un test confronte à celles du jeu.
W_ECARTS = [17, 35, 53, 71]
W_LEVEE_TETE = 17
W_CADENCE = {"calme": 140, "colere": 60}
W_PAS = 3.5
W_PAS_COLERE = 7
W_RETARD = [0, 2, 3, 4, 5]
W_LEVEE_ANNEAUX = [3, 1.5, 0, 1.5, 3, 1.5, 0, 1.5]
W_ORDRE = 4
W_ARRET = 280
W_CLIGNO = (60, [0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0], 1)
W_SAUT = (50, [0, 4, 7, 8, 7, 4, 0])


def chenille():
    # le chemin : une ellipse autour du milieu de la scène, parcourue dans le sens des aiguilles,
    # échantillonnée finement ; la tête part de s = 0, le corps derrière elle sur le chemin
    cx, cy, ax, ay = 160, 112, 112, 40
    points = []
    for i in range(4000):
        a = math.pi * 0.75 + 2 * math.pi * i / 2000
        points.append((cx + ax * math.cos(a), cy + ay * math.sin(a)))
    abscisses = [0.0]
    for p, q in zip(points, points[1:]):
        abscisses.append(abscisses[-1] + math.dist(p, q))
    s0 = 90.0   # la tête part à 90 pixels du début, pour que la queue soit déjà sur le chemin

    def point(s):
        """Le point et la tangente du chemin à l'abscisse s."""
        lo, hi = 0, len(abscisses) - 1
        while lo < hi - 1:
            m = (lo + hi) // 2
            if abscisses[m] <= s:
                lo = m
            else:
                hi = m
        (x1, y1), (x2, y2) = points[lo], points[hi]
        f = (s - abscisses[lo]) / max(1e-9, abscisses[hi] - abscisses[lo])
        return x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, x2 - x1, y2 - y1

    n_calme = 40                                   # images de marche au calme
    t_arret = n_calme * W_CADENCE["calme"]
    t_cligno = t_arret + W_ARRET
    t_saut = t_cligno + W_CLIGNO[0] * len(W_CLIGNO[1])
    etapes_saut = len(W_SAUT[1]) + len(W_ECARTS)   # 11 : jusqu'à ce que la queue retombe
    t_colere = t_saut + W_SAUT[0] * etapes_saut
    n_colere = 60
    duree = t_colere + n_colere * W_CADENCE["colere"] + 300

    def morceaux(s_tete, n, rouge, dx_pairs=0, levees=None, image_fixe=None):
        poses = []
        noms = (["wiggler_tete_rouge"] + [f"wiggler_anneau_rouge_{k}" for k in range(1, 5)] if rouge
                else ["wiggler_tete"] + [f"wiggler_anneau_{k}" for k in range(1, 5)])
        for k, nom in enumerate(noms):
            s = s_tete - (W_ECARTS[k - 1] if k else 0)
            x, y, tx, ty = point(s)
            d = direction_de(tx, ty)
            img = image_fixe if image_fixe is not None else (n - W_RETARD[k]) % 8
            z = W_LEVEE_TETE if k == 0 else W_LEVEE_ANNEAUX[img]
            if levees:
                z += levees[k]
            dx = dx_pairs if k % 2 == 0 else -dx_pairs
            pose = Pose(nom, d, img + 1, x + dx, y, z=z)
            pose.cle_ordre = y - W_ORDRE * k
            poses.append(pose)
        return poses

    def etat(t):
        if t < t_arret:
            n = pas(t, 0, W_CADENCE["calme"])
            poses = morceaux(s0 + W_PAS * n, n, False)
        else:
            s_arret = s0 + W_PAS * n_calme
            if t < t_cligno:
                poses = morceaux(s_arret, 0, False, image_fixe=0)
            elif t < t_saut:
                e = pas(t, t_cligno, W_CLIGNO[0])
                rouge = W_CLIGNO[1][e] == 1
                sens = 1 if e % 2 == 0 else -1
                poses = morceaux(s_arret, 0, rouge, dx_pairs=W_CLIGNO[2] * sens, image_fixe=0)
            elif t < t_colere:
                p = pas(t, t_saut, W_SAUT[0])
                h = W_SAUT[1]
                levees = [h[p - k] if 0 <= p - k < len(h) else 0 for k in range(5)]
                poses = morceaux(s_arret, 0, True, levees=levees, image_fixe=0)
            else:
                n = pas(t, t_colere, W_CADENCE["colere"])
                poses = morceaux(s_arret + W_PAS_COLERE * n, n, True)
        # l'ordre de dessin d'ADR-0007 : un morceau ne couvre un plus proche de la tête que s'il est
        # plus bas de `ordre` pixels par rang d'écart
        for rang, pose in enumerate(sorted(poses, key=lambda p: p.cle_ordre)):
            pose.devant = rang
            pose.y_dessin = pose.cle_ordre
        return poses

    return etat, duree


# --- 4. Le koopa (T-0055) : il marche, rentre dans sa carapace, la carapace tourne, puis file et
# rebondit contre des goombas venus de tous les côtés, chacun disparaissant à l'impact dans une
# bouffée (D-0088). Les rebonds sont ceux d'une boule contre une boule : à chaque impact, la carapace
# repart symétrique par rapport à la normale du contact ; le trajet est choisi (les points
# d'impact), et chaque goomba arrive au sien à l'instant voulu, en marchant vers la carapace.
IMPACTS_KOOPA = [(240, 72), (198, 158), (62, 118), (150, 58), (268, 140)]


def koopa():
    sol0 = 110
    x0, x_arret, pm = 30, 100, 2.5
    n_marche = int((x_arret - x0) / pm)
    t_rentre = n_marche * 100
    t_tient = t_rentre + 5 * 90
    t_tourne = t_tient + 3 * 90
    t_file = t_tourne + 12 * 90
    V, GV = 8, 40            # la carapace file à 8 pixels par frame de 40 ms (200 px/s)
    G, vg, R = 90, 2, 13     # les goombas : 2 pixels par frame de 90 ms ; le contact à 13 pixels
    points = [(x_arret, sol0)] + IMPACTS_KOOPA + [(LARGEUR + 60, 100)]
    # le trajet de la carapace, image par image, et l'instant de chaque impact
    positions, impacts = [], []
    for i, (a, b) in enumerate(zip(points, points[1:])):
        n = max(1, round(math.dist(a, b) / V))
        for k in range(n):
            positions.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n))
        if i < len(IMPACTS_KOOPA):
            impacts.append(t_file + len(positions) * GV)
    positions.append(points[-1])
    # chaque goomba : sa place au contact, du côté d'où la carapace repart (la normale du contact,
    # celle du rebond), et la direction d'où il vient, vers elle
    goombas = []
    for i, p in enumerate(IMPACTS_KOOPA):
        a, c = points[i], points[i + 2]
        din = ((p[0] - a[0]) / math.dist(p, a), (p[1] - a[1]) / math.dist(p, a))
        dout = ((c[0] - p[0]) / math.dist(c, p), (c[1] - p[1]) / math.dist(c, p))
        nx, ny = dout[0] - din[0], dout[1] - din[1]
        l = math.hypot(nx, ny)
        nx, ny = nx / l, ny / l
        goombas.append(((p[0] - R * nx, p[1] - R * ny), (nx, ny), impacts[i]))
    t_sortie = t_file + len(positions) * GV
    duree = max(t_sortie, impacts[-1] + 6 * G) + 500

    def etat(t):
        poses = []
        if t < t_rentre:
            k = pas(t, 0, 100)
            poses.append(Pose("koopa_vert", "d", k + 1, x0 + pm * k, sol0, ombre=18))
        elif t < t_tient:
            poses.append(Pose("koopa_vert_rentre", "d", pas(t, t_rentre, 90) + 1, x_arret, sol0, ombre=20))
        elif t < t_tourne:
            poses.append(Pose("koopa_vert_rentre", "d", 5, x_arret, sol0, ombre=20))
        elif t < t_file:
            k = pas(t, t_tourne, 90)
            poses.append(Pose("koopa_vert_carapace", "", (9 + k) % 12 + 1, x_arret, sol0, ombre=20))
        else:
            k = (t - t_file) // GV
            if k < len(positions):
                x, y = positions[k]
                poses.append(Pose("koopa_vert_carapace_vite", "", k % 6 + 1, x, y, ombre=20))
        for (gx, gy), (nx, ny), ti in goombas:
            if t >= ti:
                if t < ti + 6 * G:
                    poses.append(Pose("bouffee", "", pas(t, ti, G) + 1, gx, gy, devant=1))
                continue
            reste = -(-(ti - t) // G)          # les frames de marche qui lui restent
            x, y = gx - nx * vg * reste, gy - ny * vg * reste
            if -30 < x < LARGEUR + 30 and -10 < y < HAUTEUR + 30:
                poses.append(Pose("goomba", direction_de(nx, ny), pas(t, 0, G) + 1, x, y, ombre=14))
        return poses

    return etat, duree

SCENES = [
    ("cage", "La cage des goombas", "La cage fermée, que les goombas poussent, se tord, casse, puis cède ; "
     "libres, ils se dispersent, chacun dans sa direction.", cage),
    ("magikoopa", "Le magikoopa", "Il marche, s'arrête et attaque au feu un goomba qui approche ; touché, le "
     "goomba s'enflamme, décolle en parabole et s'écrase en bouffée ; le magikoopa monte sur son balai et "
     "s'envole, en changeant plusieurs fois de direction.", magikoopa),
    ("chenille", "La chenille", "Assemblée comme le jeu la posera (ADR-0007) : elle se promène, s'énerve "
     "(elle s'arrête, clignote, saute de rage), puis repart en colère, plus vite.", chenille),
    ("koopa", "Le koopa", "Il marche, rentre dans sa carapace, qui tourne puis file et rebondit contre les "
     "goombas qui s'approchent, chacun disparaissant dans une bouffée.", koopa),
]


def empreinte(nom):
    h = hashlib.sha256()
    dossier = os.path.join(ASSETS, nom)
    for f in sorted(os.listdir(dossier)):
        h.update(f.encode() + b"\0")
        with open(os.path.join(dossier, f), "rb") as g:
            h.update(g.read())
    return h.hexdigest()


def main():
    os.makedirs(SORTIE, exist_ok=True)
    for vieux in os.listdir(SORTIE):
        if vieux.endswith(".gif"):
            os.remove(os.path.join(SORTIE, vieux))
    manifeste = {}
    lignes = [
        "# Les scènes",
        "",
        "Les animations de `assets/` qui s'enchaînent, comme le jeu les jouera : chaque scène pose les",
        "frames validées par leur appui, les déplace, et retourne celles que le jeu retourne ; elle ne",
        "dessine que le sol et les ombres. Les animations seules sont dans la [galerie](../galerie/README.md).",
        "",
        "Refaites depuis `assets/` par `python3 outils/scenes.py` ; un test dit quand elles ne sont plus à jour.",
        "",
    ]
    for nom, titre, texte, fabrique in SCENES:
        _employees.clear()
        etat, duree = fabrique()
        if debordements(nom, etat, duree):
            raise SystemExit(f"la scène {nom} sort de l'image")
        images, duree = ecrire(nom, etat, duree)
        manifeste[nom] = {a: empreinte(a) for a in sorted(_employees)}
        lignes += [f"## {titre}", "", texte, "", f"![{titre}]({nom}.gif)", "",
                   "Animations : " + ", ".join(f"`{a}`" for a in sorted(_employees)) + ".", ""]
        print(nom, images, "images", duree, "ms")
    with open(os.path.join(SORTIE, "README.md"), "w") as f:
        f.write("\n".join(lignes))
    with open(os.path.join(SORTIE, "scenes.json"), "w") as f:
        json.dump(manifeste, f, indent=2, ensure_ascii=False)
        f.write("\n")


if __name__ == "__main__":
    main()
