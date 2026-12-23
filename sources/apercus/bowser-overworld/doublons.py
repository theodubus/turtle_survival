# Les doublons des aperçus de la planche 11 (D-0119, D-0123, T-0066) : les frames de la planche qu'une case
# redit d'une autre case, pour que l'humain décide quels aperçus retirer.
#   python3 sources/apercus/bowser-overworld/doublons.py <frames> <sortie>
# <frames> : les frames de la recette d'aperçu, comme pour apercus.py. Dans <sortie>, doublons.json, les paires de
# cases qui se redisent, et pour chacune une image : ses frames redites, côte à côte avec celles qui les redisent.
# Et les doublons complets en mouvement, un GIF chacun, l'animation à retirer à côté de celle qui reste (EN_MOUVEMENT, D-0142).
# Une frame d'une case se compare à toutes celles des autres cases, de tous les aperçus, validés compris : au pixel,
# son sprite rogné (signature d'apercus.py), puis presque au pixel, PRESQUE des pixels pleins pareils sur leur union,
# au meilleur décalage de DECALAGE px autour de leurs pieds posés l'un sur l'autre ; et de même en miroir. Ne
# comptent ni les frames créées, ni la pose debout et la respiration, que beaucoup d'actions partagent pour en partir
# ou y revenir, ni les raccords qu'un aperçu emprunte à d'autres actions (PONTS, EMPRUNTS) : ils sont voulus.
import json, os, sys, tempfile
from itertools import combinations
import numpy as np
from PIL import Image, ImageDraw

A, SORTIE = sys.argv[1], sys.argv[2]
# --reprendre : la mesure déjà faite, <sortie>/doublons.json, pour ne refaire que la page et ses images
REPRENDRE = "--reprendre" in sys.argv[3:]
ICI = os.path.dirname(os.path.abspath(__file__))
# les fonctions d'apercus.py, sans ce qu'il fait lancé seul (écrire les GIF)
source = open(os.path.join(ICI, "apercus.py")).read()
sys.argv = ["apercus.py", A, tempfile.gettempdir()]   # apercus.py veut un dossier de sortie
G = {"__name__": "doublons"}
exec(compile(source, "apercus.py", "exec"), G)
PRESQUE = 0.9     # la part des pixels pareils sur l'union des deux sprites
DECALAGE = 1      # px
TAILLE = 3        # px : deux sprites dont la largeur ou la hauteur diffèrent de plus ne se comparent pas
NEUTRES = ("b001_09", "b061_")
RACCORDS = {(r, i) for avant, apres in G["PONTS"].values() for r, i in avant + apres}
K = 2             # agrandissement des images


def frames_de(morceaux, fichier):
    """Les frames de la planche que jouent les morceaux d'une case de l'aperçu fichier, (rangée, numéro), dans l'ordre,
    sans répétition ni frame créée, pose neutre ou raccord : ceux de PONTS partout, ceux de 08 dans 08 seulement, où
    l'accroupi est emprunté à 07."""
    vues = []
    for nom, debut, fin, envers, *_ in morceaux:
        if nom.startswith("cree:") or nom.startswith(NEUTRES):
            continue
        nom = G["sur_la_planche"](nom)   # les retouches de « retouche: » (06, b et h) ne font pas une autre frame
        n = len(G["rangee"](nom))
        if "tenue" in (debut, fin):
            t = G["tenue"](G["rangee"](nom))
            debut, fin = (t + 1, None) if debut == "tenue" else (debut, t)
        for i in range(debut or 1, (fin or n) + 1):
            if (nom, i) not in vues and (nom, i) not in RACCORDS | G["EMPRUNTS"].get(fichier, set()):
                vues.append((nom, i))
    return vues


IMAGES = {}


def image(f):
    """Le sprite rogné d'une frame (rangée, numéro), tel que l'aperçu le prend (poussières ôtées, sprites joints
    séparés)."""
    if f not in IMAGES:
        im = G["rangee"](f[0])[f[1] - 1]
        IMAGES[f] = im.crop(im.getbbox())
    return IMAGES[f]


def tableau(im):
    return np.asarray(im.convert("RGBA")).astype(int)


