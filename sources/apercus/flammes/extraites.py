# Ce qui est dans assets/flammes, tel que le jeu le dessinera (T-0086, T-0091) : les aperçus 13 à 15, filmés dans Chromium par filmer.mjs, avec flammes.js et animations.js. Les
# flammes viennent de recette.py, passées par l'outil, comme assets/flammes ; avec elles, ce que l'humain n'a pas encore choisi : 16, le geyser au dégradé adouci (T-0095).
# Bowser vient d'assets/bowser ; Dark Bowser n'y est pas encore : ses frames sont celles de la planche 9, mises en une feuille le temps du film. Se lance comme variantes.py,
# après `npm ci` :
#   python3 sources/apercus/flammes/extraites.py <effets> <frames9> <frames11> <sortie> [début de nom de GIF…]
import json, math, multiprocessing, os, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw
import recette
import variantes as V

jeu = V.jeu
ICI = os.path.dirname(os.path.abspath(__file__))
BOWSER, FLAMMES = (os.path.join(ICI, "..", "..", "..", "assets", nom) for nom in ("bowser", "flammes"))
DUREE = 1920       # ms : combien de temps il souffle, comme dans les aperçus 07 à 14
# Par aperçu : son titre, et ses Bowser : qui, son souffle, sa direction, son point au sol en px, sa légende et où elle est
rose = lambda qui, nom: [(qui, nom, d, (c * 125, l * (130 if l > 0 else 115)), d, (0, 9 if l <= 0 else -78)) for d, (c, l) in jeu.ROSE.items()]
APERCUS = {
    "13-extrait-bowser": ("Extrait, comme le jeu le dessinera : Bowser", rose("bowser", "bowser_feu")),
    "14-extrait-dark-bowser": ("Extrait, comme le jeu le dessinera : Dark Bowser", rose("dark", "dark_bowser_feu")),
}


# Le geyser : deux trous, sur le sol du jeu, et Bowser qui passe pendant que chacun se tait. La boucle a deux fois son tour : elle repart où elle finit, à un reste de fumée près
GEYSER, ADOUCI = "15-geyser", "16-geyser-adouci"
TROUS = (90, 180)           # px
SCENE = (260, 200, 172)    # px : sa largeur, sa hauteur, et la rangée des trous
DEPART = 60                 # ms : le premier n'a pas encore craché
MARCHE = 90                 # px par seconde
COULEURS = {"sol": 48, "feu": 190}   # le sol est presque une photo : il prenait toute la palette au feu et à Bowser, et le GIF pesait 6 Mo
SOL = 0.8                   # l'échelle du sol dans le jeu, dont l'image fait 1 080 px, sur une fenêtre de 860 px de haut


SUITE = 3          # et après lui, jusqu'à celle d'où la boucle repart : sa dernière pose se figeait (D-0182)
FLOTTE = 4         # images où il flotte, avant le geste : une de plus que dans jeu.corps, pour que chacune dure de 75 à 90 ms, et non 120, 80 en 03


def partager(ms, premier, poses):
    """Les durées de poses, des numéros croissants de poses de Bowser à partir de premier : chacune a la sienne ; répétée, elle la garde à sa première image, et la suivante n'en
    a plus : partagée, sa brume changeait deux fois en 80 ms (« le bas de son corps [...] bouge très vite », D-0182). Celle d'une pose qu'il n'a pas va à la suivante."""
    sortie = [0] * len(poses)
    for k in range(premier, len(ms)):
        sortie[poses.index(min((q for q in poses if q >= k), default=poses[-1]))] += ms[k]
    return sortie


