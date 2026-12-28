# Ce qu'ont en commun les recettes des personnages en feuille (ADR-0009), que bowser-overworld/recette.py, dark-bowser/recette.py et mario/recette.py écrivent
# chacune depuis les aperçus que l'humain a validés : une image ne s'y range qu'une fois, son miroir compris (C-0024) ; celles que la planche n'a pas telles quelles,
# créées, recolorées ou séparées d'une voisine, vont sur une planche à elles, l'atelier ; et une série qui en retourne une autre la nomme.
# outils/feuille.js en fait assets/<personnage>.
import json, math, os
import numpy as np
from PIL import Image

ECART = 2        # px entre deux images de l'atelier
LARGEUR = 640    # px : la largeur de l'atelier, au plus
MIROIR = {"g": "d", "hg": "hd", "bg": "bd"}


def rogner(t):
    """L'image rognée sur ses pixels pleins, rien sous les transparents, et le coin de ce qui reste."""
    t = t.copy()
    t[t[..., 3] == 0] = 0
    ys, xs = np.nonzero(t[..., 3])
    return t[ys.min():ys.max() + 1, xs.min():xs.max() + 1], int(xs.min()), int(ys.min())


cle_de = lambda t: (t.shape[1], t.shape[0], t.tobytes())


def sprites(planche, possibilites):
    """Le rectangle de chaque sprite de la planche, par sa clé : ceux des cellules de la recette d'aperçu, leur fond ôté comme l'outil l'ôte (outils/planches.js, detourer)."""
    pixels = np.array(Image.open(planche).convert("RGBA"))
    fond = pixels[0, 0].copy()
    pixels[pixels[..., 3] == 0 if fond[3] == 0 else (pixels == fond).all(-1)] = 0
    places = {}
    with open(possibilites) as f:
        animations = json.load(f)["animations"]
    for g in (g for animation in animations for g in animation["grilles"]):
        for l in range(g["lignes"]):
            for c in range(g["colonnes"]):
                x, y = g["x"] + c * g.get("pasX", g["largeur"]), g["y"] + l * g.get("pasY", g["hauteur"])
                t, dx, dy = rogner(pixels[y:y + g["hauteur"], x:x + g["largeur"]])
                places.setdefault(cle_de(t), [x + dx, y + dy, t.shape[1], t.shape[0]])
    return places


class Images:
    """Les images d'un personnage, chacune une fois, dans l'ordre où elles se jouent. sur_la_planche : le rectangle de chacune de celles que la planche a, par sa clé."""

    def __init__(self, sur_la_planche):
        self.ou, self.rangs, self.toutes = sur_la_planche, {}, []

    def pose(self, t, x, y, ms):
        """Ce que montre une série pendant ms : l'image t, rangée si elle est nouvelle, son coin en (x, y) depuis le point au sol."""
        t, dx, dy = rogner(t)
        cle, retournee = cle_de(t), cle_de(t[:, ::-1])
        if cle not in self.rangs and retournee not in self.rangs:
            # rangée comme la planche la dessine, sinon comme l'aperçu la joue
            k = retournee if cle not in self.ou and retournee in self.ou else cle
            self.rangs[k] = len(self.toutes)
            self.toutes.append((self.ou.get(k), t if k == cle else t[:, ::-1]))
        k = cle if cle in self.rangs else retournee
        return {"image": self.rangs[k], "x": math.floor(x + dx + 0.5), "y": math.floor(y + dy + 0.5), "l": t.shape[1], "h": t.shape[0],
                "ms": ms, "miroir": k != cle, "symetrique": cle == retournee}


def ou(pose):
    """L'image d'une pose, retournée ou non : deux poses pareilles ont la même."""
    return pose["image"], pose["miroir"] and not pose["symetrique"]


def reunir(poses):
    """Les poses d'une série, une image tenue plusieurs pas n'en faisant qu'une, plus longue."""
    sortie = []
    for p in poses:
        if sortie and all(sortie[-1][c] == p[c] for c in ("image", "x", "y", "miroir")):
            sortie[-1]["ms"] += p["ms"]
        else:
            sortie.append(p)
    return sortie


