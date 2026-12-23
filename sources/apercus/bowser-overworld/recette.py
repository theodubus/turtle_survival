# La recette de l'extraction de la planche 11 (T-0068, ADR-0009), écrite depuis les aperçus que l'humain a validés : les mêmes
# images, aux mêmes places, au même rythme qu'apercus.py, dont tout vient. À relancer si un aperçu change :
#   node outils/extraire-planche.js sources/apercus/bowser-overworld/possibilites.json <frames>
#   python3 sources/apercus/bowser-overworld/recette.py <frames> <sortie>
# <sortie> reçoit deux fichiers, dont la copie de référence est dans sources/planches/ :
# - bowser-overworld-atelier.png, les images que la planche n'a pas telles quelles : créées, retouchées, ou séparées d'une
#   voisine qui les touche ;
# - bowser-overworld.json, la recette : chaque image, son rectangle sur la planche ou sur l'atelier, une fois chacune, son
#   miroir compris ; et chaque animation, par son nom, ses séries, les images qu'elles jouent, où et combien de temps.
# L'outil en fait assets/bowser (outils/feuille.js).
import json, math, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
import apercus as A

ICI = os.path.dirname(os.path.abspath(__file__))
PLANCHE = os.path.join(ICI, "../../planches/bowser-overworld.png")
ECART = 2        # px entre deux images de l'atelier
LARGEUR = 640    # px : la largeur de l'atelier, au plus
MIROIR = {"g": "d", "hg": "hd", "bg": "bd"}
# Ce qui commence couché et finit sur ses pieds : ce sont ceux de la dernière image qui sont au sol.
SE_RELEVE = {("se_releve", "version_1"), ("se_releve", "version_2"), ("blesse", "se_redresse")}
# Ce qui ne commence pas les pieds au sol, et garde la place de son aperçu : la carapace et lui qui culbutent, la boule qui
# roule, posée par sa pique la plus basse, et lui qui tombe du ciel, posé quand il s'écrase.
EN_L_AIR = {"carapace_culbute", "culbute", "boule_a_pics", "tombe_du_ciel"}

# Le nom de chaque aperçu, et ceux de ses cases quand ce ne sont pas ses directions, dans l'ordre d'ACTIONS. Une case seule
# n'a pas besoin de nom : « seule ».
NOMS = {
    "01-marche": "marche", "02-debout": "debout", "03-respire": "respire", "04-nage": "nage",
    "04bis-entre-et-sort-de-la-nage": "nage_entre_et_sort",
    "05-coup-de-poing": ("coup_de_poing", [f"{facon}_{d}" for facon in ("glisse", "sur_place") for d in A.HUIT]),
    "06-souffle-de-feu": "souffle_de_feu", "07-saute": "saute", "07bis-saute-plus-longtemps": "saute_plus_longtemps",
    "08-carapace": "carapace", "09-carapace-culbute": ("carapace_culbute", [f"serie_{k}" for k in range(1, 9)]),
    "10-rit": ("rit", ["rit", "mange_puis_rit"]), "11-tombe-a-plat-ventre": "tombe_a_plat_ventre", "12-livre": "livre",
    "13-leve-le-poing": "leve_le_poing",
    "14-boule-a-pics": ("boule_a_pics", ["h", "hd", "d", "bd", "autre_1", "autre_2", "autre_3"]),
    "15-culbute": "culbute", "16-tombe-du-ciel": "tombe_du_ciel", "17-se-releve": ("se_releve", ["version_1", "version_2"]),
    "18-pousse": ("pousse", ["d", "g"]), "19-poings-serres": ("poings_serres", ["h", "d", "b", "g", "b_poings_baisses"]),
    "20-tire-arc-boute": ("tire_arc_boute", ["dents_serrees", "yeux_plisses", "tete_rejetee"]),
    "21-avale-une-boule": "avale_un_champignon", "22-avale-une-carapace": "avale_une_carapace",
    "23-bouffees-de-profil": ("bouffees", ["d", "g"]), "24-pleure": "pleure",
    "25-joint-les-mains-et-ricane": "joint_les_mains_et_ricane", "26-bras-croises": ("bras_croises", ["version_1", "version_2"]),
    "27-tend-le-bras": "tend_le_bras", "28-parle": "parle", "29-boxe": "boxe",
    "30-poing-au-ciel-et-rage": ("poing_au_ciel_et_rage", [f"{quoi}_{d}" for quoi in ("a_la_suite", "poing_au_ciel", "tete_a_mi_hauteur", "tete_levee")
                                                          for d in ("g", "d")]),
    "31-grand-coup-de-poing": "grand_coup_de_poing", "32-saute-sur-place": "saute_sur_place",
    "33-blesse": ("blesse", ["se_redresse", "crie", "parle", "regarde", "tourne_la_tete", "ouvre_la_main"]),
    "34-regarde-a-gauche-et-a-droite": "regarde_a_gauche_et_a_droite", "35-se-tourne-et-crie": "se_tourne_et_crie",
    "36-rugit-bras-ecartes": ("rugit_bras_ecartes", ["version_1_h", "version_1_b", "version_2_h", "version_2_b", "gueule_ouverte_b"]),
    "37-se-gonfle-et-se-tourne": "se_gonfle_et_se_tourne", "38-etale-se-redresse-et-boude": "etale_se_redresse_et_boude",
}


