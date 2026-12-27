# La recette de l'extraction de la planche 9 (T-0103, ADR-0009, ADR-0012), écrite depuis les aperçus que l'humain a validés (D-0187) et la marche recolorée (D-0155) :
# les mêmes images, aux mêmes places, au même rythme qu'apercus.py et recolorer.py, dont tout vient. À relancer si un aperçu change :
#   node outils/extraire-planche.js sources/apercus/dark-bowser/possibilites.json <frames>
#   node outils/extraire-planche.js sources/apercus/bowser-overworld/possibilites.json <frames11>
#   python3 sources/apercus/dark-bowser/recette.py <frames> <frames11> <sortie>
#   node outils/extraire-planche.js sources/planches/dark-bowser-animations.json assets --remplacer
# <sortie> reçoit deux fichiers, dont la copie de référence est dans sources/planches/ : dark-bowser-atelier.png, les images que la planche n'a pas telles
# quelles, créées, recolorées ou retouchées, et dark-bowser-animations.json, la recette (../personnage.py). dark-bowser.json, à côté, est celle d'assets/player_fantome.
import multiprocessing, os, sys
import numpy as np
from PIL import Image
import apercus as A
import cri, recolorer
from cases import HUIT

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(1, os.path.dirname(ICI))
from personnage import Images, droite_de, ecart_du_miroir, ecrire, ecrire_series, ou, sprites

# Le nom de chaque animation, celui du classique quand il fait la même ; ses séries sont ses directions, celle qui n'en a qu'une est « seule ». Le classique a deux coups de
# poing, glissé et sur place : celui de Dark Bowser est le second, et le dit de même
NOMS = {
    "01-flotte-huit-directions": "flotte_visage_blanc", "02-se-forme-en-s-assemblant": "se_forme_en_s_assemblant", "03-flotte": "flotte", "04-marche-de-dos": "marche_de_dos",
    "05-debout": "debout", "06-coup-de-poing-en-flottant": "coup_de_poing_en_flottant", "07-coup-de-poing-debout": "coup_de_poing", "08-aspire-et-souffle": "aspire_et_souffle",
    "09-rugit-en-flottant": "rugit_en_flottant", "10-rugit-debout": "rugit_debout", "11-se-pose-sur-ses-jambes": "se_pose_sur_ses_jambes", "12-boule-a-pics": "boule_a_pics",
    "13-culbute": "culbute", "14-petite-boule-a-pics": "petite_boule_a_pics", "15-se-pose-puis-rugit": "se_pose_puis_rugit", "16-rugit-sur-ses-jambes": "rugit_sur_ses_jambes",
}
FACON = {"coup_de_poing": "sur_place_"}
MARCHE = ("marche", "essai-marche-recoloree", "Marche, dans les huit directions : celle du Bowser classique, recolorée en Dark Bowser")

# Où le point au sol tombe dans chaque animation (ADR-0012), dans l'ordre où elles se posent. SUR_PLACE : ses images sont déjà à la place de celles du classique. SUR : la même silhouette
# qu'une pose déjà posée, (l'animation, la pose, la sienne), dans la même direction ; CLASSIQUE, d'une du classique, (l'animation, sa série, celle de même nom si None). AU_SOL :
# son point le plus bas. Les autres, sur la première image qu'elles partagent avec ce qui est posé ; ARRIVE, sur la dernière : il part en flottant, et finit debout.
# Et une direction de gauche qui retourne celle de droite se pose en miroir
SUR_PLACE = ("rugit_sur_ses_jambes", "coup_de_poing")
SUR = {"rugit_en_flottant": ("rugit_sur_ses_jambes", 18, 18), "flotte_visage_blanc": ("flotte", 0, 0)}
CLASSIQUE = {"marche": ("marche", None), "marche_de_dos": ("marche", "h"), "boule_a_pics": ("boule_a_pics", None), "culbute": ("culbute", None)}
AU_SOL = ("petite_boule_a_pics",)
ARRIVE = ("se_pose_puis_rugit",)
ORDRE = [*SUR_PLACE, "debout", "rugit_en_flottant", "flotte", "coup_de_poing_en_flottant", "aspire_et_souffle", "flotte_visage_blanc", "se_forme_en_s_assemblant",
         "se_pose_puis_rugit", "se_pose_sur_ses_jambes", "rugit_debout", *CLASSIQUE, *AU_SOL]


def jouer(cle):
    """Les images d'une case d'un aperçu, et leur place dans cette case."""
    a, k = cle
    return cle, [(np.asarray(im), x, y) for im, (x, y) in A.images_de(A.ACTIONS[a][3], k)[0]]


def marcher(_):
    """La marche recolorée : par direction, ses images, toutes sur la même toile."""
    debout, votes = recolorer.apprendre()
    return {d: [(np.ascontiguousarray(im).astype(np.uint8), 0, 0) for im in s] for d, s in recolorer.marcher(votes, debout).items()}


