# Aperçus de la planche 9, Dark Bowser (L-0032, T-0064) : ce que la planche permet de faire, une
# action par GIF, complète du début à la fin, toutes ses directions dedans, titrée par ce qu'elle
# fait (C-0019). Les frames viennent de la recette d'aperçu, qui découpe chaque rangée de la
# planche en une animation (g01 à g25d), hors de assets/ :
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames>
#   python3 sources/apercus/dark-bowser/apercus.py <frames> <sortie> [début de nom de GIF…]
# Une action réunit les morceaux de rangées qui la font, même loin l'un de l'autre sur la planche :
# un coup de poing, c'est l'armer, le tenir, frapper et revenir. Chaque morceau se cale sur la
# frame déjà posée qui lui ressemble le plus, au mieux de leur superposition ; une rangée déjà
# posée garde sa place. Ce qui n'est pas sur la planche est dit dans la légende : un retour joué à
# l'envers, une direction faite par miroir. Le rythme est celui de l'aperçu, pas celui du jeu.
# Laissés de côté : les groupes 2 et 3, qui redisent le groupe 1 ; 22d, qui redit 22b ; 21c, la
# variante de 22c qui ne se tourne pas ; 14d, une boucle sans début ni fin sur la planche.
import math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps

A, OUT = sys.argv[1], sys.argv[2]
QUELS = sys.argv[3:]   # sans rien, tous les GIF ; sinon ceux dont le nom commence ainsi ; la page, toujours
os.makedirs(OUT, exist_ok=True)
FOND = (236, 232, 222, 255)
CASE = (226, 221, 209, 255)
ENCRE = (85, 84, 81)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
K = 2                # agrandissement
IMAGE = 80           # ms par frame
FIN = 600            # ms : la dernière image d'une action, tenue avant de recommencer
PLAFOND = 160        # frames d'un GIF en boucles au plus
MARGE, ECART = 12, 18
RYTHMES = {"04-se-tourne": 150}   # ms par frame, quand ce n'est pas IMAGE
HUIT = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]
# La place de chaque direction dans le GIF, en rose des vents (colonne, ligne).
ROSE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}


def T(rangee, debut=None, fin=None, envers=False, fois=1):
    """Un morceau d'action : les frames debut à fin (comptées depuis 1) d'une rangée, à l'envers
    s'il le faut, répétées fois fois."""
    return (rangee, debut, fin, envers, fois)


