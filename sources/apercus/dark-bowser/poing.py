# Le coup de poing du Bowser classique, la planche 11, aux couleurs de Dark Bowser, la planche 9 (T-0073 : 07 dans les huit
# directions ; T-0072 : 06 vers la gauche, du bras droit). Pour apercus.py ; aucun pixel n'est choisi à la main.
# Beaucoup de frames des deux planches ont le même dessin, trait pour trait : debout, le coup de poing de dos, et, au-dessus
# des jambes, celui de Dark Bowser qui flotte (g10 à g12) et le coup du classique. Superposées (PAIRES), elles disent, pour
# chaque pixel du classique et ce qu'il a autour de lui, la couleur qu'il a chez Dark Bowser : un pixel d'une autre frame prend
# celle du voisinage le plus pareil ; trop loin de tous, celle de la table de recolorer.py. La crinière rouge s'en va, et la
# crête noire se pose, celle de la frame où le classique a la même crinière.
import json, os
from collections import Counter, defaultdict
import numpy as np
from PIL import Image, ImageDraw
import recolorer
from cases import HUIT
from pixels import cotes, decaler, des_couleurs, elargir, rvb, taches
from recolorer import BRAS, CONTOUR, FRONT, NEUF, NOIR, OMBRES, ONZE, POING, ROUGES, table

BORD = 40       # px vides autour de chaque frame, pour la crête et les décalages
# (rangée du classique, frame, rangée de Dark Bowser, frame, en miroir) ; les premières, entières, se calent par leur forme.
# Debout, de h à b seulement : les deux planches dessinent la gauche en miroir exact de la droite, et chaque paire vaut en miroir
ENTIERES = [("b001_09", k, "g23", k, False) for k in range(1, 6)] + [(b, i, a, i, False) for a, b, n in POING for i in range(1, n + 1)]
FLOTTANTES = [("b016_27", 1, "g12a", 1, False), ("b016_27", 2, "g12a", 2, False), ("b016_27", 3, "g12a", 3, False), ("b016_27", 4, "g12a", 4, False),
              ("b016_27", 5, "g12b", 1, False), ("b016_27", 7, "g12b", 4, False), ("b016_27", 8, "g12c", 2, False), ("b016_27", 9, "g12c", 3, False),
              ("b016_43", 1, "g12c", 3, False), ("b016_03", 10, "g12c", 4, False), ("b016_11", 1, "g12c", 5, False), ("b016_11", 3, "g12c", 7, False),
              ("b016_11", 9, "g12c", 13, False), ("b016_11", 10, "g12c", 14, False), ("b016_29", 1, "g10a", 1, True), ("b016_29", 2, "g10a", 2, True),
              ("b016_29", 3, "g10a", 3, True), ("b016_29", 7, "g11", 2, True), ("b016_29", 8, "g11", 3, True), ("b016_13", 2, "g11", 5, True),
              ("b016_13", 7, "g11", 9, True), ("b016_45", 2, "g11", 10, True), ("b016_13", 9, "g11", 11, True)]
# Le haut du visage, en pixels depuis le coin du sprite de Dark Bowser : la crête, les sourcils et les yeux, et de trois quarts les cornes. Où
# le classique penche la tête comme aucune frame de Dark Bowser, il se pose entier, à la place du sien
HAUTS = {("g23", 4): [(32, 14), (33, 6), (35, 5), (38, 0), (41, 0), (43, 6), (45, 12), (46, 15), (48, 11), (51, 11), (52, 16), (52, 27), (47, 27), (45, 28), (40, 29), (38, 27), (36, 26), (34, 25), (32, 24), (30, 23), (29, 18), (31, 15)],
         ("g11", 2): [(19, 6), (20, 0), (23, 1), (27, 3), (29, 5), (29, 16), (30, 21), (29, 26), (26, 29), (23, 29), (22, 27), (18, 27), (15, 25), (15, 21), (18, 20), (18, 13)]}
