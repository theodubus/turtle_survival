# Aperçus du magikoopa, deuxième passe : attaques en huit directions au rythme tiré de Super Mario World,
# montée sur le balai, marche et vol refaits dans le cadre actuel.
import os, sys, math
from PIL import Image, ImageDraw, ImageFont
E, C, OUT = sys.argv[1], sys.argv[2], sys.argv[3]   # frames extraites, frames créées, sortie
os.makedirs(OUT, exist_ok=True)
FOND = (236, 232, 222, 255); ENC = (85, 84, 81)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
DIRS = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]
def ouvre(base, anim, nom): return Image.open(os.path.join(base, anim, nom)).convert("RGBA")
W, H = ouvre(E, "magikoopa", "b_1.png").size
APPUI = (W // 2, None)
def x2(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
def ecrire(frames, nom, ms):
    q = [f.convert("RGB").quantize(colors=255, method=Image.MEDIANCUT, dither=Image.NONE) for f in frames]
    q[0].save(os.path.join(OUT, nom), save_all=True, append_images=q[1:], duration=ms, loop=0, disposal=1)
    print(nom, frames[0].size, len(frames), "×", ms, "ms")
miroir = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)

# --- Le rythme, tiré du code de Super Mario World (désassemblage SMWDisX, bank_01.asm), à 60 images/s :
TICK = 20                       # ms par image du GIF
ECHELLE = 40 / 32               # magikoopa de la planche (~40 px) / magikoopa de SMW (32 px)
VITESSE = 2 * 60 * ECHELLE      # magie : 2 px par image à 60 im/s = 120 px/s chez SMW -> 150 px/s ici
RALENTI = 1.25                  # « un petit peu moins vite » (D-0060)
PREPARATION = 800 * RALENTI     # ms entre le début du geste et le tir (SMW : 48 images à 60 im/s = 0,8 s)
APRES = 140 * RALENTI           # ms par frame après le tir (alternance de SMW : 8 images = 133 ms)
COUP = APRES                    # ms de la frame du coup (la traînée), au feu, juste avant le tir (D-0062)
TOUR_FORMES = 480               # ms par tour des formes (SMW : 32 images = 533 ms) ; remis comme avant (D-0061)
FLAMME = 40                     # ms par frame de la boule de feu (hypothèse : pas de source) ; remis comme avant (D-0061)

def attaque(anim, s):
    """Les frames d'une attaque dans une direction, et l'indice (1-based) du tir."""
    # D-0067 : d, bd et hg créées, la baguette dans la main droite ; bg reste la bd de la planche 6 retournée
    if s in ("h", "hd", "b", "hg", "d", "bd"):
        base, src, mir = C, s, False
    elif s == "g":
        base, src, mir = E, s, False
    else:
        base, src, mir = E, "bd", True
    n = 1
    frames = []
    while os.path.exists(os.path.join(base, anim, f"{src}_{n}.png")):
        im = ouvre(base, anim, f"{src}_{n}.png"); frames.append(miroir(im) if mir else im); n += 1
    feu = "_feu" in anim
    if base == E and src == "bd":
        tir = 9 if feu else 10
    else:
        tir = 16 if feu else 15
    return frames, tir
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
    while os.path.exists(os.path.join(E, nom, f"{n}.png")):
        fr.append(ouvre(E, nom, f"{n}.png")); n += 1
    return fr

MANCHE = ("b", "hd", "d", "bd")   # D-0068 : les directions dont la proposition dessine la manche
def gif_attaque(anim, titre, proj, ms_proj, fichier, manche=False):
    pf = projectile(proj)
    K = 2
    PW, PH = 170, 150
    PLACE = {"h": (0, 0), "hd": (1, 0), "d": (2, 1), "bd": (2, 2), "b": (1, 2), "bg": (0, 2), "g": (0, 1), "hg": (0, 0)}
    GRILLE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}
    donnees = {}
    for s in DIRS:
        fr, tir = attaque(anim + ("_manche" if manche and s in MANCHE else ""), s)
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
            u = (t - 4) * TICK; k = None
            coup = COUP if anim.endswith("feu") else 0
            if 0 <= u < PREPARATION - coup:
                k = int(u * (tir - 1 - (1 if coup else 0)) // (PREPARATION - coup))
            elif coup and PREPARATION - coup <= u < PREPARATION:
                k = tir - 2
            elif u >= PREPARATION:
                k = tir - 1 + int((u - PREPARATION) // APRES)
                if k >= len(fr): k = None
            im = fr[k] if k is not None else fr[0]
            p.alpha_composite(im, (ox, oy))
            t_tir = 4 + PREPARATION / TICK
            if t >= t_tir:
                e = (t - t_tir) * TICK / 1000
                cx = ox + bx + v[0] * VITESSE * e; cy = oy + by + v[1] * VITESSE * e
                g = pf[int((t - t_tir) * TICK / ms_proj) % len(pf)]
                p.alpha_composite(g, (int(cx - g.width / 2), int(cy - g.height / 2))) if -40 < cx < PW + 40 and -40 < cy < PH + 40 else None
            x0 = 20 + gx * PW * K; y0 = 40 + gy * PH * K
            c.alpha_composite(x2(p, K), (x0, y0))
            src = "créée" if s in ("h", "hd", "b", "hg", "d", "bd") else ("planche 3" if s == "g" else "bd (planche 6) retournée")
            if manche and s in MANCHE: src += ", manche dessinée"
            d.text((x0 + 6, y0 + 4), f"{s} — {src}", font=F, fill=ENC)
        d.text((20 + PW * K + 20, 40 + PH * K + PH * K // 2 - 40), f"tir à {PREPARATION / 1000:.1f} s partout\npuis {APRES:.0f} ms par frame\nprojectile 150 px/s\n" + (f"formes : un tour en {TOUR_FORMES / 1000:.2f} s" if proj == "formes_magiques" else f"flamme : {FLAMME:.0f} ms par frame"), font=F, fill=ENC)
        images.append(c)
    ecrire(images, fichier, TICK)

gif_attaque("magikoopa_attaque_feu", "magikoopa — attaque au feu, huit directions", "boule_de_feu", FLAMME, "45-attaque-feu-huit-directions-v9.gif")
gif_attaque("magikoopa_attaque_magie", "magikoopa — attaque aux formes magiques, huit directions", "formes_magiques", TOUR_FORMES / 24, "46-attaque-magie-huit-directions-v9.gif")
gif_attaque("magikoopa_attaque_feu", "magikoopa — attaque au feu, la manche dessinée en b, hd, d, bd (proposition)", "boule_de_feu", FLAMME, "47-attaque-feu-huit-directions-manche.gif", manche=True)
gif_attaque("magikoopa_attaque_magie", "magikoopa — attaque aux formes magiques, la manche dessinée en b, hd, d, bd (proposition)", "formes_magiques", TOUR_FORMES / 24, "48-attaque-magie-huit-directions-manche.gif", manche=True)

# --- La montée sur le balai, huit directions : debout, la montée (16 frames à 70 ms), puis le vol qui s'élève ; ombre au sol
K = 2; PW, PH = 120, 110; MS = 70
GRILLE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}
def montee(s):
    if s == "g": return [ouvre(E, "magikoopa_monte_balai", f"g_{i}.png") for i in range(1, 17)]
    if s == "d": return [miroir(ouvre(E, "magikoopa_monte_balai", f"g_{i}.png")) for i in range(1, 17)]
    return [ouvre(C, "magikoopa_monte_balai", f"{s}_{i}.png") for i in range(1, 17)]
seqs = {}
for s in DIRS:
    vol = [ouvre(E, "magikoopa_vol", f"{s}_{i}.png") for i in range(1, 4)]
    seqs[s] = [(ouvre(E, "magikoopa", f"{s}_1.png"), 0)] * 5 + [(m, 0) for m in montee(s)] + [(vol[i % 3], min(12, i + 1)) for i in range(18)]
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
        src = "planche 3" if s == "g" else ("g retournée" if s == "d" else ("créée" if s in ("h", "hd", "bd", "b") else ("hd retournée" if s == "hg" else "bd retournée")))
        d.text((x0 + 6, y0 + 4), f"{s} — {src}", font=F, fill=ENC)
    images.append(c)
ecrire(images, "38-montee-balai-huit-directions-v7.gif", MS)

# --- La variante de D-0067 (corrigée par D-0068) : en bd et bg, le balai passe devant lui ; à côté de la version
# gardée, où il passe derrière
PANNEAUX = [("bd", "magikoopa_monte_balai", "bd — derrière (gardée)"), ("bd", "magikoopa_monte_balai_devant", "bd — devant (variante)"),
            ("bg", "magikoopa_monte_balai", "bg — derrière (gardée)"), ("bg", "magikoopa_monte_balai_devant", "bg — devant (variante)")]
seqs = []
for s, anim, titre in PANNEAUX:
    vol = [ouvre(E, "magikoopa_vol", f"{s}_{i}.png") for i in range(1, 4)]
    seqs.append([(ouvre(E, "magikoopa", f"{s}_1.png"), 0)] * 5 + [(ouvre(C, anim, f"{s}_{i}.png"), 0) for i in range(1, 17)]
                + [(vol[i % 3], min(12, i + 1)) for i in range(18)])
K3 = 3
images = []
for t in range(len(seqs[0])):
    c = Image.new("RGBA", (4 * PW * K3 + 50, PH * K3 + 50), FOND)
    d = ImageDraw.Draw(c)
    d.text((10, 8), "magikoopa — montée sur le balai en bd et bg : le balai derrière lui (gardé) ou devant lui (variante)", font=FB, fill=ENC)
    for j, (s, anim, titre) in enumerate(PANNEAUX):
        im, haut = seqs[j][t]
        p = Image.new("RGBA", (PW, PH), FOND)
        dp = ImageDraw.Draw(p)
        ox, oy = PW // 2 - W // 2, 30
        ay = oy + 52
        rw = 12 - haut // 3; rh = 3
        dp.ellipse([PW // 2 - rw, ay - rh, PW // 2 + rw, ay + rh], fill=(205, 200, 190, 255))
        p.alpha_composite(im, (ox, oy - haut))
        x0 = 20 + j * (PW * K3 + 3); y0 = 36
        c.alpha_composite(x2(p, K3), (x0, y0))
        d.text((x0 + 6, y0 + 4), titre, font=F, fill=ENC)
    images.append(c)
ecrire(images, "50-montee-balai-bd-bg-devant-v2.gif", MS)
