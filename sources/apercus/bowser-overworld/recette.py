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
import os, sys
from multiprocessing import Pool
import numpy as np
import apercus as A

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(1, os.path.dirname(ICI))
from personnage import Images, ecrire, ecrire_series, ou, sprites

PLANCHE = os.path.join(ICI, "../../planches/bowser-overworld.png")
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
        commune = next((p for p in poses if ou(p) in places), None)
        if commune and nom not in EN_L_AIR:
            x, y = places[ou(commune)]
            dx, dy = x - commune["x"], y - commune["y"]
            for p in poses:
                p["x"], p["y"] = p["x"] + dx, p["y"] + dy
        for p in poses:
            places.setdefault(ou(p), (p["x"], p["y"]))


def main(sortie):
    cles = [(a, c) for a, (fichier, *_) in enumerate(A.ACTIONS) if fichier in NOMS for c in range(len(A.ACTIONS[a][3]))]
    oubliees = [f for f, *_ in A.ACTIONS if f not in NOMS and f != "00-calage"]   # 00 ne montre que le calage
    if oubliees:
        raise SystemExit(f"sans nom : {oubliees}")
    with Pool() as p:
        jouees = dict(p.map(jouer, sorted(cles, key=lambda k: -len(A.ACTIONS[k[0]][3][k[1]][2])), chunksize=1))
    images, faites, boucles, debouts = Images(sprites(PLANCHE, os.path.join(ICI, "possibilites.json"))), {}, {}, set()
    for a, (fichier, _, mode, cases) in enumerate(A.ACTIONS):
        if fichier not in NOMS:
            continue
        nom, noms = series(fichier, cases)
        longueurs = [len(jouees[a, c]) for c in range(len(cases))]
        faites[nom], boucles[nom] = {}, {}
        for c, (serie, (debuts, tour)) in enumerate(zip(noms, A.rythme(fichier, [k for k, *_ in cases], longueurs))):
            faites[nom][serie] = [images.pose(t, x, y, fin - debut) for (t, x, y), debut, fin in zip(jouees[a, c], debuts, debuts[1:] + [tour])]
            morceaux = cases[c][2]
            boucles[nom][serie] = mode == "boucle" or any(m[4] == A.REMPLIR for m in morceaux)
            if morceaux[0][0] == A.R(1, 9):
                debouts.add((nom, serie))
    caler(faites, debouts)
    animations = {}
    for fichier, titre, *_ in A.ACTIONS:
        if fichier in NOMS:
            nom = NOMS[fichier] if isinstance(NOMS[fichier], str) else NOMS[fichier][0]
            animations[nom] = {"apercu": fichier, "titre": titre, "series": ecrire_series(faites[nom], boucles[nom])}
    ecrire(sortie, "bowser", "bowser-overworld", "bowser-overworld", images, animations)


if __name__ == "__main__":
    main(sys.argv[2])
