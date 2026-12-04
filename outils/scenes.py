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


def ecrire(nom, etat, duree):
    """Écrit le GIF d'une scène : `etat(t)` rend les poses à l'instant t (ms), de 0 à `duree` ; une
    image par changement, de la durée qu'elle tient."""
    images, durees, precedente = [], [], None
    for t in range(0, duree, TIC):
        poses = etat(t)
        cle = tuple(p.cle() for p in poses)
        if cle == precedente:
            durees[-1] += TIC
            continue
        precedente = cle
        images.append(dessiner(poses))
        durees.append(TIC)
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


# --- 1. La cage des goombas (T-0052) : la cage fermée, qui se tord, casse, puis cède ; les goombas
# libres, puis chacun s'en va dans sa direction. Le rythme des aperçus validés : 90 ms (J-2026-12-02).
def cage():
    G = 90
    cx, cy = 160, 112
    phases = [("fermee", 14), ("tordue", 14), ("cassee", 14), ("libre", 14)]
    fin_cage = sum(n for _, n in phases) * G
    # huit goombas, deux rangées de quatre comme dans la cage, chacun vers une direction
    places = [(-18, -8, "hg"), (-6, -9, "h"), (6, -9, "hd"), (18, -8, "d"),
              (-18, 2, "g"), (-6, 3, "bg"), (6, 3, "b"), (18, 2, "bd")]
    vitesse = 2.5   # pixels par image de marche
    duree = fin_cage + 40 * G

    def etat(t):
        if t < fin_cage:
            k = t // G
            for etat_cage, n in phases:
                if k < n:
                    return [Pose("goomba_cage", etat_cage, k + 1, cx, cy, ombre=56)]
                k -= n
        poses = []
        k = pas(t, fin_cage, G)
        for i, (dx, dy, d) in enumerate(places):
            # chacun part à son tour, d'une image après le précédent
            depart = i % 4
            avance = max(0, k - depart)
            ux, uy = vers(d)
            x = cx + dx + ux * vitesse * avance
            y = cy + dy + uy * vitesse * avance
            poses.append(Pose("goomba", d, k + 1 + i, x, y, ombre=14))
        return poses

    return etat, duree


# --- 2. Le magikoopa (T-0053) : il marche, s'arrête et attaque au feu un goomba qui approche ; la
# boule de feu le touche ; le goomba s'enflamme, décolle en parabole et s'écrase en bouffée ; puis le
# magikoopa monte sur son balai et s'envole, en changeant plusieurs fois de direction.
# L'attaque au feu vers la droite et sa boule de feu (settings.js, entities.magikoopa.attaques.feu).
M_FEU = {"preparation": 1000, "coup": 175, "apres": 175, "tir": 16, "vitesse": 150, "image": 40}


