# Mario face à Bowser (T-0118, T-0123) : un Mario, ou trois, contre le feu de Bowser, avec la lance de jets.py. Bowser et son feu sont ceux du jeu (assets/bowser, assets/flammes),
# filmés par ../flammes/filmer.mjs ; l'eau et le feu s'arrêtent où ils se rencontrent, et la vapeur y monte. Après npm ci :
#   python3 sources/apercus/mario/face_a_bowser.py <sortie> [début de nom de GIF…]
import json, math, os, subprocess, sys, tempfile
from multiprocessing import get_context
import numpy as np
from PIL import Image, ImageDraw
import apercus as A
import crache as C
import imposants as I
import jets as J

RACINE = os.path.join(A.ICI, "..", "..", "..")
ASSETS = os.path.join(RACINE, "assets")
SOL = (214, 226, 196, 255)   # le fond des scènes (outils/scenes.py)
PAS, K = 40, I.K             # ms par image ; l'agrandissement
OUVRE = 1360                 # ms : la gueule de Bowser met ce temps à s'ouvrir, son feu sort alors
GUEULE = (-37, -19)          # px : d'où sort son feu, vers la gauche, compté de son point au sol
VIDE = 0.12                  # la part du jet, au début, où Mario reste tout rond, et à la fin, où il est vidé


def glisser(t, points):
    """La valeur à t d'une suite [(ms, valeur), …], sans à-coup d'un point à l'autre."""
    for (t0, v0), (t1, v1) in zip(points, points[1:]):
        if t < t1:
            u = min(1, max(0, (t - t0) / (t1 - t0)))
            return v0 + (v1 - v0) * u * u * (3 - 2 * u)
    return points[-1][1]


