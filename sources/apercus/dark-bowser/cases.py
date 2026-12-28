# Le dessin des aperçus de la planche 9, pour apercus.py et recolorer.py : des cases côte à côte ou en rose des vents,
# Dark Bowser centré dans chacune sur les repères bleus, comme les aperçus de la planche 11 (D-0141 ;
# sources/apercus/bowser-overworld/apercus.py, dont viennent recentrer, plier et disposer).
# Une case : (sa place, sa légende, ses frames, sa frame repère), chaque frame une image et sa position, (image, (x, y)).
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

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
# La page réduit un GIF plus large que sa colonne (D-0114) : un aperçu ne dépasse pas LARGEUR px quand il le peut, son
# titre se plie à TITRE px au moins, une légende à LEGENDE px au moins.
LARGEUR, TITRE, LEGENDE = 720, 480, 150
CENTRE = 32          # px de la planche : le point où le jeu centrera Bowser, au-dessus de ses pieds
HUIT = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]
# La place de chaque direction dans le GIF, en rose des vents (colonne, ligne).
ROSE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}


def masse(im):
    """Le centre des pixels pleins d'une image."""
    ys, xs = np.nonzero(np.asarray(im)[..., 3])
    return xs.mean() + 0.5, ys.mean() + 0.5


def recentrer(s, mode, vol=False, repere=0):
    """Les frames d'une case, leurs positions comptées depuis le point (0, 0) où se croisent les repères. En x, la masse
    de Dark Bowser, ses pixels pleins, et non sa boîte, qu'un bras tendu élargit : dans une action, celle de la frame
    repere, la première s'il n'est pas dit ; dans une boucle, leur moyenne. En y, ses pieds CENTRE px sous le point ; en
    vol, sa masse sur le point, puisqu'il ne pose rien au sol. Chaque image est rognée sur son sprite."""
    s = [(im.crop(b), (p[0] + b[0], p[1] + b[1])) for im, p in s for b in [im.getbbox()]]
    centres = [(p[0] + x, p[1] + y) for (im, p), (x, y) in zip(s, (masse(im) for im, _ in s))]
    if mode == "action":
        x = centres[repere][0]
        y = centres[repere][1]
    else:
        x, y = (sum(c[k] for c in centres) / len(centres) for k in (0, 1))
    if not vol:
        y = max(p[1] + im.height for im, p in s) - CENTRE
    return [(im, (p[0] - x, p[1] - y)) for im, p in s]