def pareils(a, b):
    """La part des pixels pleins pareils sur l'union des deux sprites, leurs pieds posés l'un sur l'autre, au meilleur
    décalage de DECALAGE px."""
    h, w = max(a.shape[0], b.shape[0]) + 2 * DECALAGE, max(a.shape[1], b.shape[1]) + 2 * DECALAGE
    def poser(t, dx, dy):
        toile = np.zeros((h, w, 4), int)
        y0, x0 = h - DECALAGE - t.shape[0] + dy, (w - t.shape[1]) // 2 + dx
        toile[y0:y0 + t.shape[0], x0:x0 + t.shape[1]] = t
        return toile
    ta = poser(a, 0, 0)
    pa = ta[..., 3] > 0
    meilleure = 0.0
    for dy in range(-DECALAGE, DECALAGE + 1):
        for dx in range(-DECALAGE, DECALAGE + 1):
            tb = poser(b, dx, dy)
            pb = tb[..., 3] > 0
            proches = pa & pb & (np.abs(ta[..., :3] - tb[..., :3]).sum(-1) < 60)
            meilleure = max(meilleure, proches.sum() / max(1, (pa | pb).sum()))
    return meilleure


PLEINS = {}
LIENS = {}


def pleins(f):
    if f not in PLEINS:
        PLEINS[f] = image(f).getchannel("A").point(lambda v: 255 if v else 0).histogram()[255]
    return PLEINS[f]


def ressemble(f, g):
    """Comment g redit f : « pixel », « presque » (PRESQUE), « miroir », « miroir presque », ou None ; la même
    réponse dans les deux sens, gardée."""
    if f == g:
        return "pixel"
    cle = tuple(sorted([f, g]))
    if cle not in LIENS:
        LIENS[cle] = comparer(f, g)
    return LIENS[cle]


def comparer(f, g):
    a, b = image(f), image(g)
    if abs(a.width - b.width) > TAILLE or abs(a.height - b.height) > TAILLE:
        return None
    # moins de PRESQUE pixels pleins chez l'un que chez l'autre : leur union ne peut en avoir PRESQUE de pareils
    if min(pleins(f), pleins(g)) < PRESQUE * max(pleins(f), pleins(g)):
        return None
    m = a.transpose(Image.FLIP_LEFT_RIGHT)
    if G["signature"](a) == G["signature"](b):
        return "pixel"
    if G["signature"](m) == G["signature"](b):
        return "miroir"
    if pareils(tableau(a), tableau(b)) >= PRESQUE:
        return "presque"
    if pareils(tableau(m), tableau(b)) >= PRESQUE:
        return "miroir presque"
    return None


# 04 bis, gardé par l'humain (D-0140), relie la nage de 04 à la pose debout par le saut de 07 bis : il redit leurs frames par
# construction, ses redites ne sont pas à décider
ASSEMBLES = {G["NAGE_ET_SAUT"]}


def cases():
    """Chaque case de chaque aperçu : (fichier, nom de la case, ses frames)."""
    sortie = []
    for fichier, _, _, liste in G["ACTIONS"]:
        if fichier in ASSEMBLES:
            continue
        noms = G["noms_cases"]([legende for _, legende, _, _ in liste])
        for (_, _, morceaux, _), nom in zip(liste, noms):
            vues = frames_de(morceaux, fichier)
            if vues:
                sortie.append((fichier, nom, vues))
    return sortie


# Du plus proche au plus lointain : une frame redite se montre avec celle qui la redit le mieux
RANGS = {"pixel": 0, "miroir": 1, "presque": 2, "miroir presque": 3}


def meilleure(f, vb):
    """La frame de vb qui redit le mieux f, et comment, ou None : f elle-même si vb la joue, sinon la première au
    pixel, sinon la plus proche (RANGS). La première trouvée ne suffit pas : une frame presque pareille peut venir
    avant la même frame, et l'image montrerait des différences qui n'existent pas (la revue, passe 14)."""
    if f in vb:
        return f, "pixel"
    trouvee = None
    for g in vb:
        r = ressemble(f, g)
        if r and (trouvee is None or RANGS[r] < RANGS[trouvee[1]]):
            trouvee = (g, r)
            if r == "pixel":
                break
    return trouvee


