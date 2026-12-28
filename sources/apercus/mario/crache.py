# L'aperçu 31 (T-0114) : Mario tout rond crache, et son ventre se vide. La planche 10 n'a que trois images de lui qui crache, tout rond ; celle de
# Mario et Luigi (sources/planches/mario-luigi-overworld.png) montre comment il se vide, porté par Luigi : une boule qui rétrécit au-dessus de ses jambes.
# Assis, les bras écartés, il n'a là ni les jambes ni la tête qu'il faut : quand il crache, les images se composent donc de la planche 10 seule, sur ce modèle :
# - la tête, les bras et l'eau : ceux des trois images où il crache ;
# - les jambes : celles de Mario debout ;
# - le ventre : celui de Mario tout rond, dont les lignes et les colonnes du milieu se retirent peu à peu ; ses bords, son ombre et son contour restent.
# Avant, il lève les bras et l'eau jaillit en grandissant (lever_les_bras), ses manches collées au ventre comme sur le jet de la planche (manches_du_jet) ; vidé, il les baisse comme sur l'autre planche (baisser_les_bras).
# Aucune image de la planche n'a de trou dans son contour ; ici, un ventre qui rétrécit en ouvre sous les bras : chaque image recomposée se repasse au trait (cerner).
import os
import numpy as np
from PIL import Image