PAREILLE = 0.75   # la part de la crinière et de son tour qui se redit, au moins, pour que la tête soit celle de la paire
PRESQUE = 0.9
DE_FACE = 40      # pixels du front vert, au moins, quand on voit le visage
DE_DOS = 20       # et au plus, quand on ne le voit pas
CORNES = [((156, 98, 16), (139, 106, 82)), ((115, 65, 0), (106, 82, 65))]   # l'ombre des cornes et des piques : la même que celle de la peau chez le classique
JAMBES = 27     # px au-dessus des pieds du classique : là où Dark Bowser qui flotte n'a que de la brume, rien ne s'apprend
POIDS = np.array([[1, 1, 1, 1, 1], [1, 2, 3, 2, 1], [1, 3, 0, 3, 1], [1, 2, 3, 2, 1], [1, 1, 1, 1, 1]], np.uint8).ravel()   # du voisinage
SUR = 0.7       # la part du voisinage qui se redit d'une planche à l'autre, au moins, pour apprendre d'un pixel
LOIN = 9        # la différence de deux voisinages, au plus, pour croire le plus pareil
CRINIERE = 12   # px autour de la crinière où la crête et le haut du visage se prennent à la paire
SOMBRES = [(41, 41, 41), (32, 32, 32), (49, 49, 49), (74, 74, 74)]   # la crête
TROU = 8        # pixels
MUSEAU = [(246, 230, 172), (230, 189, 106)]
OEIL = [(255, 0, 0), (197, 0, 0), (148, 0, 0)]
PUPILLE = 8     # pixels du blanc d'un œil, au plus
BLANCS = [(255, 255, 255), (230, 230, 230), (205, 213, 213)]
BLEUS = [(24, 49, 82), (41, 65, 115), (49, 82, 156)]   # l'ombre de sa peau, du plus sombre au plus clair
PIEDS = 20      # px au-dessus des pieds, où
NUIT = 12       # pixels du plus sombre d'un seul tenant, au plus, sur les jambes de Dark Bowser debout, en marche et dans son coup de dos (g23, g24)
POINT = 3       # pixels
ENTOUR = 4      # px autour d'une tache trop sombre où l'ombre d'à côté s'éclaircit avec elle
AUTOUR = [(i, j) for i in range(-2, 3) for j in range(-2, 3)]
# Le visage du classique, du plus clair au plus sombre, et les couleurs que Dark Bowser y a au même endroit, la plus vue d'abord. Son brun ombre
# aussi la peau, bleue chez Dark Bowser : pris pour elle, il semait des pixels bleus sur la joue et la mâchoire, jamais aux mêmes places d'une image
# à l'autre (« quelques pixels parasites se glissent pendant l'animation au niveau de la mâchoire/visage », D-0159)
VISAGE = {(246, 230, 172): [(205, 189, 172)], (230, 189, 106): [(180, 156, 139)], (205, 148, 57): [(164, 131, 106)], (156, 98, 16): [(139, 106, 82), (106, 82, 65)],
          (115, 65, 0): [(106, 82, 65), (90, 65, 57), *SOMBRES], (65, 32, 0): [(49, 32, 24)]}
CLAIRS = 40     # pixels de la plus claire, au moins : le museau, et non une corne ni le ventre
LEVRE = 12      # pixels, au plus, d'un bout de visage que la gueule ou un bras sépare du reste
PRES = 3        # px autour du visage où un trait, ou l'intérieur de la gueule, n'est ni bleu ni beige
BEIGES = [(205, 189, 172), (180, 156, 139), (164, 131, 106), (139, 106, 82), (106, 82, 65), (90, 65, 57)]
MEMBRE = 10     # pixels de la peau, au moins : un bras ou un flanc, où rien n'est beige


def lire(dossier, nom, i):
    im = np.array(Image.open(os.path.join(dossier, nom, f"{i}.png")).convert("RGBA"))
    im[im[..., 3] == 0] = 0
    return np.pad(im, ((BORD, BORD), (BORD, BORD), (0, 0)))


def attendues(paires):
    """Par couleur du classique, les couleurs que Dark Bowser a au même endroit, la plus vue d'abord."""
    votes = defaultdict(Counter)
    for a, b in paires:
        m = (a[..., 3] > 0) & (b[..., 3] > 0)
        for c, q in zip(map(tuple, b[m][:, :3].tolist()), map(tuple, a[m][:, :3].tolist())):
            votes[c][q] += 1
    return {c: [q for q, _ in v.most_common()] for c, v in votes.items()}