def magikoopa():
    from_settings = M_FEU
    sol = 128
    # la marche : 8 frames à 100 ms, 3 pixels par frame (aperçus validés)
    x0, x_arret, pas_marche = 34, 100, 3
    n_marche = (x_arret - x0) // pas_marche
    t_attaque = n_marche * 100
    # l'attaque au feu vers la droite (settings.js, entities.magikoopa.attaques.feu) : les frames
    # d'avant le coup se partagent la préparation, le coup tient `coup`, chaque frame après le tir
    # `apres` ; le tir à la frame 16
    P, C, A, TIR = from_settings["preparation"], from_settings["coup"], from_settings["apres"], from_settings["tir"]
    n_attaque = nombre("magikoopa_attaque_feu", "d")
    debuts = [t_attaque + round((P - C) * i / (TIR - 2)) for i in range(TIR - 2)]
    debuts += [t_attaque + P - C] + [t_attaque + P + A * i for i in range(n_attaque - TIR + 1)]
    t_tir = t_attaque + P
    t_fin_attaque = t_attaque + P + A * (n_attaque - TIR + 1)
    # la montée sur le balai, vers la droite : 16 frames à 70 ms (aperçu validé)
    n_montee = nombre("magikoopa_monte_balai", "d")
    t_vol = t_fin_attaque + n_montee * 70
    # le vol : 3 frames à 120 ms (aperçu validé), 60 pixels par seconde, à 14 pixels du sol après
    # s'être levé ; un trajet qui tourne, chaque segment dans la direction la plus proche
    trajet = [(x_arret, sol), (170, sol - 10), (240, sol - 50), (235, 30), (160, 30), (95, 70), (-50, 115)]
    longueurs = [math.dist(a, b) for a, b in zip(trajet, trajet[1:])]
    v_vol, z_vol = 60, 14
    duree_vol = int(sum(longueurs) / v_vol * 1000)
    # le goomba vient de la droite, 1,5 pixel par frame à 90 ms ; la boule de feu part de la baguette
    gx0, g_pas, G = 330, 1.5, 90
    bx0, bz = x_arret + 22, 26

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
    # le saut embrasé (J-2026-12-02-BH) : 3 frames en feu debout, puis 18 en l'air à 90 ms, la
    # hauteur 4 h (i/N)(1 - i/N), h = 64, 3,5 pixels par frame vers la droite ; l'envol aux trois
    # premières, la montée, en feu aux trois du sommet, la descente ; puis la bouffée, 6 frames
    N, H, AV = 18, 64, 3.5
    t_saut = t_impact + 3 * G
    t_sol = t_saut + N * G
    t_fin_bouffee = t_sol + 6 * G
    duree = max(t_vol + duree_vol, t_fin_bouffee) + 600

    def etat(t):
        poses = []
        # le magikoopa
        if t < t_attaque:
            k = pas(t, 0, 100)
            poses.append(Pose("magikoopa", "d", k + 1, x0 + pas_marche * k, sol, ombre=22))
        elif t < t_fin_attaque:
            k = max(i for i, d in enumerate(debuts) if d <= t)
            poses.append(Pose("magikoopa_attaque_feu", "d", k + 1, x_arret, sol, ombre=22))
        elif t < t_vol:
            k = pas(t, t_fin_attaque, 70)
            poses.append(Pose("magikoopa_monte_balai", "d", k + 1, x_arret, sol, ombre=22))
        else:
            k = pas(t, t_vol, 120)
            parcouru = min(sum(longueurs), v_vol * (k * 120) / 1000)
            i, reste = 0, parcouru
            while i < len(longueurs) - 1 and reste > longueurs[i]:
                reste -= longueurs[i]
                i += 1
            (ax, ay), (bx, by) = trajet[i], trajet[i + 1]
            f = min(1, reste / longueurs[i])
            x, y = ax + (bx - ax) * f, ay + (by - ay) * f
            z = min(z_vol, z_vol * (k * 120) / 1000)
            poses.append(Pose("magikoopa_vol", direction_de(bx - ax, by - ay), k + 1, x, y, z=z, ombre=26))
        # le goomba
        if t < t_impact:
            poses.append(Pose("goomba", "g", pas(t, 0, G) + 1, x_goomba(t), sol, ombre=14))
        elif t < t_saut:
            poses.append(Pose("goomba_feu", "", pas(t, t_impact, G) + 1, gx_impact, sol, ombre=14))
        elif t < t_sol:
            i = pas(t, t_saut, G)
            z = 4 * H * (i / N) * (1 - i / N)
            x = gx_impact + AV * i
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
            poses.append(Pose("bouffee", "", pas(t, t_sol, G) + 1, gx_impact + AV * N, sol))
        # la boule de feu, du tir à l'impact
        if t_tir <= t < t_impact:
            k = pas(t, t_tir, from_settings["image"])
            poses.append(Pose("boule_de_feu", "", k + 1, x_boule(t), sol, z=bz, ombre=8, devant=1))
        return poses

    return etat, duree


