# Une feuille de frames numérotées, une rangée par direction (deux lignes de dix frames au plus).
# python3 feuille.py <sortie.png> <titre> <dossier:animation:direction:légende> ...
import os, sys
from PIL import Image, ImageDraw, ImageFont
SORTIE, TITRE, RANGEES = sys.argv[1], sys.argv[2], [a.split(":", 3) for a in sys.argv[3:]]
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
FOND, ENC = (236, 232, 222, 255), (85, 84, 81)
K, PAR_LIGNE = 2, 10
def frames(base, anim, s):
    n, fr = 1, []
    while os.path.exists(os.path.join(base, anim, f"{s}_{n}.png")):
        fr.append(Image.open(os.path.join(base, anim, f"{s}_{n}.png")).convert("RGBA")); n += 1
    return fr
toutes = [(legende, frames(base, anim, s)) for base, anim, s, legende in RANGEES]
W, H = toutes[0][1][0].size
CW, LH = W * K + 2, H * K + 14
lignes = sum((len(fr) + PAR_LIGNE - 1) // PAR_LIGNE for _, fr in toutes)
c = Image.new("RGBA", (PAR_LIGNE * CW + 10, 24 + len(toutes) * 20 + lignes * LH), FOND)
d = ImageDraw.Draw(c)
d.text((4, 2), TITRE, font=FB, fill=ENC)
y = 22
for legende, fr in toutes:
    d.text((4, y), legende, font=FB, fill=ENC); y += 18
    for i, im in enumerate(fr):
        x = 4 + (i % PAR_LIGNE) * CW
        if i and i % PAR_LIGNE == 0: y += LH
        d.text((x, y), str(i + 1), font=F, fill=ENC)
        c.alpha_composite(im.resize((W * K, H * K), Image.NEAREST), (x, y + 12))
    y += LH + 2
c.save(SORTIE)
print(SORTIE, c.size)
