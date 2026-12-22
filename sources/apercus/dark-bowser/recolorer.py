# Un essai (T-0065, D-0102, D-0112) : une action du Bowser classique, la planche 11, aux couleurs de Dark Bowser, la
# planche 9, pour voir ce que donnerait une frame créée ainsi. Rien n'en entre dans assets/.
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames9>
#   node outils/extraire-planche.js sources/apercus/bowser-overworld/possibilites.json <frames11>
#   python3 sources/apercus/dark-bowser/recolorer.py <frames9> <frames11> <sortie>
# Les couleurs ne sont pas choisies à la main : debout, dans les huit directions, les deux Bowser ont le même dessin
# (J-2026-12-09-C). Superposées, ces frames disent quelle couleur de l'un devient laquelle de l'autre, selon sa voisine
# la plus présente autour : l'ombre de la peau et celle des cornes ont la même couleur sur la planche 11, pas sur la 9.
# La crinière, plus haute et noire, n'a pas la même forme : elle se prend à Dark Bowser debout dans la même direction,
# et suit la crinière rouge. La marche de dos, que Dark Bowser a aussi, n'apprend rien au script : elle dit ce que vaut
# l'essai (mesure).
import os, sys
from collections import Counter, defaultdict
import numpy as np
from PIL import Image, ImageDraw, ImageFont

NEUF, ONZE, OUT = sys.argv[1:4]
HUIT = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]
ROSE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}
ROUGES = [(246, 49, 0), (197, 41, 0), (131, 24, 0)]   # la crinière de la planche 11
HAUT = 24    # px ajoutés au-dessus de chaque frame, pour la crinière
AUTOUR = 2   # px : les voisins d'un pixel qui disent où il est
ASSEZ = 6    # pixels vus avec cette voisine, au moins, pour la croire


def lire(dossier, nom, i):
    """La frame i d'une rangée, HAUT lignes vides au-dessus et 8 px autour."""
    im = np.array(Image.open(os.path.join(dossier, nom, f"{i}.png")).convert("RGBA"))
    im[im[..., 3] == 0] = 0
    return np.pad(im, ((HAUT, 8), (8, 8), (0, 0)))


def decaler(im, dx, dy):
    return np.roll(im, (dy, dx), (0, 1))


def caler(a, b, portee=12):
    """Le décalage (dx, dy) du masque b qui recouvre le plus le masque a."""
    return max(((dx, dy) for dy in range(-portee, portee + 1) for dx in range(-portee, portee + 1)),
               key=lambda d: (int((a & decaler(b, *d)).sum()), -abs(d[0]) - abs(d[1])))