def series(fichier, cases):
    """Le nom de l'animation, et celui de chacune de ses séries."""
    nom = NOMS[fichier]
    if not isinstance(nom, str):
        nom, noms = nom
    elif all(isinstance(c, str) for c, *_ in cases):
        noms = [c for c, *_ in cases]
    elif len(cases) == 1:
        noms = ["seule"]
    else:
        raise SystemExit(f"{fichier} : ses cases n'ont pas de nom")
    if len(noms) != len(cases) or len(set(noms)) != len(noms):
        raise SystemExit(f"{fichier} : {len(cases)} cases, {len(noms)} noms")
    return nom, noms


def jouer(cle):
    """Une case d'un aperçu : ses images, leur coin compté depuis le milieu de Bowser, sous ses pieds, en pixels. Ses pieds sont
    ceux de la première image, sauf en l'air (EN_L_AIR) : l'aperçu pose sur le bas de sa case l'image la plus basse, qu'elle soit
    en plein saut, ou une semelle dessinée plus bas que les pieds, et Bowser sautait d'une action à l'autre (ADR-0004)."""
    a, c = cle
    fichier, _, mode, cases = A.ACTIONS[a]
    _, _, morceaux, miroir = cases[c]
    s = A.recentrer(A.sequence(morceaux, miroir), mode, fichier in A.VOL, fichier in A.PAR_LES_PIEDS)
    nom = NOMS[fichier]
    dy = 0 if (nom if isinstance(nom, str) else nom[0]) in EN_L_AIR else s[0][1][1] + s[0][0].getbbox()[3]
    return cle, [(np.asarray(im), x, y - dy) for im, (x, y) in s]


def caler(animations, debouts):
    """Pose les séries les unes sur les autres, en place : une image au même endroit dans toutes celles qui la jouent, pour que
    Bowser passe de l'une à l'autre sans sauter. La pose debout d'abord, puis les actions qui en partent (debouts), puis, dans
    l'ordre, chacune des autres sur la première image qu'elle partage avec une série déjà posée ; sans image partagée, elle garde
    ses pieds au sol."""
    places = {}
    toutes = [(nom, serie) for nom, s in animations.items() for serie in s]
    for nom, serie in sorted(toutes, key=lambda k: (k[0] != "debout", k not in debouts)):   # le tri garde l'ordre des autres
        poses = animations[nom][serie]
        if (nom, serie) in SE_RELEVE:
            bas = poses[-1]["y"] + poses[-1]["h"]
            for p in poses:
                p["y"] -= bas
        ou = lambda p: (p["image"], p["miroir"] and not p["symetrique"])
        commune = next((p for p in poses if ou(p) in places), None)
        if commune and nom not in EN_L_AIR:
            x, y = places[ou(commune)]
            dx, dy = x - commune["x"], y - commune["y"]
            for p in poses:
                p["x"], p["y"] = p["x"] + dx, p["y"] + dy
        for p in poses:
            places.setdefault(ou(p), (p["x"], p["y"]))


def rogner(t):
    """L'image rognée sur ses pixels pleins, rien sous les transparents, et le coin de ce qui reste."""
    t = t.copy()
    t[t[..., 3] == 0] = 0
    ys, xs = np.nonzero(t[..., 3])
    return t[ys.min():ys.max() + 1, xs.min():xs.max() + 1], int(xs.min()), int(ys.min())


cle_de = lambda t: (t.shape[1], t.shape[0], t.tobytes())


def sprites():
    """Le rectangle de chaque sprite de la planche, par son image : ceux des cellules de possibilites.json."""
    planche = np.array(Image.open(PLANCHE).convert("RGBA"))
    planche[planche[..., 3] == 0] = 0
    ou = {}
    for animation in json.load(open(os.path.join(ICI, "possibilites.json")))["animations"]:
        for g in animation["grilles"]:
            for l in range(g["lignes"]):
                for c in range(g["colonnes"]):
                    x, y = g["x"] + c * g.get("pasX", g["largeur"]), g["y"] + l * g.get("pasY", g["hauteur"])
                    t, dx, dy = rogner(planche[y:y + g["hauteur"], x:x + g["largeur"]])
                    ou.setdefault(cle_de(t), [x + dx, y + dy, t.shape[1], t.shape[0]])
    return ou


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


