# Aperçus de la planche 10, Mario (L-0037, T-0102) : ce que la planche permet de faire, une action par GIF, toutes ses directions
# dedans, titrée par ce qu'elle fait (C-0019). Tout vient de la planche et de la recette, qui nomme chaque série, hors de assets/ :
#   python3 sources/apercus/mario/apercus.py <sortie> [début de nom de GIF…]
# La planche est une grille exacte : une image que deux séries partagent y est au même endroit de sa case. Chaque image garde donc sa
# place, comptée depuis le milieu du bas de la case, sauf dans les séries de CALES. Le mauve de la planche dit les images à jouer en boucle ; c'est un fond, lui aussi.
# L'aperçu ajoute ce que la planche n'a pas : la hauteur d'un saut, un geste défait à l'envers, la pose debout qui encadre une action. La
# page le dit, et comment chaque action part de la pose debout et y revient (C-0020), mesuré par transition.
import json, os, sys
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "../dark-bowser"))
import cases
from cases import HUIT

RECETTE = {a["nom"]: a for a in json.load(open(os.path.join(ICI, "possibilites.json")))["animations"]}
PLANCHE = np.array(Image.open(os.path.join(ICI, "../../planches/mario-overworld.png")).convert("RGBA"))
# De combien de px une série se déplace pour tomber sur la pose debout. Le marteau dépasse sous les pieds de Mario : sa case descend plus
# bas que le sol, de 10 px, 12 pour le petit. De face ou de profil, les autres ne sont pas au milieu de leur case ; mesuré sur la tête et le corps,
# que ces images partagent avec celles de la pose debout.
CALES = {"marteau_": (0, 10), "mini_marteau_": (0, 12), "tend_l_oreille": (-4, 0), "ecoute": (-4, 0), "tend_la_main": (-5, 0), "serre_la_main": (-6, 0),
         "rit": (1, 0), "boit_": (1, 0), "marche_penche": (1, 0), "pousse_": (1, 0), "ramasse": (1, 0)}


