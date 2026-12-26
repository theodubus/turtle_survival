# Dark Bowser qui flotte et frappe vers la gauche du bras droit, celui du fond (06, T-0072, D-0148 : « créer des image pour faire
# l'autre côté avec le bon bras »). La planche 9 n'a qu'un profil, l'autre en est le miroir exact : le même coup, du bras de
# devant. Le classique, lui, frappe du bras droit des deux côtés : vers la droite, avec les dessins de la planche 9 ; vers la
# gauche, b016_07 puis b016_15, que poing.py met aux couleurs de Dark Bowser. Ici, ses jambes et sa queue s'en vont, et son
# corps se prolonge dans l'ombre jusqu'à la pointe de brume de la planche, comme de dos (dos.py) ; le poing tendu, c'est la traîne que la
# planche couche derrière lui vers la droite, en miroir (coucher). Vers la droite, le coup est celui de la planche, dont la gueule est
# retouchée au retour (fermer). Des deux côtés, les mêmes gouttes suivent la traîne (trainer). Pour apercus.py.
import numpy as np
from PIL import Image, ImageDraw
import dos
from pixels import cotes, decaler, des_couleurs, taches
from recolorer import NOIR

OMBRE = [(49, 82, 156, 255), (41, 65, 115, 255), dos.NUIT]   # le corps, de plus en plus sombre vers la brume, comme en g08b
RANGS = (2, 5)     # px sous la coupe où chacune s'arrête
PEAU = [(65, 98, 189), (98, 123, 197)]
BOUT = 12          # pixels
LARGE = 8          # px, la moitié du haut de la pointe
# Par frame : la ligne de coupe, de gauche à droite, en px de la frame, ce qui est dessous s'en va ; les deux bouts du corps où la
# brume commence ; et le milieu du haut de la pointe
COUPES = {
    ("b016_07", 1): ([(0, 55), (32, 55), (33, 54), (34, 52), (35, 50), (36, 47), (38, 46), (59, 46), (60, 42), (70, 42)], (30, 47), (50, 45), (42, 52)),
    ("b016_07", 2): ([(0, 55), (28, 55), (29, 47), (47, 47), (70, 47)], (29, 47), (49, 47), (41, 53)),
    ("b016_07", 3): ([(0, 46), (28, 46), (29, 47), (47, 47), (70, 47)], (29, 47), (50, 47), (41, 53)),
    ("b016_07", 6): ([(0, 46), (25, 46), (26, 46), (47, 47), (70, 47)], (26, 46), (50, 46), (41, 53)),
    ("b016_07", 8): ([(0, 45), (23, 45), (24, 45), (40, 46), (70, 46)], (24, 45), (49, 45), (40, 52)),
    ("b016_15", 1): ([(0, 56), (22, 56), (23, 50), (32, 49), (48, 45), (49, 41), (56, 41), (57, 37), (70, 37)], (32, 49), (49, 44), (45, 53)),
    ("b016_15", 7): ([(0, 56), (26, 56), (30, 49), (47, 47), (57, 46), (58, 42), (70, 41)], (30, 49), (51, 46), (43, 54)),
    ("b016_15", 8): ([(0, 50), (43, 50), (44, 46), (59, 46), (60, 41), (70, 41)], (30, 46), (51, 46), (42, 54)),
    ("b016_15", 9): ([(0, 52), (44, 52), (45, 46), (60, 46), (61, 41), (70, 41)], (31, 46), (52, 46), (43, 54)),
}
# les frames qui ont le bas du corps d'une autre, et de combien de px à sa droite
MEMES = {("b016_07", 4): (3, 0), ("b016_07", 5): (3, 0), ("b016_07", 7): (6, -1), **{("b016_15", k): (1, 0) for k in range(2, 7)}}


def rogner(toile, tronc):
    """Le haut de la brume, là où un trait la borde encore, pas plus large que le bas du corps, tronc : penchée, elle dépassait de deux pixels, un ergot au-dessus de ses franges
    (« un mini artefact au niveau de la queue », D-0184)."""
    bas = int(np.nonzero(tronc.any(1))[0].max())
    limites = np.nonzero(tronc[bas])[0][[0, -1]].tolist()
    for cote, sens in ((0, 1), (-1, -1)):
        for y in range(bas, len(toile)):
            xs = np.nonzero(toile[y, :, 3])[0]
            if not len(xs) or not des_couleurs(toile[y:y + 1, xs[cote]:xs[cote] + 1], dos.TRAITS)[0, 0]:
                break
            if (limites[cote] - xs[cote]) * sens > 0:
                toile[y, xs[(limites[cote] - xs) * sens > 0]] = 0
                toile[y, limites[cote]] = (*NOIR, 255)
            else:
                limites[cote] = int(xs[cote])