def meme_toile(a, b):
    """a et b sur une toile de même taille, posés en bas au milieu."""
    h, l = max(a.shape[0], b.shape[0]), max(a.shape[1], b.shape[1])
    return [np.pad(m, ((h - m.shape[0], 0), ((l - m.shape[1]) // 2, l - m.shape[1] - (l - m.shape[1]) // 2), (0, 0))) for m in (a, b)]


def paire(neuf, onze):
    """Une frame de Dark Bowser et la même du classique, calées l'une sur l'autre."""
    a, b = meme_toile(neuf, onze)
    return a, decaler(b, *caler(a[..., 3] > 0, b[..., 3] > 0))


def cles(im):
    """Pour chaque pixel plein : (y, x), sa couleur, et la couleur la plus présente autour de lui, hors la sienne et le noir."""
    ys, xs = np.nonzero(im[..., 3])
    for y, x in zip(ys.tolist(), xs.tolist()):
        c = tuple(im[y, x, :3].tolist())
        autour = im[max(0, y - AUTOUR):y + AUTOUR + 1, max(0, x - AUTOUR):x + AUTOUR + 1].reshape(-1, 4).tolist()
        voisins = Counter(tuple(q[:3]) for q in autour if q[3] and tuple(q[:3]) not in (c, (0, 0, 0)))
        yield (y, x), c, (voisins.most_common(1)[0][0] if voisins else None)


def table(paires):
    """Les couleurs apprises des paires de frames : par couleur, et par couleur et voisine."""
    votes = defaultdict(Counter)
    for a, b in paires:
        for (y, x), c, v in cles(b):
            if a[y, x, 3]:
                q = tuple(a[y, x, :3].tolist())
                votes[c][q] += 1
                votes[c, v][q] += 1
    return votes


def recolorer(im, votes):
    sortie = im.copy()
    for (y, x), c, v in cles(im):
        choix = votes[c, v] if sum(votes.get((c, v), Counter()).values()) >= ASSEZ else votes.get(c)
        if choix:
            sortie[y, x, :3] = choix.most_common(1)[0][0]
    return sortie


def rouge(im):
    return (im[..., 3] > 0) & np.any([np.all(im[..., :3] == r, axis=-1) for r in ROUGES], axis=0)


def libre(im):
    """Où la crinière noire peut se poser : le vide, le rouge de l'autre, et le contour noir qui touche ce rouge."""
    r = rouge(im)
    pres = np.any([decaler(r, i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)], axis=0)
    return (im[..., 3] == 0) | r | (pres & np.all(im[..., :3] == 0, axis=-1))


def taches(m):
    """Les taches d'un masque (huit voisins), de la plus grande à la plus petite."""
    reste, sortie = set(zip(*map(np.ndarray.tolist, np.nonzero(m)))), []
    while reste:
        pile, tache = [reste.pop()], []
        while pile:
            y, x = pile.pop()
            tache.append((y, x))
            voisins = {(y + i, x + j) for i in (-1, 0, 1) for j in (-1, 0, 1)} & reste
            reste -= voisins
            pile += voisins
        sortie.append(tache)
    return sorted(sortie, key=len, reverse=True)


def criniere(a, b):
    """La crinière de Dark Bowser debout (a), là où le classique calé dessus (b) la laisse se poser ; et le rouge de b."""
    m = (a[..., 3] > 0) & libre(b)
    piece = np.zeros_like(a)
    for y, x in taches(m)[0]:
        piece[y, x] = a[y, x]
    return piece, rouge(b)


def creer(im, votes, piece, tete):
    """La frame du classique aux couleurs de Dark Bowser, sa crinière noire posée où était la rouge."""
    im, piece = meme_toile(im, piece)
    _, tete = meme_toile(im, np.repeat(tete[..., None], 4, 2).astype(np.uint8))
    dx, dy = caler(rouge(im), tete[..., 3] > 0)
    piece = decaler(piece, dx, dy)
    sortie = recolorer(im, votes)
    ou = (piece[..., 3] > 0) & libre(im)
    sortie[ou] = piece[ou]
    return sortie


def mesure(faite, vraie):
    """La part des pixels de la vraie frame que la frame créée redit : le même dessin, et la même couleur."""
    a, b = paire(vraie, faite)
    plein, commun = (a[..., 3] > 0) | (b[..., 3] > 0), (a[..., 3] > 0) & (b[..., 3] > 0)
    return commun.sum() / plein.sum(), np.all(a == b, axis=-1)[commun].sum() / plein.sum()


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    debout = [paire(lire(NEUF, "g23", k), lire(ONZE, "b001_09", k)) for k in range(1, 9)]
    votes, pieces = table(debout), [criniere(a, b) for a, b in debout]
    marche = {d: [creer(lire(ONZE, f"b001_0{k + 1}", i), votes, *pieces[k]) for i in range(1, 17)] for k, d in enumerate(HUIT)}
    ordre = [*range(1, 12), 13, 12, 14, 15, 16]   # la planche 9 range les frames 12 et 13 dans l'ordre inverse
    notes = np.array([mesure(marche["h"][j - 1], lire(NEUF, "g24a", i + 1)) for i, j in enumerate(ordre)])
    print("marche de dos, contre celle de la planche 9 : même dessin %.2f, même couleur au pixel %.2f" % tuple(notes.mean(0)))
    F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
    FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
    vraie = [lire(NEUF, "g24a", i) for i in range(1, 17)]
    toutes = [im for s in marche.values() for im in s] + vraie
    ch, cw = (2 * max(im.shape[k] for im in toutes) for k in (0, 1))
    images = []
    for i in range(16):
        t = Image.new("RGBA", (3 * (cw + 18) + 6, 58 + 3 * (ch + 24)), (236, 232, 222, 255))
        e = ImageDraw.Draw(t)
        e.text((12, 8), "Essai : la marche du Bowser classique, recolorée en Dark Bowser", font=FB, fill=(85, 84, 81))
        e.text((12, 30), "au centre, la vraie marche de dos de Dark Bowser, pour comparer à h", font=F, fill=(85, 84, 81))
        for (cx, cy), nom, im in [(ROSE[d], d, s[i]) for d, s in marche.items()] + [((1, 1), "h, la vraie (24a)", vraie[i])]:
            x, y = 12 + cx * (cw + 18), 54 + cy * (ch + 24)
            e.rectangle([x, y, x + cw - 1, y + ch - 1], fill=(226, 221, 209, 255))
            s = Image.fromarray(im).resize((im.shape[1] * 2, im.shape[0] * 2), Image.NEAREST)
            t.alpha_composite(s, (x + (cw - s.width) // 2, y + ch - s.height))
            e.text((x, y + ch + 4), nom, font=F, fill=(85, 84, 81))
        images.append(t.convert("RGB"))
    images[0].save(os.path.join(OUT, "essai-marche-recoloree.gif"), save_all=True, append_images=images[1:], duration=80, loop=0)
