# Aperçus du magikoopa : ses animations en huit directions, lues dans les frames que l'outil écrit
# (ADR-0008), au rythme que donne settings.js (entities.magikoopa).
#   node outils/extraire-planche.js sources/planches/magikoopa.json <frames>   (ou les frames de assets/)
#   python3 apercus.py <frames> <sortie>
import os, sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont
A, OUT = sys.argv[1], sys.argv[2]   # les frames de l'outil, la sortie
os.makedirs(OUT, exist_ok=True)
FOND = (236, 232, 222, 255); ENC = (85, 84, 81)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
DIRS = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]
def ouvre(anim, nom): return Image.open(os.path.join(A, anim, nom)).convert("RGBA")
W, H = ouvre("magikoopa", "b_1.png").size
def x2(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
def ecrire(frames, nom, ms):
    q = [f.convert("RGB").quantize(colors=255, method=Image.MEDIANCUT, dither=Image.NONE) for f in frames]
    q[0].save(os.path.join(OUT, nom), save_all=True, append_images=q[1:], duration=ms, loop=0, disposal=1)
    print(nom, frames[0].size, len(frames), "×", ms, "ms")
miroir = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)

# --- Le rythme des attaques, celui que le jeu lira : settings.js, entities.magikoopa (ses sources y sont dites).
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..")
MAGIKOOPA = json.loads(subprocess.run(
    ["node", "--input-type=module", "-e",
     "import('./settings.js').then((m) => console.log(JSON.stringify(m.getSettings().entities.magikoopa)))"],
    cwd=RACINE, capture_output=True, text=True, check=True).stdout)
ATTAQUES = {a["animation"]: a for a in MAGIKOOPA["attaques"].values()}
TICK = 20                       # ms par image du GIF

def attaque(anim, s):
    """Les frames d'une attaque dans une direction (l'outil les stocke toutes), et l'indice (1-based) du tir."""
    n = 1
    frames = []
    while os.path.exists(os.path.join(A, anim, f"{s}_{n}.png")):
        frames.append(ouvre(anim, f"{s}_{n}.png")); n += 1
    return frames, ATTAQUES[anim]["tir"][s]