def flotter(im, rangee, i, bord, fantome, penche, trainee=None, coupe=None, pose=None, main=None, sombre=None):
    """La frame i, peinte, bord px vides autour, sans ses jambes, sur la pointe de brume de fantome, penchée de penche px ; ou, avec
    trainee, sur cette traîne-là, que pose met derrière lui (coucher, si elle n'est pas dite). coupe : la sienne, quand elle n'est pas dans COUPES.
    main : le masque d'une main qui passe devant les jambes, et que la coupe ne touche pas. sombre : la rangée de la frame où le corps devient sombre, d'un bleu à l'autre
    comme dans g08a, au lieu de s'assombrir peu à peu."""
    comme, dx = MEMES.get((rangee, i), (i, 0))
    ligne, gauche, droite, pointe = coupe or COUPES[rangee, comme]
    yy, xx = np.indices(im.shape[:2]) - bord
    xx = xx - dx
    sous = yy - np.interp(xx, *zip(*ligne))
    main = np.zeros(im.shape[:2], bool) if main is None else main
    corps = np.where(((sous <= 0) | main)[..., None], im, 0)
    # l'ombre se compte depuis le bas du corps, tout droit d'un bout à l'autre : la coupe, elle, contourne la main qui passe devant
    profond = yy - np.interp(xx, *zip(gauche, droite))
    # la peau s'assombrit déjà au-dessus de la coupe, entre les deux bouts du corps
    corps[(sous > -2) & (np.abs(profond - sous) < 2) & (xx >= gauche[0]) & (xx <= droite[0]) & ~main & des_couleurs(corps, PEAU)] = OMBRE[0]
    dessin = Image.new("L", im.shape[1::-1], 0)
    (x, y) = pointe
    ImageDraw.Draw(dessin).polygon([(a + bord + dx, b + bord) for a, b in (gauche, droite, (x + LARGE, y), (x - LARGE + 1, y))], fill=255, outline=255)
    tronc = np.asarray(dessin) > 0
    toile, (x0, bas) = dos.brume(dos.lire(fantome), penche)
    toile = np.pad(toile, ((0, max(0, im.shape[0] - toile.shape[0])), (0, max(0, im.shape[1] - toile.shape[1])), (0, 0)))
    toile = decaler(toile, x + dx + bord - x0, y + bord - bas - 2)[:im.shape[0], :im.shape[1]].copy()
    toile[yy < y] = 0
    if trainee is not None:
        toile, tronc = (pose or coucher)(trainee, im.shape, (gauche[0] + bord + dx, gauche[1] + bord), (droite[0] + bord + dx, droite[1] + bord))
    # le trait, d'un côté et de l'autre du corps, puis son ombre
    for y in np.nonzero(tronc.any(1))[0]:
        xs = np.nonzero(tronc[y])[0]
        p = profond[y, xs] if sombre is None else np.full(len(xs), RANGS[1] + (y - bord >= sombre))
        toile[y, xs] = np.where((p <= RANGS[0])[:, None], OMBRE[0], np.where((p <= RANGS[1])[:, None], OMBRE[1], OMBRE[2]))
        bords = xs[[0, -1]]
        if trainee is not None:   # contre le vide seulement : la traîne le prolonge
            bords = bords[(toile[y, bords + (-1, 1), 3] == 0) & (corps[y, bords + (-1, 1), 3] == 0)]
        toile[y, bords] = (*NOIR, 255)
    if coupe is not None and trainee is None:
        rogner(toile, tronc)
    plein = corps[..., 3] > 0
    toile[plein] = corps[plein]
    if coupe is not None:   # entre la coupe et le bas du corps, sa peau : ce creux se fermait en un trait noir en travers de lui
        creux = (sous > 0) & ~plein & (profond <= 0) & (xx >= gauche[0]) & (xx <= droite[0])
        dehors = np.zeros_like(creux)
        dehors[tuple(np.array(taches(toile[..., 3] == 0, coins=False)[0]).T)] = True
        toile[creux & ~dehors & (sum(cotes(dehors)) == 0)] = OMBRE[0]
        toile[tronc & ~plein & (sum(cotes(dehors)) > 0)] = (*NOIR, 255)
    # ce que la coupe a mis à nu, une main, le rebord de la carapace, retrouve son trait
    nu = (sous > 0) & (toile[..., 3] == 0) & (sum(cotes(plein & ~des_couleurs(corps, dos.TRAITS))) > 0)
    toile[nu] = (*NOIR, 255)
    for tache in taches(toile[..., 3] > 0):   # un bout de griffe de la queue
        if len(tache) <= BOUT and min(y for y, _ in tache) - bord < pointe[1]:
            toile[tuple(np.array(tache).T)] = 0
    return toile


