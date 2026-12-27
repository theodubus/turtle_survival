# Ce qui est dans assets/flammes, tel que le jeu le dessinera (T-0086, T-0091) : les aperçus 13 à 15, filmés dans Chromium par filmer.mjs, avec flammes.js et animations.js. Les
# flammes viennent de recette.py, passées par l'outil, comme assets/flammes ; les deux Bowser, d'assets/bowser et d'assets/dark_bowser (T-0105). Le geyser d'avant, à côté de
# l'adouci qu'il a gardé (D-0184), est dans reference/, fait au commit 71dc1fc. Se lance comme variantes.py, après `npm ci` :
#   python3 sources/apercus/flammes/extraites.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
import json, math, multiprocessing, os, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw
import recette
import variantes as V

jeu = V.jeu
ICI = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.abspath(os.path.join(ICI, "..", "..", "..", "assets"))
BOWSER = os.path.join(ASSETS, "bowser")
DUREE = 1920       # ms : combien de temps il souffle, comme dans les aperçus 07 à 14
REPOS = 240        # ms : après son geste, jusqu'à la pose d'où la boucle repart : tout s'y figeait (D-0182)
# Par Bowser, dans assets/ : son souffle, et ce qu'il fait après, dont la première pose est celle où le souffle finit
GESTES = {"bowser": ("souffle_de_feu", None), "dark_bowser": ("souffle_de_feu_en_flottant", "flotte")}
# Par aperçu : son titre, et ses Bowser : qui, son souffle, sa direction, son point au sol en px, sa légende et où elle est
rose = lambda qui, nom: [(qui, nom, d, (c * 125, l * (130 if l > 0 else 115)), d, (0, 9 if l <= 0 else -78)) for d, (c, l) in jeu.ROSE.items()]
APERCUS = {
    "13-extrait-bowser": ("Extrait, comme le jeu le dessinera : Bowser", rose("bowser", "bowser_feu")),
    "14-extrait-dark-bowser": ("Extrait, comme le jeu le dessinera : Dark Bowser", rose("dark_bowser", "dark_bowser_feu")),
}


# Le geyser : deux trous, sur le sol du jeu, et Bowser qui passe pendant que chacun se tait. La boucle a deux fois son tour : elle repart où elle finit, à un reste de fumée près
GEYSER = "15-geyser"
TROUS = (90, 180)           # px
SCENE = (260, 200, 172)    # px : sa largeur, sa hauteur, et la rangée des trous
DEPART = 60                 # ms : le premier n'a pas encore craché
MARCHE = 90                 # px par seconde
COULEURS = {"sol": 48, "feu": 190}   # le sol est presque une photo : il prenait toute la palette au feu et à Bowser, et le GIF pesait 6 Mo
SOL = 0.8                   # l'échelle du sol dans le jeu, dont l'image fait 1 080 px, sur une fenêtre de 860 px de haut


def tourner(scene, temporaire):
    """Les images d'une scène, filmées par filmer.mjs, avec les flammes de la recette."""
    recette.ecrire(temporaire, recette.SOUFFLES, {"geyser_de_feu": recette.GEYSER})
    subprocess.run(["node", os.path.join(ICI, "..", "..", "..", "outils", "extraire-planche.js"), os.path.join(temporaire, "flammes.json"), temporaire], check=True, stdout=subprocess.DEVNULL)
    scene = {**scene, "flammes": os.path.join(temporaire, "flammes")}
    chemin, film = os.path.join(temporaire, "scene.json"), os.path.join(temporaire, "film")
    with open(chemin, "w") as f:
        json.dump(scene, f)
    subprocess.run(["node", os.path.join(ICI, "filmer.mjs"), chemin, film], check=True)
    images = []
    for i in range(scene["images"]):
        with Image.open(os.path.join(film, f"{i}.png")) as im:
            images.append(im.convert("RGBA"))
    return images


