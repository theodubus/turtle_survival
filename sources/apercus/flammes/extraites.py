# Le souffle extrait dans assets/flammes, tel que le jeu le dessinera (T-0086) : les aperçus 15 à 17, filmés dans Chromium par filmer.mjs, avec
# flammes.js et animations.js. Bowser vient d'assets/bowser ; Dark Bowser n'y est pas encore : ses frames sont celles de la planche 9, mises en une
# feuille le temps du film. Se lance comme variantes.py, après `npm ci` :
#   python3 sources/apercus/flammes/extraites.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
import json, math, multiprocessing, os, subprocess, tempfile
from PIL import Image, ImageDraw
import variantes as V

jeu = V.jeu
ICI = os.path.dirname(os.path.abspath(__file__))
BOWSER = os.path.join(ICI, "..", "..", "..", "assets", "bowser")
DUREE = 1920       # ms : combien de temps il souffle, comme dans les aperçus 07 à 12
LE_5 = {"bowser": "bowser_jet_nourri", "dark": "dark_bowser_jet_nourri"}
LE_1 = {"bowser": "bowser_lance_flammes", "dark": "dark_bowser_lance_flammes"}
# Par aperçu : son titre, son échelle, et ses Bowser : qui, son souffle, sa direction, son point au sol en px, sa légende et où elle est
rose = lambda qui, nom: [(qui, nom, d, (c * 125, l * (130 if l > 0 else 115)), d, (0, 9 if l <= 0 else -78)) for d, (c, l) in jeu.ROSE.items()]
APERCUS = {
    "15-extrait-bowser-jet-nourri": ("Extrait, comme le jeu le dessinera : Bowser, le jet nourri", 1, rose("bowser", LE_5["bowser"])),
    "16-extrait-dark-bowser-jet-nourri": ("Extrait, comme le jeu le dessinera : Dark Bowser, le jet nourri", 1, rose("dark", LE_5["dark"])),
    "17-extrait-lance-flammes": ("Extrait, comme le jeu le dessinera : le lance-flammes des deux Bowser, gardé à côté", 2,
                                 [("bowser", LE_1["bowser"], "d", (0, 0), "Bowser", (0, 12)), ("dark", LE_1["dark"], "d", (0, 105), "Dark Bowser", (0, 12))]),
}


def dossier_de(qui, les_corps, temporaire):
    """Où sont la feuille et la table d'un Bowser : assets/bowser, ou les frames de la planche 9, écrites au même format."""
    if qui == "bowser":
        return BOWSER
    images, places, series, y = [], [], {}, 0
    for d, s in les_corps.items():
        series[d] = {"boucle": False, "poses": []}
        for im, (px, py) in s:
            series[d]["poses"].append([len(images), px, py, jeu.POSE])
            images.append(im)
            places.append([0, y, *im.size])
            y += im.height
    feuille = Image.new("RGBA", (max(im.width for im in images), y))
    for im, (x, y, *_) in zip(images, places):
        feuille.paste(im, (x, y))
    dossier = os.path.join(temporaire, qui)
    os.makedirs(dossier)
    feuille.save(os.path.join(dossier, "images.png"))
    a, b = (n * jeu.POSE for n in jeu.SOUFFLE)
    with open(os.path.join(dossier, "animations.json"), "w") as f:
        json.dump({"images": places, "animations": {"souffle_de_feu": {"series": series}},
                   "gueules": {"dark_bowser": {"ouverte": {d: [a, b, jeu.TOUR * jeu.POSE] for d in les_corps}}}}, f)
    return dossier


def filmer(fichier, les_corps):
    titre, k, bowsers = APERCUS[fichier]
    x0, x1 = (min(p[0] for *_, p, _, _ in bowsers), max(p[0] for *_, p, _, _ in bowsers))
    y0, y1 = (min(p[1] for *_, p, _, _ in bowsers), max(p[1] for *_, p, _, _ in bowsers))
    # autour des points au sol : ce qu'un souffle prend de place dans les directions montrées
    vers = {d for _, _, d, *_ in bowsers}
    gauche, droite = 190 if "g" in vers else 50, 190
    haut, bas = (180, 125) if "h" in vers else (85, 20)
    larg, haute = x1 - x0 + gauche + droite, y1 - y0 + haut + bas
    with tempfile.TemporaryDirectory() as temporaire:
        dossiers = {qui: dossier_de(qui, {b[2]: les_corps.get(b[:3:2]) for b in bowsers if b[0] == qui}, temporaire) for qui in dict.fromkeys(b[0] for b in bowsers)}
        total = math.ceil((31 * jeu.POSE + 2 * (jeu.SOUFFLE[1] - jeu.SOUFFLE[0]) * jeu.POSE) / jeu.IMAGE)
        scene = {"largeur": larg, "hauteur": haute, "echelle": k, "images": total, "pas": jeu.IMAGE,
                 "bowsers": [{"dossier": os.path.abspath(dossiers[qui]), "souffle": nom, "serie": d, "x": x - x0 + gauche, "y": y - y0 + haut, "duree": DUREE, "graine": n + 1}
                             for n, (qui, nom, d, (x, y), _, _) in enumerate(bowsers)]}
        chemin = os.path.join(temporaire, "scene.json")
        with open(chemin, "w") as f:
            json.dump(scene, f)
        subprocess.run(["node", os.path.join(ICI, "filmer.mjs"), chemin, os.path.join(temporaire, "film")], check=True)
        images = []
        for i in range(total):
            t = Image.new("RGBA", (larg * k, haute * k), V.CASE)
            with Image.open(os.path.join(temporaire, "film", f"{i}.png")) as im:
                t.alpha_composite(im.convert("RGBA"))
            for *_, (x, y), legende, (lx, ly) in bowsers:
                ImageDraw.Draw(t).text(((x - x0 + gauche + lx) * k, (y - y0 + haut + ly) * k), legende, font=V.F, fill=V.ENCRE, anchor="mm")
            images.append(t)
    V.ecrire(fichier, titre, images)


if __name__ == "__main__":
    os.makedirs(jeu.OUT, exist_ok=True)
    voulus = [f for f in APERCUS if not jeu.QUELS or f.startswith(tuple(jeu.QUELS))]
    facons = sorted({b[:3:2] for f in voulus for b in APERCUS[f][2] if b[0] != "bowser"})
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        les_corps = dict(zip(facons, ouvriers.map(jeu.corps, facons, 1)))
        ouvriers.starmap(filmer, [(f, les_corps) for f in voulus], 1)
