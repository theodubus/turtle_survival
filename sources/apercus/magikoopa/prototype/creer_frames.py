# Prototype : frames d'attaque du magikoopa créées pour h, hd et b (hg par retournement de hd),
# à partir du corps de la marche (frame 1) de chaque direction, de sa baguette déplacée,
# d'une manche dessinée et de l'arc de feu de la planche 3.
import os, sys, math
from PIL import Image
E = sys.argv[1]; SORTIE = sys.argv[2]
def hexa(h): return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)
NOIR, GRIS = hexa("000000"), hexa("4a4a4a")
BLEU_F, BLEU, BLEU_C = hexa("106a9c"), hexa("208bd5"), hexa("4ac5ff")
BLANC, BLANC_G = hexa("ffffff"), hexa("e6ded5")
JAUNE, ORANGE, ORANGE_F, ROUGE, ROUGE_F = hexa("ffde29"), hexa("eea431"), hexa("c55200"), hexa("cd0000"), hexa("7b2020")
ROBE = {BLEU_F[:3], BLEU[:3], BLEU_C[:3]}
FLAMME = {JAUNE[:3], ORANGE[:3], ORANGE_F[:3], ROUGE[:3], ROUGE_F[:3]}
W, H = Image.open(os.path.join(E, "magikoopa", "b_1.png")).size
def ouvre(anim, nom): return Image.open(os.path.join(E, anim, nom)).convert("RGBA")
def vide(): return Image.new("RGBA", (W, H), (0, 0, 0, 0))
def px(im, x, y):
    return im.getpixel((x, y)) if 0 <= x < W and 0 <= y < H else (0, 0, 0, 0)
def piece(im, x0, y0, x1, y1, garder, seule=True):
    """Les pixels de la boîte que garder(x, y, couleur) retient, sur un calque vide ; seule : sa plus grande composante."""
    p = vide()
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            c = im.getpixel((x, y))
            if c[3] and garder(x, y, c):
                p.putpixel((x, y), c)
    if seule:
        garde_corps(p)
    return p
def efface(im, p):
    a = im.copy()
    def robe(x, y):
        c = px(a, x, y)
        return c[3] and c[:3] in ROBE
    for y in range(H):
        for x in range(W):
            if p.getpixel((x, y))[3]:
                gauche = any(robe(x - k, y) for k in range(1, 4)) and not p.getpixel((max(x - 1, 0), y))[3] or any(robe(x - k, y) and not p.getpixel((x - k, y))[3] for k in range(1, 3))
                droite = any(robe(x + k, y) and not p.getpixel((min(x + k, W - 1), y))[3] for k in range(1, 4))
                haut = any(robe(x, y - k) and not p.getpixel((x, max(y - k, 0)))[3] for k in range(1, 4))
                bas = any(robe(x, y + k) and not p.getpixel((x, min(y + k, H - 1)))[3] for k in range(1, 4))
                im.putpixel((x, y), BLEU if (gauche and droite) or (haut and bas and (gauche or droite)) else (0, 0, 0, 0))
def garde_corps(im):
    """Retire les îlots : ne garde que la plus grande composante opaque (8-connexe)."""
    vu = set(); comps = []
    for y in range(H):
        for x in range(W):
            if im.getpixel((x, y))[3] and (x, y) not in vu:
                pile = [(x, y)]; vu.add((x, y)); comp = []
                while pile:
                    q = pile.pop(); comp.append(q)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            r = (q[0] + dx, q[1] + dy)
                            if 0 <= r[0] < W and 0 <= r[1] < H and r not in vu and im.getpixel(r)[3]:
                                vu.add(r); pile.append(r)
                comps.append(comp)
    comps.sort(key=len)
    for comp in comps[:-1]:
        for q in comp:
            im.putpixel(q, (0, 0, 0, 0))
def lisse_bord(im, y0, y1):
    """Remplit de robe, ligne par ligne de y0 à y1, jusqu'au bord droit interpolé entre les lignes y0 - 1 et y1 + 1."""
    def bord(y):
        xs = [x for x in range(W) if im.getpixel((x, y))[3] and im.getpixel((x, y))[:3] in ROBE]
        return max(xs)
    ya = y0 - 1
    while ya > 0 and bord(ya) is None: ya -= 1
    yb = y1 + 1
    while yb < H - 1 and bord(yb) is None: yb -= 0; yb += 1
    a = bord(ya); b = bord(yb) if bord(yb) is not None else None
    if b is None:
        # pas de robe sous la pièce : le bord le plus bas de la robe dans la plage
        ys = [y for y in range(y0, y1 + 1) if bord(y) is not None]
        yb = max(ys) + 1; b = bord(max(ys))
    for y in range(y0, min(y1, yb - 1) + 1):
        cible = round(a + (b - a) * (y - ya) / (yb - ya))
        xs = [x for x in range(W) if im.getpixel((x, y))[3] and im.getpixel((x, y))[:3] in ROBE]
        for x in range(max(xs) + 1, cible + 1):
            im.putpixel((x, y), BLEU)
        if im.getpixel((cible, y))[:3] in ROBE:
            im.putpixel((cible, y), BLEU_F)