def mesurer():
    """Les paires de cases qui se redisent : pour chaque frame de la case a, la frame de la case b qui la redit le
    mieux, et comment (meilleure) ; la part des frames de chaque case que l'autre redit."""
    paires = []
    for (fa, na, va), (fb, nb, vb) in combinations(cases(), 2):
        redites = []
        for f in va:
            trouvee = meilleure(f, vb)
            if trouvee:
                redites.append((list(f), list(trouvee[0]), trouvee[1]))
        if redites:
            dans_a = sum(1 for g in vb if any(ressemble(g, f) for f in va))
            paires.append({"a": [fa, na, len(va)], "b": [fb, nb, len(vb)], "redites": redites,
                           "part_a": len(redites) / len(va), "part_b": dans_a / len(vb)})
    paires.sort(key=lambda p: (-max(p["part_a"], p["part_b"]), -len(p["redites"])))
    return paires


# Ce qui se redit et doit se redire, que la page nomme sans le proposer au retrait : deux versions d'une action, que
# l'humain a voulues l'une et l'autre (07 bis, D-0114 ; le coup de poing glissé et sur place, les mêmes images, D-0110)
VERSIONS = [({"07-saute", "07bis-saute-plus-longtemps"}, None), ({"05-coup-de-poing"}, ("glissé", "sur place"))]
SUITE = "tout à la suite"   # une case de 30 qui enchaîne toutes les autres, que l'humain a demandée en les gardant (D-0136)


def voulu(p):
    """Pourquoi une paire se redit comme il faut, ou None : une direction dessinée en miroir d'une autre dans la même
    action (la planche dessine la gauche en miroir de la droite, ou l'aperçu la fait du miroir de la droite), ou deux
    versions d'une action (VERSIONS)."""
    (fa, na, _), (fb, nb, _) = p["a"], p["b"]
    for fichiers, cotes in VERSIONS:
        if {fa, fb} <= fichiers and (fa != fb if cotes is None else
                                     {na.split(" · ")[0], nb.split(" · ")[0]} == set(cotes)):
            return "version"
    if fa == fb and SUITE in na + nb:
        return "version"
    if fa == fb:
        miroirs = {nom for fichier, _, _, liste in G["ACTIONS"] if fichier == fa
                   for (_, _, _, m), nom in zip(liste, G["noms_cases"]([l for _, l, _, _ in liste])) if m}
        if any(r.startswith("miroir") for _, _, r in p["redites"]) or {na, nb} & miroirs:
            return "miroir"
    return None


def differences(f, g):
    """La frame f, ses pixels qui diffèrent de g en magenta, si les deux ont la même taille ; sinon None."""
    a, b = image(f), image(g)
    if a.size != b.size:
        return None
    ta, tb = tableau(a), tableau(b)
    autre = np.abs(ta - tb).sum(-1) > 0
    marquee = ta.copy()
    marquee[autre] = [255, 0, 255, 255]
    return Image.fromarray(marquee.astype("uint8"), "RGBA")