def redit(a, b, couleurs, n):
    """Où un pixel de b a, dans a, l'une des n couleurs attendues."""
    nombre = lambda c: (c[0] << 16) + (c[1] << 8) + c[2]
    permis = [(nombre(c) << 24) + nombre(q) for c, qs in couleurs.items() for q in qs[:n]]
    return (a[..., 3] > 0) & (b[..., 3] > 0) & np.isin((rvb(b).astype(np.int64) << 24) + rvb(a), permis)


def accorder(a, b, couleurs, portee=9):
    """b posée sur a, là où le plus de ses pixels tombent sur une couleur attendue."""
    a, b = recolorer.meme_toile(a, b)
    familles = [(des_couleurs(a, couleurs.get(c, [])[:3] or [(1, 1, 1)]), np.nonzero(des_couleurs(b, [c])))
                for c in {tuple(c) for c in b[b[..., 3] > 0][:, :3].tolist()}]
    dx, dy = max(((dx, dy) for dy in range(-portee, portee + 1) for dx in range(-portee, portee + 1)),
                 key=lambda d: sum(int(m[ys + d[1], xs + d[0]].sum()) for m, (ys, xs) in familles))
    return a, decaler(b, dx, dy)


def boite(m):
    """Le masque m et ses 24 voisins, comptés."""
    return sum(decaler(m.astype(int), j, i) for i, j in AUTOUR)


