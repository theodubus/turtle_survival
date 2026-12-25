# La recette du souffle de feu des deux Bowser (T-0086, ADR-0010), écrite depuis variantes.py, dont tout vient : le jet nourri et le lance-flammes que l'humain
# a vus (D-0177) ; et le geyser qu'il a gardé (D-0180), le lance-flammes de Bowser qui sort du sol, avec son trou, dessiné ici (ADR-0011). À relancer si l'un d'eux change :
#   python3 sources/apercus/flammes/recette.py <effets> <frames9> <frames11> <sortie>      (les frames : voir ../dark-bowser-combat/flammes.py)
#   node outils/extraire-planche.js sources/planches/flammes.json assets --remplacer
# <sortie> reçoit deux fichiers, dont la copie de référence est dans sources/planches/ :
# - flammes-atelier.png, les boules sans leur liseré, recolorées, chacune une fois, puis le trou ;
# - flammes.json, la recette : le rectangle de chacun, d'où sort le feu, et le réglage de chaque souffle, puis du geyser, par leur nom.
import json, os
import numpy as np
from PIL import Image
import variantes as V

jeu = V.jeu
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
ECART = 2          # px entre deux boules de l'atelier
# Le point au sol de Dark Bowser qui aspire, dans l'aperçu 08 de la planche 9 : sa pose qui flotte, la deuxième, y est à cette place de la même dans 09
SOL_ASPIRE = (4, -68)
SOUFFLES = {
    "bowser_jet_nourri": ("bowser", V.JET, "09-bowser-huit-directions-jet-nourri", "Bowser : le jet nourri, du jaune à la braise"),
    "dark_bowser_jet_nourri": ("dark", V.JET, "12-dark-bowser-huit-directions-jet-nourri", "Dark Bowser : le jet nourri, du violet clair au bleu nuit"),
    "bowser_lance_flammes": ("bowser", V.LANCE, "11-bowser-huit-directions-lance-flammes", "Bowser : le lance-flammes, qui finit en fumée"),
    "dark_bowser_lance_flammes": ("dark", V.LANCE, "14-dark-bowser-huit-directions-lance-flammes", "Dark Bowser : le lance-flammes, qui finit en fumée"),
}
GEYSER = {"apercu": "20-geyser", "titre": "Le geyser de feu : il crache vers le haut, puis se tait", "souffle": "bowser_lance_flammes", "serie": "h", "feu": 750, "repos": 1500}
# Son trou, dans les pierres du sol du jeu (assets/ground.jpeg) : une margelle, son dessus et son épaisseur, fendue en pierres, et la braise au fond
PIERRE = {"trait": (74, 80, 42), "clair": (186, 192, 130), "dessus": (165, 172, 108), "ombre": (122, 129, 74), "fente": (98, 105, 58)}
FOND_DU_TROU = [(1.0, (38, 24, 18)), (0.78, (88, 22, 6)), (0.5, (176, 56, 8)), (0.24, (240, 128, 24))]   # la part du trou, et sa couleur
MARGELLE, OUVERTURE, EPAISSEUR = (20, 9), (13, 5), 4   # px : les demi-axes de l'une, de l'autre, et la hauteur de la pierre qu'on voit
FENTES = (10, 62, 118, 170, 215, 262, 318)              # degrés
PERSONNAGES = {"bowser": "bowser", "dark": "dark_bowser"}


def retourner(departs):
    """Les départs, et ceux de gauche, retournés autour du point au sol."""
    return {**departs, **{d[:-1] + "g": [-x, y] for d, (x, y) in departs.items() if d.endswith("d")}}


def ouvertures():
    """Quand Bowser a la gueule grande ouverte dans son souffle d'assets/bowser, par direction, en ms : du début à la fin, et la durée du tour, ses deux
    dernières poses, qui se répète quand il souffle plus longtemps. Ce sont les poses de jeu.SOUFFLE, que l'aperçu tient."""
    dossier = os.path.join(RACINE, "assets", "bowser")
    table = json.load(open(os.path.join(dossier, "animations.json")))
    feuille = Image.open(os.path.join(dossier, "images.png")).convert("RGBA")
    series = table["animations"]["souffle_de_feu"]["series"]
    sortie = {}
    for d, serie in series.items():
        if "miroir" in serie:
            continue
        tenues = [np.array(im) for im, _ in jeu.corps(("bowser", d))[slice(*jeu.SOUFFLE)]]
        ouverte, t = [], 0
        for image, _, _, ms, *retournee in serie["poses"]:
            x, y, l, h = table["images"][image]
            im = np.array(feuille.crop((x, y, x + l, y + h)).transpose(Image.FLIP_LEFT_RIGHT) if retournee else feuille.crop((x, y, x + l, y + h)))
            if any(im.shape == u.shape and np.array_equal(im[im[..., 3] > 0], u[u[..., 3] > 0]) for u in tenues):
                ouverte.append((t, ms))
            t += ms
        debut, fin = ouverte[0][0], sum(ouverte[-1])
        if sum(ms for _, ms in ouverte) != fin - debut:
            raise SystemExit(f"souffle_de_feu {d} : la gueule se referme pendant le souffle")
        sortie[d] = [debut, fin, sum(ms for _, ms in ouverte[-2:])]
    return {d: sortie[series[d].get("miroir", d)] for d in jeu.HUIT}