def visuel(chemin, paire, par_ligne=12):
    """Les frames redites de la case a, chacune au-dessus de celle de la case b qui la redit, par_ligne paires de
    frames par bande ; quand une frame n'est redite que presque, une troisième rangée la montre, ses pixels qui
    diffèrent de l'autre en magenta (deux frames de même taille seulement)."""
    hauts = [tuple(f) for f, _, _ in paire["redites"]]
    bas = [tuple(g) for _, g, _ in paire["redites"]]
    presque = [r == "presque" and differences(f, g) is not None for (f, g), (_, _, r) in
               zip(zip(hauts, bas), paire["redites"])]
    rangees = [(paire["a"], [image(f) for f in hauts], hauts), (paire["b"], [image(g) for g in bas], bas)]
    if any(presque):
        rangees.append((("", "pixels qui diffèrent"), [differences(f, g) if p else None
                                                         for f, g, p in zip(hauts, bas, presque)], hauts))
    ims = [im for _, r, _ in rangees for im in r if im is not None]
    cw = max(im.width for im in ims) * K + 8
    ch = max(im.height for im in ims) * K + 8
    marge, legende, gauche = 8, 18, 230
    bandes = [range(k, min(k + par_ligne, len(hauts))) for k in range(0, len(hauts), par_ligne)]
    larg = marge * 2 + gauche + min(par_ligne, len(hauts)) * (cw + 4)
    haut_bande = len(rangees) * (ch + legende) + 10
    t = Image.new("RGB", (larg, marge * 2 + len(bandes) * haut_bande), (236, 232, 222))
    d = ImageDraw.Draw(t)
    for b, bande in enumerate(bandes):
        for k, (case, images, frames) in enumerate(rangees):
            y = marge + b * haut_bande + k * (ch + legende)
            nom = f"{case[0].split('-')[0]} · {case[1]}" if case[0] else case[1]
            d.text((marge, y + ch // 2 - 8), nom[:28], font=G["F"], fill=(85, 84, 81))
            if len(nom) > 28:
                d.text((marge, y + ch // 2 + 8), nom[28:56], font=G["F"], fill=(85, 84, 81))
            for j, i in enumerate(bande):
                if images[i] is None:
                    continue
                f, im = frames[i], images[i]
                x = marge + gauche + j * (cw + 4)
                d.rectangle([x, y, x + cw - 1, y + ch - 1], fill=(226, 221, 209))
                grand = im.resize((im.width * K, im.height * K), Image.NEAREST)
                t.paste(grand, (x + (cw - grand.width) // 2, y + ch - 4 - grand.height), grand)
                d.text((x, y + ch + 2), f"{f[0]}#{f[1]}", font=G["F"], fill=(85, 84, 81))
    t.save(chemin)


# Les trois doublons qui redisent une case entière, montrés en mouvement, côte à côte (D-0142 : « j'aimerais un visuel sur ces
# doublons en question ») : le nom du GIF, son titre, sa durée d'image, ses rangées de cases. Une case : ce qu'on en propose,
# sa légende, l'aperçu et la rangée de cases dont elle vient, et la case à côté de laquelle ses images se comparent.
RETIRER, RESTE = ("À RETIRER ?", (178, 58, 38)), ("RESTE", (38, 110, 62))
EN_MOUVEMENT = [
    ("a-21-dans-10", "21 est le début de 10 : les mêmes images, puis 10 continue", 80,
     [[(RETIRER, "21 · avale un champignon", "21-avale-une-boule", 0), (RESTE, "10 · mange un champignon, puis rit", "10-rit", 1)]]),
    ("b-36-deux-versions", "36 a deux versions du même rugissement (au ralenti) ; en magenta, les pixels qui changent", 200,
     [[(RETIRER, "36 · de dos, b055_01", "36-rugit-bras-ecartes", 0), (RESTE, "36 · de dos, b102_01", "36-rugit-bras-ecartes", 2)],
      [(RETIRER, "36 · de face, b055_02", "36-rugit-bras-ecartes", 1), (RESTE, "36 · de face, b102_02", "36-rugit-bras-ecartes", 3)]]),
    ("c-rit-dans-10", "Dans 10, la case de gauche est la fin de celle de droite", 80,
     [[(RESTE, "10 · rit", "10-rit", 0), (RESTE, "10 · mange un champignon, puis rit", "10-rit", 1)]]),
]
# Ce que l'on propose de retirer : l'aperçu, ses cases (toutes sans rien dire), et leurs rangées de la planche.
PROPOSES = [("21-avale-une-boule", None), ("36-rugit-bras-ecartes", [0, 1])]


def cases_de(fichier):
    """Les cases d'un aperçu, et s'il se joue une fois ou en boucle."""
    return next((cases, mode) for f, _, mode, cases in G["ACTIONS"] if f == fichier)


def jouee(fichier, k):
    """Les frames de la case k d'un aperçu, chacune et sa place, comme son GIF les pose."""
    cases, mode = cases_de(fichier)
    _, _, morceaux, miroir = cases[k]
    return G["recentrer"](G["sequence"](morceaux, miroir), mode, fichier in G["VOL"], fichier in G["PAR_LES_PIEDS"]), mode


def animer(nom, titre_, duree, lignes, dossier):
    """Un GIF : les cases de deux aperçus qui se redisent, jouées ensemble. Deux actions s'alignent sur leurs images pareilles,
    la plus courte attendant son tour, puis tenant sa fin, pâlie ; deux boucles, image par image, et une troisième case y
    marque en magenta les pixels qui changent."""
    signe = lambda s: [G["signature"](im) for im, _ in s]
    plan = []   # par ligne : [(ce qu'on propose, légende, frames par image du GIF, pâlie ou non)]
    for (qa, la, fa, ka), (qb, lb, fb, kb) in lignes:
        (a, mode), (b, _) = jouee(fa, ka), jouee(fb, kb)
        if mode == "action":
            sa, sb = signe(a), signe(b)
            debut = next((i for i in range(len(b) - len(a) + 1) if sb[i:i + len(a)] == sa), None)
            if debut is None:
                raise SystemExit(f"{nom} : {la} n'est plus tout entier dans {lb}")
            dedans = lambda i: debut <= i < debut + len(a)
            plan.append([(qa, la, [a[min(max(i - debut, 0), len(a) - 1)] for i in range(len(b))], [not dedans(i) for i in range(len(b))]),
                         (qb, lb, b, [False] * len(b))])
        else:
            marques = []
            for (ia, pa), (ib, _) in zip(a, b):
                ca, cb = ia.crop(ia.getbbox()), ib.crop(ib.getbbox())
                ta, tb = tableau(ca), tableau(cb)
                if ta.shape != tb.shape:
                    raise SystemExit(f"{nom} : {la} et {lb} n'ont plus la même taille")
                ta[np.abs(ta - tb).sum(-1) > 0] = [255, 0, 255, 255]
                marques.append((Image.fromarray(ta.astype("uint8"), "RGBA"), (pa[0] + ia.getbbox()[0], pa[1] + ia.getbbox()[1])))
            non = [False] * len(a)
            plan.append([(qa, la, a, non), (qb, lb, b, non), (("DIFFÉRENCE", (150, 0, 150)), "les pixels qui changent", marques, non)])
    toutes = [f for ligne in plan for _, _, s, _ in ligne for f in s]
    cw = round(2 * max(max(-p[0], p[0] + im.width) for im, p in toutes)) * K + 16
    ch = round(max(-p[1] for _, p in toutes)) * K + 12
    mesure = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    cw = max([cw] + [round(mesure.textlength(l, font=G["F"])) for ligne in plan for _, l, _, _ in ligne])
    colonnes, marge, ecart = max(map(len, plan)), 12, 14
    larg = 2 * marge + colonnes * cw + (colonnes - 1) * ecart
    titre_ = G["plier"](titre_, larg - 2 * marge, G["FB"])
    entete = 20 + 19 * (titre_.count("\n") + 1)
    bande = ch + 52
    images = []
    for i in range(len(plan[0][0][2])):
        t = Image.new("RGBA", (larg, entete + bande * len(plan)), (236, 232, 222, 255))
        d = ImageDraw.Draw(t)
        d.multiline_text((marge, 8), titre_, font=G["FB"], fill=(85, 84, 81), spacing=3)
        for l, ligne in enumerate(plan):
            for c, ((mot, couleur), legende, s, palie) in enumerate(ligne):
                x, y = marge + c * (cw + ecart), entete + l * bande
                d.text((x, y), mot, font=G["FB"], fill=couleur)
                d.rectangle([x, y + 20, x + cw - 1, y + 20 + ch - 1], fill=(226, 221, 209), outline=couleur, width=2)
                im, (px, py) = s[i]
                grand = im.resize((im.width * K, im.height * K), Image.NEAREST)
                if palie[i]:
                    grand.putalpha(grand.getchannel("A").point(lambda v: v // 4))
                t.alpha_composite(grand, (x + cw // 2 + round(px * K), y + 20 + ch - 6 + round(py * K)))
                d.text((x, y + 22 + ch), legende, font=G["F"], fill=(85, 84, 81))
        images.append(t.convert("RGB"))
    durees = [duree] * len(images)
    if len(images) > 8:
        durees[-1] = 600
    images[0].save(os.path.join(dossier, f"{nom}.gif"), save_all=True, append_images=images[1:], duration=durees, loop=0)


def touchees():
    """Pour chaque retrait proposé : ses rangées de la planche, et les autres aperçus qui les jouent."""
    joue = lambda cases: {f[0] for _, _, morceaux, _ in cases for f in frames_de(morceaux, None)}
    sortie = []
    for fichier, lesquelles in PROPOSES:
        cases, _ = cases_de(fichier)
        partent = cases if lesquelles is None else [cases[k] for k in lesquelles]
        rangees = joue(partent)
        restent = [(f, [c for c in cs if c not in partent] if f == fichier else cs) for f, _, _, cs in G["ACTIONS"]]
        sortie.append((fichier, sorted(rangees), [f for f, cs in restent if rangees & joue(cs)]))
    return sortie


def titre(fichier):
    return next(t for f, t, _, _ in G["ACTIONS"] if f == fichier)


def numero(fichier):
    return G["numero"](fichier)


def a_decider(paires):
    """Les paires à décider, réunies par paire d'aperçus : les groupes dans l'ordre de la plus grande part redite de
    leurs paires, et dans chacun ses paires dans le même ordre."""
    groupes = {}
    for p in paires:
        if not voulu(p):
            groupes.setdefault((p["a"][0], p["b"][0]), []).append(p)
    part = lambda p: (max(p["part_a"], p["part_b"]), len(p["redites"]))
    for g in groupes.values():
        g.sort(key=part, reverse=True)
    return [p for g in sorted(groupes.values(), key=lambda g: part(g[0]), reverse=True) for p in g]


def page(paires, dossier):
    """README.md dans dossier : les paires à décider, chacune avec ses liens, son image et ce qui se redit ; puis
    celles qui se redisent comme il faut, nommées."""
    valide = lambda f: f" (validé, {G['VALIDES'][f]})" if f in G["VALIDES"] else ""
    lien = lambda f: f"[{numero(f)}](../{f}.gif)"
    comment = lambda p: ", ".join(f"{sum(1 for *_, r in p['redites'] if r == m)} {m}"
                                  for m in ("pixel", "presque", "miroir", "miroir presque")
                                  if any(r == m for *_, r in p["redites"]))
    with open(os.path.join(dossier, "README.md"), "w") as sortie:
        sortie.write("# Les doublons des aperçus de la planche 11\n\n"
                     "Faits par `doublons.py` (D-0119, D-0123, T-0066) : les frames de la planche qu'une case d'un\n"
                     "aperçu redit d'une autre case, du même aperçu ou d'un autre, validés compris. Une frame est\n"
                     f"redite **au pixel** (la même image), **presque** (au moins {PRESQUE:.0%} de leurs pixels pleins\n"
                     f"pareils, au meilleur décalage de {DECALAGE} px), ou en **miroir**. Ne comptent ni les frames\n"
                     "créées, ni la pose debout et la respiration, que beaucoup d'actions partagent pour en partir ou y\n"
                     "revenir, ni les raccords que 06 et 08 empruntent à d'autres actions. Les mesures sont dans\n"
                     "`doublons.json`.\n\n"
                     "Sous chaque paire, une image : en haut, les frames redites de la première case ; en dessous,\n"
                     "sous chacune, la frame de la seconde case qui la redit, avec son nom dans la recette\n"
                     "(`rangée#frame`) ; quand elle n'est redite que presque, une troisième rangée marque en magenta\n"
                     "les pixels qui diffèrent (deux frames de même taille seulement). La part dit combien des frames\n"
                     "de chaque case l'autre redit.\n\n"
                     "## En mouvement : les doublons complets\n")
        for nom, titre_, _, _ in EN_MOUVEMENT:
            sortie.write(f"\n![{titre_}]({nom}.gif)\n")
        sortie.write("\n## Ce que retirer change aux animations validées\n\n"
                     "Décidé le 23 décembre 2026 (D-0143, C-0024) : rien ne se retire. Chaque animation garde son nom et se joue ;\n"
                     "à l'extraction, une même image ne se stockera qu'une fois. Le tableau dit ce que retirer aurait changé.\n\n"
                     "Retirer, c'est ne plus montrer ni extraire deux fois la même chose : l'aperçu ou la case part, les images de la\n"
                     "planche restent. Aucune autre animation ne change d'une image, sinon de numéro.\n\n"
                     "| À retirer ? | Ses rangées de la planche | Qui d'autre les joue, et ne change pas |\n| --- | --- | --- |\n")
        for fichier, rangees, autres in touchees():
            quoi = f"{lien(fichier)}{valide(fichier)}" + ("" if dict(PROPOSES)[fichier] is None else ", ses deux cases `b055`")
            sortie.write(f"| {quoi} | {', '.join(f'`{r}`' for r in rangees)} | "
                         f"{', '.join(lien(f) + valide(f) for f in autres) or 'aucune ; 36 garde les deux mêmes en `b102`'} |\n")
        sortie.write("\n## Tout ce qui se redit\n")
        precedent = None
        for p in a_decider(paires):
            (fa, na, ta), (fb, nb, tb) = p["a"], p["b"]
            groupe = (fa, fb)
            if groupe != precedent:
                entete = (f"{lien(fa)} — {titre(fa)}{valide(fa)}" if fa == fb else
                          f"{lien(fa)} — {titre(fa)}{valide(fa)} ; {lien(fb)} — {titre(fb)}{valide(fb)}")
                sortie.write(f"\n### {entete}\n")
                precedent = groupe
            sortie.write(f"\n**{numero(fa)} · {na}** et **{numero(fb)} · {nb}** ({p['image']}) : "
                         f"{len(p['redites'])} frame{'s' if len(p['redites']) > 1 else ''} redite{'s' if len(p['redites']) > 1 else ''} ({comment(p)}) ; {p['part_a']:.0%} des {ta} frames de la "
                         f"première, {p['part_b']:.0%} des {tb} de la seconde.\n\n![{numero(fa)} et {numero(fb)}]"
                         f"({p['image']})\n")
        sortie.write("\n## Ce qui se redit comme il faut\n\n"
                     "Nommé ici, sans image, et pas proposé au retrait : une direction dessinée en miroir d'une autre\n"
                     "dans la même action, dont le jeu a besoin (la planche dessine souvent la gauche en miroir de la\n"
                     "droite, et l'aperçu fait la gauche de 06 du miroir de la droite) ; et deux versions\n"
                     "d'une action que l'humain a voulues l'une et l'autre : 07 et 07 bis (D-0114), le coup de poing\n"
                     "glissé et sur place de 05, faits des mêmes images (D-0110), et dans 30, la case qui enchaîne toutes\n"
                     "les autres (D-0136).\n\n")
        for nature, mots in (("miroir", "En miroir"), ("version", "Versions")):
            liste_ = [p for p in paires if voulu(p) == nature]
            groupes = {}
            for p in liste_:
                groupes.setdefault((p["a"][0], p["b"][0]), []).append(f"{p['a'][1]} et {p['b'][1]}")
            # deux versions se redisent dans toutes leurs cases : l'aperçu suffit à les nommer
            sortie.write(f"- **{mots}** : " + " ; ".join(
                f"{numero(fa)}{'' if fa == fb else ' et ' + numero(fb)}"
                + (f" ({', '.join(c)})" if nature == "miroir" else "")
                for (fa, fb), c in groupes.items()) + "\n")


if __name__ == "__main__":
    os.makedirs(SORTIE, exist_ok=True)
    mesure = os.path.join(SORTIE, "doublons.json")
    paires = json.load(open(mesure)) if REPRENDRE else mesurer()
    for p in paires:
        p.pop("image", None)
    for k, p in enumerate(a_decider(paires)):
        p["image"] = f"{k + 1:02d}.png"
    with open(mesure, "w") as f:
        json.dump(paires, f, ensure_ascii=False, indent=1)
        f.write("\n")
    for p in paires:
        if "image" in p:
            visuel(os.path.join(SORTIE, p["image"]), p)
    for nom, titre_, duree, lignes in EN_MOUVEMENT:
        animer(nom, titre_, duree, lignes, SORTIE)
    page(paires, SORTIE)
    print("doublons écrits sous", SORTIE, ":", sum(1 for p in paires if "image" in p), "paires à décider sur",
          len(paires))