class Peintre:
    """Les frames du classique aux couleurs de Dark Bowser, une fois les paires apprises."""

    def __init__(self):
        self.paires = [recolorer.paire(lire(NEUF, a, j), lire(ONZE, b, i)) for b, i, a, j, _ in ENTIERES]   # (Dark Bowser, le classique posé dessus)
        self.hauts = [haut(p[0], *e[2:]) for p, e in zip(self.paires, ENTIERES)]
        couleurs = attendues(self.paires)
        for b, i, a, j, miroir in FLOTTANTES:
            neuf = lire(NEUF, a, j)
            neuf, onze = accorder(neuf[:, ::-1] if miroir else neuf, lire(ONZE, b, i), couleurs)
            self.hauts.append(haut(neuf, a, j, miroir))
            neuf[np.nonzero(onze[..., 3].any(1))[0].max() - JAMBES:] = 0
            self.paires.append((neuf, onze))
        self.couleurs = attendues(self.paires)
        self.votes = table(self.paires)
        self.paires += [(a[:, ::-1], b[:, ::-1]) for a, b in self.paires]
        self.hauts += [h if h is None else h[:, ::-1] for h in self.hauts]
        self.apprendre()
        self.crinieres = [criniere(b) for _, b in self.paires]
        self.faites = {}

    def apprendre(self):
        """Tous les voisinages des paires, 5 px sur 5, par couleur du milieu, avec la couleur que Dark Bowser y a."""
        self.numeros = {c: n + 1 for n, c in enumerate(sorted({tuple(c) for _, b in self.paires for c in b[b[..., 3] > 0][:, :3].tolist()}))}
        vus = []
        for a, b in self.paires:
            bon = redit(a, b, self.couleurs, 4)
            sur = bon & (boite(bon) >= SUR * np.maximum(1, boite(b[..., 3] > 0)))
            vus.append(np.concatenate([self.voisinages(b, sur), a[sur][:, :3]], 1))
        vus, nombre = np.unique(np.concatenate(vus), axis=0, return_counts=True)
        # par couleur du milieu, ce que coûte, à chaque place du voisinage, chaque couleur qui n'y est pas
        self.connus = {int(c): ((vus[k, :25].T[:, None] != np.arange(len(self.numeros) + 1)[:, None]) * POIDS[:, None, None],
                                [tuple(q) for q in vus[k, 25:].tolist()], nombre[k]) for c in np.unique(vus[:, 12]) for k in [vus[:, 12] == c]}
        self.retenus = {}

    def voisinages(self, im, m):
        codes = np.array([(r << 16) + (v << 8) + b for r, v, b in self.numeros])   # triés, comme les numéros
        k = np.searchsorted(codes, rvb(im)).clip(0, len(codes) - 1)
        n = np.where((im[..., 3] > 0) & (codes[k] == rvb(im)), k + 1, 0).astype(np.uint8)
        ys, xs = np.nonzero(m)
        return np.stack([n[ys + i, xs + j] for i, j in AUTOUR], 1)

    def couleur(self, voisinage):
        """La couleur du voisinage appris le plus pareil, et leur différence."""
        cle = voisinage.tobytes()
        if cle not in self.retenus:
            couts, couleurs, nombre = self.connus[int(voisinage[12])]
            ecarts = couts[np.arange(25), voisinage].sum(0, dtype=np.uint8)
            votes = Counter()
            for k in np.nonzero(ecarts == ecarts.min())[0]:
                votes[couleurs[k]] += int(nombre[k])
            self.retenus[cle] = votes.most_common(1)[0][0], int(ecarts.min())
        return self.retenus[cle]

    def recolorer(self, im):
        """Chaque pixel de im à la couleur du voisinage le plus pareil, ou à celle de la table."""
        plein = im[..., 3] > 0
        sortie, sur = recolorer.recolorer(im, self.votes), np.zeros_like(plein)
        for y, x, v in zip(*np.nonzero(plein), self.voisinages(im, plein)):
            if int(v[12]) in self.connus:
                c, ecart = self.couleur(v)
                if ecart <= LOIN:
                    sortie[y, x, :3] = c
                sur[y, x] = ecart == 0
        return rougir(im, lisser(im, sortie, sur))

    def coiffer(self, im, sortie):
        """La crête noire à la place de la crinière rouge : celle de la paire dont le classique a la même."""
        crin = criniere(im)
        if not crin.any():
            return sortie
        note, (dx, dy), n = self.meme_criniere(im, crin)
        visage = des_couleurs(im, FRONT).sum() > DE_FACE
        if note < PAREILLE and visage:
            # presque aussi pareille, une paire dont le haut du visage est relevé vaut mieux
            relevee = self.meme_criniere(im, crin, relevees=True)
            if relevee[0] > PRESQUE * note:
                note, (dx, dy), n = relevee
        sortie, contour = sortie.copy(), des_couleurs(im, CONTOUR)
        reste = (im[..., 3] > 0) & ~contour & ~crin
        ancienne = crin | (contour & elargir(crin, 2) & ~elargir(reste, 1))
        vide = im[..., 3] == 0
        if note < PAREILLE and self.hauts[n] is not None:
            dx, dy = self.memes_yeux(im, n, dx, dy)
        a, b = (poser(t, dx, dy, im.shape) for t in self.paires[n])
        rouge = criniere(b)
        # la crête : ce que Dark Bowser a de sombre où le classique n'a rien, ou sa crinière
        crete = (a[..., 3] > 0) & des_couleurs(a, SOMBRES) & elargir(rouge, CRINIERE + 2) & ((b[..., 3] == 0) | elargir(rouge, 2) & des_couleurs(b, CONTOUR + ROUGES))
        crete = sum((masque(t, crete) for t in taches(crete) if len(t) > CRINIERE and (masque(t, crete) & elargir(rouge, 1)).any()), np.zeros_like(crete)) > 0
        pose = crete & (vide | ancienne)
        if note >= PAREILLE:
            # où l'image et la paire ont le même dessin, tout le tour de la crinière est celui de Dark Bowser, au pixel près
            pareil, x = np.all(im == b, -1), np.nonzero(crin.any(0))[0]
            tour = elargir(crin, 4)
            tour[:np.nonzero(crin.any(1))[0].max() + 1, x.min() - CRINIERE:x.max() + CRINIERE + 1] = True
            pose |= pareil & (boite(pareil) >= 20) & tour & (crin | (a[..., 3] > 0) & ~vide) & ~des_couleurs(im, MUSEAU)
            sortie[ancienne] = a[ancienne]
        else:
            # à la place de la crinière, hors de la crête, le vide où l'on voit le ciel, et sinon le noir du trait
            corps = (im[..., 3] > 0) & ~ancienne
            ciel = np.cumsum(corps, 0) == 0
            sortie[ancienne & ciel] = 0
            sortie[ancienne & ~ciel] = (*NOIR, 255)
            if self.hauts[n] is not None:
                pose |= poser(np.where(self.hauts[n][..., None], self.paires[n][0], 0), dx, dy, im.shape)[..., 3] > 0
        for c, q in CORNES:
            corne = elargir(crin, 5) & des_couleurs(im, [c]) & ~elargir(des_couleurs(im, BRAS), 2)
            sortie[corne & (sortie[..., 2] > sortie[..., 0]), :3] = q
        # le trait qui bordait la crinière contre autre chose reste, noir
        trait = contour & elargir(crin, 2) & ~ancienne
        sortie[trait & (~des_couleurs(sortie, SOMBRES) | (sum(cotes(sortie[..., 3] == 0)) == 0))] = (*NOIR, 255)
        sortie[pose] = a[pose]
        if des_couleurs(im, FRONT).sum() <= DE_DOS:   # un bout de sourcil derrière la corne, et non un œil
            sortie[des_couleurs(sortie, OEIL)] = (*NOIR, 255)
        return nettoyer(sortie, elargir(crin, 4) | pose, pose)

    def meme_criniere(self, im, crin, portee=7, relevees=False):
        """La paire qui redit le mieux la crinière et ce qui l'entoure : la part qu'elle en redit, son déplacement, son numéro."""
        ys, xs = np.nonzero(elargir(crin, 2))
        c, milieu, mieux = chiffrer(im)[ys, xs], np.argwhere(crin).mean(0), (-1,)
        pas = np.stack(np.mgrid[-portee:portee + 1, -portee:portee + 1], -1).reshape(-1, 2)
        for n, (rouge, (_, b)) in enumerate(zip(self.crinieres, self.paires)):
            if rouge.any() and not (relevees and self.hauts[n] is None):
                t, (my, mx) = np.pad(chiffrer(b), BORD), np.rint(np.argwhere(rouge).mean(0) - milieu).astype(int)
                dy, dx = my + pas[:, :1], mx + pas[:, 1:]   # tous les déplacements à la fois
                notes = (t[(ys + dy + BORD).clip(0, t.shape[0] - 1), (xs + dx + BORD).clip(0, t.shape[1] - 1)] == c).sum(1)
                k = int(notes.argmax())
                if notes[k] > mieux[0]:
                    mieux = int(notes[k]), (-int(dx[k, 0]), -int(dy[k, 0])), n
        return (mieux[0] / len(ys), *mieux[1:])

    def memes_yeux(self, im, n, dx, dy, portee=3):
        """Le déplacement, autour de (dx, dy), qui pose le mieux les yeux, le front et les cornes du classique de la paire n sur ceux de l'image."""
        b = self.paires[n][1]
        ys, xs = np.nonzero(self.hauts[n] & (b[..., 3] > 0) & ~self.crinieres[n] & ~des_couleurs(b, CONTOUR))
        t, c = chiffrer(im), chiffrer(b)[ys, xs]
        return max(((dx + i, dy + j) for j in range(-portee, portee + 1) for i in range(-portee, portee + 1)),
                   key=lambda d: (int((t[ys + d[1], xs + d[0]] == c).sum()), -abs(d[0] - dx) - abs(d[1] - dy)))

    def frame(self, rangee, i):
        """La frame i d'une rangée du coup de poing du classique, aux couleurs de Dark Bowser : BORD px autour d'elle."""
        if (rangee, i) not in self.faites:
            im = lire(ONZE, rangee, i)
            self.faites[rangee, i] = eclaircir(im, self.coiffer(im, demasquer(im, self.recolorer(im), de_trois_quarts(rangee))))
        return self.faites[rangee, i]


