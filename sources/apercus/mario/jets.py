# La lance d'eau de Mario (T-0117), à côté de l'aperçu 31, dont elle garde Mario, ses gestes et son ventre qui se vide : seule l'eau change. C'est le jet de la planche en long, un trait
# qui s'évase et finit en étoile, sans la goutte de l'aperçu 32, aux seules teintes de l'eau de la planche. L'humain l'a gardée seule, sur neuf (D-0200).
# Le jet se calcule à chaque instant, il n'est pas une suite d'images, comme le feu (ADR-0010) : l'eau file, sa pointe avance, puis sa queue quitte la bouche.
# Le jeu la calcule par jets.js, à la racine, avec les mêmes nombres : tests/jets.test.js le compare à l'aperçu. Un nombre changé ici se change là-bas.
import math
import numpy as np

BLANC, PALE, CYAN, BLEU = (255, 255, 255), (180, 255, 255), (98, 246, 255), (82, 197, 255)
AXES = {"d": 0, "bd": 45, "b": 90, "bg": 135, "g": 180, "hg": 225, "h": 270, "hd": 315}   # degrés, l'axe y vers le bas, comme dans flammes.js
BOUCHE = {"d": (12, -19), "bd": (8, -18), "b": (0, -16), "hd": (10, -21), "h": (0, -26)}   # px depuis le point au sol de Mario
BOUCHE |= {g: (-BOUCHE[d][0], BOUCHE[d][1]) for d, g in (("d", "g"), ("bd", "bg"), ("hd", "hg"))}
DERRIERE = ("h", "hd", "hg")   # l'eau passe derrière lui
VITESSE, PORTEE = 280, 98   # px par seconde ; px de la bouche au bout
LARGES = (1.5, 7.5)         # px : la moitié de la largeur du jet, à la bouche et au bout
ETOILE, BORD = 17, 31       # px : le rayon du bout ; ce que l'eau prend autour de son axe
CADENCE = 22                # boules par seconde : les bosses du jet


def hasard(graine, n):
    """Quatre nombres au hasard d'une graine, de 0 à 1, pour la n-ième boule : toujours les mêmes, d'une image à l'autre."""
    return np.random.default_rng([graine, n]).random(4)


def repere(t, ou, direction, a):
    """Pour chaque pixel de t : à combien de px de la bouche il est, le long du jet d'angle a, puis en travers, positif du côté bas de l'image."""
    ys, xs = np.mgrid[:t.shape[0], :t.shape[1]]
    dx, dy = xs - ou[0] - BOUCHE[direction][0], ys - ou[1] - BOUCHE[direction][1]
    cote = -1 if math.cos(a) < -0.01 else 1
    return dx * math.cos(a) + dy * math.sin(a), cote * (dy * math.cos(a) - dx * math.sin(a))


def large(s):
    """La moitié de la largeur du jet à s px de la bouche."""
    return LARGES[0] + (LARGES[1] - LARGES[0]) * np.clip(s / PORTEE, 0, 1) ** 0.8


def boules(temps, duree, loin, graine):
    """Les boules en vol à temps ms de la première : (à combien de px de la bouche, son hasard)."""
    pas = 1000 / CADENCE
    for n in range(max(0, math.floor(temps / pas - loin / VITESSE * CADENCE) + 1), math.floor(min(temps, duree - 1) / pas) + 1):
        yield (temps - n * pas) * VITESSE / 1000, hasard(graine, n)


def peindre(t, dedans, couches):
    """Des bords vers le dedans : [(à partir de combien de px, la couleur), …]."""
    for seuil, couleur in couches:
        t[(dedans > 0) & (dedans > seuil)] = (*couleur, 255)


def lance(t, s, p, temps, duree, loin, graine):
    """Un filet continu, bosselé par ses boules, une étoile d'eau à son bout, bordé d'écume."""
    queue, pointe = max(0, (temps - duree) * VITESSE / 1000), min(loin, temps * VITESSE / 1000)
    if queue >= loin:
        return
    onde = 1 + 0.16 * np.sin((s - temps * VITESSE / 1000) / 5.5 + graine)
    dedans = np.minimum(large(s) * onde - np.hypot(np.minimum(s - queue, 0), p), pointe - s)
    for vole, h in boules(temps, duree, loin, graine):
        rayon = float(large(vole)) * (0.85 + 0.45 * h[1])
        dedans = np.maximum(dedans, rayon - np.hypot(s - vole, p - (h[0] - 0.5) * float(large(vole))))
    # l'étoile : ses pointes changent toutes les 80 ms, comme les trois images du jet de la planche
    h = hasard(graine + 1000, int(temps // 80))
    part = min(1, pointe / PORTEE + 0.25) * min(1, (loin - queue) / 40)
    angle, loin_du_bout = np.arctan2(p, s - pointe), np.hypot(s - pointe, p)
    pointes = 0.13 * np.cos(11 * angle + 6.3 * h[0]) + 0.09 * np.cos(4 * angle + 6.3 * h[1])
    dedans = np.maximum(dedans, ETOILE * part * (0.85 + 0.2 * h[2] + pointes) - loin_du_bout)
    ecume = np.clip((s / loin - 0.2) / 0.5, 0, 1)   # près de la bouche, comme sur la planche, ni blanc ni pâle ; plus loin, l'écume vient au bord
    peindre(t, dedans, ((0, BLANC), (1.7 * ecume, PALE), (3 * ecume, CYAN), (2 + 3.6 * ecume, BLEU)))
    for k in range(4):   # quelques gouttes d'un ou deux pixels autour, comme sur la planche
        g = hasard(graine + 2000 + int(temps // 80), k)
        t[np.hypot(s - pointe - 24 * (g[0] - 0.4), p - 46 * (g[1] - 0.5)) < 1.1] = (*(CYAN if k % 2 else BLEU), 255)


def dessiner(t, ou, direction, temps, duree, graine, portee=None, angle=None):
    """Dessine le jet sur la toile t, à temps ms de son début, quand il sort duree ms ; ou : le point au sol de Mario. Vers quelque chose qu'il rencontre, il a sa portee, de la bouche
    à elle, et son angle en degrés, un peu à côté de sa direction."""
    if temps < 0:
        return
    loin, a = portee or PORTEE, math.radians(AXES[direction] if angle is None else angle)
    x0, y0 = ou[0] + BOUCHE[direction][0], ou[1] + BOUCHE[direction][1]
    # la part de t que l'eau peut toucher, une vue : le reste ne se calcule pas
    x1, y1, bord = x0 + math.cos(a) * loin, y0 + math.sin(a) * loin, BORD * max(1, loin / PORTEE)
    gauche, haut = max(0, int(min(x0, x1) - bord)), max(0, int(min(y0, y1) - bord))
    vue = t[haut:max(0, int(max(y0, y1) + bord)), gauche:max(0, int(max(x0, x1) + bord))]
    if vue.size:
        lance(vue, *repere(vue, (ou[0] - gauche, ou[1] - haut), direction, a), temps, duree, loin, graine)