def plier(texte, largeur, police):
    """Le texte en lignes d'au plus largeur pixels, coupées entre les mots."""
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
    """La place de chaque case, (colonne, ligne) : en rose des vents pour des directions, sinon l'une après l'autre, à
    la ligne quand LARGEUR est pleine."""
    if all(c in ROSE or c == "centre" for c in cases):
        place = {**ROSE, "centre": (1, 1)}
        colonnes, lignes = sorted({place[c][0] for c in cases}), sorted({place[c][1] for c in cases})
        return {c: (colonnes.index(place[c][0]), lignes.index(place[c][1])) for c in cases}
    tient = max(1, (LARGEUR - 2 * MARGE + ECART) // (largeur_case + ECART))
    return {c: (i % tient, i // tient) for i, c in enumerate(cases)}


def ecrire(chemin, images, durees):
    """Le GIF des images, des tableaux de couleurs (rouge, vert, bleu en un nombre), avec une seule palette qui les a toutes
    exactes : celle que Pillow choisit ternissait les repères bleus et changeait d'une image à l'autre. Au-delà de 256, la
    limite d'un GIF, les plus rares, le lissé des lettres, prennent la plus proche des autres."""
    couleurs, n = np.unique(np.stack(images), return_counts=True)
    if len(couleurs) > 256:
        gardees = np.sort(np.argsort(-n, kind="stable")[:256])
        rvb = np.stack([couleurs >> k & 255 for k in (16, 8, 0)], 1)
        proche = {int(couleurs[i]): int(couleurs[gardees[np.abs(rvb[gardees] - rvb[i]).sum(1).argmin()]])
                  for i in set(range(len(couleurs))) - set(gardees.tolist())}
        images = [np.vectorize(lambda c: proche.get(int(c), int(c)))(i) for i in images]
        couleurs = couleurs[gardees]
    palette = [int(c) >> k & 255 for c in couleurs for k in (16, 8, 0)]
    pages = []
    for i in images:
        page = Image.fromarray(np.searchsorted(couleurs, i).astype(np.uint8))
        page.putpalette(palette)
        pages.append(page)
    pages[0].save(chemin, save_all=True, append_images=pages[1:], duration=durees, loop=0)


def gif(chemin, titre, mode, cases, vol=False, rythme=None, baisse=None, milieux=False):
    """Un aperçu : ses cases jouées ensemble. Le mode « action » les joue une fois et tient leur dernière image ;
    « boucle » boucle chacune sur elle-même. baisse : par case, de combien de px elle descend, une fois centrée. milieux : les cases au
    milieu du GIF, et non contre sa marge gauche, quand le titre est plus large qu'elles."""
    seqs = [(case, legende, [(im, (x, y + (baisse or {}).get(case, 0))) for im, (x, y) in recentrer(s, mode, vol, repere)]) for case, legende, s, repere in cases]
    toutes = [f for _, _, s in seqs for f in s]
    demi = max(max(-p[0], p[0] + im.width) for im, p in toutes)
    dessus, dessous = max(-p[1] for _, p in toutes), max(p[1] + im.height for im, p in toutes)
    if vol:
        dessus = dessous = max(dessus, dessous)
    cw = math.ceil(2 * demi) * K + 2 * K
    ch = (math.ceil(dessus) + math.ceil(dessous)) * K + 2 * K
    milieu = math.ceil(dessus) * K + K   # la ligne du repère, depuis le haut de la case
    mesure = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    long = lambda l: max(round(mesure.textlength(ligne, font=F)) for ligne in l.split("\n"))
    seqs = [(c, plier(l, max(cw, LEGENDE), F), s) for c, l, s in seqs]
    bande = ch + 10 + 14 * max(l.count("\n") + 1 for _, l, _ in seqs)
    largeur_case = max(cw, max(long(l) for _, l, _ in seqs))
    pos = disposer([c for c, _, _ in seqs], largeur_case)
    colonnes, lignes = 1 + max(c for c, _ in pos.values()), 1 + max(l for _, l in pos.values())
    larg = colonnes * (largeur_case + ECART) - ECART + 2 * MARGE
    titre = plier(titre, min(max(larg, TITRE), LARGEUR) - 2 * MARGE, FB)
    larg = max(larg, max(round(mesure.textlength(l, font=FB)) for l in titre.split("\n")) + 2 * MARGE)
    bord = (larg - (colonnes * (largeur_case + ECART) - ECART)) // 2 if milieux else MARGE
    entete = 34 + 19 * titre.count("\n")
    haut = entete + lignes * bande + MARGE
    longueurs = [len(s) for _, _, s in seqs]
    total = max(longueurs) if mode == "action" else math.lcm(*longueurs)
    if total > PLAFOND and mode != "action":
        total = max(longueurs) * max(1, PLAFOND // max(longueurs))
    images = []
    for i in range(total):
        t = Image.new("RGBA", (larg, haut), FOND)
        d = ImageDraw.Draw(t)
        d.multiline_text((MARGE, 8), titre, font=FB, fill=ENCRE, spacing=3)
        for (case, legende, s), n in zip(seqs, longueurs):
            c, l = pos[case]
            x = bord + c * (largeur_case + ECART) + (largeur_case - cw) // 2
            y = entete + l * bande
            d.rectangle([x, y, x + cw - 1, y + ch - 1], fill=CASE)
            cx, cy = x + cw // 2, y + milieu
            d.line([cx, y, cx, y + 6], fill=CROIX)
            d.line([cx, y + ch - 7, cx, y + ch - 1], fill=CROIX)
            d.line([x, cy, x + 6, cy], fill=CROIX)
            d.line([x + cw - 7, cy, x + cw - 1, cy], fill=CROIX)
            im, (px, py) = s[min(i, n - 1) if mode == "action" else i % n if i < total // n * n else n - 1]
            t.alpha_composite(im.resize((im.width * K, im.height * K), Image.NEAREST), (cx + round(px * K), cy + round(py * K)))
            gauche = min(x, bord + c * (largeur_case + ECART) + largeur_case - long(legende))
            d.multiline_text((gauche, y + ch + 4), legende, font=F, fill=ENCRE, spacing=1)
        images.append(np.asarray(t)[..., :3].astype(int) @ (1 << 16, 1 << 8, 1))
    durees = [rythme or IMAGE] * len(images)
    if mode == "action":
        durees[-1] = FIN
    ecrire(chemin, images, durees)