def masque(tache, m):
    s = np.zeros_like(m)
    s[tuple(np.array(tache).T)] = True
    return s


def chiffrer(im):
    """Chaque pixel en un nombre."""
    return im.astype(int) @ (1, 1 << 8, 1 << 16, 1 << 24)


def haut(a, nom, k, miroir):
    """Le masque du haut du visage (HAUTS) de la frame k de la rangée nom, sur sa toile a ; None si son contour n'est pas relevé."""
    if (nom, k) not in HAUTS:
        return None
    ys, xs = np.nonzero((a[:, ::-1] if miroir else a)[..., 3])
    dessin = Image.new("L", (a.shape[1], a.shape[0]), 0)
    ImageDraw.Draw(dessin).polygon([(x + int(xs.min()), y + int(ys.min())) for x, y in HAUTS[nom, k]], fill=255, outline=255)
    m = np.asarray(dessin) > 0
    return m[:, ::-1] if miroir else m


def criniere(im):
    """La crinière rouge, sans la langue ni les sourcils, d'autres taches de rouge."""
    rouge = des_couleurs(im, ROUGES)
    grandes = taches(rouge)
    if not grandes:
        return rouge
    crin = masque(grandes[0], rouge)
    for t in grandes[1:]:
        m = masque(t, rouge)
        if (m & elargir(crin, 2)).any():
            crin |= m
    return crin


