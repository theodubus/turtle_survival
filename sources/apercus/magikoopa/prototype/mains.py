# La main qui tient la baguette (D-0066) : pour chaque direction, la marche de la planche 3, puis les
# attaques et la montée sur le balai telles qu'elles sont faites, avec ce qu'en lit l'agent.
# L'état d'avant D-0067 (aperçu 37) : depuis, d, bd et hg sont créées (apercus.py dit d'où vient chaque direction).
# python3 mains.py <frames extraites> <frames créées> <sortie.png>
import os, sys
from PIL import Image, ImageDraw, ImageFont
E, C, SORTIE = sys.argv[1], sys.argv[2], sys.argv[3]
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
FOND, ENC, BON, FAUX, DOUTE = (236, 232, 222, 255), (40, 40, 40), (20, 120, 40), (190, 20, 20), (170, 110, 0)
miroir = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)
def ouvre(base, anim, nom): return Image.open(os.path.join(base, anim, nom)).convert("RGBA")
# d'où vient chaque direction, comme dans apercus.py
def attaque(s, n):
    if s in ("h", "hd", "b", "hg"): return ouvre(C, "magikoopa_attaque_feu", f"{s}_{n}.png")
    if s in ("g", "bd"): return ouvre(E, "magikoopa_attaque_feu", f"{s}_{n}.png")
    return miroir(ouvre(E, "magikoopa_attaque_feu", f"{ {'d': 'g', 'bg': 'bd'}[s]}_{n}.png"))
def montee(s, n):
    if s == "g": return ouvre(E, "magikoopa_monte_balai", f"g_{n}.png")
    if s == "d": return miroir(ouvre(E, "magikoopa_monte_balai", f"g_{n}.png"))
    return ouvre(C, "magikoopa_monte_balai", f"{s}_{n}.png")
SOURCE_ATT = {"h": "créée", "hd": "créée", "d": "g retournée", "bd": "planche 6", "b": "créée",
              "bg": "bd (planche 6) retournée", "g": "planche 3", "hg": "hd retournée"}
SOURCE_MON = {"h": "créée", "hd": "créée", "d": "g retournée", "bd": "créée", "b": "créée",
              "bg": "bd retournée", "g": "planche 3", "hg": "hd retournée"}
# la lecture de l'agent : (verdict, texte) pour l'attaque, puis pour la montée
LECTURE = {
    "h": ((BON, "main droite"), (BON, "main droite")),
    "hd": ((BON, "main droite"), (BON, "main droite")),
    "d": ((FAUX, "main gauche (celle du fond)"), (DOUTE, "baguette jamais visible")),
    "bd": ((FAUX, "main gauche (la planche 6\nla tient de l'autre main)"), (BON, "main droite")),
    "b": ((BON, "main droite"), (BON, "main droite")),
    "bg": ((BON, "main droite"), (FAUX, "main gauche")),
    "g": ((BON, "main droite (celle du fond)"), (BON, "baguette jamais visible")),
    "hg": ((FAUX, "main gauche"), (FAUX, "main gauche")),
}
DIRS = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]
K = 3
W, H = ouvre(E, "magikoopa", "b_1.png").size
CW, RH = W * K + 8, H * K + 8
COLS = [("marche", lambda s: ouvre(E, "magikoopa", f"{s}_1.png")),
        ("attaque 1", lambda s: attaque(s, 1)), ("attaque 4", lambda s: attaque(s, 4)),
        ("montée 1", lambda s: montee(s, 1)), ("montée 2", lambda s: montee(s, 2))]
TX = 60 + len(COLS) * CW
c = Image.new("RGBA", (TX + 500, 70 + len(DIRS) * RH), FOND)
d = ImageDraw.Draw(c)
d.text((10, 8), "magikoopa — la main qui tient la baguette : la marche (planche 3) la tient toujours de la main droite", font=FB, fill=ENC)
for i, (t, _) in enumerate(COLS):
    d.text((60 + i * CW + 8, 40), t, font=FB, fill=ENC)
d.text((TX + 10, 40), "attaques", font=FB, fill=ENC); d.text((TX + 270, 40), "montée sur le balai", font=FB, fill=ENC)
for j, s in enumerate(DIRS):
    y0 = 64 + j * RH
    d.text((14, y0 + RH // 2 - 10), s, font=FB, fill=ENC)
    for i, (_, f) in enumerate(COLS):
        im = f(s)
        c.alpha_composite(im.resize((W * K, H * K), Image.NEAREST), (60 + i * CW, y0))
    (ca, ta), (cm, tm) = LECTURE[s]
    d.text((TX + 10, y0 + 50), SOURCE_ATT[s], font=F, fill=ENC); d.text((TX + 10, y0 + 70), ta, font=FB, fill=ca)
    d.text((TX + 270, y0 + 50), SOURCE_MON[s], font=F, fill=ENC); d.text((TX + 270, y0 + 70), tm, font=FB, fill=cm)
    d.line([(10, y0 + RH - 4), (c.width - 10, y0 + RH - 4)], fill=(205, 200, 190), width=1)
c.save(SORTIE)
print(SORTIE, c.size)