def mario(direction, crache_a, duree):
    """Ce qu'il montre à chaque instant : tout rond, les mains à la bouche, il se vide tant que son jet dure, puis se tient debout. crache_a : l'instant où l'eau sort."""
    n = duree // A.cases.IMAGE - 2
    pleins = [min(1, max(0, 1 - (k / n - VIDE) / (1 - 2 * VIDE))) for k in range(n)]
    poses = I.corps(direction, pleins)
    debut = crache_a - I.DEBUT
    return lambda t: poses[min(len(poses) - 1, max(0, int((t - debut) // A.cases.IMAGE)))]


def seul():
    """Un Mario contre lui : leurs jets se repoussent, aucun ne gagne. Mario se vide quand Bowser n'a plus de souffle."""
    bowser, y = 232, 96
    lui, feu = 25, 2900
    milieu = (lui + J.BOUCHE["d"][0] + bowser + GUEULE[0]) / 2
    front = lambda t: glisser(t, [(1700, milieu), (2150, milieu - 30), (2800, milieu + 26), (3300, milieu - 12), (3800, milieu + 20), (4300, milieu + 32)])
    return dict(taille=(284, 112), bowser=(bowser, y), total=6000, feu=feu, enfin=None, front=front, vapeur=(1700, OUVRE + feu + 150), portee=110,
                marios=[dict(d="d", ou=(lui, y), eau=1400, duree=2960)])


def trois():
    """Trois contre lui : le feu repousse le premier ; les deux autres visent la flamme avec lui, la font reculer jusqu'à la gueule et l'éteignent. Bowser rentre dans sa carapace."""
    bowser, y = 226, 124
    lui, eteint = bowser - 199, 4600
    bouche, gueule = lui + J.BOUCHE["d"][0], bowser + GUEULE[0]
    front = lambda t: glisser(t, [(1700, (bouche + gueule) / 2 - 8), (2600, bouche + 54), (3100, bouche + 58), (3500, bouche + 74), (3800, bouche + 70), (eteint, gueule - 2)])
    # les deux autres, au-dessus et au-dessous : du plus près au plus loin, leurs jets tournent de part et d'autre de leur diagonale
    ailleurs = {d: (bouche + 5 - J.BOUCHE[d][0], y + GUEULE[1] + cote * 84 - J.BOUCHE[d][1]) for d, cote in (("bd", -1), ("hd", 1))}
    return dict(taille=(276, 214), bowser=(bowser, y), total=7600, feu=eteint - OUVRE, front=front, vapeur=(1700, eteint + 250), portee=170,
                enfin=dict(animation="carapace", serie="g", quand=eteint + 120, depuis=480),
                marios=[dict(d="bd", ou=ailleurs["bd"], eau=2640, duree=1840), dict(d="d", ou=(lui, y), eau=1400, duree=3040), dict(d="hd", ou=ailleurs["hd"], eau=2800, duree=1680)])


def viser(scene, mario, t):
    """Où va son jet à t ms : (sa portée, son angle en degrés). Tous visent le front du feu, là où il se défait en vapeur, et le suivent, sans dépasser la portée de la scène."""
    (x, y), (dx, dy) = mario["ou"], J.BOUCHE[mario["d"]]
    dx, dy = scene["front"](t) + 3 - x - dx, scene["bowser"][1] + GUEULE[1] - y - dy
    return min(scene["portee"], math.hypot(dx, dy)), math.degrees(math.atan2(dy, dx))


SCENES = {A.UN[0]: (A.UN[2], seul), A.TROIS[0]: (A.TROIS[2], trois)}


def filmer(scene):
    """Bowser et son feu, sur fond transparent, une image toutes les PAS ms, à l'échelle K."""
    (larg, haut), (x, y), n = scene["taille"], scene["bowser"], scene["total"] // PAS
    portees = [max(8, x + GUEULE[0] - scene["front"](i * PAS)) for i in range(n)]
    film = {"largeur": larg, "hauteur": haut, "echelle": K, "images": n, "pas": PAS, "flammes": os.path.join(ASSETS, "flammes"),
            "bowsers": [{"dossier": os.path.join(ASSETS, "bowser"), "animation": "souffle_de_feu", "suite": "debout", "souffle": "bowser_feu", "serie": "g",
                         "x": x, "y": y, "duree": scene["feu"], "graine": 3, "portees": portees, "enfin": scene["enfin"]}]}
    with tempfile.TemporaryDirectory() as d:
        with open(os.path.join(d, "scene.json"), "w") as f:
            json.dump(film, f)
        subprocess.run(["node", os.path.join(A.ICI, "..", "flammes", "filmer.mjs"), os.path.join(d, "scene.json"), os.path.join(d, "film")], check=True)
        return [Image.open(os.path.join(d, "film", f"{i}.png")).convert("RGBA").copy() for i in range(n)]


def nuage():
    """La fumée d'assets/flammes, en blanc : la vapeur."""
    with open(os.path.join(ASSETS, "flammes", "animations.json")) as f:
        x, y, larg, haut = json.load(f)["images"][17]
    t = np.array(Image.open(os.path.join(ASSETS, "flammes", "images.png")).convert("RGBA"))[y:y + haut, x:x + larg].astype(float)
    clair = t[..., :3].mean(-1)
    clair = (clair - clair[t[..., 3] > 0].min()) / np.ptp(clair[t[..., 3] > 0])
    for k, (sombre, vif) in enumerate(((196, 255), (212, 255), (220, 255))):
        t[..., k] = sombre + (vif - sombre) * np.clip(clair * 1.5, 0, 1)
    return Image.fromarray(t.astype(np.uint8))


def vapeur(page, bouffee, naissances, t):
    """Les bouffées de vapeur à t ms : elles montent, grossissent et s'effacent en 0,9 s."""
    for n, (ne, x, y) in enumerate(naissances):
        age, h = (t - ne) / 900, J.hasard(77, n)
        if 0 <= age < 1:
            im = bouffee.rotate(90 * int(4 * h[0]))
            cote = max(2, round((8 + 22 * age ** 0.6) * (0.8 + 0.5 * h[1]) * K))
            im = im.resize((cote, cote), Image.NEAREST)
            im.putalpha(im.getchannel("A").point(lambda v: int(v * 0.8 * min(1, age * 6) * (1 - age) ** 0.8)))
            px, py = (x + 16 * (h[2] - 0.5)) * K, (y + 12 * (h[3] - 0.5) - 34 * age) * K
            page.alpha_composite(im, (max(0, round(px - cote / 2)), max(0, round(py - cote / 2))))


def images(scene, film):
    """Les images de la scène, agrandies K fois : film, celles de Bowser et de son feu, et l'eau."""
    (larg, haut), n = scene["taille"], scene["total"] // PAS
    bouffee, front = nuage(), scene["front"]
    marios = [dict(m, corps=mario(m["d"], m["eau"], m["duree"])) for m in scene["marios"]]
    gueule_y = scene["bowser"][1] + GUEULE[1]
    naissances = [(t, front(t), gueule_y - 4) for t in range(*scene["vapeur"], 45)]
    for m in marios:
        if m["d"] != "d":   # chaque jet de plus fait plus de vapeur
            naissances += [(t, front(t), gueule_y) for t in range(m["eau"] + 380, scene["vapeur"][1], 70)]
    for i in range(n):
        t = i * PAS
        page = Image.new("RGBA", (larg * K, haut * K), SOL)
        page.alpha_composite(film[i])
        calque = np.zeros((haut, larg, 4), np.uint8)
        for m in marios:
            eau = lambda: J.dessiner(calque, m["ou"], m["d"], t - m["eau"], m["duree"], 5, *viser(scene, m, t))
            lui = lambda: I.poser(calque, m["corps"](t), m["ou"])
            for dessiner in (eau, lui) if m["d"] in J.DERRIERE else (lui, eau):
                dessiner()
        page.alpha_composite(Image.fromarray(calque).resize(page.size, Image.NEAREST))
        vapeur(page, bouffee, naissances, t)
        yield page.convert("RGB")


def ecrire(chemin, titre, pages):
    """Le GIF, sous son titre, une seule palette : les couleurs franches de Mario et de l'eau d'abord, exactes, puis le feu et la vapeur."""
    cases = A.cases
    larg = pages[0].width + 2 * cases.MARGE
    titre = cases.plier(titre, larg - 2 * cases.MARGE, cases.FB)
    entete = 34 + 19 * titre.count("\n")
    cadre = Image.new("RGB", (larg, entete + pages[0].height + cases.MARGE), cases.FOND[:3])
    ImageDraw.Draw(cadre).multiline_text((cases.MARGE, 8), titre, font=cases.FB, fill=cases.ENCRE, spacing=3)
    entieres = []
    for p in pages:
        t = cadre.copy()
        t.paste(p, (cases.MARGE, entete))
        entieres.append(t)
    franches = [SOL[:3], cases.FOND[:3], cases.ENCRE, J.BLANC, J.PALE, J.CYAN, J.BLEU, C.EAU[3], *C.CONTOUR, *C.ROUGES, *C.BLEUS]
    temoins = Image.fromarray(np.concatenate([np.asarray(entieres[k * (len(entieres) - 1) // 9]) for k in range(10)]))
    reste = temoins.quantize(255 - len(franches), Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).getpalette()[:3 * (255 - len(franches))]
    palette = Image.new("P", (1, 1))
    palette.putpalette([v for c in franches for v in c[:3]] + reste)
    entieres = [p.quantize(palette=palette, dither=Image.Dither.NONE) for p in entieres]
    entieres[0].save(chemin, save_all=True, append_images=entieres[1:], duration=[PAS] * (len(entieres) - 1) + [cases.FIN], loop=0, optimize=False)


def faire(tache):
    dossier, fichier = tache
    titre, scene = SCENES[fichier]
    ecrire(os.path.join(dossier, f"{fichier}.gif"), titre, list(images(scene(), filmer(scene()))))


if __name__ == "__main__":
    OUT, QUELS = sys.argv[1], tuple(sys.argv[2:])
    os.makedirs(OUT, exist_ok=True)
    with get_context("fork").Pool(2) as p:
        p.map(faire, [(OUT, f) for f in SCENES if f.startswith(QUELS or ("",))], 1)