def poser(t, dx, dy, taille):
    """t déplacée de (dx, dy), sur une toile de cette taille."""
    sortie = np.zeros(taille, t.dtype)
    ys, xs = np.nonzero(t[..., 3])
    y, x = ys + dy, xs + dx
    k = (y >= 0) & (y < taille[0]) & (x >= 0) & (x < taille[1])
    sortie[y[k], x[k]] = t[ys[k], xs[k]]
    return sortie


def lisser(im, sortie, sur, tours=3):
    """Un pixel seul de sa couleur, parmi ceux qui ont autour de lui la même que lui chez le classique, prend la leur."""
    for _ in range(tours):
        suite = sortie.copy()
        for y, x in zip(*np.nonzero((im[..., 3] > 0) & ~sur)):
            meme = np.all(im[y - 1:y + 2, x - 1:x + 2] == im[y, x], -1)
            meme[1, 1] = False
            voisins = Counter(map(tuple, sortie[y - 1:y + 2, x - 1:x + 2][meme][:, :3].tolist()))
            if voisins and tuple(sortie[y, x, :3].tolist()) not in voisins:
                c, n = voisins.most_common(1)[0]
                if n > 1:
                    suite[y, x, :3] = c
        if (suite == sortie).all():
            break
        sortie = suite
    return sortie


def rougir(im, sortie):
    """Les yeux : le blanc du classique, entre son front vert et son sourcil rouge, est rouge chez Dark Bowser."""
    haut = elargir(des_couleurs(im, FRONT), 2) & elargir(des_couleurs(im, ROUGES), 2)
    blancs = des_couleurs(im, BLANCS)
    petits = sum((masque(t, blancs) for t in taches(blancs) if len(t) <= PUPILLE), np.zeros_like(blancs)) > 0   # et non le rebord de la carapace
    oeil = petits & haut & ~des_couleurs(sortie, OEIL)
    sortie = sortie.copy()
    sortie[oeil, :3] = OEIL[0]
    return sortie


def visage(im):
    """Le visage du classique, museau, joue et mâchoire : la tache de ses couleurs qui touche le front vert, et les petits bouts tout près."""
    tons, clairs = des_couleurs(im, list(VISAGE)), des_couleurs(im, list(VISAGE)[:1])
    front, morceaux = elargir(des_couleurs(im, FRONT), 1), [masque(t, tons) for t in taches(tons, coins=False)]
    face = sum((m for m in morceaux if (m & clairs).sum() >= CLAIRS and (m & front).any()), np.zeros_like(tons)) > 0
    peau, clair = elargir(des_couleurs(im, BRAS), 1), des_couleurs(im, list(VISAGE)[:3])
    return face | (sum((m for m in morceaux if m.sum() <= LEVRE and (m & clair).any() and not (m & ~elargir(face, PRES)).any() and not (m & peau).any()), np.zeros_like(tons)) > 0)


def de_trois_quarts(rangee):
    """Si une rangée du classique, huit directions qui se suivent dans l'ordre de HUIT, le montre de trois quarts face."""
    return HUIT[(int(rangee.split("_")[1]) - 1) % 8] in ("bd", "bg")


def demasquer(im, sortie, net):
    """Le visage n'a que ses couleurs (VISAGE), et son trait que du noir ; et un bras ou un flanc, loin du visage et du ventre, rien de beige. Sans net,
    de face et de profil, où la planche 9 a elle-même ombré la joue, une nuance de beige pour une autre reste : seul s'en va ce qui n'en est pas, et ne touche pas un bras."""
    sortie, face = sortie.copy(), visage(im)
    face &= net | ~elargir(des_couleurs(im, BRAS), 2)
    for c, permises in VISAGE.items():
        permises = permises if net else permises + BEIGES + SOMBRES + [(49, 32, 24)]
        sortie[face & des_couleurs(im, [c]) & ~des_couleurs(sortie, permises), :3] = permises[0]
    autour = elargir(face, PRES) & ~face
    bleus_ou_beiges = des_couleurs(sortie, BLEUS + BEIGES + [(65, 98, 189), (98, 123, 197)])
    sortie[autour & bleus_ou_beiges & des_couleurs(im, CONTOUR[:1]), :3] = NOIR
    sortie[autour & bleus_ou_beiges & des_couleurs(im, CONTOUR[1:]), :3] = CONTOUR[1]
    langue = autour & des_couleurs(im, ROUGES[2:]) & ~elargir(criniere(im), 1)
    sortie[langue & ~des_couleurs(sortie, SOMBRES), :3] = NOIR
    beige = elargir(des_couleurs(im, list(VISAGE)[:3]), 2) | face
    pleins = (im[..., 3] > 0) & ~des_couleurs(im, CONTOUR)
    for t in taches(pleins & des_couleurs(sortie, BEIGES) & des_couleurs(im, OMBRES) & ~beige, coins=False):
        m = masque(t, pleins)
        if (elargir(m, ENTOUR) & des_couleurs(im, BRAS)).sum() >= MEMBRE:
            sortie[m & des_couleurs(im, OMBRES[:1]), :3] = BLEUS[1]
            sortie[m & des_couleurs(im, OMBRES[1:]), :3] = BLEUS[0]
    return sortie