def recontour(im):
    """Un pixel transparent qui touche la robe devient contour noir."""
    a = im.copy()
    for y in range(H):
        for x in range(W):
            if a.getpixel((x, y))[3] == 0:
                if any(px(a, x + dx, y + dy)[:3] in ROBE and px(a, x + dx, y + dy)[3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    im.putpixel((x, y), NOIR)
def colle(im, p, dx=0, dy=0, dessous=False):
    for y in range(H):
        for x in range(W):
            c = p.getpixel((x, y))
            if c[3] and 0 <= x + dx < W and 0 <= y + dy < H:
                if dessous and im.getpixel((x + dx, y + dy))[3]:
                    continue
                im.putpixel((x + dx, y + dy), c)
def miroir(im): return im.transpose(Image.FLIP_LEFT_RIGHT)
def manche(im, a, b, epais=1.6):
    """Une manche bleue de l'épaule a à la main b, contour noir dehors, bleu foncé sur la robe, poignet blanc."""
    pts = set()
    n = max(abs(b[0] - a[0]), abs(b[1] - a[1])) * 3 + 1
    for i in range(n + 1):
        t = i / n
        cx, cy = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
        for y in range(int(cy - 3), int(cy + 4)):
            for x in range(int(cx - 3), int(cx + 4)):
                if (x - cx) ** 2 + (y - cy) ** 2 <= epais ** 2 and 0 <= x < W and 0 <= y < H:
                    pts.add((x, y))
    bord = set()
    for (x, y) in pts:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                q = (x + dx, y + dy)
                if q not in pts and 0 <= q[0] < W and 0 <= q[1] < H:
                    bord.add(q)
    for q in bord:
        c = im.getpixel(q)
        im.putpixel(q, BLEU_F if (c[3] and c[:3] in ROBE) else (c if c[3] and c[:3] not in ROBE else NOIR))
    for (x, y) in pts:
        # ombre du côté bas
        im.putpixel((x, y), BLEU if (y - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1]) <= 0 else BLEU_C)
    # poignet : les deux pixels de la manche les plus proches de la main
    proches = sorted(pts, key=lambda q: (q[0] - b[0]) ** 2 + (q[1] - b[1]) ** 2)[:3]
    for q in proches:
        im.putpixel(q, BLANC)
def scintille(im, p, dx, dy, phase):
    """La boule de la baguette s'éclaire une frame sur deux (la charge)."""
    if phase % 2 == 0:
        return
    for y in range(H):
        for x in range(W):
            c = p.getpixel((x, y))
            if c[3] and c[:3] in (ROUGE[:3],) and 0 <= x + dx < W and 0 <= y + dy < H:
                im.putpixel((x + dx, y + dy), ORANGE)
            elif c[3] and c[:3] == ROUGE_F[:3] and 0 <= x + dx < W and 0 <= y + dy < H:
                im.putpixel((x + dx, y + dy), ROUGE)

# --- Deuxième version (D-0061) : la baguette qui attaque reste de son côté du corps, tournée d'un quart de tour
# quand elle s'abat ou se tend ; la trace du coup de baguette est dessinée pour chaque direction, devant le corps.
def tourne(p, main, quarts):
    """La pièce tournée de quarts × 90° (sens horaire à l'écran) autour du point main."""
    q = vide()
    for y in range(H):
        for x in range(W):
            c = p.getpixel((x, y))
            if not c[3]: continue
            dx, dy = x - main[0], y - main[1]
            for _ in range(quarts % 4):
                dx, dy = -dy, dx
            nx, ny = main[0] + dx, main[1] + dy
            if 0 <= nx < W and 0 <= ny < H:
                q.putpixel((nx, ny), c)
    return q
def boule_centre(p):
    pts = [(x, y) for y in range(H) for x in range(W) if p.getpixel((x, y))[3] and p.getpixel((x, y))[:3] in (ROUGE[:3], ROUGE_F[:3])]
    return (sum(x for x, _ in pts) / len(pts), sum(y for _, y in pts) / len(pts))
TRACE = {4: [ORANGE, JAUNE, ORANGE, ROUGE], 3: [ORANGE, ORANGE_F, ROUGE], 2: [ORANGE, ORANGE_F], 1: [ORANGE]}
def trace(im, p0, p1, ctrl):
    """La trace du coup : une courbe de p0 (baguette levée) à p1 (baguette abattue), bombée vers ctrl,
    fine au départ, large de 4 pixels à l'arrivée ; du dehors au dedans : orange, jaune, orange, rouge (planche 3)."""
    n = 400
    for i in range(n + 1):
        t = i / n
        if t < debut: continue
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * ctrl[0] + t ** 2 * p1[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * ctrl[1] + t ** 2 * p1[1]
        tx = 2 * (1 - t) * (ctrl[0] - p0[0]) + 2 * t * (p1[0] - ctrl[0])
        ty = 2 * (1 - t) * (ctrl[1] - p0[1]) + 2 * t * (p1[1] - ctrl[1])
        l = math.hypot(tx, ty) or 1
        nx, ny = -ty / l, tx / l
        # la normale vers le dehors de la courbe (du côté du point de contrôle)
        mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
        if (ctrl[0] - mx) * nx + (ctrl[1] - my) * ny < 0:
            nx, ny = -nx, -ny
        w = max(1, min(4, int(1 + 3.6 * t)))
        for k, couleur in enumerate(TRACE[w]):
            o = (w - 1) / 2 - k
            px_, py_ = round(x + nx * o), round(y + ny * o)
            if 0 <= px_ < W and 0 <= py_ < H:
                # le début de la trace passe derrière le corps (le coup part de derrière la tête)
                if t < 0.35 and im.getpixel((px_, py_))[3] and im.getpixel((px_, py_))[:3] not in FLAMME:
                    continue
                im.putpixel((px_, py_), couleur)

# --- Troisième version (D-0062)
def contourne(p):
    """Complète le contour d'une pièce : un pixel transparent qui touche un de ses pixels colorés devient noir."""
    a = p.copy()
    for y in range(H):
        for x in range(W):
            if a.getpixel((x, y))[3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    c = px(a, x + dx, y + dy)
                    if c[3] and c[:3] not in (NOIR[:3], GRIS[:3]):
                        p.putpixel((x, y), NOIR); break
    return p
def bouche_trous(im):
    """Les pixels transparents enfermés dans le corps (qu'aucun chemin ne relie au bord) deviennent robe."""
    vu = set(); pile = [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)]
    pile = [q for q in pile if im.getpixel(q)[3] == 0]; vu.update(pile)
    while pile:
        x, y = pile.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < W and 0 <= q[1] < H and q not in vu and im.getpixel(q)[3] == 0:
                vu.add(q); pile.append(q)
    for y in range(H):
        for x in range(W):
            if im.getpixel((x, y))[3] == 0 and (x, y) not in vu:
                im.putpixel((x, y), BLEU)
def lisse(im, y0, y1, cote):
    """Redresse le bord de la robe du côté de la main effacée, interpolé entre les lignes y0 - 1 et y1 + 1."""
    def bord(y):
        xs = [x for x in range(W) if im.getpixel((x, y))[3] and im.getpixel((x, y))[:3] in ROBE]
        return (max(xs) if cote > 0 else min(xs)) if xs else None
    ya = y0 - 1
    while ya > 0 and bord(ya) is None: ya -= 1
    yb = y1 + 1
    while yb < H - 1 and bord(yb) is None: yb -= 0; yb += 1
    a = bord(ya); b = bord(yb) if bord(yb) is not None else None
    if b is None:
        # pas de robe sous la pièce : le bord le plus bas de la robe dans la plage
        ys = [y for y in range(y0, y1 + 1) if bord(y) is not None]
        yb = max(ys) + 1; b = bord(max(ys))
    for y in range(y0, min(y1, yb - 1) + 1):
        cible = round(a + (b - a) * (y - ya) / (yb - ya))
        e = bord(y)
        if e is None: continue
        rng = range(e + 1, cible + 1) if cote > 0 else range(cible, e)
        for x in rng:
            im.putpixel((x, y), BLEU)
def corps_sans(im, p, y0, y1, cote):
    c = im.copy(); efface(c, p); garde_corps(c)
    if cote: lisse(c, y0, y1, cote)
    bouche_trous(c); recontour(c)
    return c

# --- Quatrième version (D-0063)
TRACE6 = {6: [ORANGE, JAUNE, JAUNE, ORANGE, ORANGE_F, ROUGE], 5: [ORANGE, JAUNE, ORANGE, ORANGE_F, ROUGE],
          4: [ORANGE, JAUNE, ORANGE, ROUGE], 3: [ORANGE, ORANGE_F, ROUGE], 2: [ORANGE, ORANGE_F], 1: [ORANGE]}
def trace2(p0, p1, dehors, bombe=0.45, debut=0.0):
    """Une traînée sur un calque : un arc régulier de p0 à p1, bombé de bombe × la corde du côté dehors (vecteur),
    fine au départ, large de 6 pixels à l'arrivée."""
    cx, cy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(cx, cy)
    nx, ny = -cy / L, cx / L
    if nx * dehors[0] + ny * dehors[1] < 0: nx, ny = -nx, -ny
    ctrl = ((p0[0] + p1[0]) / 2 + nx * bombe * L, (p0[1] + p1[1]) / 2 + ny * bombe * L)
    lay = vide()
    n = 500
    for i in range(n + 1):
        t = i / n
        if t < debut: continue
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * ctrl[0] + t ** 2 * p1[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * ctrl[1] + t ** 2 * p1[1]
        tx = 2 * (1 - t) * (ctrl[0] - p0[0]) + 2 * t * (p1[0] - ctrl[0]); ty = 2 * (1 - t) * (ctrl[1] - p0[1]) + 2 * t * (p1[1] - ctrl[1])
        l = math.hypot(tx, ty) or 1
        mx, my = -ty / l, tx / l
        if mx * nx + my * ny < 0: mx, my = -mx, -my
        w = max(1, min(6, int(1 + 5.5 * t)))
        for k, couleur in enumerate(TRACE6[w]):
            o = (w - 1) / 2 - k
            X, Y = round(x + mx * o), round(y + my * o)
            if 0 <= X < W and 0 <= Y < H:
                lay.putpixel((X, Y), couleur)
    return lay
def colle_trace(im, lay, devant_apres=None):
    """La traînée : derrière le corps (dessous) ; si devant_apres, la part au-delà de cette fraction passe devant."""
    colle(im, lay, 0, 0, dessous=True)

# --- Cinquième version (D-0067)
def bouche_noir(im):
    """Les pixels transparents enfermés (qu'aucun chemin ne relie au bord), entre deux contours, deviennent noirs."""
    vu = set(); pile = [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)]
    pile = [q for q in pile if im.getpixel(q)[3] == 0]; vu.update(pile)
    while pile:
        x, y = pile.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < W and 0 <= q[1] < H and q not in vu and im.getpixel(q)[3] == 0:
                vu.add(q); pile.append(q)
    for y in range(H):
        for x in range(W):
            if im.getpixel((x, y))[3] == 0 and (x, y) not in vu:
                im.putpixel((x, y), NOIR)
def robe_devant(im, y0, y1, xb):
    """Redresse le devant de la robe, à droite, des lignes y0 à y1 : de son bord à la ligne y0 - 1 jusqu'à xb à la
    ligne y1 + 1, interpolé ; remplit de robe, le dernier pixel en bleu foncé, puis refait le contour."""
    def bord(y):
        xs = [x for x in range(W) if im.getpixel((x, y))[3] and im.getpixel((x, y))[:3] in ROBE]
        return max(xs) if xs else None
    xa = bord(y0 - 1)
    for y in range(y0, y1 + 1):
        t = round(xa + (xb - xa) * (y - y0 + 1) / (y1 - y0 + 2))
        e = bord(y) or 0
        for x in range(e + 1, t + 1): im.putpixel((x, y), BLEU)
        im.putpixel((t, y), BLEU_F)
        for x in range(t + 1, W):
            if im.getpixel((x, y))[3] and im.getpixel((x, y))[:3] in (NOIR[:3], GRIS[:3]): im.putpixel((x, y), (0, 0, 0, 0))
    recontour(im)
    return im

def directions():
    D = {}
    b1 = ouvre("magikoopa", "b_1.png")
    wb = contourne(piece(b1, 20, 38, 30, 51, lambda x, y, c: c[:3] not in ROBE and not (x >= 29 and c[:3] in (NOIR[:3], GRIS[:3]))))
    D["b"] = dict(repos=b1, corps=corps_sans(b1, wb, 38, 51, -1), baguette=wb, main=(27, 47), epaule=(30, 38),
        poses={"l1": ((26, 40), 0, False), "l2": ((26, 33), 0, False), "l3": ((27, 26), 0, False),
               "ab": ((26, 37), 2, False), "te": ((27, 41), 2, False), "r1": ((26, 37), 0, False), "r2": ((26, 40), 0, False)},
        feu=["repos", "l1", "l1", "l2", "l2"] + ["l3"] * 9 + ["ab", "te", "te", "r1", "r2"],
        trace=None, dehors=(-1, 0))
    h1 = ouvre("magikoopa", "h_1.png")
    wh = contourne(piece(h1, 44, 35, 52, 49, lambda x, y, c: c[:3] not in ROBE and not (x <= 44 and c[:3] in (NOIR[:3], GRIS[:3]))))
    # de dos : le bras passe devant le corps (caché par lui) pour se lever, finit au-dessus de la tête un peu devant
    # la verticale de l'épaule, s'abat devant lui, et redescend par devant avant de revenir sur le côté
    D["h"] = dict(repos=h1, corps=corps_sans(h1, wh, 35, 49, 1), baguette=wb, baguette_marche=wh, main=(27, 47), epaule=(43, 35),
        poses={"s1": ((46, 38), 0, False), "f1": ((46, 38), 0, False), "l2": ((46, 31), 0, False), "l3": ((45, 23), 0, False),
               "ab": ((46, 31), 0, False), "te": ((47, 27), 0, False), "r1": ((46, 38), 0, False), "r2": ((46, 38), 0, False)},
        feu=["repos", "s1", "f1", "l2", "l2"] + ["l3"] * 9 + ["ab", "te", "te", "r1", "r2"],
        trace=((36, 4),), dehors=(1, -1))
    hd1 = ouvre("magikoopa", "hd_1.png")
    whd = contourne(piece(hd1, 42, 39, 54, 50, lambda x, y, c: c[:3] not in ROBE and not (x <= 45 and y <= 42) and not (c[:3] in (NOIR[:3], GRIS[:3]) and x <= 43)))
    D["hd"] = dict(repos=hd1, corps=corps_sans(hd1, whd, 39, 50, 1), baguette=wb, baguette_marche=whd, main=(27, 47), epaule=(44, 37),
        poses={"s1": ((46, 42), 0, False, 0), "f1": ((49, 39), 0, False, 4), "l2": ((50, 32), 0, False, 4), "l3": ((48, 27), 0, False, 4),
               "ab": ((52, 35), 0, False, 2), "te": ((52, 32), 0, False, 2), "r1": ((49, 39), 0, False, 4), "r2": ((46, 42), 0, False, 0)},
        feu=["repos", "s1", "f1", "l2", "l2"] + ["l3"] * 9 + ["ab", "te", "te", "r1", "r2"],
        trace=("devant", (42, 6)), dehors=(1, -1))
    # D-0067 : d, bd et hg tiennent la baguette de la main droite, comme dans la marche de la planche 3, au lieu
    # d'être retournées (g, hd) ou tirées de la planche 6, dont le magikoopa la tient de l'autre main
    SUITE = ["repos", "s1", "f1", "l2", "l2"] + ["l3"] * 9 + ["ab", "te", "te", "r1", "r2"]
    d1 = ouvre("magikoopa", "d_1.png")
    wd = contourne(piece(d1, 36, 40, 54, 50, lambda x, y, c: c[:3] not in ROBE and not (c[:3] in (NOIR[:3], GRIS[:3]) and y >= 50)))
    # de profil, la main droite est celle de devant : le bras passe devant le corps, monte devant le capuchon,
    # au-dessus du bec, et s'abat vers l'avant ; la robe, que le bras cachait, est redressée jusqu'en bas
    D["d"] = dict(repos=d1, corps=robe_devant(corps_sans(d1, wd, 40, 50, 1), 40, 49, 45), baguette=wb, main=(27, 47),
        epaule=(39, 37),
        poses={"s1": ((46, 44), 1, False), "f1": ((50, 40), 1, False), "l2": ((50, 31), 0, False, 4), "l3": ((49, 23), 0, False),
               "ab": ((52, 37), 1, False), "te": ((53, 38), 1, False), "r1": ((50, 41), 1, False), "r2": ((47, 44), 1, False)},
        feu=SUITE, trace=("devant", (44, 6)), dehors=(1, -1))
    bd1 = ouvre("magikoopa", "bd_1.png")
    wbd = contourne(piece(bd1, 29, 40, 43, 50, lambda x, y, c: c[:3] not in ROBE and not (c[:3] in (NOIR[:3], GRIS[:3]) and (y >= 50 or x <= 29))))
    # de trois quarts face : la main droite, devant à gauche, lève la baguette à gauche du capuchon, comme de face,
    # puis l'abat devant lui, tendue vers la droite
    D["bd"] = dict(repos=bd1, corps=corps_sans(bd1, wbd, 40, 50, -1), baguette=wb, main=(27, 47), epaule=(32, 39),
        poses={"s1": ((31, 42), 0, False), "f1": ((30, 38), 0, False), "l2": ((29, 32), 0, False), "l3": ((29, 25), 0, False),
               "ab": ((37, 44), 1, False), "te": ((39, 45), 1, False), "r1": ((34, 44), 0, False), "r2": ((32, 44), 0, False)},
        feu=SUITE, trace=None, dehors=(-1, 0))
    hg1 = ouvre("magikoopa", "hg_1.png")
    # de dos, tourné vers la gauche : la main droite est à droite, derrière le corps ; la baguette, comme de dos,
    # monte de ce côté, le bras caché ; au coup, le bras part devant lui, vers le haut à gauche, et passe derrière le
    # bonnet, dont seule la boule dépasse (D-0068) ; puis il se retire vers le bas, par devant, la baguette
    # s'enfonçant derrière le bonnet et le corps jusqu'au repos, sans réapparaître à droite (D-0069)
    D["hg"] = dict(repos=hg1, corps=hg1.copy(), baguette=wb, main=(27, 47), epaule=(41, 33),
        poses={"s1": ((45, 38), 0, True), "f1": ((46, 33), 0, True), "l2": ((46, 28), 0, True), "l3": ((45, 21), 0, True),
               "ab": ((40, 20), 0, True, -2), "te": ((37, 17), 0, True, -2), "r1": ((37, 21), 0, True, -2), "r2": ((37, 30), 0, True, -2)},
        feu=SUITE, trace=((50, 6),), dehors=(-1, -1))
    return D

def penche(p, main, k):
    """La pièce penchée : chaque ligne au-dessus de la main décalée d'un pixel toutes les |k| lignes, vers la droite
    si k > 0, vers la gauche si k < 0 (D-0067)."""
    if not k: return p
    q = vide(); sens = 1 if k > 0 else -1; k = abs(k)
    for y in range(H):
        for x in range(W):
            c = p.getpixel((x, y))
            if c[3]:
                X = x + sens * (max(0, (main[1] - y)) // k)
                if 0 <= X < W: q.putpixel((X, y), c)
    return q
def place(d, main, quarts, k=0):
    p = penche(tourne(d["baguette"], d["main"], quarts), d["main"], k)
    return p, main[0] - d["main"][0], main[1] - d["main"][1]
def balle(d, nom):
    main, quarts, _, k = (d["poses"][nom] + (0,))[:4]
    p, dx, dy = place(d, main, quarts, k)
    c = boule_centre(p)
    return (c[0] + dx, c[1] + dy)
def pose(d, nom, i=0):
    if nom == "repos":
        return d["repos"].copy()
    im = d["corps"].copy()
    main, quarts, cache, k = (d["poses"][nom] + (0,))[:4]
    p, dx, dy = place(d, main, quarts, k)
    if nom == "ab":
        if d["trace"] and d["trace"][0] == "devant":
            # l'arc d'au-dessus de la tête à la boule abattue : son premier tiers derrière le corps, le reste devant
            b = balle(d, "ab"); p0 = d["trace"][1]
            lay = trace2(p0, b, d["dehors"])
            colle(im, lay, 0, 0, dessous=True)
            colle(im, trace2(p0, b, d["dehors"], debut=0.35), 0, 0)
        elif d["trace"]:
            p0 = d["trace"][0]; p1 = balle(d, "ab")
            colle(im, trace2(p0, (p1[0] + 2, p1[1]), d["dehors"]), 0, 0, dessous=True)
        else:
            # de face : de la boule levée (prolongée vers le haut) à la boule abattue, l'arc devant le corps
            a, b = balle(d, "l3"), balle(d, "ab")
            p0 = (a[0] - (b[0] - a[0]) * 0.3, a[1] - (b[1] - a[1]) * 0.3)
            lay = trace2(p0, b, d["dehors"])
            colle(im, lay, 0, 0, dessous=False)
    if cache:
        calque = vide()
        manche(calque, d["epaule"], main)
        colle(calque, p, dx, dy)
        colle(im, calque, 0, 0, dessous=True)
    else:
        manche(im, d["epaule"], main)
        colle(im, p, dx, dy)
    if nom == "l3":
        scintille(im, p, dx, dy, i) if not cache else None
    return im
# --- Sixième version (D-0068, adoptée par D-0069) : en b, hd, d, bd, le bras qui attaque a une vraie manche, comme
# celle de la planche 6 (bg), au lieu d'un trait bleu ; h et hg, dont le bras est caché, gardent le trait.
GRIS_C = (0xa4, 0x94, 0x8b, 255)
LUMIERE = (-0.6, -0.8)
def manche2(im, a, b, r0=2.0, r1=2.7, rc=3.4, lc=2.0, dc=4.6, rm=1.8, dm=2.0):
    """Une manche de robe de l'épaule a à la main b : large de 2·r0 à l'épaule, 2·r1 au revers, ombrée comme la robe
    (claire du côté de la lumière, en haut à gauche) ; un revers de fourrure blanche plus large que la manche (une
    ellipse de demi-largeur rc et de demi-épaisseur lc, centrée dc pixels avant la main), ombré de gris ; le poing
    jaune (rayon rm, dm pixels avant la main, sous le manche de la baguette) ; le contour noir dehors, bleu foncé sur
    le corps (gris autour du revers, orange foncé autour du poing)."""
    ux, uy = b[0] - a[0], b[1] - a[1]; L = math.hypot(ux, uy) or 1; ux, uy = ux / L, uy / L
    nx, ny = -uy, ux
    cote = 1 if nx * LUMIERE[0] + ny * LUMIERE[1] >= 0 else -1
    tc = L - dc
    calque = {}
    for y in range(int(min(a[1], b[1])) - 7, int(max(a[1], b[1])) + 8):
        for x in range(int(min(a[0], b[0])) - 7, int(max(a[0], b[0])) + 8):
            if not (0 <= x < W and 0 <= y < H): continue
            t = (x - a[0]) * ux + (y - a[1]) * uy; s = (x - a[0]) * nx + (y - a[1]) * ny; e = s * cote
            if (x - (b[0] - ux * dm)) ** 2 + (y - (b[1] - uy * dm)) ** 2 <= rm * rm:
                calque[(x, y)] = ("main", JAUNE if e > -0.3 else ORANGE)
            elif ((t - tc) / lc) ** 2 + (s / rc) ** 2 <= 1:
                calque[(x, y)] = ("revers", BLANC if e > -0.2 * rc else (BLANC_G if e > -0.7 * rc else GRIS_C))
            elif -0.5 <= t < tc:
                r = r0 + (r1 - r0) * max(0, t) / max(1, tc)
                if abs(s) <= r:
                    calque[(x, y)] = ("manche", BLEU_C if e > 0.3 * r else (BLEU if e > -0.5 * r else BLEU_F))
    bord = {}
    for (x, y), (part, _) in calque.items():
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in calque and 0 <= q[0] < W and 0 <= q[1] < H: bord.setdefault(q, part)
    for q, part in bord.items():
        c = im.getpixel(q)
        im.putpixel(q, NOIR if not c[3] else {"manche": BLEU_F, "revers": GRIS, "main": ORANGE_F}[part])
    for q, (_, c) in calque.items():
        im.putpixel(q, c)
MANCHE = ("b", "hd", "d", "bd")
manche_trait = manche
D = directions()
for attaque in ("magikoopa_attaque_feu", "magikoopa_attaque_magie"):
    dossier = os.path.join(SORTIE, attaque); os.makedirs(dossier, exist_ok=True)
    for s, d in D.items():
        manche = (lambda im, a, b, epais=1.6: manche2(im, a, b)) if s in MANCHE else manche_trait
        suite = d["feu"] if attaque.endswith("feu") else [n for n in d["feu"] if n != "ab"]
        for i, k in enumerate(suite):
            im = pose(d, k, i)
            if s in ("b", "hd", "d", "bd", "hg") and k != "repos":
                bouche_noir(im)
            im.save(os.path.join(dossier, f"{s}_{i + 1}.png"))
manche = manche_trait
print("attaques créées (v8)")

# --- La montée sur le balai : il range sa baguette (1 à 3), sort son balai de ses mains (4 à 8), l'abaisse sous lui (9 à 12), s'assoit (13 à 16)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "balai_extrait.py")).read())
bd1 = ouvre("magikoopa", "bd_1.png")
wbd = contourne(piece(bd1, 31, 39, 44, 50, lambda x, y, c: c[:3] not in ROBE and c[:3] not in (BLANC[:3], BLANC_G[:3]) and not (c[:3] in (NOIR[:3], GRIS[:3]) and (y >= 50 or x <= 31))))
D["bd"] = dict(repos=bd1, corps=corps_sans(bd1, wbd, 39, 50, 0), baguette=wbd)
def manche_tenu(lay, mains, rayon=6):
    """De face, la part du manche que tiennent les mains passe devant le corps : les pixels de bois clair
    (orange, jaune) à moins de rayon des mains, et leur contour."""
    q = vide()
    for y in range(H):
        for x in range(W):
            c = lay.getpixel((x, y))
            if c[3] and c[:3] in (ORANGE[:3], JAUNE[:3]) and (x - mains[0]) ** 2 + (y - mains[1]) ** 2 <= rayon * rayon:
                q.putpixel((x, y), c)
    for y in range(H):
        for x in range(W):
            c = lay.getpixel((x, y))
            if c[3] and c[:3] in (NOIR[:3], GRIS[:3]) and any(px(q, x + dx, y + dy)[3] and px(q, x + dx, y + dy)[:3] != NOIR[:3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                q.putpixel((x, y), c)
    return q
# Le balai de face est à moitié caché par le corps dans le vol sur place : sa paille, derrière lui, manque.
# Elle est dessinée vue sur sa longueur (D-0066) : un éventail de brins qui part du lien, au-dessus du manche,
# et s'évase vers ses pointes, en haut ; la touffe du balai de dos, vue par son bout, n'est plus prise.
PAILLE = {"a": ORANGE, "o": ORANGE_F, "r": ROUGE_F}
def paille_longueur(cx, yb, L=13, wb=2.6, wt=6.8, motif="oaoaoro", pointes=(1, 0, 2, 0, 1, 0, 2), sombre_bas=2):
    """La paille vue sur sa longueur, pointes en haut : len(motif) brins, large de 2·wb au lien (ligne yb) et de
    2·wt aux pointes (ligne yb - L) ; chaque brin sa couleur (motif), un trait sombre entre deux brins une ligne
    sur deux, le bas assombri près du lien ; le contour noir, gris aux coins."""
    N = len(motif); lay = vide(); yt = yb - L
    for y in range(yt - 2, yb + 1):
        w = wb + (wt - wb) * min(1, max(0, (yb - y) / L))
        for x in range(W):
            s = (x + 0.5 - cx) / w
            if not -1 <= s < 1: continue
            k = min(N - 1, int((s + 1) / 2 * N))
            if y < yt + 2 - pointes[k] - (0 if abs(s) < 0.85 else -1): continue
            c = motif[k]
            if (s + 1) / 2 * N - k < 1 / (2 * w / N + 0.01) and k > 0 and (y + k) % 2 == 0: c = "r"
            if yb - y < sombre_bas: c = "r" if c != "a" else "o"
            lay.putpixel((x, y), PAILLE[c])
    a = lay.copy()
    for y in range(H):
        for x in range(W):
            if a.getpixel((x, y))[3]: continue
            if any(px(a, x + dx, y + dy)[3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                lay.putpixel((x, y), NOIR)
            elif any(px(a, x + dx, y + dy)[3] for dx in (-1, 1) for dy in (-1, 1)):
                lay.putpixel((x, y), GRIS)
    return lay
def balai_face():
    br = balai(ouvre("magikoopa_vol_arret", "b_1.png"))
    bb = br.getbbox()
    # le lien de la paille sur le haut du manche, centrés
    complet = vide(); colle(complet, paille_longueur((bb[0] + bb[2]) / 2 + 0.5, bb[1] + 1)); colle(complet, br)
    return complet
BALAI_FACE = balai_face()
MAINS = {"b": (37, 41), "bd": (41, 41), "h": (37, 38), "hd": (45, 40)}
VERS_CENTRE = {"b": (3, -2), "bd": (-2, -3), "h": (-3, -2), "hd": (-3, -2)}
DEVANT = {"b": True, "bd": True, "h": False, "hd": False}
VERS = {"b": (0, 1), "bd": (1, 1), "h": (0, -1), "hd": (1, -1)}
dossier = os.path.join(SORTIE, "magikoopa_monte_balai"); os.makedirs(dossier, exist_ok=True)
for s in ("h", "hd", "bd", "b"):
    d = D[s]
    assis = ouvre("magikoopa_vol_arret", f"{s}_1.png")
    br = balai(assis)
    vx, vy = VERS[s]
    frames = []
    # 1 à 3 : il range sa baguette (elle rentre derrière lui)
    frames.append(d["repos"].copy())
    for k in (1, 2):
        im = d["corps"].copy()
        cx, cy = VERS_CENTRE[s]
        colle(im, d.get("baguette_marche", d["baguette"]), cx * k, cy * k, dessous=True)
        frames.append(im)
    # 4 à 8 : le balai sort de ses mains, tenu levé devant lui
    for r in (4, 8, 13, 20, 99):
        im = d["corps"].copy()
        lev = vide()
        mx, my = MAINS[s]
        dx, dy = vx * 3, -12
        for y in range(H):
            for x in range(W):
                c = br.getpixel((x, y))
                X, Y = x + dx, y + dy
                if c[3] and 0 <= X < W and 0 <= Y < H and (X - mx) ** 2 + (Y - my) ** 2 <= r * r:
                    lev.putpixel((X, Y), c)
        if s == "b":
            # de face, il le tire de derrière son flanc droit : le balai entier (celui de la vue de trois quarts,
            # celui de face étant à moitié caché par le corps) glisse de derrière lui vers la droite
            lev = vide(); colle(lev, BALAI_FACE, {4: 3, 8: 6, 13: 9, 20: 12, 99: 12}[r], -7)
        colle(im, lev, 0, 0, dessous=True)
        frames.append(im)
    # 9 à 12 : il l'abaisse sous lui
    for r in (9, 6, 3, 1):
        im = d["corps"].copy()
        bas = vide()
        if s == "b":
            colle(bas, BALAI_FACE, {9: 9, 6: 6, 3: 3, 1: 0}[r], -{9: 5, 6: 3, 3: 1, 1: 0}[r])
        else:
            colle(bas, br, vx * (r // 4), -r)
        colle(im, bas, 0, 0, dessous=True)
        frames.append(im)
    # 13 à 16 : assis
    frames += [assis.copy() for _ in range(4)]
    for i, im in enumerate(frames):
        im.save(os.path.join(dossier, f"{s}_{i + 1}.png"))
        if s in ("hd", "bd"):
            miroir(im).save(os.path.join(dossier, f"{'hg' if s == 'hd' else 'bg'}_{i + 1}.png"))
print("montée sur le balai créée (v5)")

# --- Par devant (D-0067 à D-0071) : en bd (et bg, retournée), le balai passe devant lui au lieu de derrière : il sort
# de ses mains, tenu devant son ventre, puis descend devant lui, et il s'assoit dessus. Il le faut entier (dans le vol
# sur place, la robe en cache le milieu) et droit, dans l'axe qui va du bout du manche au centre de la paille ; la
# paille est celle du vol, telle que la planche la dessine, pour que le style ne casse pas (D-0070), prolongée vers le
# manche, là où la robe la cachait, pour que le balai ait l'air naturel (D-0071 à D-0073) ; tout le balai est devant le corps
# tant qu'il le tient.
def balai_complet_bd(x_lien=34, pente=0.4, periode=6, w1=2.0, sombre=2):
    """Le balai bd entier : la paille de la planche prolongée vers le manche jusqu'au lien (x_lien), sa texture
    répétée dans l'axe (le pixel de la paille `periode` pixels plus loin), amincie jusqu'au lien (demi-hauteur w1) et
    assombrie près de lui ; le contour refait autour ; puis le manche droit (quatre pixels entre deux contours) du
    lien au bout du manche du vol sur place, sans la main ni le soulier."""
    br = balai(ouvre("magikoopa_vol_arret", "bd_1.png"))
    yc = lambda x: 49.5 + pente * (x - 47)
    inter = {}
    for y in range(H):
        for x in range(W):
            c = br.getpixel((x, y))
            if c[3] and x <= 30 and y <= 47 and c[:3] not in (NOIR[:3], GRIS[:3]): inter[(x, y)] = c
    # la coupe de la robe : la fin de la plus courte des lignes qui entourent l'axe
    fins = {}
    for (x, y) in inter: fins[y] = max(fins.get(y, 0), x)
    xc = min(fins[y] for y in fins if abs(y - yc(fins[y])) <= 3)
    # la bande de la paille, au-dessus et au-dessous de l'axe, mesurée à la coupe puis amincie jusqu'au lien ;
    # la pointe du bas de la paille de la planche, qui passait sous la robe, en sort et se coupe (D-0073)
    haut0 = yc(xc) - min(y for (x, y) in inter if x == xc) + 0.5
    bas0 = max(y for (x, y) in inter if x == xc) - yc(xc) + 0.5
    def bande(x):
        f = min(1, max(0, (x - xc) / (x_lien - xc)))
        return haut0 + (w1 - haut0) * f, bas0 + (w1 - bas0) * f
    for (x, y) in list(inter):
        if x >= xc - 4 and y - yc(x) > bande(x)[1]: del inter[(x, y)]
    for x in range(xc, x_lien + 1):
        haut, bas = bande(x)
        for y in range(int(yc(x) - haut) - 1, int(yc(x) + bas) + 2):
            if not -haut <= y - yc(x) <= bas or (x, y) in inter: continue
            k = 1
            while True:
                xs, ysrc = x - k * periode, round(y - pente * k * periode)
                if (xs, ysrc) in inter or k > 3: break
                k += 1
            c = inter.get((xs, ysrc))
            if c is None:
                c = min(inter.items(), key=lambda kv: (kv[0][0] - xs) ** 2 + (kv[0][1] - ysrc) ** 2)[1]
            if x_lien - x < sombre:
                c = ROUGE_F if c[:3] != ORANGE[:3] else ORANGE_F
            inter[(x, y)] = c
    out = vide()
    for q, c in inter.items(): out.putpixel(q, c)
    for y in range(H):
        for x in range(W):
            if (x, y) in inter: continue
            if any((x + dx, y + dy) in inter for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): out.putpixel((x, y), NOIR)
            elif any((x + dx, y + dy) in inter for dx in (-1, 1) for dy in (-1, 1)): out.putpixel((x, y), GRIS)
    for x in range(x_lien - 1, 47):
        y0 = round(yc(x) - 1.5)
        for k, c in enumerate((ORANGE_F, ORANGE, ORANGE, ROUGE_F)):
            out.putpixel((x, y0 + k), c)
        dessus = out.getpixel((x, y0 - 1)); dessous = out.getpixel((x, y0 + 4))
        if not dessus[3] or dessus[:3] in (NOIR[:3], GRIS[:3]): out.putpixel((x, y0 - 1), NOIR)
        if not dessous[3] or dessous[:3] in (NOIR[:3], GRIS[:3]): out.putpixel((x, y0 + 4), NOIR)
    for y in range(47, H):
        for x in range(46, W):
            c = br.getpixel((x, y))
            if c[3]: out.putpixel((x, y), c)
    return out
BALAI_BD = balai_complet_bd()
# Adoptée par D-0069 : elle remplace, en bd et bg, la montée où le balai passe derrière lui, dont elle garde les
# frames 1 à 3 (la baguette rangée) et 13 à 16 (assis) ; le balai apparaît à la hauteur qu'il avait à la frame 10.
frames = [Image.open(os.path.join(dossier, f"bd_{i}.png")).convert("RGBA") for i in range(1, 17)]
mx, my = MAINS["bd"]
# 4 à 8 : le balai sort de ses mains, devant lui ; 9 à 12 : il descend devant lui
for i, r in enumerate((4, 8, 13, 20, 99)):
    im = D["bd"]["corps"].copy(); lev = vide()
    for y in range(H):
        for x in range(W):
            c = BALAI_BD.getpixel((x, y)); X, Y = x + 1, y - 3
            if c[3] and 0 <= X < W and 0 <= Y < H and (X - mx) ** 2 + (Y - my) ** 2 <= r * r:
                lev.putpixel((X, Y), c)
    colle(im, lev); frames[3 + i] = im
for i, (dx, dy) in enumerate(((1, -3), (1, -2), (0, -1), (0, 0))):
    im = D["bd"]["corps"].copy(); colle(im, BALAI_BD, dx, dy); frames[8 + i] = im
for i, im in enumerate(frames):
    if 3 <= i <= 11:
        bouche_noir(im)
    im.save(os.path.join(dossier, f"bd_{i + 1}.png"))
    miroir(im).save(os.path.join(dossier, f"bg_{i + 1}.png"))
print("montée sur le balai par devant en bd et bg (v7)")