def rythme(d):
    """Dark Bowser au rythme de Bowser dans assets/bowser, qui n'ouvre pas la gueule au même moment dans toutes les directions : à 80 ms par pose, il crachait avant lui
    (D-0180). Combien de temps dure chacune de ses poses (celles de poses_de), en ms, 0 pour une qui ne se voit pas, et quand il a la gueule grande ouverte : du début à la fin, et le tour qui se répète."""
    m = jeu.MIROIR.get(d, d)
    with open(os.path.join(BOWSER, "animations.json")) as f:
        ms = [p[3] for p in json.load(f)["animations"]["souffle_de_feu"]["series"][m]["poses"]]
    with open(os.path.join(FLAMMES, "animations.json")) as f:
        debut, fin, _ = json.load(f)["gueules"]["bowser"]["ouverte"][m]
    ouvre, ferme = (next(n for n in range(len(ms)) if sum(ms[:n]) == t) for t in (debut, fin))
    a, b = jeu.SOUFFLE
    poses, trois = jeu.apercus.cri.MODELE[m], jeu.apercus.cri.AVANT
    flotte = sum(ms[:poses[0]])
    avant = [flotte * (n + 1) // FLOTTE - flotte * n // FLOTTE for n in range(FLOTTE)] + partager(ms[:ouvre], poses[0], [min(k, ouvre - 1) for k in poses[:a - trois]])
    apres = partager(ms, ferme, poses[b - trois:] + [len(ms) - 1])
    return avant + [jeu.POSE] * (b - a) + apres + [jeu.POSE] * SUITE, [debut, debut + (b - a) * jeu.POSE, jeu.TOUR * jeu.POSE]


def poses_de(d, s):
    """s, les poses de jeu.corps vers d ; devant elles, une image de plus où il flotte, et SUITE après."""
    flotte = V.flotter(d, s)
    return flotte[4:5] + s + flotte[1:1 + SUITE]


def dossier_de(qui, les_corps, temporaire):
    """Où sont la feuille et la table d'un Bowser : assets/bowser, ou les frames de la planche 9, écrites au même format."""
    if qui == "bowser":
        return BOWSER
    images, places, series, ouverte, y = [], [], {}, {}, 0
    for d, s in les_corps.items():
        series[d] = {"boucle": False, "poses": []}
        durees, ouverte[d] = rythme(d)
        for (im, (px, py)), ms in zip(poses_de(d, s), durees, strict=True):
            if not ms:
                continue
            series[d]["poses"].append([len(images), px, py, ms])
            images.append(im)
            places.append([0, y, *im.size])
            y += im.height
    feuille = Image.new("RGBA", (max(im.width for im in images), y))
    for im, (x, y, *_) in zip(images, places):
        feuille.paste(im, (x, y))
    dossier = os.path.join(temporaire, qui)
    os.makedirs(dossier)
    feuille.save(os.path.join(dossier, "images.png"))
    with open(os.path.join(dossier, "animations.json"), "w") as f:
        json.dump({"images": places, "animations": {"souffle_de_feu": {"series": series}},
                   "gueules": {"dark_bowser": {"ouverte": ouverte}}}, f)
    return dossier


def tourner(scene, temporaire):
    """Les images d'une scène, filmées par filmer.mjs, avec les flammes de la recette, et celles d'essai."""
    recette.ecrire(temporaire, {**recette.SOUFFLES, **recette.ESSAIS}, {"geyser_de_feu": recette.GEYSER, **recette.GEYSERS_D_ESSAI})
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
    """15 : il crache deux fois sa durée avant que Bowser arrive, puis se tait : on voit la fumée finir, et lui passer. 16 : l'actuel et l'adouci, côte à côte, au même instant,
    du même hasard, un tour entier."""
    feu, tour = recette.GEYSER["feu"], recette.GEYSER["feu"] + recette.GEYSER["repos"]
    larg, haut, y = SCENE
    scene = {"pas": jeu.IMAGE, "sol": SOL, "bowsers": []}
    if fichier == GEYSER:
        scene |= {"largeur": larg, "hauteur": haut, "echelle": 2, "images": 2 * tour // jeu.IMAGE,
                  "geysers": [{"nom": "geyser_de_feu", "x": x, "y": y, "premier": DEPART + (x + 40) / MARCHE * 1000 - 2 * feu, "graine": n} for n, x in enumerate(TROUS)],
                  "marcheurs": [{"dossier": BOWSER, "animation": "marche", "serie": "d", "x": -40 - DEPART * MARCHE / 1000, "y": y + 5, "vitesse": MARCHE}]}
        titre, legendes = "Extrait : le geyser de feu, sur le sol du jeu", []
    else:
        legendes = [(70, "L'actuel"), (170, "Adouci")]
        larg = 240
        scene |= {"largeur": larg, "hauteur": haut, "echelle": 3, "images": tour // jeu.IMAGE,
                  "geysers": [{"nom": nom, "x": x, "y": y, "premier": DEPART, "graine": 3} for (x, _), nom in zip(legendes, ("geyser_de_feu", "geyser_de_feu_doux"))]}
        titre = "Le geyser : l'actuel, et un dégradé adouci, au même instant"
    with tempfile.TemporaryDirectory() as temporaire:
        images, k = tourner(scene, temporaire), scene["echelle"]
    choisie = palette(images[0].crop((0, 0, larg * k, k * (y - 90))), images)
    for im in images:
        for x, texte in legendes:
            ImageDraw.Draw(im).text((x * k, (haut - 9) * k), texte, font=V.FB, fill=V.ENCRE, anchor="mm", stroke_width=4, stroke_fill=V.FOND)
    V.ecrire(fichier, titre, images, palette=choisie)


def filmer(fichier, les_corps):
    if fichier in (GEYSER, ADOUCI):
        return geyser(fichier)
    titre, bowsers = APERCUS[fichier]
    x0, x1 = (min(p[0] for *_, p, _, _ in bowsers), max(p[0] for *_, p, _, _ in bowsers))
    y0, y1 = (min(p[1] for *_, p, _, _ in bowsers), max(p[1] for *_, p, _, _ in bowsers))
    gauche, droite, haut, bas = 200, 200, 220, 150   # autour des points au sol : ce qu'un souffle prend de place
    larg, haute = x1 - x0 + gauche + droite, y1 - y0 + haut + bas
    with tempfile.TemporaryDirectory() as temporaire:
        dossiers = {qui: dossier_de(qui, {b[2]: les_corps.get(b[:3:2]) for b in bowsers if b[0] == qui}, temporaire) for qui in dict.fromkeys(b[0] for b in bowsers)}
        durees = [(sum(ms), ouverte) for ms, ouverte in map(rythme, {b[2] for b in bowsers})]
        vol = V.melange(V.FEU, "bowser")
        # jusqu'à ce que la dernière flamme s'éteigne : elles disparaissaient d'un coup (D-0182)
        total = math.ceil(max(max(ms - (fin - debut), debut + vol["portee"] / vol["vitesse"] * 1000) + DUREE for ms, (debut, fin, _) in durees) / jeu.IMAGE)
        scene = {"largeur": larg, "hauteur": haute, "echelle": 1, "images": total, "pas": jeu.IMAGE,
                 "bowsers": [{"dossier": os.path.abspath(dossiers[qui]), "souffle": nom, "serie": d, "x": x - x0 + gauche, "y": y - y0 + haut, "duree": DUREE, "graine": n + 1}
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
    voulus = [f for f in (*APERCUS, GEYSER, ADOUCI) if not jeu.QUELS or f.startswith(tuple(jeu.QUELS))]
    facons = sorted({b[:3:2] for f in voulus if f in APERCUS for b in APERCUS[f][1] if b[0] != "bowser"})
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        les_corps = dict(zip(facons, ouvriers.map(jeu.corps, facons, 1)))
        ouvriers.starmap(filmer, [(f, les_corps) for f in voulus], 1)