def reunir(poses):
    """Les poses d'une série, une image tenue plusieurs pas n'en faisant qu'une, plus longue."""
    sortie = []
    for p in poses:
        if sortie and all(sortie[-1][c] == p[c] for c in ("image", "x", "y", "miroir")):
            sortie[-1]["ms"] += p["ms"]
        else:
            sortie.append(p)
    return sortie


def du_classique(nom, serie):
    """La première pose d'une série du classique, dans assets/bowser : son image, et la place de son coin depuis le point au sol."""
    image, x, y, _, *retournee = cri.TABLE["animations"][nom]["series"][serie]["poses"][0]
    a, b, l, h = cri.TABLE["images"][image]
    im = np.asarray(cri.feuille().crop((a, b, a + l, b + h)))
    return im[:, ::-1] if retournee else im, x, y


def caler(animations, images):
    """Pose les séries, en place, depuis le point au sol (ORDRE)."""
    posees = {}   # par image, son coin, là où elle s'est posée la première fois

    def vue(p):
        im = images.toutes[p["image"]][1]
        return im[:, ::-1] if p["miroir"] else im, p["x"], p["y"]

    def sur(p, autre):
        """De combien p doit bouger pour que sa silhouette tombe sur l'autre."""
        (im, x, y), (dessous, u, v) = vue(p), autre
        (dx, dy), _ = A.superposition(Image.fromarray(dessous), Image.fromarray(im))
        return u + dx - x, v + dy - y

    def ecart(nom, serie, poses):
        droite = animations[nom].get(droite_de(serie))
        if nom in SUR_PLACE:
            return 0, 0
        if droite and (retournee := ecart_du_miroir(poses, droite)):
            return -retournee[0], -retournee[1]
        if nom in SUR:
            autre, k, sienne = SUR[nom]
            return sur(poses[sienne], vue(animations[autre][serie][k]))
        commune = next((p for p in (reversed(poses) if nom in ARRIVE else poses) if ou(p) in posees), None)
        if commune:
            x, y = posees[ou(commune)]
            return x - commune["x"], y - commune["y"]
        if nom in CLASSIQUE:
            autre, la_sienne = CLASSIQUE[nom]
            return sur(poses[0], du_classique(autre, la_sienne or serie))
        if nom in AU_SOL:
            return 0, -max(p["y"] + p["h"] for p in poses)
        raise SystemExit(f"{nom}, {serie} : aucune image déjà posée")

    if sorted(ORDRE) != sorted(animations):
        raise SystemExit(f"sans place, ou sans animation : {sorted(set(ORDRE) ^ set(animations))}")
    for nom in ORDRE:
        for serie in sorted(animations[nom], key=lambda s: droite_de(s) is not None):   # la droite d'abord ; le tri garde l'ordre des autres
            poses = animations[nom][serie]
            dx, dy = ecart(nom, serie, poses)
            for p in poses:
                p["x"], p["y"] = p["x"] + dx, p["y"] + dy
                posees.setdefault(ou(p), (p["x"], p["y"]))


def main(sortie):
    cles = [(a, k) for a, (*_, cases) in enumerate(A.ACTIONS) for k in range(len(cases))]
    with multiprocessing.get_context("fork").Pool() as ouvriers:
        marche = ouvriers.map_async(marcher, [None], 1)
        jouees = dict(ouvriers.map(jouer, cles, 1))
        marche, = marche.get()
    images = Images(sprites(os.path.join(ICI, "../../planches/dark-bowser.png"), os.path.join(ICI, "possibilites.json")))
    faites, boucles, dites = {}, {}, {}
    for a, (fichier, titre, mode, cases) in enumerate(A.ACTIONS):
        nom, ms = NOMS[fichier], A.RYTHMES.get(fichier, A.IMAGE)
        noms = ["seule"] if len(cases) == 1 else [FACON.get(nom, "") + case for case, *_ in cases]
        jouees_ici = [[images.pose(*f, ms) for f in jouees[a, k]] for k in range(len(cases))]
        # dans l'ordre du classique : l'aperçu 03, lui, commence par le haut, et finit par la face
        faites[nom] = dict(sorted(zip(noms, jouees_ici), key=lambda s: HUIT.index(s[0].rpartition("_")[2]) if len(cases) > 1 else 0))
        boucles[nom], dites[nom] = dict.fromkeys(noms, mode == "boucle"), (fichier, titre)
    nom, *dite = MARCHE
    faites[nom] = {d: [images.pose(*f, A.IMAGE) for f in s] for d, s in marche.items()}
    boucles[nom], dites[nom] = dict.fromkeys(marche, True), dite
    caler(faites, images)
    ecrire(sortie, "dark_bowser", "dark-bowser", "dark-bowser-animations", images,
           {nom: {"apercu": fichier, "titre": titre, "series": ecrire_series({s: reunir(poses) for s, poses in faites[nom].items()}, boucles[nom])}
            for nom, (fichier, titre) in dites.items()})


if __name__ == "__main__":
    main(sys.argv[3])