def droite_de(serie):
    """La série de droite dont celle-ci, à gauche, serait le miroir : « d » pour « g », « sur_place_bd » pour « sur_place_bg » ; None si elle n'est pas à gauche."""
    debut, _, d = serie.rpartition("_")
    return (f"{debut}_{MIROIR[d]}" if debut else MIROIR[d]) if d in MIROIR else None


def ecart_du_miroir(serie, autre):
    """De combien de px, (x, y), la série est écartée du miroir de l'autre autour du point au sol, toutes ses images ensemble ; None si elle ne le redit pas."""
    ecarts = {(a["x"] + b["x"] + b["l"], a["y"] - b["y"]) for a, b in zip(serie, autre)}
    pareilles = len(serie) == len(autre) and all(
        (a["image"], a["ms"]) == (b["image"], b["ms"]) and (a["miroir"] != b["miroir"] or a["symetrique"]) for a, b in zip(serie, autre))
    return ecarts.pop() if pareilles and len(ecarts) == 1 else None


def ecrire_series(series, boucles):
    """Les séries d'une animation, {nom: poses}, comme la recette les écrit ; boucles : par nom, si elle recommence. Celle qui est le miroir d'une autre, à un pixel
    près, le demi-pixel du milieu de Bowser s'arrondissant d'un côté ou de l'autre, la nomme."""
    ecrites = {}
    for serie, poses in series.items():
        droite = droite_de(serie)
        ecart = ecart_du_miroir(poses, series[droite]) if droite in series else None
        if ecart and abs(ecart[0]) <= 1 and ecart[1] == 0:
            ecrites[serie] = {"miroir": droite}
        else:
            ecrites[serie] = {"boucle": boucles[serie], "poses": [[p["image"], p["x"], p["y"], p["ms"], *([1] if p["miroir"] else [])] for p in poses]}
    return ecrites


def atelier(images):
    """Les images que la planche n'a pas, rangées en lignes sur une seule, et le rectangle de chacune."""
    places, x, y, haut = [], ECART, ECART, 0
    for t in images:
        h, l = t.shape[:2]
        if x + l + ECART > LARGEUR:
            x, y, haut = ECART, y + haut + ECART, 0
        places.append([x, y, l, h])
        x, haut = x + l + ECART, max(haut, h)
    toile = np.zeros((y + haut + ECART, LARGEUR, 4), np.uint8)
    for t, (x, y, l, h) in zip(images, places):
        toile[y:y + h, x:x + l] = t
    return Image.fromarray(toile), places


def ecrire(sortie, personnage, planche, recette, images, animations):
    """Dans sortie, l'atelier, <planche>-atelier.png, et la recette, <recette>.json. images : celles d'Images ; animations : {nom: {apercu, titre, series}}."""
    feuille, places = atelier([t for rect, t in images.toutes if rect is None])
    restent = iter(places)
    rects = [rect or [*next(restent), 1] for rect, _ in images.toutes]
    feuille.save(os.path.join(sortie, f"{planche}-atelier.png"), optimize=True)
    with open(os.path.join(sortie, f"{recette}.json"), "w") as f:
        serre = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
        f.write(f'{{\n    "personnage": "{personnage}",\n    "planches": ["{planche}.png", "{planche}-atelier.png"],\n    "images": [\n')
        f.write(",\n".join("        " + ",".join(serre(r) for r in rects[k:k + 8]) for k in range(0, len(rects), 8)))
        f.write('\n    ],\n    "animations": {\n')
        f.write(",\n".join(f'        "{nom}": {{"apercu": {serre(d["apercu"])}, "titre": {serre(d["titre"])}, "series": {{\n'
                           + ",\n".join(f'            "{s}": {serre(v)}' for s, v in d["series"].items()) + "\n        }}"
                           for nom, d in animations.items()))
        f.write("\n    }\n}\n")
    toutes = [v for d in animations.values() for v in d["series"].values()]
    print(f"{len(animations)} animations, {len(toutes)} séries dont {sum('miroir' in v for v in toutes)} miroirs, "
          f"{len(rects)} images dont {len(places)} à l'atelier")