def eclaircir(im, sortie):
    """Les jambes et la queue : la jambe du fond, que le classique ombre d'un brun de plus en plus sombre, passait du bleu clair au bleu
    nuit et revenait en quatre images du coup (« effet bizarre au niveau des jambes », D-0154). Une tache de bleu nuit plus grande que
    Dark Bowser n'en a jamais (NUIT) prend le bleu au-dessus, et l'ombre qui la borde aussi, dans le même membre. Et un point beige de cette
    ombre, que le ventre a aussi chez le classique, est bleu."""
    sortie = sortie.copy()
    pieds = int(np.nonzero(im[..., 3].any(1))[0].max())
    bas = np.arange(len(sortie))[:, None] >= pieds - JAMBES
    beiges = bas & (sortie[..., 3] > 0) & (sortie[..., 0] > sortie[..., 2]) & ~des_couleurs(sortie, SOMBRES)
    for tache in taches(beiges, coins=False):
        ys, xs = np.array(tache).T
        if len(tache) <= POINT and des_couleurs(im, OMBRES)[ys, xs].all():
            sortie[ys, xs, :3] = BLEUS[1]
    membres = (sortie[..., 3] > 0) & ~des_couleurs(sortie, SOMBRES)
    for tache in taches(des_couleurs(sortie, BLEUS[:1]) & bas, coins=False):
        if sum(y >= pieds - PIEDS for y, _ in tache) > NUIT:
            nuit = masque(tache, membres)
            sortie[recolorer.tenant(elargir(nuit, ENTOUR) & membres, nuit) & des_couleurs(sortie, BLEUS[1:2]) & bas, :3] = BLEUS[2]
            sortie[nuit, :3] = BLEUS[1]
    return sortie


def nettoyer(sortie, zone, garde):
    """Autour de la crête : ni un bout de trait qui ne tient à rien, ni un trou de TROU pixels ou moins."""
    sortie = sortie.copy()
    plein = sortie[..., 3] > 0
    for t in taches(plein, coins=False)[1:]:
        m = masque(t, plein)
        if (m & zone).any():
            sortie[m] = 0
    while (seul := (sortie[..., 3] > 0) & zone & ~garde & (sum(cotes(sortie[..., 3] > 0)) <= 1)).any():
        sortie[seul] = 0
    vide = sortie[..., 3] == 0
    for t in taches(vide & elargir(zone, 2), coins=False):
        m = masque(t, vide)
        if len(t) <= TROU and not (elargir(m, 1) & vide & ~m & (sum(cotes(m)) > 0)).any():
            sortie[m] = (*NOIR, 255)
    return sortie


# Le coup de poing du classique, extrait de la planche 11 et validé (D-0149) : ses poses, leur place et leur rythme (animations.js).
VALIDE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../assets/bowser/animations.json")))["animations"]["coup_de_poing"]["series"]


def R16(direction):
    """Les trois rangées du coup sur place : armer, frapper et tenir, revenir."""
    k = HUIT.index(direction)
    return [f"b016_{n + k}" for n in (25, 33, 41)]