def miroir_de(serie, autre):
    """La série est-elle le miroir de l'autre, à un pixel près de côté, le même pour toutes ses images ? Le demi-pixel du
    milieu de Bowser s'arrondit d'un côté ou de l'autre."""
    if len(serie) != len(autre):
        return False
    ecarts = {a["x"] + b["x"] + b["l"] for a, b in zip(serie, autre)}
    return len(ecarts) == 1 and abs(ecarts.pop()) <= 1 and all(
        (a["image"], a["y"], a["ms"]) == (b["image"], b["y"], b["ms"]) and (a["miroir"] != b["miroir"] or a["symetrique"]) for a, b in zip(serie, autre))


def main(sortie):
    cles = [(a, c) for a, (fichier, *_) in enumerate(A.ACTIONS) if fichier in NOMS for c in range(len(A.ACTIONS[a][3]))]
    oubliees = [f for f, *_ in A.ACTIONS if f not in NOMS and f != "00-calage"]   # 00 ne montre que le calage
    if oubliees:
        raise SystemExit(f"sans nom : {oubliees}")
    with Pool() as p:
        jouees = dict(p.map(jouer, sorted(cles, key=lambda k: -len(A.ACTIONS[k[0]][3][k[1]][2])), chunksize=1))
    ou, rangs, images, faites, boucles, debouts = sprites(), {}, [], {}, {}, set()
    for a, (fichier, _, mode, cases) in enumerate(A.ACTIONS):
        if fichier not in NOMS:
            continue
        nom, noms = series(fichier, cases)
        longueurs = [len(jouees[a, c]) for c in range(len(cases))]
        faites[nom] = {}
        for c, (serie, (debuts, tour)) in enumerate(zip(noms, A.rythme(fichier, [k for k, *_ in cases], longueurs))):
            poses = []
            for (t, x, y), debut, fin in zip(jouees[a, c], debuts, debuts[1:] + [tour]):
                t, dx, dy = rogner(t)
                cle, retournee = cle_de(t), cle_de(t[:, ::-1])
                if cle not in rangs and retournee not in rangs:
                    # rangée comme la planche la dessine, sinon comme l'aperçu la joue
                    k = retournee if cle not in ou and retournee in ou else cle
                    rangs[k] = len(images)
                    images.append((ou.get(k), t if k == cle else t[:, ::-1]))
                k = cle if cle in rangs else retournee
                poses.append({"image": rangs[k], "x": math.floor(x + dx + 0.5), "y": math.floor(y + dy + 0.5), "l": t.shape[1], "h": t.shape[0],
                              "ms": fin - debut, "miroir": k != cle, "symetrique": cle == retournee})
            faites[nom][serie] = poses
            morceaux = cases[c][2]
            boucles[nom, serie] = mode == "boucle" or any(m[4] == A.REMPLIR for m in morceaux)
            if morceaux[0][0] == A.R(1, 9):
                debouts.add((nom, serie))
    caler(faites, debouts)
    animations = {}
    for fichier, titre, *_ in A.ACTIONS:
        if fichier not in NOMS:
            continue
        nom = NOMS[fichier] if isinstance(NOMS[fichier], str) else NOMS[fichier][0]
        ecrites = {}
        for serie, poses in faites[nom].items():
            debut, _, d = serie.rpartition("_")
            droite = f"{debut}_{MIROIR[d]}" if debut and d in MIROIR else MIROIR.get(d)
            if droite in faites[nom] and miroir_de(poses, faites[nom][droite]):
                ecrites[serie] = {"miroir": droite}
            else:
                ecrites[serie] = {"boucle": boucles[nom, serie], "poses": [[p["image"], p["x"], p["y"], p["ms"], *([1] if p["miroir"] else [])] for p in poses]}
        animations[nom] = {"apercu": fichier, "titre": titre, "series": ecrites}
    feuille, places = atelier([t for rect, t in images if rect is None])
    restent = iter(places)
    rects = [rect or [*next(restent), 1] for rect, _ in images]
    feuille.save(os.path.join(sortie, "bowser-overworld-atelier.png"), optimize=True)
    with open(os.path.join(sortie, "bowser-overworld.json"), "w") as f:
        serre = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
        f.write('{\n    "personnage": "bowser",\n    "planches": ["bowser-overworld.png", "bowser-overworld-atelier.png"],\n    "images": [\n')
        f.write(",\n".join("        " + ",".join(serre(r) for r in rects[k:k + 8]) for k in range(0, len(rects), 8)))
        f.write('\n    ],\n    "animations": {\n')
        f.write(",\n".join(f'        "{nom}": {{"apercu": {serre(d["apercu"])}, "titre": {serre(d["titre"])}, "series": {{\n'
                           + ",\n".join(f'            "{s}": {serre(v)}' for s, v in d["series"].items()) + "\n        }}"
                           for nom, d in animations.items()))
        f.write("\n    }\n}\n")
    toutes = [v for d in animations.values() for v in d["series"].values()]
    print(f"{len(animations)} animations, {len(toutes)} séries dont {sum('miroir' in v for v in toutes)} miroirs, "
          f"{len(images)} images dont {len(places)} à l'atelier, pour {sum(len(s) for s in jouees.values())} jouées")


if __name__ == "__main__":
    main(sys.argv[2])