# Quand il ramène le poing, la planche le montre la gueule grande ouverte (g12c, 12 et 13), à demi ouverte (14), puis fermée, 80 ms
# chacune ; son dos la cachait tant que le poing était tendu : on la voyait s'ouvrir et se fermer d'un trait (D-0148). Les deux
# premières prennent la tête à demi ouverte de lui qui flotte (g08a, 2) ; la dernière, où en plus le bras pendait derrière lui avant de
# revenir devant d'un coup, laisse la place à la pose neutre (D-0151, apercus.py) : la gueule ne fait plus que se fermer. Les
# contours, en px des frames : la tête à poser, et par frame celle qu'elle remplace et de combien la déplacer, l'œil sur l'œil.
TETE = [(40, 15), (42, 6), (43, 5), (45, 8), (47, 5), (49, 2), (51, 5), (54, 0), (56, 5), (58, 12), (60, 19), (61, 26), (68, 26), (69, 30), (69, 34),
        (65, 38), (60, 41), (58, 45), (56, 46), (52, 46), (48, 43), (46, 41), (44, 36), (43, 31), (41, 30), (40, 22)]
OUVERTES = {12: ([(43, 28), (43, 15), (45, 8), (48, 10), (51, 5), (54, 7), (57, 2), (59, 8), (61, 16), (61, 22), (62, 29), (67, 29), (69, 31), (69, 37), (66, 41),
                  (56, 43), (56, 47), (54, 49), (51, 49), (50, 43), (48, 41), (45, 38), (43, 34)], (1, 3)),
            13: ([(41, 26), (41, 15), (42, 8), (43, 7), (46, 9), (49, 4), (52, 7), (55, 2), (57, 9), (58, 16), (60, 28), (66, 28), (67, 31), (67, 36), (63, 41),
                  (54, 41), (54, 45), (51, 47), (46, 47), (44, 43), (42, 38), (42, 30)], (-1, 2))}
FENTE = 4          # pixels
COU = 10           # px au-dessus du cou où la tête le touche
MENTON = 40        # px : plus bas, dans g08a, la main touche le menton, et n'est pas de la tête


def dedans(contour, taille):
    dessin = Image.new("L", taille, 0)
    ImageDraw.Draw(dessin).polygon(contour, fill=255, outline=255)
    return np.asarray(dessin) > 0