DEUX = np.array(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../planches/mario-luigi-overworld.png")).convert("RGBA"))
DEUX[(DEUX[..., :3] == (0, 174, 0)).all(-1)] = 0
HUIT = ["h", "hd", "d", "bd", "b", "bg", "g", "hg"]

BLEUS = [(41, 65, 255), (16, 41, 222), (8, 24, 172), (0, 0, 115)]
BRUNS = [(98, 49, 0), (139, 65, 0), (180, 90, 0), (74, 32, 0), (213, 106, 24), (246, 123, 16)]   # les bottes, et les cheveux plus haut
CONTOUR = [(0, 0, 0), (74, 74, 74)]
BRETELLES = [(255, 255, 0), (230, 172, 0), (213, 106, 24), (246, 123, 16), (255, 156, 57), (180, 90, 0), (139, 65, 0)]   # leurs boutons, et l'ombre de ceux-ci ; aussi des teintes du visage, plus haut
ROUGES = [(255, 41, 8), (222, 24, 0), (189, 0, 0), (148, 0, 41)]
EAU = [(98, 246, 255), (82, 197, 255), (180, 255, 255), (82, 148, 156), (255, 255, 255)]   # le blanc est aussi celui des gants
GRIS = [(213, 222, 222), (172, 189, 189), (139, 156, 156)]   # l'ombre des gants : leur blanc la touche toujours, celui de l'eau jamais
HAUT, LARGE, SOL, AXE = 60, 90, 55, 45   # la toile où tout se pose : le sol à la ligne SOL, le milieu des cases à la colonne AXE
# px au-dessus du sol, en debout : plus bas, rien que des bottes et leur contour ; des bottes, mais aussi les gants ; l'entrejambe
SEMELLES, BOTTES, JAMBES, BRAS = 6, 10, 8, 20
SERRE = 3   # px dont un bras qui dépasse suit le torse qui mincit, vu de dos ou de trois quarts dos
COUDES = {"h": 0, "hd": 1, "hg": -1}   # les bras qui dépassent : les deux, celui de droite, celui de gauche


def toile(image):
    im, (x, y) = image
    t = np.zeros((HAUT, LARGE, 4), np.uint8)
    t[SOL + y:SOL + y + im.height, AXE + x:AXE + x + im.width] = np.asarray(im)
    return t


def est(t, couleurs):
    return (t[..., None, :3] == np.array(couleurs)).all(-1).any(-1) & (t[..., 3] > 0)


def plus_bas(px):
    return np.arange(HAUT)[:, None] >= SOL - px


def voisins(m, coins=True):
    """Les pixels de m et ceux qui les touchent, par un coin aussi si coins."""
    p, (h, l) = np.pad(m, 1), m.shape
    return np.any([p[1 + a:h + 1 + a, 1 + b:l + 1 + b] for a in (-1, 0, 1) for b in (-1, 0, 1) if coins or a * b == 0], 0)


def separer(t):
    """Une image en deux : le ventre et les jambes ; la tête, les bras et l'eau. Un contour va aux bras s'il les touche."""
    plein, noir, bleu = t[..., 3] > 0, est(t, CONTOUR), est(t, BLEUS)
    corps = bleu | est(t, BRUNS) & plus_bas(BOTTES)
    peau = voisins(plein & ~corps & ~noir & ~est(t, EAU))
    bas = corps | noir & (voisins(corps) & ~peau | plus_bas(SEMELLES))
    sous_la_tete = np.arange(HAUT)[:, None] >= np.flatnonzero(bleu.any(1))[0]
    haut = plein & ~bas & ~(noir & sous_la_tete & ~peau)   # sans les bouts de contour du ventre que l'eau isole
    return [np.where(m[..., None], t, 0).astype(np.uint8) for m in (bas, haut)]


def taches(m):
    """Les taches de m, d'un seul tenant, coins compris : un masque chacune."""
    reste = m.copy()
    while reste.any():
        y, x = np.argwhere(reste)[0]
        tache = np.zeros_like(m)
        tache[y, x] = True
        while (suite := voisins(tache) & reste).sum() > tache.sum():
            tache = suite
        reste &= ~tache
        yield tache


def nettoyer(haut, bas):
    """La tête, les bras et l'eau, sans ce que le ventre tout rond portait : le bouton d'une bretelle, resté sous la main, et les gouttes d'eau tombées sur lui."""
    haut = haut.copy()
    cou = np.flatnonzero(bas[..., 3].any(1))[0]
    dessous = np.arange(HAUT)[:, None] >= cou
    haut[est(haut, BRETELLES) & (np.arange(HAUT)[:, None] >= cou + 2)] = 0
    for t in taches(est(haut, EAU)):
        if t.sum() <= 6 and (t & dessous).any() and not est(haut, [(255, 255, 255)])[t].any() and (voisins(t) & (bas[..., 3] > 0)).any():
            haut[t] = 0
    peau = voisins((haut[..., 3] > 0) & ~est(haut, EAU) & ~est(haut, CONTOUR))
    haut[est(haut, CONTOUR) & dessous & ~peau] = 0
    return haut


def eau(t):
    """Les pixels de l'eau : les taches qui ont du bleu clair, ou qui touchent le vide sans être un gant."""
    m, vide = np.zeros(t.shape[:2], bool), t[..., 3] == 0
    for tache in taches(est(t, EAU)):
        autour = voisins(tache)
        if est(t, EAU[:4])[tache].any() or (autour & vide).any() and not est(t, GRIS)[autour].any():
            m |= tache
    return m


def cerner(t):
    """L'image repassée au trait : un contour noir partout où Mario touche le vide, et aucun bout de trait, ni goutte d'un pixel, qui pende à côté de lui."""
    avant, t, jet = t, t.copy(), eau(t)
    p = np.pad(jet, 1)
    t[jet & est(t, EAU[4:]) & ~(p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & voisins(est(t, CONTOUR))] = 0
    plein = (t[..., 3] > 0) & ~jet & ~est(t, CONTOUR)
    t[voisins(plein, False) & (t[..., 3] == 0)] = (0, 0, 0, 255)
    pend = est(t, CONTOUR) & ~voisins(plein) & voisins(t[..., 3] == 0)
    pend[:np.flatnonzero(est(t, BLEUS).any(1))[0] - 2] = False   # la tête est celle de la planche
    t[pend] = 0
    return t if (t == avant).all() else cerner(t)


def image(t):
    """La toile rognée, et sa place comptée depuis le milieu du bas de la case."""
    t = Image.fromarray(t)
    x, y, *_ = b = t.getbbox()
    return t.crop(b), (x - AXE, y - SOL)


def ligne(t, y):
    """La ligne y, de son premier à son dernier pixel : (sa gauche, ses couleurs). Un trou, un bras le cachait, prend la couleur la plus proche, hors le contour."""
    x, sans_noir = np.flatnonzero(t[y, :, 3]), np.flatnonzero((t[y, :, 3] > 0) & ~est(t, CONTOUR)[y])
    return x[0], [t[y, c if t[y, c, 3] else sans_noir[np.abs(sans_noir - c).argmin()]] for c in range(x[0], x[-1] + 1)]


def jambes(debout, profil):
    """Mario debout sans sa tête ni ses bras. De profil, le bras pend devant lui, jusqu'aux cuisses."""
    t = separer(debout)[0]
    for y in range(np.flatnonzero(t[..., 3].any(1))[0], SOL - (SEMELLES if profil else JAMBES)):
        if profil:
            bleu = np.flatnonzero(est(t, BLEUS)[y])
            a, b = bleu[0], bleu[-1]
            t[y, a:b][est(t, CONTOUR)[y, a:b]] = 0   # le contour du bras
        x, couleurs = ligne(t, y)
        t[y, x:x + len(couleurs)] = couleurs
        if profil:   # l'ombre du bras
            dedans = t[y, x + 3:x + len(couleurs) - 3]
            dedans[(dedans[:, None, :3] == np.array(BLEUS[2:])).all(-1).any(-1)] = (*BLEUS[1], 255)
    t[voisins((t[..., 3] > 0) & ~est(t, CONTOUR), False) & (t[..., 3] == 0)] = (0, 0, 0, 255)   # le contour que les bras avaient pris
    return t


def boule(gros, crache):
    """Le ventre tout rond, sans les bottes : (sa première ligne, ses lignes). Les deux images ont le même dessin, l'une cachée par les bras, l'autre par l'eau."""
    dessous, dessus = separer(gros)[0], separer(crache)[0]
    t = np.where(dessus[..., 3:] > 0, dessus, dessous)
    haut = np.flatnonzero((t[..., 3] > 0).sum(1) >= 8)[0]   # plus haut, des restes de bretelles
    return haut, [ligne(t, y) for y in range(haut, np.flatnonzero((est(t, BRUNS) & plus_bas(BOTTES)).any(1))[0])]


def bords(suite, n):
    """n éléments d'une suite : son milieu retiré, ses bords gardés."""
    return list(suite[:(n + 1) // 2]) + list(suite[len(suite) - n // 2:])


def ventre(ronde, bas, plein):
    """Le ventre et les jambes, plein de 1, tout rond, à 0, Mario normal."""
    t = bas.copy()
    if plein == 0:
        return t
    haut, lignes = ronde
    cou = np.flatnonzero(bas[..., 3].any(1))[0]
    torse = [np.flatnonzero(bas[y, :, 3])[[0, -1]] for y in range(cou + 2, SOL - JAMBES)]
    mince, rond = max(b - a + 1 for a, b in torse), max(len(couleurs) for _, couleurs in lignes)
    entre = lambda vide, tout_rond: vide + (tout_rond - vide) * plein
    y, dernier = round(entre(cou, haut)), round(entre(SOL - JAMBES - cou, len(lignes)))
    for reste, (x, couleurs) in zip(range(dernier - 1, -1, -1), bords(lignes, dernier)):
        n = round(len(couleurs) * entre(mince, rond) / rond)
        x = round(entre(np.mean(torse), x + (len(couleurs) - 1) / 2) - (n - 1) / 2)
        t[y, x:x + n] = bords(couleurs, n)
        t[y, [x, x + n - 1]] = (0, 0, 0, 255)
        if not reste and plein < 1:   # le dessous de la boule, là où il dépasse des jambes
            t[y, x:x + n][bas[y + 1, x:x + n, 3] == 0] = (0, 0, 0, 255)
        y += 1
    return t


def serrer(haut, px, cotes):
    """Les coudes suivent le torse qui mincit : ceux des cotes se rapprochent du milieu de px."""
    t, coudes = haut.copy(), plus_bas(BRAS)[:, 0]
    for cote, sens in ((slice(0, AXE), px), (slice(AXE, LARGE), -px)):
        if sens * cotes < 0 or not cotes:
            moitie = np.zeros_like(haut)
            moitie[coudes, cote] = haut[coudes, cote]
            t[coudes, cote] = 0
            moitie = np.roll(moitie, sens, 1)
            t = np.where(moitie[..., 3:] > 0, moitie, t)
    return t


def ventres(direction, debout, gros, crache, pleins):
    """Le ventre et les jambes de chaque image du jet, le ventre plein de pleins."""
    bas, ronde = jambes(toile(debout), direction in "gd"), boule(toile(gros), toile(crache[1]))
    return [ventre(ronde, bas, plein) for plein in pleins]


def tete(t):
    """Le milieu de sa casquette, en px depuis le milieu de la case : où est sa tête."""
    rouge = est(t, ROUGES)
    haut = np.flatnonzero(rouge.any(1))[0]
    return np.nonzero(rouge[haut:haut + 9])[1].mean() - AXE


def enclos(t):
    """Les pixels vides que l'image entoure : ceux qu'on n'atteint pas depuis le bord de la toile."""
    vide = t[..., 3] == 0
    dehors = np.zeros_like(vide)
    dehors[0] = True
    while (suite := voisins(dehors, False) & vide).sum() > dehors.sum():
        dehors = suite
    return vide & ~dehors


def crachat(direction, debout, gros, crache, pleins):
    """Les images où il crache, le ventre plein de pleins ; la tête et l'eau reprennent leurs trois images en boucle. Le ventre de la planche mincit et regonfle à chaque tour, et à la
    troisième image Mario part en arrière, les pieds en avant : le ventre et les jambes sont recomposés même quand il est tout rond, et la tête reste droite au-dessus. En se
    vidant, il la redresse, jusqu'à sa place de Mario debout."""
    rond, normal = tete(toile(gros)), tete(toile(debout))
    images = []
    for i, (plein, bas) in enumerate(zip(pleins, ventres(direction, debout, gros, crache, pleins))):
        planche = toile(crache[i % len(crache)])
        haut = separer(planche)[1]
        if direction in COUDES:
            haut = serrer(haut, round(SERRE * (1 - plein)), COUDES[direction])
        droit = round(normal + (rond - normal) * plein - tete(planche)), -round(1 - plein)
        haut, planche = (np.roll(t, droit, (1, 0)) for t in (haut, planche))
        haut = nettoyer(haut, bas)
        if direction == "b":   # sous l'eau, l'épaule de l'autre image du jet : à la première, plus étroite, un creux s'ouvrirait au-dessus du ventre
            epaule = manches_du_jet(toile(crache[1]), 0)
            lui, elle = (np.flatnonzero(t[SOL - 14, :, 3])[[0, -1]] for t in (bas, toile(crache[1])))
            epaule = np.where(np.arange(LARGE)[:, None] < AXE, *(np.roll(epaule, px, 1) for px in lui - elle))   # elle suit le ventre qui rétrécit
            bas = np.where((epaule[..., 3:] > 0) & (np.arange(HAUT)[:, None, None] >= SOL - 18), epaule, bas).astype(np.uint8)
        t = np.where(haut[..., 3:] > 0, haut, bas)
        t[enclos(t) & ~enclos(planche)] = (*(ROUGES[3] if direction == "h" else BLEUS[2]), 255)   # entre un bras et le torse, là où le ventre a reculé : de dos, la manche
        images.append(image(cerner(t)))
    return images


def bras(t, direction):
    """Les manches et les gants : sous la casquette, les taches rouges et blanches qui ont des deux. Hors de face et de dos, celui de devant seul, le plus grand."""
    rouge, gant = est(t, ROUGES), est(t, GRIS + EAU[4:])
    casquette = next(taches(rouge))
    trouves = [m for m in taches((rouge | gant) & ~casquette) if (m & gant).sum() >= 5 and (m & rouge).any()]
    return np.any(trouves if direction in "hb" else [max(trouves, key=np.sum)], 0)


def porte(x, y):
    """Mario sur l'autre planche, dans les mains de Luigi, sur la toile, là où est sa case."""
    t = DEUX[y:y + 110, x:x + 80].copy()
    t[~next(m for m in taches(t[..., 3] > 0) if (m & est(t, ROUGES)).any())] = 0   # sans le souffle, des traits blancs à part
    nu = np.zeros((HAUT, LARGE, 4), np.uint8)
    nu[:, AXE - 40:AXE + 40] = t[:HAUT]
    return nu


def manches_du_jet(t, ecart):
    """De face, les manches de l'image du jet où l'eau en laisse voir une, celle de droite, et son reflet à gauche : elles coulent de l'épaule au ventre, sans creux dessous. ecart : de
    combien de px les coudes s'écartent en plus."""
    casquette = next(taches(est(t, ROUGES)))
    rouge = est(t, ROUGES) & ~casquette
    rouge[:, :AXE] = False
    nues = np.zeros_like(t)
    for y in np.flatnonzero(rouge.any(1)):
        bout = np.flatnonzero((t[y, :, 3] > 0) & ~est(t, CONTOUR)[y] & ~est(t, EAU)[y])[-1]   # le ventre compris, s'il dépasse de la manche
        nues[y, np.flatnonzero(rouge[y])[0]:bout + 1] = t[y, np.flatnonzero(rouge[y])[0]:bout + 1]
    for _ in range(ecart):   # elles s'élargissent, sans quitter l'épaule
        dehors = np.roll(nues, 1, 1)
        nues = np.where(dehors[..., 3:] > 0, dehors, nues)
    return np.where(nues[..., 3:] > 0, nues, np.roll(nues[:, ::-1], 2 * AXE - LARGE, 1))   # le milieu de Mario est entre les colonnes AXE - 1 et AXE


def sans_fil(t, m):
    """Les bras m de t, sans le fil rouge d'un pixel qui, sur l'autre planche, descend au bord du ventre : sur celui-ci, plus large, il le traverserait."""
    m, rouge = m.copy(), est(t, ROUGES)
    for cote in (slice(0, AXE), slice(AXE, LARGE)):
        seul = (m & rouge)[:, cote].sum(1) == 1
        m[:, cote] &= ~(rouge[:, cote] & seul[:, None])
    return m


def bras_leves(direction, gros, corps, pose, serre=(0, 0), mains=None, ecart=0):
    """Mario tout rond, ses bras remplacés par ceux de pose, la casquette sur la casquette ; serre les approche de la bouche, vers le milieu et vers le haut. Avec mains, une autre
    pose, il en a les gants, seuls approchés, et les manches de pose, l'image du jet où elles se voient, à leur place."""
    tout_rond, sommet = toile(gros), lambda t: np.flatnonzero(t[..., 3].any(1))[0]
    haut = separer(tout_rond)[1]
    haut[bras(tout_rond, direction)] = 0
    haut[est(haut, CONTOUR) & ~voisins((haut[..., 3] > 0) & ~est(haut, CONTOUR))] = 0

    def poser_sur(t, source, garde, px):
        """Sur t, ce que garde retient de source, cerné ; sur le ventre, la planche ne cerne pas les bras."""
        dessin = np.roll(np.where(garde[..., None], source, 0).astype(np.uint8), (sommet(tout_rond) - sommet(source) - px[1], round(tete(tout_rond) - tete(source))), (0, 1))
        for cote, dx in ((slice(0, AXE), px[0]), (slice(AXE, LARGE), -px[0])) if direction in "hb" else ((slice(None), px[0] * (-1 if "g" in direction else 1)),):
            moitie = np.zeros_like(dessin)
            moitie[:, cote] = dessin[:, cote]
            moitie = np.roll(moitie, dx, 1)
            plein = moitie[..., 3] > 0
            sur_le_ventre = (corps[..., 3] > 0) & ~est(corps, CONTOUR) & (haut[..., 3] == 0)
            t[voisins(plein, False) & ~plein & ~sur_le_ventre] = (0, 0, 0, 255)
            t = np.where(moitie[..., 3:] > 0, moitie, t)
        return t

    t = np.where(haut[..., 3:] > 0, haut, corps)
    if mains is None:
        trouves = bras(pose, direction)
        return poser_sur(t, pose, sans_fil(pose, trouves) if direction == "b" else trouves, serre)
    manches = manches_du_jet(pose, ecart)
    return poser_sur(np.where(manches[..., 3:] > 0, manches, t), mains, bras(mains, direction) & ~est(mains, ROUGES), serre)


def aisselles(t):
    """Sous les épaules, le noir que les bras levés découvrent, entre la bretelle, la manche et le ventre : ce n'est ni un contour, il ne touche pas le vide, ni le tour d'un gant.
    C'est le corps, dans l'ombre."""
    noir, rang = est(t, CONTOUR), np.arange(HAUT)[:, None]
    epaules = np.flatnonzero(est(t, BLEUS)[:, AXE - 6:AXE + 6].sum(1) >= 6)[0] - 1   # juste au-dessus du ventre
    creux = noir & (rang >= epaules) & (rang < SOL - BOTTES) & ~voisins(t[..., 3] == 0) & ~voisins(est(t, GRIS), False)
    t = t.copy()
    t[creux] = (*BLEUS[2], 255)
    return t


def jaillir(t, plein, direction, part):
    """L'eau de l'image plein, réduite à part de sa taille autour de la bouche, sur t ; de dos, derrière lui."""
    jet = max(taches(eau(plein)), key=np.sum) if direction != "h" else eau(plein)
    y, x = np.nonzero(jet)
    hauteur = y.max() - 6 if direction in ("hd", "hg") else SOL - 26 if direction == "h" else y.mean()   # de trois quarts dos, l'eau monte devant ses yeux, sa bouche est plus bas
    bouche = {"h": tete(plein) + AXE, "b": x.mean()}.get(direction, x.min() if "d" in direction else x.max()), hauteur
    lignes, colonnes = np.mgrid[:HAUT, :LARGE]
    y, x = (np.clip(np.round(b + (p - b) / part).astype(int), 0, n - 1) for b, p, n in ((bouche[1], lignes, HAUT), (bouche[0], colonnes, LARGE)))
    petit = jet[y, x] & ((t[..., 3] == 0) | (direction != "h"))
    return np.where(petit[..., None], plein[y, x], t).astype(np.uint8)


# De face, tout rond lui aussi dans les mains de Luigi, il écarte les bras, trois poses de plus en plus haut : ses coudes y restent, ses gants viennent à sa bouche
ECARTE = [(10, 4290), (90, 4290), (170, 4290)]
APPROCHE = {"bd": (4, 4), "bg": (4, 4)}   # px : là où l'eau de la planche cache ses mains, les bras de la dernière pose, portés à la bouche
JAILLIT = {"h": (0.8, 0.9)}   # de dos, la tête cache l'eau plus petite


def lever_les_bras(direction, debout, gros, crache, poses):
    """Avant le jet, tout rond : ses bras montent, ses mains arrivent à sa bouche, 480 ms, puis l'eau jaillit, petite, puis moyenne, 80 ms chacune."""
    corps = ventres(direction, debout, gros, crache, [1])[0]
    poses = [toile(pose) for pose in poses]
    leves = [bras_leves(direction, gros, corps, pose) for pose in poses]
    plein = toile(crachat(direction, debout, gros, crache, [1])[0])
    if direction == "b":
        ecartes = [porte(*case) for case in ECARTE]
        aux_joues, a_la_bouche = (bras_leves(direction, gros, corps, toile(crache[1]), (px, 1), poses[-1], ecart) for px, ecart in ((1, 1), (5, 0)))
        leves = [bras_leves(direction, gros, corps, t) for t in ecartes] + [aux_joues]
    elif direction in APPROCHE:
        a_la_bouche = bras_leves(direction, gros, corps, poses[-1], APPROCHE[direction])
    else:   # la première image du jet, sans son eau
        a_la_bouche = plein.copy()
        a_la_bouche[eau(plein)] = 0
    a_la_bouche = cerner(a_la_bouche)
    if direction == "b":
        leves, a_la_bouche = [aisselles(cerner(t)) for t in leves], aisselles(a_la_bouche)
    petites = [jaillir(a_la_bouche, plein, direction, part) for part in JAILLIT.get(direction, (0.35, 0.65))]
    gestes = leves + [a_la_bouche] * 2 if direction == "b" else [t for t in leves + [a_la_bouche] for _ in (0, 1)]
    return [image(cerner(t)) for t in gestes + petites]


def poser(t, sur, au_sol):
    """Un sprite de l'autre planche, sur la toile, à la place de sur : ses semelles sur les siennes s'il est au sol, sinon sa casquette sur la sienne."""
    nu = np.zeros((HAUT, LARGE, 4), np.uint8)
    haut = lambda u: np.flatnonzero((u[..., 3] > 0).any(1))[0]
    t = t[haut(t):][:SOL - haut(sur)]   # plus bas, Luigi
    nu[:t.shape[0], :t.shape[1]] = t
    milieu = (lambda u, y: np.flatnonzero(u[y + t.shape[0] - 3:y + t.shape[0], :, 3].any(0))[[0, -1]].mean()) if au_sol else (lambda u, y: tete(u))
    y = SOL - t.shape[0] if au_sol else haut(sur)
    return np.roll(nu, (y, round(milieu(sur, y) - milieu(nu, 0))), (0, 1))


def baisser_les_bras(direction, debout):
    """Vidé, il baisse les bras, en deux images de la planche de Mario et Luigi. De profil, il y lève la main pour boire : ce geste à l'envers, sous la tête de Mario debout. Ailleurs,
    Luigi le porte : sa tête et ses bras, sur le torse et les jambes de Mario debout."""
    debout, images = toile(debout), []
    tete_droite, bas = separer(debout)[1], jambes(debout, direction in "gd")
    tete_droite[SOL - 19:] = 0
    for k in (0, 1):
        if direction in "gd":
            x0, x1, y = {"d": ((110, 129, 2491), (65, 83, 2491)), "g": ((101, 120, 2641), (63, 81, 2641))}[direction][k]
            t = poser(DEUX[y:y + 38, x0:x1], debout, True)
            t[:SOL - 20] = 0
            t = np.where(tete_droite[..., 3:] > 0, tete_droite, t)
        else:
            x, y = 10 + 80 * (5 + k), 4849 + 111 * (2 * HUIT.index(direction) + 1)
            t = DEUX[y:y + 110, x:x + 80].copy()
            t[~next(m for m in taches(t[..., 3] > 0) if (m & est(t, ROUGES)).any())] = 0   # sans le souffle, des traits blancs à part
            haut = separer(poser(t, debout, False))[1]
            haut[SOL - 9:] = 0   # sans les mains de Luigi
            if direction in ("bd", "bg"):   # le bras du fond, que le ventre rond portait loin devant, passe derrière le torse
                x = np.flatnonzero(bas[SOL - 16, :, 3])
                haut[SOL - 20:, x[-1] + 1:] = 0 if direction == "bd" else haut[SOL - 20:, x[-1] + 1:]
                haut[SOL - 20:, :x[0]] = 0 if direction == "bg" else haut[SOL - 20:, :x[0]]
            t = np.where(haut[..., 3:] > 0, haut, bas)
            t[enclos(t)] = (*BLEUS[2], 255)
        images += [image(cerner(t))] * 2   # 160 ms chacune : le geste se voit
    return images