# --- 3. La chenille (T-0054), assemblée comme le jeu la posera (ADR-0007, settings.js,
# entities.wiggler) : elle se promène au calme, s'énerve (l'arrêt, le clignotement, le saut de
# rage), puis repart en colère, plus vite.
# Les valeurs de settings.js, entities.wiggler, qu'un test confronte à celles du jeu.
W_ECARTS = [17, 35, 53, 71]
W_LEVEE_TETE = 17
W_CADENCE = {"calme": 140, "colere": 80}
W_PAS = 3.5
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
                poses = morceaux(s_arret + W_PAS * n, n, True)
        # l'ordre de dessin d'ADR-0007 : un morceau ne couvre un plus proche de la tête que s'il est
        # plus bas de `ordre` pixels par rang d'écart
        for rang, pose in enumerate(sorted(poses, key=lambda p: p.cle_ordre)):
            pose.devant = rang
            pose.y_dessin = pose.cle_ordre
        return poses

    return etat, duree


# --- 4. Le koopa (T-0055) : il marche, rentre dans sa carapace, la carapace tourne, puis file et
# rebondit contre des goombas qui s'approchent, chacun disparaissant à l'impact dans une bouffée.
def koopa():
    sol = 116
    # la marche vers la droite : 8 frames à 100 ms, 2,5 pixels par frame ; la rentrée en d, 5 frames
    # à 90 ms, puis la carapace tenue ; elle tourne un tour à 90 ms (de sa frame 10, la fin de la
    # rentrée en d), puis vite, 6 frames à 40 ms, en filant à 6 pixels par frame (aperçus validés)
    x0, x_arret, pm = 40, 110, 2.5
    n_marche = int((x_arret - x0) / pm)
    t_rentre = n_marche * 100
    t_tient = t_rentre + 5 * 90
    t_tourne = t_tient + 3 * 90
    t_file = t_tourne + 12 * 90
    V, GV = 6, 40
    G, gp = 90, 1.5
    # les goombas : (départ x, direction, instant de départ)
    goombas = [(340, "g", 0), (-20, "d", 1500), (360, "g", 3500)]
    # la simulation de la carapace qui file, image par image, et des impacts
    xs, sens, impacts, x = {}, 1, {}, float(x_arret)
    t = t_file
    while t < 30000:
        k = (t - t_file) // GV
        for i, (gx0, d, depart) in enumerate(goombas):
            if i in impacts or t < depart:
                continue
            gx = gx0 + (gp if d == "d" else -gp) * pas(t, depart, G)
            if abs(gx - x) < 15 and (gx - x) * sens > 0:
                impacts[i] = (t, gx)
                sens = -sens
        xs[k] = x
        x += V * sens
        t += GV
        if x < -40 or x > LARGEUR + 40:
            break
    t_sortie = t
    duree = max(t_sortie, max((ti for ti, _ in impacts.values()), default=0) + 6 * G) + 500

    def etat(t):
        poses = []
        if t < t_rentre:
            k = pas(t, 0, 100)
            poses.append(Pose("koopa_vert", "d", k + 1, x0 + pm * k, sol, ombre=18))
        elif t < t_tient:
            poses.append(Pose("koopa_vert_rentre", "d", pas(t, t_rentre, 90) + 1, x_arret, sol, ombre=20))
        elif t < t_tourne:
            poses.append(Pose("koopa_vert_rentre", "d", 5, x_arret, sol, ombre=20))
        elif t < t_file:
            k = pas(t, t_tourne, 90)
            poses.append(Pose("koopa_vert_carapace", "", (9 + k) % 12 + 1, x_arret, sol, ombre=20))
        else:
            k = (t - t_file) // GV
            if k in xs:
                poses.append(Pose("koopa_vert_carapace_vite", "", k % 6 + 1, xs[k], sol, ombre=20))
        for i, (gx0, d, depart) in enumerate(goombas):
            if t < depart:
                continue
            if i in impacts and t >= impacts[i][0]:
                ti, gx = impacts[i]
                if t < ti + 6 * G:
                    poses.append(Pose("bouffee", "", pas(t, ti, G) + 1, gx, sol, devant=1))
                continue
            gx = gx0 + (gp if d == "d" else -gp) * pas(t, depart, G)
            poses.append(Pose("goomba", d, pas(t, depart, G) + 1, gx, sol, ombre=14))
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