def boules():
    """Les boules des quatre souffles, chacune une fois : l'atelier, leurs rectangles, et, par (teinte, couleurs), le rang et le coin compté du milieu."""
    toutes = dict.fromkeys(e[1:] for qui, n, *_ in SOUFFLES.values() for e in V.melange(n, qui)["etapes"])
    rognees = []
    for cle in toutes:
        im = V.dessin(*cle)
        x0, y0, x1, y1 = im.getbbox()
        a = np.array(im.crop((x0, y0, x1, y1)))
        a[a[..., 3] == 0] = 0
        toutes[cle] = (len(rognees), x0 - im.width / 2, y0 - im.height / 2)
        rognees.append(Image.fromarray(a))
    atelier = Image.new("RGBA", (ECART + sum(im.width + ECART for im in rognees), max(im.height for im in rognees) + 2 * ECART))
    rectangles, x = [], ECART
    for im in rognees:
        atelier.paste(im, (x, ECART))
        rectangles.append([x, ECART, im.width, im.height])
        x += im.width + ECART
    return atelier, rectangles, toutes


def trou():
    """Le trou du geyser, et son coin compté du milieu de l'ouverture."""
    (a, b), (c, d) = MARGELLE, OUVERTURE
    h, l = 2 * b + 1 + EPAISSEUR, 2 * a + 1
    y, x = np.mgrid[0:h, 0:l] - np.array([b, a])[:, None, None]
    loin = lambda y, a, b: np.hypot(x / (a + 0.4), y / (b + 0.4))   # sans pixel seul aux quatre bouts
    t = np.zeros((h, l, 4), np.uint8)

    def peindre(m, couleur):
        t[m] = (*couleur, 255)
    pierre = np.any([loin(y - k, a, b) <= 1 for k in range(EPAISSEUR + 1)], 0)
    peindre(pierre, PIERRE["ombre"])
    dessus = loin(y, a, b) <= 1
    peindre(dessus, PIERRE["dessus"])
    peindre(dessus & (loin(y, a, b) > 0.86) & (y < 0), PIERRE["clair"])
    angle = np.degrees(np.arctan2(y / b, x / a)) % 360
    for f in FENTES:   # une fente descend sur le devant de la pierre, tout droit
        peindre(dessus & (np.abs(angle - f) * loin(y, a, b) < 3), PIERRE["fente"])
        u, v = round(a * np.cos(np.radians(f))), b * np.sin(np.radians(f))
        if v > 2:
            peindre(pierre & ~dessus & (x == u), PIERRE["fente"])
    bord = np.pad(pierre, 1)
    peindre(pierre & ~(bord[:-2, 1:-1] & bord[2:, 1:-1] & bord[1:-1, :-2] & bord[1:-1, 2:]), PIERRE["trait"])
    peindre(loin(y, c + 1, d + 1) <= 1, PIERRE["trait"])
    for part, couleur in FOND_DU_TROU:   # la braise, plus près du bord de devant
        peindre((loin(y - (1 - part) * d * 0.5, c * part, d * part) <= 1) & (loin(y, c, d) <= 1), couleur)
    return Image.fromarray(t), (-a, -b)


def entier(v):
    """Un nombre pour le JSON : sans virgule s'il est rond."""
    v = round(v, 4)
    return int(v) if v == int(v) else v


def reglage(qui, n, apercu, titre, rang):
    """Le réglage d'un souffle : celui du vrai jeu, et ce que le mélange y change."""
    r = {**V.REGLAGE, **V.melange(n, qui)}
    table = lambda t: [[entier(v) for v in ligne] for ligne in t]
    return {
        "apercu": apercu, "titre": titre, "gueule": PERSONNAGES[qui],
        "vitesse": r["vitesse"], "cadence": entier(1 / r["cadence"]), "portee": r["portee"], "ecart": r["ecart"], "frein": r["frein"], "monte": r["monte"],
        "tailles": list(r["tailles"]), "etendue": jeu.PORTEE, "echelles": table(r["echelles"]), "opacites": table(r["voile"]),
        "etapes": [[entier(px), *map(entier, rang[teinte, couleurs])] for px, teinte, couleurs in r["etapes"]],
    }


if __name__ == "__main__":
    os.makedirs(jeu.OUT, exist_ok=True)
    atelier, rectangles, rang = boules()
    margelle, coin = trou()
    x = atelier.width
    large = Image.new("RGBA", (x + margelle.width + ECART, atelier.height))
    large.paste(atelier)
    large.paste(margelle, (x, ECART))
    atelier = large
    rectangles.append([x, ECART, *margelle.size])
    atelier.save(os.path.join(jeu.OUT, "flammes-atelier.png"))
    departs = retourner({d: list(p) for d, p in jeu.GUEULE.items()})
    x, y = (g + s for g, s in zip(jeu.ASPIRE["gueule"], SOL_ASPIRE))
    derriere = [d for d in jeu.HUIT if d in jeu.DERRIERE]
    recette = {
        "personnage": "flammes", "planches": ["flammes-atelier.png"], "images": rectangles, "animations": {},
        "gueules": {
            "bowser": {"departs": departs, "derriere": derriere, "ouverte": ouvertures()},
            "dark_bowser": {"departs": {**departs, "aspire_g": [x, y], "aspire_d": [-x, y]}, "derriere": derriere},
        },
        "souffles": {nom: reglage(*s, rang) for nom, s in SOUFFLES.items()},
        "geysers": {"geyser_de_feu": {**GEYSER, "trou": [len(rectangles) - 1, *coin]}},
    }
    with open(os.path.join(jeu.OUT, "flammes.json"), "w") as f:
        blocs = [f'"{cle}": {json.dumps(v, ensure_ascii=False)}' if cle not in ("gueules", "souffles", "geysers") else
                 f'"{cle}": {{\n' + ",\n".join(f'        "{nom}": {json.dumps(w, ensure_ascii=False)}' for nom, w in v.items()) + "\n    }" for cle, v in recette.items()]
        f.write("{\n    " + ",\n    ".join(blocs) + "\n}\n")
    print(len(rectangles) - 1, "boules, un trou,", len(recette["souffles"]), "souffles, un geyser")