def frames(serie):
    """Les frames du classique que joue une série de l'animation validée, (rangée, frame), pose par pose."""
    facon, direction = serie.rsplit("_", 1)
    k = HUIT.index(direction)
    toutes = lambda nom: [(nom, i) for i in range(1, len(os.listdir(os.path.join(ONZE, nom))) + 1)]
    debout = ("b001_09", k + 1)
    if facon == "glisse":
        coup = toutes(f"b016_{k + 1:02d}") + toutes(f"b016_{k + 9:02d}")
    else:
        arme, frappe, revient = R16(direction)
        coup = toutes(arme) + [(frappe, 1)] + [(frappe, 2)] * 5 + toutes(revient)
    suite = [debout] * 4 + coup + [debout]
    assert len(suite) == len(VALIDE[serie]["poses"]), f"{serie} : {len(suite)} frames, {len(VALIDE[serie]['poses'])} poses"
    return suite


def coin(im):
    """Le coin de ce qu'une image a de plein : (x, y)."""
    ys, xs = np.nonzero(im[..., 3])
    return int(xs.min()), int(ys.min())


def places(serie):
    """La place de chaque frame du coup, le point au sol en (0, 0) : le coin de la frame, et non de son sprite, où l'animation validée le met."""
    sortie = {}
    for (nom, i), (_, x, y, *_) in zip(frames(serie), VALIDE[serie]["poses"]):
        cx, cy = coin(lire(ONZE, nom, i))
        sortie[nom, i] = x - cx + BORD, y - cy + BORD
    return sortie


# Le coup du classique dure de 20 à 24 images selon la direction : il arme en 5 à 7, et ses poings ne partaient ni ne rentraient ensemble
# (« les poings ne sont pas synchronisés », D-0151). Ici, combien d'images de 40 ms dure chaque frame de l'armement, de la frappe et du
# retour : l'élan part 14 images après la pose debout, le poing est tendu 3 plus tard, il rentre après 15, et la pose debout revient 6
# après. Une direction qui arme en moins de frames tient plus longtemps le poing armé ; en bg et g, où la première frame du retour l'a déjà
# rentré, il reste tendu d'autant.
TEMPS = {"h": ([2] * 7 + [3], [3, 10], [2, 2, 1, 2, 1]), "hd": ([2] * 7 + [3], [3, 10], [2, 3, 3]), "d": ([2] * 7 + [3, 2], [1, 10], [2, 3, 3]),
         "bd": ([2] * 5 + [4, 3, 2], [1, 10], [2, 2, 2, 2]), "b": ([2] * 4 + [4, 2, 3, 2], [1, 10], [2, 3, 3]),
         "bg": ([2, 2, 2, 4, 4, 3, 2], [1, 12], [2, 2, 2]), "g": ([2, 2, 3, 3, 4, 3], [3, 12], [2, 2, 2]), "hg": ([2] * 7 + [3, 2], [1, 10], [2, 3, 3])}
DEBOUT = 8      # images de 40 ms : la pose debout, avant


def accorder_les_temps(poses, direction):
    """Les poses du coup sur place, une par image de 80 ms (jouer), rejouées aux instants communs (TEMPS), une par image de 40 ms."""
    arme, frappe, revient = TEMPS[direction]
    n = 4 + len(arme)   # la pose debout y est quatre fois, et le poing tendu cinq
    assert len(poses) == n + 6 + len(revient) + 1, f"{direction} : {len(poses)} poses"
    uniques = poses[3:n + 2] + poses[n + 6:-1]
    return [p for p, t in zip(uniques, [DEBOUT, *arme, *frappe, *revient]) for _ in range(t)] + poses[-1:]


def jouer(peintre, serie):
    """Les images de Dark Bowser, pose par pose, et leur place, celle du classique (D-0155). Debout, et dans le coup de dos, ce sont les
    frames de la planche 9, que leurs paires posent sur les siennes."""
    ou, suite = places(serie), []
    siennes = {(nom, i): n for n, (nom, i, *_) in enumerate(ENTIERES)}
    for nom, i in frames(serie):
        x, y = ou[nom, i]
        # debout, au-delà de b, le miroir de l'autre côté
        miroir = nom == "b001_09" and i > 5
        n = siennes.get((nom, 10 - i if miroir else i))
        if n is not None:
            a, b = (t[:, ::-1] if miroir else t for t in peintre.paires[n])
            (cx, cy), (bx, by) = coin(lire(ONZE, nom, i)), coin(b)
            suite.append((a, (x - BORD + cx - bx, y - BORD + cy - by)))
        else:
            suite.append((peintre.frame(nom, i), (x - BORD, y - BORD)))
    return suite