def rangee(nom, serie=None):
    """Les images d'une animation de la recette, ou d'une de ses directions, chacune à sa place : (0, 0) est le milieu du bas de sa case, au
    sol une fois calée (CALES)."""
    dx, dy = next((c for debut, c in CALES.items() if nom.startswith(debut) and nom != "marteau_sur_l_epaule"), (0, 0))
    a = RECETTE[nom]
    g = a["grilles"][0]
    coins = [(g["x"] + k * g["largeur"], g["y"] + l * g.get("pasY", g["hauteur"])) for l in range(g["lignes"]) for k in range(g["colonnes"])]
    if serie is not None:
        n = len(coins) // len(a["directions"])
        i = a["directions"].index(serie)
        coins = coins[i * n:(i + 1) * n]
    sortie = []
    for x, y in coins:
        p = PLANCHE[y:y + g["hauteur"], x:x + g["largeur"]].copy()
        p[(p == a.get("fond", PLANCHE[0, 0].tolist())).all(-1)] = 0
        im = Image.fromarray(p)
        b = im.getbbox()
        sortie.append((im.crop(b), (b[0] - g["largeur"] // 2 + dx, b[1] - g["hauteur"] + dy)))
    return sortie


def S(nom, serie=None, debut=1, fin=None, fois=1, envers=False):
    """Un morceau d'action : les images debut à fin d'une série, comptées depuis 1, à l'envers s'il le faut, jouées fois fois."""
    images = rangee(nom, serie)[debut - 1:fin]
    return (images[::-1] if envers else images) * fois


MONTE, RETOMBE = (7, 14, 19, 22, 23), (22, 18, 12, 4)   # px au-dessus du sol, image par image : la planche ne dessine que les deux poses


def saut(monte, retombe, haut=1.0):
    """Les images d'un saut, de celle où il monte et de celle où il retombe."""
    en_l_air = lambda f, y: (f[0], (f[1][0], f[1][1] - round(y * haut)))
    return [en_l_air(monte, y) for y in MONTE] + [en_l_air(retombe, y) for y in RETOMBE]


def debout(d, forme="", fois=1):
    return S(f"{forme}debout", d, fois=fois)


QUATRE = ["h", "d", "b", "g"]
DG = ["g", "d"]
par = lambda directions, images: [(d, d, images(d)) for d in directions]


def marteau(d, forme=""):
    n = lambda quoi: f"{forme}marteau_{quoi}"
    return debout(d, forme, 2) + S(n("frappe"), d) + S(n("touche"), d) + S(n("tenu"), d, fois=4) + debout(d, forme)


def sursauts(d, forme=""):
    return debout(d, forme, 3) + S(f"{forme}sursaut_bras_ecartes", d, fois=6) + debout(d, forme, 3) + S(f"{forme}sursaut_bascule", d, fois=6) + debout(d, forme)


# Les actions, par groupe : (fichier, titre, mode, [(case, légende, images)], ce qui manque ou que l'aperçu ajoute, ms par image s'il n'en a pas 80).
# « action » se joue une fois et tient sa dernière image, « boucle » recommence.
UNE = "les autres directions"
GROUPES = [("Mario", "", [
    ("debout", "Debout, dans les huit directions (une image chacune)", "boucle", par(HUIT, debout), "il est immobile"),
    ("marche", "Marche, dans les huit directions", "boucle", par(HUIT, lambda d: S("marche", d)), "rien"),
    ("court", "Court, dans les huit directions", "boucle", par(HUIT, lambda d: S("court", d)), "rien", 50),
    ("saute", "Saute, un poing en l'air, dans les huit directions", "action",
     par(HUIT, lambda d: debout(d, fois=3) + saut(S("saute_monte", d)[0], S("saute_retombe", d)[0]) + debout(d)),
     "deux images seulement, il monte puis il retombe ; la hauteur du saut est ajoutée"),
    ("coup-de-marteau", "Coup de marteau, dans les huit directions (arme, frappe, le tient au sol)", "action", par(HUIT, marteau), "rien"),
    ("marteau-brandi", "Tient le marteau au-dessus de la tête, dans les huit directions", "boucle", par(HUIT, lambda d: S("marteau_brandi", d)), "ce qui l'y amène"),
    ("se-met-en-garde", "Se met en garde, dans quatre directions", "action",
     par(QUATRE, lambda d: debout(d, fois=2) + S("se_met_en_garde", d) + S("se_met_en_garde", d, 3, fois=5) + S("se_met_en_garde", d, 1, 2, envers=True) + debout(d)),
     "les diagonales ; le retour est l'aller à l'envers"),
    ("parle", "Parle en agitant les mains, dans quatre directions", "boucle", par(QUATRE, lambda d: S("parle", d)), "les diagonales"),
    ("dit-oui", "Hoche la tête, dans quatre directions", "boucle", par(QUATRE, lambda d: S("hoche_la_tete", d)), "les diagonales"),
    ("dit-non", "Secoue la tête, dans quatre directions", "boucle", par(QUATRE, lambda d: S("secoue_la_tete", d)), "les diagonales"),
    ("parle-en-l-air", "Lève la tête et parle à plus grand que lui, à gauche et à droite", "action",
     par(DG, lambda d: debout(d, fois=2) + S("leve_la_tete", d, 1, 2) + S("leve_les_yeux", d) + S("parle_en_l_air", d, fois=2) + S("leve_les_yeux", d)
         + S("leve_la_tete", d, 1, 2, envers=True) + debout(d)), UNE + " ; le retour est l'aller à l'envers"),
    ("se-renverse", "Lève la tête, se penche en arrière et bat des bras pour ne pas tomber, à gauche et à droite", "action",
     par(DG, lambda d: debout(d, fois=2) + S("leve_la_tete", d) + S("se_renverse", d, fois=4)), UNE + ", et la fin : tomber ou se rétablir"),
    ("tombe-a-plat-ventre", "Bascule en avant et s'étale à plat ventre, à gauche et à droite", "action",
     par(DG, lambda d: debout(d, fois=3) + S(f"bascule_{d}", fois=2) + S(f"etale_{d}", fois=6)), UNE + " ; deux images seulement, sans rien pour se relever"),
    ("panique", "Sursaute, en l'air, et bat des bras, dans quatre directions", "action",
     par(QUATRE, lambda d: debout(d, fois=3) + S(f"panique_{d}") + debout(d)), "les diagonales"),
    ("saute-de-joie", "Saute de joie, les bras au ciel, deux fois, dans quatre directions", "action",
     par(QUATRE, lambda d: debout(d, fois=2) + S("saute_de_joie", d) + debout(d)), "les diagonales"),
    ("victoire", "Tourne sur lui-même, s'accroupit, puis lève le poing", "action",
     [("b", "b", debout("b", fois=2) + S("tourne", None, 1, 8, fois=2) + S("tourne", None, 9, 11) + S("poing_leve") + S("poing_leve", None, 2, fois=6))], UNE + " ; rien pour rabaisser le poing"),
    ("sursaute", "Deux sursauts, dans les huit directions : les bras écartés, puis déséquilibré (une image chacun)", "action", par(HUIT, sursauts),
     "une seule image par sursaut"),
    ("tombe", "Tombe et bat des bras, la casquette qui s'envole, dans quatre directions ; au centre, la tête en bas", "boucle",
     par(QUATRE, lambda d: S("tombe", d)) + [("centre", "tête en bas", S("tombe_la_tete_en_bas"))], "les diagonales, et l'arrivée au sol"),
    ("fulmine", "Fulmine : sa casquette saute et la vapeur lui sort de la tête, à gauche et à droite", "action",
     par(DG, lambda d: debout(d, fois=2) + S(f"fume_{d}") + debout(d)), UNE),
    ("essouffle", "Essoufflé, penché en avant, à gauche et à droite", "boucle", par(DG, lambda d: S("essouffle", d)), UNE),
    ("se-cambre", "Se cambre, la tête en arrière et les mains sur la poitrine, et se balance, à gauche et à droite", "action",
     par(DG, lambda d: debout(d, fois=2) + S(f"se_cambre_{d}") + debout(d)), UNE),
    ("reflechit", "Réfléchit, la tête penchée, la main au menton", "action", [("b", "b", S("reflechit"))], UNE + ", et le retour"),
    ("tend-l-oreille", "Met la main à l'oreille et écoute", "action", [("b", "b", S("tend_l_oreille") + S("ecoute", fois=4))], UNE + ", et le retour"),
    ("rit", "Rit, la main sur le ventre", "action", [("b", "b", S("rit") + S("rit_fin") + debout("b"))], UNE),
    ("serre-la-main", "Tend la main et la secoue, comme on serre une main, à gauche", "action", [("g", "g", debout("g", fois=2) + S("tend_la_main") + S("serre_la_main", fois=2))],
     "les autres directions, la droite en miroir, et le retour"),
    ("s-accroupit", "S'accroupit jusqu'au sol, les bras écartés", "action",
     [("b", "b", debout("b", fois=2) + S("s_accroupit") + S("s_accroupit", None, 4, fois=4) + S("s_accroupit", None, 1, 3, envers=True) + debout("b"))], UNE + " ; le retour est l'aller à l'envers"),
    ("trebuche", "Court, trébuche, plonge et s'étale, à droite", "action", [("d", "d", S("trebuche") + S("glisse", fois=3) + S("reste_a_terre", fois=6))],
     "les autres directions, la gauche en miroir, et de quoi se relever"),
    ("se-redresse-a-terre", "Étalé, la main sur la tête, se redresse sur les coudes et ouvre les yeux, à gauche", "action",
     [("g", "g", S("couche", None, 1, 3) * 2 + S("couche", None, 4, 9))], "les autres directions, la droite en miroir, et la fin : se lever"),
    ("pousse", "Pousse devant lui, de plus en plus fort, à droite", "action",
     [("d", "d", debout("d", fois=2) + [f for k in (1, 2, 3, 4, 3, 4, 3, 4) for f in S(f"pousse_{k}", fois=2)])], "les autres directions, la gauche en miroir, et le retour"),
    ("marche-courbe", "Marche courbé, une main dans le dos, à droite", "boucle", [("d", "d", S("marche_penche"))], "les autres directions, la gauche en miroir"),
    ("ramasse", "S'accroupit et tend la main vers le sol, à droite", "action",
     [("d", "d", debout("d", fois=2) + S("ramasse") + S("ramasse_fin", fois=6) + S("ramasse", envers=True) + debout("d"))], "les autres directions, la gauche en miroir ; le retour est l'aller à l'envers"),
    ("boit", "Boit une tasse, ou un verre, puis le lève au ciel", "action",
     [("cafe", "b · la tasse", S("boit_un_cafe") + S("cafe_leve") + S("cafe_leve", None, 2, fois=6)), ("verre", "b · le verre", S("boit_un_verre") + S("verre_leve") + S("verre_leve", None, 2, fois=6))],
     UNE + " ; rien pour prendre la tasse ni la poser"),
    ("electrocute", "Électrocuté : on voit son squelette", "action", [("b", "b", debout("b", fois=3) + S("electrocute", None, 1, 2, fois=6) + S("electrocute", None, 3, fois=3) + debout("b"))], UNE),
    ("minuscule", "Minuscule, gigote en l'air", "boucle", [("d", "d", S("minuscule"))], UNE + ", la gauche en miroir"),
    ("poses-seules", "Poses d'une seule image : le marteau sur l'épaule, emporté sur le côté, assis les bras en l'air", "boucle",
     [("m", "marteau", S("marteau_sur_l_epaule")), ("e1", "emporté", S("emporte_g")), ("e2", "emporté", S("emporte_d")),
      ("a1", "assis, g", S("assis_bras_en_l_air_g")), ("a2", "assis, d", S("assis_bras_en_l_air_d"))], "tout le reste du geste"),
]), ("Mario rempli d'eau", "gros_", [
    ("gonfle", "Gonfle peu à peu, jusqu'à devenir tout rond, de dos", "action", [("h", "h", S("gonfle_1") + S("gonfle_2"))], UNE),
    ("gros-marche", "Tout rond, marche, dans les huit directions", "boucle", par(HUIT, lambda d: S("gros_marche", d)), "rien"),
    ("gros-crache", "Tout rond, crache de l'eau, dans les huit directions", "action",
     par(HUIT, lambda d: debout(d, "gros_", 3) + S("gros_crache", d, fois=2) + debout(d, "gros_")), "rien"),
    ("goutte-d-eau", "La goutte d'eau qu'il crache, dans les huit directions ; au centre, elle éclate", "boucle",
     par(HUIT, lambda d: S("eau", d)) + [("centre", "éclate", S("eau_eclate"))], "rien"),
]), ("Mini Mario", "mini_", [
    ("mini-marche", "Mini, marche, dans les huit directions", "boucle", par(HUIT, lambda d: S("mini_marche", d)), "rien"),
    ("mini-court", "Mini, court, dans les huit directions", "boucle", par(HUIT, lambda d: S("mini_court", d)), "rien", 50),
    ("mini-saute", "Mini, saute, dans les huit directions", "action",
     par(HUIT, lambda d: debout(d, "mini_", 3) + saut(S("mini_saute_monte", d)[0], S("mini_saute_retombe", d)[0], 0.7) + debout(d, "mini_")),
     "deux images seulement ; la hauteur du saut est ajoutée"),
    ("mini-coup-de-marteau", "Mini, coup de marteau, dans les huit directions", "action", par(HUIT, lambda d: marteau(d, "mini_")), "rien"),
    ("mini-marteau-brandi", "Mini, tient le marteau au-dessus de la tête, dans les huit directions", "boucle", par(HUIT, lambda d: S("mini_marteau_brandi", d)), "ce qui l'y amène"),
    ("mini-sursaute", "Mini, deux sursauts, dans les huit directions (une image chacun)", "action", par(HUIT, lambda d: sursauts(d, "mini_")), "une seule image par sursaut"),
    ("mini-panique", "Mini, sursaute, les jambes écartées, dans quatre directions", "action",
     par(QUATRE, lambda d: debout(d, "mini_", 3) + S("mini_panique", d) + S("mini_panique", d, 1, 1) + debout(d, "mini_")), "les diagonales"),
    ("mini-parle", "Mini, parle, à gauche et à droite", "boucle", par(DG, lambda d: S("mini_parle", d)), UNE),
    ("mini-victoire", "Mini, tourne sur lui-même, s'accroupit, puis lève le poing", "action",
     [("b", "b", debout("b", "mini_", 2) + S("mini_tourne", None, 1, 8, fois=2) + S("mini_tourne", None, 9, 11) + S("mini_poing_leve") + S("mini_poing_leve", None, 2, fois=6))],
     UNE + " ; rien pour rabaisser le poing"),
    ("mini-electrocute", "Mini, électrocuté", "action", [("b", "b", debout("b", "mini_", 3) + S("mini_electrocute", None, 1, 2, fois=6) + S("mini_electrocute", None, 3, fois=3) + debout("b", "mini_"))], UNE),
]), ("Mario carapace", "carapace_", [
    ("carapace-marche", "En carapace, marche, dans les huit directions", "boucle", par(HUIT, lambda d: S("carapace_marche", d)), "rien"),
    ("carapace-saute", "En carapace, saute, dans les huit directions", "action",
     par(HUIT, lambda d: debout(d, "carapace_", 3) + saut(S("carapace_saute", d)[0], S("carapace_saute", d)[0]) + debout(d, "carapace_")),
     "une seule image ; la hauteur du saut est ajoutée"),
    ("carapace-rentre", "En carapace, rentre dedans, dans les huit directions (une image)", "action",
     par(HUIT, lambda d: debout(d, "carapace_", 5) + S("carapace_rentre", d, fois=7) + debout(d, "carapace_")), "le passage de l'un à l'autre, et la carapace qui tourne"),
    ("carapace-parle", "En carapace, parle, à gauche et à droite", "boucle", par(DG, lambda d: S("carapace_parle", d)), UNE),
    ("carapace-poing-leve", "En carapace, lève le poing", "action", [("b", "b", debout("b", "carapace_", 3) + S("carapace_poing_leve") + S("carapace_poing_leve", None, 2, fois=5))], UNE + ", et le retour"),
])]
# Chaque aperçu prend son numéro : (fichier numéroté, titre, mode, cases, manque, rythme), et la forme de Mario de son groupe
APERCUS = []
for groupe, forme, actions in GROUPES:
    for fichier, titre, mode, seqs, manque, *rythme in actions:
        APERCUS.append((groupe, forme, f"{len(APERCUS) + 1:02d}-{fichier}", titre, mode, seqs, manque, *(rythme or [cases.IMAGE])))

HAUTEURS = {"mini_": 10, "gros_": 18, "carapace_": 18, "": 18}   # px au-dessus des pieds : le milieu de Mario debout


def dessiner(chemin, forme, titre, mode, seqs, rythme):
    """Le GIF d'un aperçu, agrandi trois fois, ou deux s'il ne tenait pas dans la colonne de la page (D-0114)."""
    cases.CENTRE = HAUTEURS[forme]
    for cases.K in (3, 2):
        cases.gif(chemin, titre, mode, [(c, legende, images, 0) for c, legende, images in seqs], False, rythme)
        if Image.open(chemin).width <= cases.LARGEUR:
            return


DIRECTE, PAS = 0.2, 0.45   # la part de sa silhouette qui change : jusqu'à DIRECTE, c'est au plus ce que fait sa marche en partant ; jusqu'à PAS, sa course


def changement(a, b):
    """La part de la silhouette, sur l'union des deux, qui change de a à b, b posée au mieux sur a : à 2 px près en largeur, à 8 en hauteur, un saut."""
    ma, mb = (np.zeros((140, 140), bool) for _ in "ab")
    for m, (im, (x, y)) in ((ma, a), (mb, b)):
        m[90 + y:90 + y + im.height, 70 + x:70 + x + im.width] = np.asarray(im)[..., 3] > 0
    poses = [np.roll(mb, (dy, dx), (0, 1)) for dy in range(-8, 9) for dx in range(-2, 3)]
    return min(1 - (ma & m).sum() / (ma | m).sum() for m in poses)


def transition(forme, mode, seqs):
    """Comment une action part de la pose debout, et y revient (C-0020) : 🟢 directement ; 🟡 d'un coup, en une image ; 🔴 rien ne l'y relie. Jugée sur sa
    silhouette : Mario est si petit qu'un trait déplacé d'un pixel change la moitié de ses couleurs. La direction la moins bonne le dit pour toutes. Une boucle se juge
    par son image la plus proche de la pose debout."""
    bouts = []
    for case, _, images in seqs:
        neutre = debout(case if case in HUIT else "b", forme)[0]
        propres = [f for f in images if f[0].tobytes() != neutre[0].tobytes()]
        ecarts = [changement(neutre, f) for f in ((propres[0], propres[-1]) if mode == "action" else propres)]
        bouts.append(ecarts if mode == "action" else [min(ecarts)])
    signes = ["🟢" if c <= DIRECTE else "🟡" if c <= PAS else "🔴" for c in map(max, zip(*bouts))]
    return "au début {}, à la fin {}".format(*signes) if mode == "action" else signes[0]


# Ce que la silhouette ne juge pas.
MARTEAU = "🟡 : le marteau apparaît et disparaît d'une image à l'autre"
NEUTRE_A_LA_MAIN = {"debout": "c'est elle", "coup-de-marteau": MARTEAU, "marteau-brandi": MARTEAU, "mini-coup-de-marteau": MARTEAU, "mini-marteau-brandi": MARTEAU,
                    "minuscule": "aucune : il n'est jamais debout à cette taille", "poses-seules": "🔴", "goutte-d-eau": "aucune : la goutte, sans lui",
                    "gonfle": "au début 🟢 ; à la fin, celle de Mario tout rond, 🟢"}
RESUMES = {"Mario": "Les gestes de tous les jours, et beaucoup de scènes de l'histoire, souvent dans une ou deux directions.",
           "Mario rempli d'eau": "Il a bu, il est tout rond, et il recrache.",
           "Mini Mario": "Le même, écrasé : presque tous ses gestes utiles, dans les huit directions.",
           "Mario carapace": "Une carapace bleue sur le dos. Les seuls gestes de la planche."}


def ecrire_page(dossier):
    """README.md dans dossier : tous les aperçus (C-0025), groupe par groupe."""
    huit = [f"{fichier[:2]} " + fichier[3:].replace("d-eau", "d'eau").replace("-", " ") for _, _, fichier, titre, *_ in APERCUS if "huit directions" in titre]
    with open(os.path.join(dossier, "README.md"), "w") as page:
        page.write("# Aperçus de la planche 10, Mario\n\n"
                   "Une action par GIF, ses directions dedans, faits par `apercus.py`. Rien n'est encore dans `assets/`.\n\n"
                   f"**Dans les huit directions** : {' ; '.join(huit)}.\n\n"
                   "- **La pose debout** : 🟢 l'action en part, ou y revient, directement ; 🟡 d'un coup, en une image ; 🔴 rien sur la planche ne l'y relie. L'aperçu met la\n"
                   "  pose debout avant et après, quand l'action s'y prête.\n"
                   "- **Ajouté par l'aperçu** : la hauteur des sauts, et des retours joués à l'envers. C'est dit sous chacun.\n")
        avant = None
        for groupe, forme, fichier, titre, mode, seqs, manque, _ in APERCUS:
            if groupe != avant:
                page.write(f"\n## {groupe}\n\n{RESUMES[groupe]}\n")
                avant = groupe
            neutre = NEUTRE_A_LA_MAIN.get(fichier[3:]) or transition(forme, mode, seqs)
            page.write(f"\n### {fichier[:2]} — {titre}\n\n![{titre}]({fichier}.gif)\n\n- il manque : {manque}\n- pose debout : {neutre}\n")


if __name__ == "__main__":
    OUT, QUELS = sys.argv[1], tuple(sys.argv[2:])
    os.makedirs(OUT, exist_ok=True)
    for _, forme, fichier, titre, mode, seqs, _, rythme in APERCUS:
        if fichier.startswith(QUELS or ("",)):
            dessiner(os.path.join(OUT, f"{fichier}.gif"), forme, titre, mode, seqs, rythme)
    ecrire_page(OUT)