def indice(anim, tir, nb, u):
    """L'indice (0-based) de la frame d'une attaque à u ms du début du geste ; None avant ou après elle.
    La préparation se répartit sur les frames d'avant le tir ; au feu, la frame du coup tient `coup` juste
    avant le tir ; ensuite chaque frame tient `apres`."""
    a = ATTAQUES[anim]; prep, coup, apres = a["preparation"], a["coup"], a["apres"]
    if 0 <= u < prep - coup:
        return int(u * (tir - 1 - (1 if coup else 0)) // (prep - coup))
    if coup and prep - coup <= u < prep:
        return tir - 2
    if u >= prep:
        k = tir - 1 + int((u - prep) // apres)
        return k if k < nb else None
    return None
def ms_projectile(anim, pf):
    """Les ms par frame du projectile : la boule de feu donne son image, les formes leur tour."""
    p = ATTAQUES[anim]["projectile"]
    return p["image"] if "image" in p else p["tour"] / len(pf)
VEC = {"h": (0, -1), "hd": (0.71, -0.71), "d": (1, 0), "bd": (0.71, 0.71), "b": (0, 1), "bg": (-0.71, 0.71), "g": (-1, 0), "hg": (-0.71, -0.71)}
BAGUETTE = {(0xcd, 0, 0), (0x7b, 0x20, 0x20), (0xee, 0xa4, 0x31), (0xff, 0xde, 0x29), (0xc5, 0x52, 0)}
def bout(im, s):
    """Le pixel de baguette le plus avancé dans la direction du tir."""
    v = VEC[s]; best = None
    for y in range(H):
        for x in range(W):
            c = im.getpixel((x, y))
            if c[3] and c[:3] in BAGUETTE:
                k = (x - W / 2) * v[0] + (y - H / 2) * v[1]
                if best is None or k > best[0]: best = (k, x, y)
    return best[1], best[2]
def projectile(nom):
    n = 1; fr = []
    while os.path.exists(os.path.join(A, nom, f"{n}.png")):
        fr.append(ouvre(nom, f"{n}.png")); n += 1
    return fr

def gif_attaque(anim, titre, fichier):
    a = ATTAQUES[anim]; vitesse = a["projectile"]["vitesse"]
    pf = projectile(a["projectile"]["animation"]); ms_proj = ms_projectile(anim, pf)
    K = 2
    PW, PH = 170, 150
    PLACE = {"h": (0, 0), "hd": (1, 0), "d": (2, 1), "bd": (2, 2), "b": (1, 2), "bg": (0, 2), "g": (0, 1), "hg": (0, 0)}
    GRILLE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}
    donnees = {}
    for s in DIRS:
        fr, tir = attaque(anim, s)
        donnees[s] = (fr, tir, None, bout(fr[tir - 1], s))
    T = 150
    images = []
    for t in range(T):
        c = Image.new("RGBA", (3 * PW * K + 40, 3 * PH * K + 60), FOND)
        d = ImageDraw.Draw(c)
        d.text((10, 8), titre, font=FB, fill=ENC)
        for s in DIRS:
            fr, tir, dur, (bx, by) = donnees[s]
            gx, gy = GRILLE[s]
            p = Image.new("RGBA", (PW, PH), FOND)
            v = VEC[s]
            ox = int(PW / 2 - W / 2 - v[0] * 45); oy = int(PH / 2 - H / 2 - v[1] * 40)
            # frame courante : 4 images de pose, puis l'attaque, puis la pose
            k = indice(anim, tir, len(fr), (t - 4) * TICK)
            im = fr[k] if k is not None else fr[0]
            p.alpha_composite(im, (ox, oy))
            t_tir = 4 + a["preparation"] / TICK
            if t >= t_tir:
                e = (t - t_tir) * TICK / 1000
                cx = ox + bx + v[0] * vitesse * e; cy = oy + by + v[1] * vitesse * e
                g = pf[int((t - t_tir) * TICK / ms_proj) % len(pf)]
                p.alpha_composite(g, (int(cx - g.width / 2), int(cy - g.height / 2))) if -40 < cx < PW + 40 and -40 < cy < PH + 40 else None
            x0 = 20 + gx * PW * K; y0 = 40 + gy * PH * K
            c.alpha_composite(x2(p, K), (x0, y0))
            src = "créée" if s in ("h", "hd", "b", "hg", "d", "bd") else ("planche 3" if s == "g" else "bd (planche 6) retournée")
            d.text((x0 + 6, y0 + 4), f"{s} — {src}", font=F, fill=ENC)
        d.text((20 + PW * K + 20, 40 + PH * K + PH * K // 2 - 40), f"tir à {a['preparation'] / 1000:.1f} s partout\npuis {a['apres']:.0f} ms par frame\nprojectile {vitesse} px/s\n" + (f"formes : un tour en {a['projectile']['tour'] / 1000:.2f} s" if "tour" in a["projectile"] else f"flamme : {a['projectile']['image']:.0f} ms par frame"), font=F, fill=ENC)
        images.append(c)
    ecrire(images, fichier, TICK)

gif_attaque("magikoopa_attaque_feu", "magikoopa — attaque au feu, huit directions", "52-attaque-feu-huit-directions-v10.gif")
gif_attaque("magikoopa_attaque_magie", "magikoopa — attaque aux formes magiques, huit directions", "53-attaque-magie-huit-directions-v10.gif")

# --- La montée sur le balai, huit directions : debout, la montée (16 frames à 70 ms), puis le vol qui s'élève ; ombre au sol
K = 2; PW, PH = 120, 110; MS = 70
GRILLE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}
MIROIR_MONTEE = {"d": "g", "hg": "hd", "bg": "bd"}   # l'outil ne les stocke pas : le jeu les retourne (ADR-0008)
def montee(s):
    if s in MIROIR_MONTEE:
        return [miroir(ouvre("magikoopa_monte_balai", f"{MIROIR_MONTEE[s]}_{i}.png")) for i in range(1, 17)]
    return [ouvre("magikoopa_monte_balai", f"{s}_{i}.png") for i in range(1, 17)]
seqs = {}
for s in DIRS:
    vol = [ouvre("magikoopa_vol", f"{s}_{i}.png") for i in range(1, 4)]
    seqs[s] = [(ouvre("magikoopa", f"{s}_1.png"), 0)] * 5 + [(m, 0) for m in montee(s)] + [(vol[i % 3], min(12, i + 1)) for i in range(18)]
images = []
for t in range(len(seqs["g"])):
    c = Image.new("RGBA", (3 * PW * K + 40, 3 * PH * K + 50), FOND)
    d = ImageDraw.Draw(c)
    d.text((10, 8), "magikoopa — montée sur le balai, huit directions (16 frames à 70 ms), puis vol", font=FB, fill=ENC)
    for s in DIRS:
        im, haut = seqs[s][t]
        gx, gy = GRILLE[s]
        p = Image.new("RGBA", (PW, PH), FOND)
        dp = ImageDraw.Draw(p)
        ox, oy = PW // 2 - W // 2, 30
        ay = oy + 52
        rw = 12 - haut // 3; rh = 3
        dp.ellipse([PW // 2 - rw, ay - rh, PW // 2 + rw, ay + rh], fill=(205, 200, 190, 255))
        p.alpha_composite(im, (ox, oy - haut))
        x0 = 20 + gx * PW * K; y0 = 36 + gy * PH * K
        c.alpha_composite(x2(p, K), (x0, y0))
        src = "planche 3" if s == "g" else ("g retournée" if s == "d" else ("créée" if s in ("h", "hd", "b") else ("hd retournée" if s == "hg" else ("créée, balai devant" if s == "bd" else "bd retournée, balai devant"))))
        d.text((x0 + 6, y0 + 4), f"{s} — {src}", font=F, fill=ENC)
    images.append(c)
ecrire(images, "64-montee-balai-huit-directions-v12.gif", MS)

# --- La marche et le vol en huit directions, dans le cadre actuel (74 × 65), pour leur validation (T-0042) :
# deux tours de marche (8 frames à 100 ms), puis le vol (3 frames à 120 ms, quatre tours) ; ombre au sol.
K4 = 2; PW4, PH4 = 120, 100
seqs = {}
for s in DIRS:
    marche = [ouvre("magikoopa", f"{s}_{i}.png") for i in range(1, 9)]
    vol = [ouvre("magikoopa_vol", f"{s}_{i}.png") for i in range(1, 4)]
    seqs[s] = [(m, 0, 100) for m in marche * 2] + [(v, 8, 120) for v in vol * 4]
images, durees = [], []
for t in range(len(seqs["g"])):
    c = Image.new("RGBA", (3 * PW4 * K4 + 40, 3 * PH4 * K4 + 50), FOND)
    d = ImageDraw.Draw(c)
    d.text((10, 8), "magikoopa — marche (8 × 100 ms), puis vol (3 × 120 ms)", font=FB, fill=ENC)
    for s in DIRS:
        im, haut, ms = seqs[s][t]
        gx, gy = GRILLE[s]
        p = Image.new("RGBA", (PW4, PH4), FOND)
        dp = ImageDraw.Draw(p)
        ox, oy = PW4 // 2 - W // 2, 22
        ay = oy + 52
        rw = 12 - haut // 3; rh = 3
        dp.ellipse([PW4 // 2 - rw, ay - rh, PW4 // 2 + rw, ay + rh], fill=(205, 200, 190, 255))
        p.alpha_composite(im, (ox, oy - haut))
        x0 = 20 + gx * PW4 * K4; y0 = 36 + gy * PH4 * K4
        c.alpha_composite(x2(p, K4), (x0, y0))
        d.text((x0 + 6, y0 + 4), f"{s} — planche 3", font=F, fill=ENC)
    images.append(c); durees.append(seqs["g"][t][2])
q = [f.convert("RGB").quantize(colors=255, method=Image.MEDIANCUT, dither=Image.NONE) for f in images]
q[0].save(os.path.join(OUT, "58-marche-et-vol-huit-directions-v2.gif"), save_all=True, append_images=q[1:], duration=durees, loop=0, disposal=1)
print("58-marche-et-vol-huit-directions-v2.gif", images[0].size, len(images))

# --- Toutes les animations ensemble, pour la validation d'ensemble (D-0073) : une ligne par direction, une colonne
# par animation (la marche, le vol, la montée sur le balai puis le vol, l'attaque au feu, l'attaque aux formes
# magiques, avec leurs projectiles), chacune à son rythme, sur une boucle de 3 s.
TICK5 = 40; T5 = 3000 // TICK5
PW5, PH5, K5 = 104, 92, 2
COLONNES = ["marche", "vol", "montée sur le balai", "attaque au feu", "attaque magique"]
def cellule_attaque(anim, s, t):
    fr, tir = attaque(anim, s)
    a = ATTAQUES[anim]; vitesse = a["projectile"]["vitesse"]; pf = projectile(a["projectile"]["animation"])
    v = VEC[s]
    p = Image.new("RGBA", (PW5, PH5), FOND)
    ox = int(PW5 / 2 - W / 2 - v[0] * 16); oy = int(PH5 / 2 - H / 2 - v[1] * 14)
    k = indice(anim, tir, len(fr), (t - 2) * TICK5)
    p.alpha_composite(fr[k] if k is not None else fr[0], (ox, oy))
    t_tir = 2 + a["preparation"] / TICK5
    if t >= t_tir:
        bx, by = bout(fr[tir - 1], s)
        e = (t - t_tir) * TICK5 / 1000
        cx = ox + bx + v[0] * vitesse * e; cy = oy + by + v[1] * vitesse * e
        g = pf[int((t - t_tir) * TICK5 / ms_projectile(anim, pf)) % len(pf)]
        if -40 < cx < PW5 + 40 and -40 < cy < PH5 + 40:
            p.alpha_composite(g, (int(cx - g.width / 2), int(cy - g.height / 2)))
    return p
def cellule_sol(im, haut):
    p = Image.new("RGBA", (PW5, PH5), FOND)
    dp = ImageDraw.Draw(p)
    ox, oy = PW5 // 2 - W // 2, 18
    ay = oy + 52; rw = 12 - haut // 3; rh = 3
    dp.ellipse([PW5 // 2 - rw, ay - rh, PW5 // 2 + rw, ay + rh], fill=(205, 200, 190, 255))
    p.alpha_composite(im, (ox, oy - haut))
    return p
marches = {s: [ouvre("magikoopa", f"{s}_{i}.png") for i in range(1, 9)] for s in DIRS}
vols = {s: [ouvre("magikoopa_vol", f"{s}_{i}.png") for i in range(1, 4)] for s in DIRS}
montees = {s: [(marches[s][0], 0)] * 5 + [(m, 0) for m in montee(s)] + [(vols[s][i % 3], min(12, i + 1)) for i in range(18)] for s in DIRS}
cache_attaques = {}
images = []
LX = 44
for t in range(T5):
    c = Image.new("RGBA", (LX + len(COLONNES) * PW5 * K5 + 20, 64 + len(DIRS) * PH5 * K5 + 10), FOND)
    d = ImageDraw.Draw(c)
    d.text((10, 8), "magikoopa — toutes les animations, huit directions", font=FB, fill=ENC)
    for j, titre in enumerate(COLONNES):
        d.text((LX + j * PW5 * K5 + 8, 38), titre, font=FB, fill=ENC)
    for i, s in enumerate(DIRS):
        y0 = 60 + i * PH5 * K5
        d.text((10, y0 + PH5 * K5 // 2 - 8), s, font=FB, fill=ENC)
        ms = t * TICK5
        cellules = [cellule_sol(marches[s][(ms // 100) % 8], 0),
                    cellule_sol(vols[s][(ms // 120) % 3], 8),
                    cellule_sol(*montees[s][min(ms // 70, len(montees[s]) - 1)]),
                    cellule_attaque("magikoopa_attaque_feu", s, t),
                    cellule_attaque("magikoopa_attaque_magie", s, t)]
        for j, p in enumerate(cellules):
            c.alpha_composite(x2(p, K5), (LX + j * PW5 * K5, y0))
        d.line([(10, y0 + PH5 * K5 - 1), (c.width - 10, y0 + PH5 * K5 - 1)], fill=(215, 210, 200), width=1)
    images.append(c)
ecrire(images, "63-magikoopa-toutes-les-animations.gif", TICK5)