# Les actions : (fichier, titre, mode, [(case, légende, [morceaux], miroir)]). Le mode « action »
# joue les cases ensemble et tient leur dernière image ; « boucle » boucle chacune sur elle-même.
ACTIONS = [
    ("01-flotte-huit-directions", "Visage blanc : flotte sur place, dans les huit directions",
     "boucle", [(d, d, [T(f"g01:{d}")], False) for d in HUIT]),
    ("02-morceaux-en-particules", "Visage blanc : la tête, le bras, la boule et la carapace se forment en particules, tiennent, se dissolvent",
     "action", [(m, nom, [T(f"g0{k}a"), T(f"g0{k}b", fois=3), T(f"g0{k}c")], False)
                for m, (k, nom) in enumerate([(4, "tête"), (5, "bras"), (6, "boule"), (7, "carapace")])]),
    ("03-se-deplace", "Museau beige : se déplace, en flottant de face et de profil, en marchant de dos",
     "boucle", [("h", "h · marche, sur ses jambes · 24a", [T("g24a")], False),
                ("g", "g · flotte · 8b", [T("g08b")], False),
                ("d", "d · flotte · 8a", [T("g08a")], False),
                ("b", "b · flotte · 9", [T("g09")], False)]),
    ("04-se-tourne", "Museau beige : debout sur ses jambes, se tourne sur lui-même, une image par direction",
     "boucle", [(0, "h, hd, d, bd, b, bg, g, hg · 23", [T("g23", fois=1)], False)]),
    ("05-coup-de-poing", "Museau beige : coup de poing, quatre directions (arme, tient, frappe, revient)",
     "action", [("h", "h · 24b 24c 24d · sur ses jambes", [T("g24b"), T("g24c"), T("g24d")], False),
                ("g", "g · 13a 13b 13c", [T("g13a"), T("g13b"), T("g13c")], False),
                ("d", "d · 12a 12b 12c", [T("g12a"), T("g12b"), T("g12c")], False),
                ("b", "b · 10a 10b 11", [T("g10a"), T("g10b"), T("g11")], False)]),
    ("06-leve-la-tete", "Museau beige : lève la tête, gueule ouverte, puis revient (droite, gauche)",
     "action", [("g", "g · 16a 16b 16c, puis 16a à l'envers", [T("g16a"), T("g16b"), T("g16c"), T("g16a", 1, 6, envers=True)], False),
                ("d", "d · 15a 15b 15c, puis 15a à l'envers", [T("g15a"), T("g15b"), T("g15c"), T("g15a", 1, 6, envers=True)], False)]),
    ("07-aspire-et-souffle", "Museau beige : aspire tête levée, retient son souffle face à nous, puis souffle",
     "action", [("g", "g · 21a 21b 22c 22a 22b", [T("g21a"), T("g21b"), T("g22c"), T("g22a", fois=2), T("g22b")], False),
                ("d", "d · les mêmes, en miroir", [T("g21a"), T("g21b"), T("g22c"), T("g22a", fois=2), T("g22b")], True)]),
    ("08-rugit", "Museau beige : rugit de face, accroupi en flottant, ou debout sur ses jambes",
     "action", [(0, "accroupi · 14a 14b 14c", [T("g14a"), T("g14b", fois=4), T("g14c")], False),
                (1, "debout · 25", [T("g25", fois=3)], False)]),
    ("09-se-pose-sur-ses-jambes", "Museau beige : ouvre la gueule, se fait pousser les jambes et se pose, de face",
     "action", [(0, "17a 18a 18b 18c 18d 20a 20b", [T("g17a"), T("g18a"), T("g18b"), T("g18c"), T("g18d"), T("g20a"), T("g20b")], False)]),
    # 19a tient quatre directions, trois frames chacune : les frames de la boule du classique (b073_01 et b073_03 de la
    # planche 11, à l'envers en b et g), et 17b celles de sa culbute de face (b073_21)
    ("10-carapace-a-pics", "Museau beige : se met en boule à pics et roule, quatre directions",
     "action", [("h", "h · 19a, 1 à 3", [T("g19a", 1, 3, fois=9)], False),
                ("g", "g · 19a, 10 à 12", [T("g19a", 10, 12, fois=9)], False),
                ("d", "d · 19a, 4 à 6", [T("g19a", 4, 6, fois=9)], False),
                ("b", "b · 17b, 19a 7 à 9, puis 17b à l'envers", [T("g17b"), T("g19a", 7, 9, fois=6), T("g17b", envers=True)], False)]),
    ("11-petite-boule-a-pics", "La petite boule à pics qui tourne, deux séries",
     "boucle", [(0, "19b", [T("g19b")], False), (1, "19c", [T("g19c")], False)]),
]


def rangee(nom):
    """Les frames d'une rangée ; « g01:b » prend la direction b de l'animation g01."""
    dossier, _, serie = nom.partition(":")
    frames, n = [], 1
    while True:
        f = os.path.join(A, dossier, f"{serie}_{n}.png" if serie else f"{n}.png")
        if not os.path.exists(f):
            return frames
        frames.append(Image.open(f).convert("RGBA"))
        n += 1


def masque(im):
    return im.getchannel("A").point(lambda v: 255 if v else 0)