def fermer(im, k, demi):
    """La frame k de g12c, sa gueule moins ouverte (OUVERTES) : la tête de demi, la frame 2 de g08a, à la place de la sienne, derrière
    la main ; toute autre frame telle quelle."""
    if k not in OUVERTES:
        return im
    contour, (dx, dy) = OUVERTES[k]
    a, neuve = np.array(im), np.zeros((im.height, im.width, 4), np.uint8)
    vieille = dedans(contour, im.size)
    a[a[..., 3] == 0] = 0
    b = np.where(dedans(TETE, demi.size)[..., None], np.array(demi), 0)
    b[MENTON:][des_couleurs(b[MENTON:], PEAU + [OMBRE[0][:3], OMBRE[1][:3]])] = 0
    ys, xs = np.nonzero(b[..., 3])
    neuve[ys + dy, xs + dx] = b[ys, xs]
    a[vieille] = 0
    pose = (neuve[..., 3] > 0) & (vieille | (a[..., 3] == 0))
    main = des_couleurs(a, PEAU)
    a[pose] = neuve[pose]
    a[pose & (sum(cotes(main)) > 0)] = (*NOIR, 255)
    # ce que la tête d'avant cachait, contre le cou, reste sombre
    vide = vieille & (a[..., 3] == 0)
    yy, xx = np.indices(vide.shape)
    a[vide & (xx < contour[0][0] + 4) & (yy >= contour[0][1] - COU)] = (*NOIR, 255)
    # la main qu'elle bordait retrouve son trait, et une fente fermée de toutes parts, entre elle et le menton, se remplit
    chair = (a[..., 3] > 0) & ~des_couleurs(a, dos.TRAITS)
    vide = vieille & (a[..., 3] == 0)
    a[vide & (sum(cotes(chair)) > 0)] = (*NOIR, 255)
    # un bout du trait de l'autre main, sous le menton, ne tient plus à rien
    bout = pose & (yy >= MENTON + dy) & (sum(cotes(a[..., 3] > 0)) <= 1)
    a[bout] = 0
    for tache in taches(a[..., 3] == 0, coins=False):
        if len(tache) <= FENTE:
            a[tuple(np.array(tache).T)] = (*NOIR, 255)
    return Image.fromarray(a)


# Tant que le poing est tendu vers la droite (g12c, 3 à 11), la planche couche la pointe de brume derrière lui, sans une goutte, quand elle en
# a partout ailleurs (« le bas n'émet pas de particules pendant le poing », D-0151) ; vers la gauche, la pointe créée tombait encore presque
# droit, et les gouttes de chaque côté venaient d'un calcul à elles (« ça devrait donner à peu près le même effet visuel », D-0154). La
# traîne de la planche sert donc aux deux, et les gouttes aussi : les mêmes, au même instant, au même endroit derrière elle, en miroir.
TENDU = range(3, 12)
TRAINEE = 55       # la première rangée de la traîne, dans g12c, sous le rebord de la carapace
JOINT = 47         # et sa colonne où elle tient au ventre, le bout de son trait du dessous
DOS = [(0, 0), (3, 3), (7, 5), (12, 7), (16, 11)]   # le dessus de la traîne, que la carapace cache vers la droite : en px depuis le bas du dos
BAS_DU_DOS = 6     # px sous le bout gauche du bas du corps : le dessus de la traîne, à son bout
BLEUES = PEAU + [OMBRE[0][:3], OMBRE[1][:3], dos.NUIT[:3], (16, 24, 49)]


def couchee(im):
    """La traîne de im, une frame de g12c où le poing est tendu, seule."""
    a = np.array(im)
    a[a[..., 3] == 0] = 0
    a[:TRAINEE] = 0
    seule = np.zeros_like(a)
    for y, x in taches(des_couleurs(a, BLEUES + dos.TRAITS[1:2]))[0]:
        seule[y, x] = a[y, x]
    return seule


def coucher(trainee, taille, gauche, droite):
    """La traîne, en miroir, sur une toile de cette taille : son joint au bout gauche du bas du corps, son dessus arrondi
    depuis le bout droit, avec son trait. Et le tronc qui la relie au corps, à peindre."""
    toile = np.zeros(taille, np.uint8)
    ys, xs = np.nonzero(trainee[..., 3])
    toile[gauche[1] + ys - TRAINEE, gauche[0] + JOINT - xs] = trainee[ys, xs]
    yy, xx = np.indices(taille[:2])
    # le bas du corps, puis le dos, qui rejoint le dessus du bout de la traîne
    fin = (gauche[1] + BAS_DU_DOS - droite[1]) / DOS[-1][1]
    dessus = np.floor(np.interp(xx, *zip(gauche, *((droite[0] + a, droite[1] + b * fin) for a, b in DOS))))
    toile[yy <= dessus] = 0
    plein = toile[..., 3] > 0
    large = (xx >= gauche[0]) & plein.any(0) & (xx <= droite[0] + DOS[-1][0])
    tronc = large & ~plein & (yy > dessus) & (np.cumsum(plein, 0) == 0)
    plein |= tronc
    ferme = tronc | des_couleurs(toile, [dos.NUIT[:3]])   # le bout, plus clair, n'a pas de trait sur la planche
    toile[(sum(cotes(ferme)) > 0) & ~plein & (yy <= dessus) & (xx >= droite[0])] = (*NOIR, 255)
    return toile, tronc


