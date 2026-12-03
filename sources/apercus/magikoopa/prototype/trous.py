# Trous : pixels transparents qu'un remplissage depuis le bord de l'image n'atteint pas
import sys, os
from PIL import Image
def trous(im):
    W, H = im.size
    vu = set(); pile = [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)]
    pile = [q for q in pile if im.getpixel(q)[3] == 0]
    vu.update(pile)
    while pile:
        x, y = pile.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < W and 0 <= q[1] < H and q not in vu and im.getpixel(q)[3] == 0:
                vu.add(q); pile.append(q)
    return [(x, y) for y in range(H) for x in range(W) if im.getpixel((x, y))[3] == 0 and (x, y) not in vu]
if __name__ == "__main__":
    base = sys.argv[1]
    total = 0
    for anim in sorted(os.listdir(base)):
        for f in sorted(os.listdir(os.path.join(base, anim))):
            t = trous(Image.open(os.path.join(base, anim, f)).convert("RGBA"))
            if t:
                total += 1
                print(anim, f, len(t), t[:6])
    print("frames avec trous :", total)