def palette(sol, images):
    """Les couleurs du geyser, une part pour le sol, une pour ce qui se dessine dessus, tel qu'on le voit, transparence comprise, et celles de la page."""
    vues = [np.array(im.convert("RGB")) for im in images[::4]]
    dessus = np.concatenate([im[(im != vues[0]).any(-1)] for im in vues[1:]])
    dessus = Image.fromarray(dessus[:len(dessus) // 100 * 100].reshape(-1, 100, 3))
    couleurs = [*V.FOND[:3], *V.ENCRE[:3]]
    for im, combien in ((sol, COULEURS["sol"]), (dessus, COULEURS["feu"])):
        couleurs += im.convert("RGB").quantize(combien, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).getpalette()[:3 * combien]
    choisie = Image.new("P", (1, 1))
    choisie.putpalette(couleurs)
    return choisie


def geyser(fichier):
    """Il crache deux fois sa durée avant que Bowser arrive, puis se tait : on voit la fumée finir, et lui passer."""
    feu, tour = recette.GEYSER["feu"], recette.GEYSER["feu"] + recette.GEYSER["repos"]
    larg, haut, y = SCENE
    scene = {"pas": jeu.IMAGE, "sol": SOL, "bowsers": [], "largeur": larg, "hauteur": haut, "echelle": 2, "images": 2 * tour // jeu.IMAGE,
             "geysers": [{"nom": "geyser_de_feu", "x": x, "y": y, "premier": DEPART + (x + 40) / MARCHE * 1000 - 2 * feu, "graine": n} for n, x in enumerate(TROUS)],
             "marcheurs": [{"dossier": BOWSER, "animation": "marche", "serie": "d", "x": -40 - DEPART * MARCHE / 1000, "y": y + 5, "vitesse": MARCHE}]}
    with tempfile.TemporaryDirectory() as temporaire:
        images = tourner(scene, temporaire)
    V.ecrire(fichier, "Extrait : le geyser de feu, sur le sol du jeu", images, palette=palette(images[0].crop((0, 0, larg * 2, 2 * (y - 90))), images))


def lire(nom):
    with open(os.path.join(ASSETS, nom, "animations.json")) as f:
        return json.load(f)


def duree_du_film(bowsers):
    """En ms : jusqu'à ce que chacun ait fini son geste, puis REPOS, et que la dernière flamme soit éteinte : elles disparaissaient d'un coup (D-0182)."""
    flammes, fins = lire("flammes"), []
    for qui, nom, d, *_ in bowsers:
        series, souffle = lire(qui)["animations"][GESTES[qui][0]]["series"], flammes["souffles"][nom]
        geste = sum(p[3] for p in series[series[d].get("miroir", d)]["poses"])
        debut, fin, _ = flammes["gueules"][qui]["ouverte"][d]
        fins += [debut + DUREE + geste - fin + REPOS, debut + DUREE + souffle["portee"] / souffle["vitesse"] * 1000]
    return max(fins)


def filmer(fichier):
    if fichier == GEYSER:
        return geyser(fichier)
    titre, bowsers = APERCUS[fichier]
    x0, x1 = (min(p[0] for *_, p, _, _ in bowsers), max(p[0] for *_, p, _, _ in bowsers))
    y0, y1 = (min(p[1] for *_, p, _, _ in bowsers), max(p[1] for *_, p, _, _ in bowsers))
    gauche, droite, haut, bas = 200, 200, 220, 150   # autour des points au sol : ce qu'un souffle prend de place
    larg, haute = x1 - x0 + gauche + droite, y1 - y0 + haut + bas
    with tempfile.TemporaryDirectory() as temporaire:
        scene = {"largeur": larg, "hauteur": haute, "echelle": 1, "images": math.ceil(duree_du_film(bowsers) / jeu.IMAGE), "pas": jeu.IMAGE,
                 "bowsers": [{"dossier": os.path.join(ASSETS, qui), "animation": GESTES[qui][0], "suite": GESTES[qui][1], "souffle": nom, "serie": d,
                              "x": x - x0 + gauche, "y": y - y0 + haut, "duree": DUREE, "graine": n + 1}
                             for n, (qui, nom, d, (x, y), _, _) in enumerate(bowsers)]}
        images = []
        for im in tourner(scene, temporaire):
            t = Image.new("RGBA", (larg, haute), V.CASE)
            t.alpha_composite(im)
            for *_, (x, y), legende, (lx, ly) in bowsers:
                ImageDraw.Draw(t).text((x - x0 + gauche + lx, y - y0 + haut + ly), legende, font=V.F, fill=V.ENCRE, anchor="mm")
            images.append(t)
    V.ecrire(fichier, titre, images)


if __name__ == "__main__":
    os.makedirs(jeu.OUT, exist_ok=True)
    voulus = [f for f in (*APERCUS, GEYSER) if not jeu.QUELS or f.startswith(tuple(jeu.QUELS))]
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        ouvriers.map(filmer, voulus, 1)