def superposition(a, b):
    """Le décalage de b sur a qui fait coïncider le plus de leurs pixels, et la part commune."""
    ma, mb = masque(a), masque(b)
    na = ma.histogram()[255]
    nb = mb.histogram()[255]
    meilleur = (-1, 0, 0)
    pas_x, pas_y = max(a.width, b.width) // 3, max(a.height, b.height) // 3
    for dy in range(-pas_y, pas_y + 1):
        for dx in range(-pas_x, pas_x + 1):
            toile = Image.new("L", ma.size, 0)
            toile.paste(mb, (dx + (a.width - b.width) // 2, dy + a.height - b.height))
            commun = ImageChops.logical_and(ma.convert("1"), toile.convert("1")).convert("L").histogram()[255]
            if commun > meilleur[0]:
                meilleur = (commun, dx + (a.width - b.width) // 2, dy + a.height - b.height)
    commun, x, y = meilleur
    return (x, y), commun / max(1, na + nb - commun)


def sequence(morceaux, miroir):
    """Les frames d'une case, chacune avec sa place : [(image, (x, y))]."""
    places, posees, sortie = {}, [], []
    for nom, debut, fin, envers, fois in morceaux:
        frames = rangee(nom)
        if not frames:
            raise SystemExit(f"la rangée {nom} manque sous {A}")
        choisies = frames[(debut or 1) - 1:fin or len(frames)]
        if envers:
            choisies = choisies[::-1]
        if nom not in places:
            if not posees:
                places[nom] = (0, 0)
            else:
                # la frame déjà posée qui ressemble le plus au début de ce morceau
                essais = [(superposition(im, choisies[0]), p) for im, p in posees]
                ((dx, dy), _), p = max(essais, key=lambda e: e[0][1])
                places[nom] = (p[0] + dx, p[1] + dy)
        for _ in range(fois):
            for im in choisies:
                sortie.append((im, places[nom]))
                posees.append((im, places[nom]))
    if miroir:
        droite = max(p[0] + im.width for im, p in sortie)
        sortie = [(ImageOps.mirror(im), (droite - p[0] - im.width, p[1])) for im, p in sortie]
    x0 = min(p[0] for _, p in sortie)
    y0 = min(p[1] for _, p in sortie)
    return [(im, (p[0] - x0, p[1] - y0)) for im, p in sortie]


def gif(fichier, titre, mode, cases):
    seqs = [(case, legende, sequence(m, miroir)) for case, legende, m, miroir in cases]
    cw = max(max(p[0] + im.width for im, p in s) for _, _, s in seqs) * K
    ch = max(max(p[1] + im.height for im, p in s) for _, _, s in seqs) * K
    rose = all(isinstance(c, str) for c, _, _ in seqs)
    mesure = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    sw = cw   # la largeur des sprites, centrés dans leur case quand la légende l'élargit
    cw = max(cw, max(round(mesure.textlength(l, font=F)) for _, l, _ in seqs) if not rose else cw)
    if rose:
        colonnes = sorted({ROSE[c][0] for c, _, _ in seqs})
        lignes = sorted({ROSE[c][1] for c, _, _ in seqs})
        pos = {c: (colonnes.index(ROSE[c][0]), lignes.index(ROSE[c][1])) for c, _, _ in seqs}
        largeur_case = max(cw, max(round(mesure.textlength(l, font=F)) for _, l, _ in seqs))
    else:
        colonnes, lignes = list(range(len(seqs))), [0]
        pos = {c: (i, 0) for i, (c, _, _) in enumerate(seqs)}
        largeur_case = cw
    larg = len(colonnes) * (largeur_case + ECART) - ECART + 2 * MARGE
    larg = max(larg, round(mesure.textlength(titre, font=FB)) + 2 * MARGE)
    haut = 34 + len(lignes) * (ch + 24) + MARGE
    longueurs = [len(s) for _, _, s in seqs]
    if mode == "action":
        total = max(longueurs)
    else:
        total = math.lcm(*longueurs)
        if total > PLAFOND:
            total = max(longueurs) * max(1, PLAFOND // max(longueurs))
    images = []
    for i in range(total):
        t = Image.new("RGBA", (larg, haut), FOND)
        d = ImageDraw.Draw(t)
        d.text((MARGE, 8), titre, font=FB, fill=ENCRE)
        for case, legende, s in seqs:
            c, l = pos[case]
            x = MARGE + c * (largeur_case + ECART) + (largeur_case - cw) // 2
            y = 34 + l * (ch + 24)
            d.rectangle([x, y, x + cw - 1, y + ch - 1], fill=CASE)
            im, (px, py) = s[min(i, len(s) - 1)] if mode == "action" else s[i % len(s)]
            t.alpha_composite(im.resize((im.width * K, im.height * K), Image.NEAREST), (x + (cw - sw) // 2 + px * K, y + py * K))
            d.text((x, y + ch + 4), legende, font=F, fill=ENCRE)
        images.append(t.convert("RGB"))
    durees = [RYTHMES.get(fichier, IMAGE)] * len(images)
    if mode == "action":
        durees[-1] = FIN
    images[0].save(os.path.join(OUT, f"{fichier}.gif"), save_all=True, append_images=images[1:], duration=durees, loop=0)


# Par aperçu : ce qui lui manque sur la planche 9, puis ce que la planche 11, le Bowser classique, a pour le compléter, par
# le numéro de ses aperçus (../bowser-overworld/explications.md).
MANQUES = {
    "01-flotte": ("rien ; déjà dans `assets/player_fantome` (D-0101)", "—"),
    "02-morceaux": ("rien", "—"),
    "03-se-deplace": ("la marche dans sept directions ; flotter au museau beige de dos et de trois quarts",
                      "la marche dans les huit directions (01) : l'essai, plus bas ; rien qui flotte"),
    "04-se-tourne": ("il est immobile", "la respiration, debout, huit directions (03)"),
    "05-coup-de-poing": ("les quatre directions de trois quarts ; b, d et g flottent, h est sur ses jambes",
                         "le coup de poing dans les huit, glissé ou sur place, sur ses jambes (05)"),
    "06-leve-la-tete": ("six directions ; la fin du retour, jouée à l'envers",
                        "lever la tête, gueule ouverte, de profil (`b043_02`, `b043_06`, un aperçu retiré, D-0119) ; se cabrer "
                        "gueule ouverte, au début du souffle de feu, huit directions (06)"),
    "07-aspire": ("les autres directions que de profil", "rien de pareil ; le souffle de feu, huit directions (06)"),
    "08-rugit": ("les autres directions que de face",
                 "rugir de dos (36), crier ou rugir de profil (35, 37) ; accroupi, de dos et de profil (`b035_01`, `b044`, "
                 "`b072`, un aperçu retiré, D-0120)"),
    "09-se-pose": ("les autres directions que de face", "rien de pareil"),
    "10-carapace": ("rouler de trois quarts ; se mettre en boule ailleurs que de face ; en sortir, joué à l'envers",
                    "les mêmes images, dans les huit directions : rouler en boule (14), se mettre en boule (15, la culbute)"),
    "11-petite-boule": ("rien", "—"),
}


def ecrire_page(dossier):
    """README.md dans dossier : une section par aperçu, ce qui lui manque et ce que la planche 11 a, puis l'essai de
    recolorer.py. Un texte court : long, la page clignotait dans l'application GitHub (J-2026-12-13-L)."""
    with open(os.path.join(dossier, "README.md"), "w") as page:
        page.write("# Aperçus de la planche 9, Dark Bowser\n\n"
                   "Une action par GIF, ses directions dedans, faits par `apercus.py`. À dire (T-0065) : si chacun\n"
                   "correspond à son titre, et quoi extraire. Sous chacun, ce qui lui manque, et ce que le Bowser\n"
                   "classique, la planche 11, a pour le compléter ([ses aperçus](../bowser-overworld/explications.md)).\n")
        for fichier, titre, _, _ in ACTIONS:
            manque, onze = next(m for debut, m in MANQUES.items() if fichier.startswith(debut))
            page.write(f"\n## {fichier.split('-')[0]} — {titre}\n\n![{titre}]({fichier}.gif)\n\n"
                       f"- il manque : {manque}\n- la planche 11 a : {onze}\n")
        page.write("\n## Ce que Dark Bowser n'a pas du tout\n\n"
                   "Le classique a aussi, entre autres, la nage (04), le souffle de feu (06), le saut (07) et la carapace qui\n"
                   "glisse (08), dans les huit directions ; rire (10), la rage (30) ou blessé (33), dans une ou deux.\n\n"
                   "## Essai — la marche du classique, recolorée en Dark Bowser\n\n"
                   "![La marche du Bowser classique, recolorée en Dark Bowser](essai-marche-recoloree.gif)\n\n"
                   "Faite par `recolorer.py`, sans retouche à la main : les couleurs apprises des frames que les deux Bowser\n"
                   "ont en commun, la crinière noire reposée sur la rouge. Au centre, la vraie marche de dos de Dark Bowser.\n"
                   "Des défauts restent, à retoucher si elle se garde : de profil, l'œil rouge clignote d'une image à\n"
                   "l'autre ; de face et de trois quarts, la crinière a un trou d'un pixel sur certaines images ; un peu de\n"
                   "bleu reste sur les piques et au coin de la gueule.\n")


if __name__ == "__main__":
    for fichier, titre, mode, cases in ACTIONS:
        if not QUELS or fichier.startswith(tuple(QUELS)):
            gif(fichier, titre, mode, cases)
    ecrire_page(OUT)
    print("aperçus écrits sous", OUT)