# Les gouttes : celles de la planche (g01), du même dessin et des mêmes couleurs, de plus en plus petites, une par âge, en images de 80 ms
VIE = [[(0, 0, PEAU[1]), (1, 0, PEAU[1]), (0, 1, PEAU[0]), (1, 1, PEAU[0])], [(0, 0, PEAU[1]), (1, 0, PEAU[1]), (0, 1, PEAU[1]), (1, 1, PEAU[1])],
       [(0, 0, PEAU[1]), (1, 0, PEAU[1]), (0, 1, PEAU[1]), (1, 1, PEAU[1])], [(0, 0, PEAU[1]), (1, 0, PEAU[1])], [(0, 0, (98, 123, 131))]]
# Celles qui naissent à chaque image, à tour de rôle : (leur hauteur au bout de la traîne, de combien de px elles reculent par image) ; pas plus
# de 5 : une goutte plus loin élargirait les quatre cases de 06 au-delà de la colonne de la page, qui le réduirait (cases.LARGEUR)
NAISSANCES = [[(0, 4), (-3, 5)], [(0, 5), (-2, 3)], [(-1, 5), (0, 3), (-3, 4)], [(-2, 4), (0, 5)], [(0, 3), (-3, 5), (-1, 4)], [(-1, 5), (-3, 3)]]
AVANT = 3      # images : les gouttes déjà semées quand le poing sort, là d'où il est parti
CHUTE = 0.6    # px par image
MARGE = 30     # px ajoutés autour de lui


def trainer(frames, bouts, vers, par=1):
    """Les images (image, place) depuis la première où le poing est tendu, des gouttes derrière le bout de sa traîne. bouts : ce bout, par image
    où il est tendu, en px de l'image ; vers : de combien elles vont, en x et en y, quand elles reculent d'un px, à l'opposé du coup. Tant qu'il
    file, les gouttes reculent et tombent un peu ; quand il ramène le poing, il n'en naît plus, et elles finissent de tomber. par : combien
    d'images durent 80 ms, le pas des gouttes."""
    (ax, ay), sens, sortie = vers, -1 if vers[0] < 0 else 1, []
    milieu = round(1.5 * abs(ay))   # leur hauteur au bout de la traîne, de 0 à -3, se compte en travers d'elle : autour de son milieu, si elle descend
    for image, (im, (x, y)) in enumerate(frames):
        n = image // par
        t = np.pad(np.array(im), ((MARGE, MARGE), (MARGE, MARGE), (0, 0)))
        t[t[..., 3] == 0] = 0
        libre = t[..., 3] == 0
        for ne in range(max(-AVANT, n - len(VIE) + 1), min(n + 1, len(bouts))):
            file = min(n, len(bouts) - 1)   # la dernière image où il file
            bx, by = (b + p for b, p in zip(bouts[file], frames[file * par][1]))
            for haut, vitesse in NAISSANCES[ne % len(NAISSANCES)]:
                recule = 2 + vitesse * (file - ne)
                gx, gy = bx + round(ax * recule - sens * ay * (haut + milieu)), by + round(ay * recule + abs(ax) * (haut + milieu)) + round(CHUTE * (n - ne))
                for i, j, c in VIE[n - ne]:
                    v, u = gy + j - y + MARGE, gx + sens * i - x + MARGE
                    if libre[v, u]:
                        t[v, u] = (*c, 255)
        sortie.append((Image.fromarray(t), (x - MARGE, y - MARGE)))
    return sortie


def bout(trainee):
    """Le bout clair de la traîne : sa première colonne, et sa rangée du milieu."""
    ys, xs = np.nonzero(trainee[..., 3])
    return int(xs.min()), int(round(ys[xs <= xs.min() + 1].mean()))


def bout_de_gauche(rangee, i, bord, trainee):
    """Le bout de la traîne couchée en miroir sous la frame i, bord px vides autour d'elle."""
    comme, dx = MEMES.get((rangee, i), (i, 0))
    (gx, gy), (x, y) = COUPES[rangee, comme][1], bout(trainee)
    return gx + bord + dx + JOINT - x, gy + bord + y - TRAINEE
