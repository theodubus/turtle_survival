# Aperçus de la planche 10, Mario (L-0037, T-0102) : ce que la planche permet de faire, une action par GIF, toutes ses directions
# dedans, titrée par ce qu'elle fait (C-0019). Tout vient de la planche et de la recette, qui nomme chaque série, hors de assets/ :
#   python3 sources/apercus/mario/apercus.py <sortie> [début de nom de GIF…]
# La planche est une grille exacte : une image que deux séries partagent y est au même endroit de sa case. Chaque image garde donc sa
# place, comptée depuis le milieu du bas de la case, sauf dans les séries de CALES.
# Le mauve est un fond, lui aussi. La planche en donne le sens, en haut : « Where it may not be obvious which frames should be looped, those that should will have a
# background of this colour ». Une série mauve est donc le temps d'une action qui dure, jamais une action à elle seule (D-0195) ; tests/mario.test.js le vérifie.
# L'aperçu ajoute ce que la planche n'a pas : la hauteur d'un saut, un geste défait à l'envers, la pose debout qui encadre une action.
# explications.md le dit, et comment chaque action part de la pose debout et y revient (C-0020), mesuré par transition.
import json, os, sys
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "../dark-bowser"))
import cases
import crache
from cases import HUIT

RECETTE = {a["nom"]: a for a in json.load(open(os.path.join(ICI, "possibilites.json")))["animations"]}
PLANCHE = np.array(Image.open(os.path.join(ICI, "../../planches/mario-overworld.png")).convert("RGBA"))
# De combien de px une série se déplace pour tomber sur la pose debout. Le marteau dépasse sous les pieds de Mario : sa case descend plus
# bas que le sol, de 10 px. De face ou de profil, les autres ne sont pas au milieu de leur case ; mesuré sur la tête et le corps,
# que ces images partagent avec celles de la pose debout.
CALES = {"marteau_": (0, 10), "tend_l_oreille": (-4, 0), "ecoute": (-4, 0), "boit_": (1, 0), "marche_penche": (1, 0), "pousse_": (1, 0), "ramasse": (1, 0)}


def rangee(nom, serie=None):
    """Les images d'une animation de la recette, ou d'une de ses directions, chacune à sa place : (0, 0) est le milieu du bas de sa case, au
    sol une fois calée (CALES)."""
    dx, dy = next((c for debut, c in CALES.items() if nom.startswith(debut)), (0, 0))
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


# px au-dessus du sol, toutes les SAUT ms : la planche ne dessine que les deux poses. Il monte en 240 ms et retombe en autant, de plus en plus vite : la montée à l'envers,
# comme sous une gravité constante. L'humain a trouvé 400 ms trop lents (J-2026-12-28-M), 200 un peu trop rapides (J-2026-12-28-Q).
SAUT, MONTE = 40, (7, 13, 17, 20, 22, 23)
RETOMBE = MONTE[-2::-1]


def saut(d, monte, retombe, forme=""):
    """Un saut entier, de la pose debout à la pose debout : l'image où il monte, puis celle où il retombe."""
    en_l_air = lambda f, y: (f[0], (f[1][0], f[1][1] - y))
    return debout(d, forme, 6) + [en_l_air(monte, y) for y in MONTE] + [en_l_air(retombe, y) for y in RETOMBE] + debout(d, forme)


def debout(d, forme="", fois=1):
    return S(f"{forme}debout", d, fois=fois)


QUATRE = ["h", "d", "b", "g"]
DG = ["g", "d"]
par = lambda directions, images: [(d, d, images(d)) for d in directions]


def marteau(d, *fin):
    """Un coup de marteau : l'élan et la traînée, puis une des deux fins. La planche les sépare d'un trait : quatre images communes, puis l'impact au sol et sa boucle mauve,
    ou la boucle mauve du marteau arrêté en hauteur."""
    return debout(d, fois=2) + S("marteau_frappe", d) + list(fin) + debout(d)


def sursauts(d):
    return debout(d, fois=3) + S("sursaut_bras_ecartes", d, fois=6) + debout(d, fois=3) + S("sursaut_bascule", d, fois=6) + debout(d)


# Le jet : deux tours de ses trois images tout rond, quinze images où il se vide, puis un tour vidé. 1,9 s, au lieu de 0,5 avec la planche seule
PLEINS = [1] * 6 + [1 - (i + 1) / 15 for i in range(15)] + [0] * 3
poses_du_crachat = lambda d, pleins=PLEINS: (d, debout(d)[0], debout(d, "gros_")[0], S("gros_crache", d), pleins)


# Les deux poses, bras à mi-hauteur puis levés, où le Mario de la planche a les bras qu'il faut pour les porter à sa bouche : (série, première, seconde) ; de face, ses gants seuls
BRAS_LEVES = {"h": ("saute_de_joie", 14, 13), "b": ("saute_de_joie", 1), "hd": ("marche", 8, 7), "hg": ("marche", 8, 7), **{d: ("marche", 6, 7) for d in ("d", "bd", "bg", "g")}}


def leve_les_bras(d):
    serie, *poses = BRAS_LEVES[d]
    return crache.lever_les_bras(*poses_du_crachat(d)[:4], [S(serie, d)[k - 1] for k in poses])


def se_vide(d, pleins=PLEINS):
    """Tout rond, il lève les bras, l'eau jaillit, il crache, crache en se vidant, baisse les bras, puis se tient debout, normal, un peu plus d'une seconde (crache.py)."""
    return debout(d, "gros_", 3) + leve_les_bras(d) + crache.crachat(*poses_du_crachat(d, pleins)) + crache.baisser_les_bras(d, debout(d)[0]) + debout(d, fois=8)


# Les actions, par groupe : (fichier, titre, mode, [(case, légende, images)], ce qui manque ou que l'aperçu ajoute, ms par image s'il n'en a pas 80).
# « action » se joue une fois et tient sa dernière image, « boucle » recommence.
UNE = "les autres directions"
BOUCLE = "rien ; la fin, deux images en boucle, se tient aussi longtemps qu'on veut"
GROUPES = [("Mario", "", [
    ("debout", "Debout, dans les huit directions (une image chacune)", "boucle", par(HUIT, debout), "il est immobile"),
    ("marche", "Marche, dans les huit directions", "boucle", par(HUIT, lambda d: S("marche", d)), "rien"),
    ("court", "Court, dans les huit directions", "boucle", par(HUIT, lambda d: S("court", d, 1, 12)), "rien", 70),   # la 13e image est la 1re : au raccord, elle ferait un accroc
    ("saute", "Saute, un poing en l'air, dans les huit directions", "action",
     par(HUIT, lambda d: saut(d, S("saute_monte", d)[0], S("saute_retombe", d)[0])),
     "deux images seulement, il monte puis il retombe ; la hauteur du saut est ajoutée", SAUT),
    ("marteau-au-sol", "Coup de marteau au sol, dans les huit directions", "action", par(HUIT, lambda d: marteau(d, *S("marteau_touche", d), *S("marteau_tenu", d, fois=5))), BOUCLE),
    ("marteau-en-hauteur", "Coup de marteau en hauteur, dans les huit directions", "action", par(HUIT, lambda d: marteau(d, *S("marteau_brandi", d, fois=5))), BOUCLE),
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
     "une seule image par sursaut, et aucune entre elle et la pose debout : il y passe d'un coup"),
    ("tombe", "Tombe et bat des bras, la casquette qui s'envole, dans quatre directions", "boucle", par(QUATRE, lambda d: S("tombe", d)), "les diagonales, et l'arrivée au sol"),
    ("fulmine", "Fulmine : sa casquette saute et la vapeur lui sort de la tête, à gauche et à droite", "action",
     par(DG, lambda d: debout(d, fois=2) + S(f"fume_{d}") + debout(d)), UNE),
    ("essouffle", "Essoufflé, penché en avant, à gauche et à droite", "boucle", par(DG, lambda d: S("essouffle", d)), UNE),
    ("se-cambre", "Se cambre, la tête en arrière et les mains sur la poitrine, et se balance, à gauche et à droite", "action",
     par(DG, lambda d: debout(d, fois=2) + S(f"se_cambre_{d}") + debout(d)), UNE),
    ("reflechit", "Réfléchit, la tête penchée, la main au menton", "action", [("b", "b", S("reflechit"))], UNE + ", et le retour"),
    ("tend-l-oreille", "Met la main à l'oreille et écoute", "action", [("b", "b", S("tend_l_oreille") + S("ecoute", fois=4))], UNE + ", et le retour"),
    ("pousse", "Pousse devant lui, de plus en plus fort, à droite", "action",
     [("d", "d", debout("d", fois=2) + [f for k in (1, 2, 3, 4, 3, 4, 3, 4) for f in S(f"pousse_{k}", fois=2)])], "les autres directions, la gauche en miroir, et le retour"),
    ("marche-courbe", "Marche courbé, une main dans le dos, à droite", "boucle", [("d", "d", S("marche_penche"))], "les autres directions, la gauche en miroir"),
    ("ramasse", "S'accroupit et tend la main vers le sol, à droite", "action",
     [("d", "d", debout("d", fois=2) + S("ramasse") + S("ramasse_fin", fois=6) + S("ramasse", envers=True) + debout("d"))], "les autres directions, la gauche en miroir ; le retour est l'aller à l'envers"),
    ("boit", "Boit une tasse, ou un verre, puis le lève au ciel", "action",
     [("cafe", "b · la tasse", S("boit_un_cafe") + S("cafe_leve") + S("cafe_leve", None, 2, fois=6)), ("verre", "b · le verre", S("boit_un_verre") + S("verre_leve") + S("verre_leve", None, 2, fois=6))],
     UNE + " ; rien pour prendre la tasse ni la poser"),
    ("electrocute", "Électrocuté : on voit son squelette", "action", [("b", "b", debout("b", fois=3) + S("electrocute", None, 1, 2, fois=6) + S("electrocute", None, 3, fois=3) + debout("b"))], UNE),
]), ("Mario rempli d'eau", "gros_", [
    ("gonfle", "Gonfle peu à peu, jusqu'à devenir tout rond, de dos", "action", [("h", "h", S("gonfle_1") + S("gonfle_2"))], UNE),
    ("gros-marche", "Tout rond, marche, dans les huit directions", "boucle", par(HUIT, lambda d: S("gros_marche", d)), "rien"),
    ("gros-crache", "Tout rond, crache de l'eau jusqu'à se vider, dans les huit directions", "action", par(HUIT, se_vide),
     "des images où il porte les mains à sa bouche et où il se vide : elles sont recomposées. Ses bras se lèvent comme dans d'autres de ses images ; la tête et l'eau sont celles du jet, les jambes celles de Mario debout, et le ventre celui de Mario tout rond, rétréci peu à peu ; à la fin, il baisse les bras comme sur la planche de Mario et Luigi"),
    ("goutte-d-eau", "La goutte d'eau qu'il crache, dans les huit directions ; au centre, elle éclate", "boucle",
     par(HUIT, lambda d: S("eau", d)) + [("centre", "éclate", S("eau_eclate"))], "rien"),
]), ("Mario carapace", "carapace_", [
    ("carapace-marche", "En carapace, marche, dans les huit directions", "boucle", par(HUIT, lambda d: S("carapace_marche", d)), "rien"),
    ("carapace-saute", "En carapace, saute, dans les huit directions", "action",
     par(HUIT, lambda d: saut(d, S("carapace_saute", d)[0], S("carapace_saute", d)[0], "carapace_")),
     "une seule image ; la hauteur du saut est ajoutée", SAUT),
    ("carapace-rentre", "En carapace, rentre dedans, dans les huit directions (une image)", "action",
     par(HUIT, lambda d: debout(d, "carapace_", 5) + S("carapace_rentre", d, fois=7) + debout(d, "carapace_")), "une image entre debout et rentré : la planche n'en a aucune ; et la carapace qui tourne"),
    ("carapace-parle", "En carapace, parle, à gauche et à droite", "boucle", par(DG, lambda d: S("carapace_parle", d)), UNE),
    ("carapace-poing-leve", "En carapace, lève le poing", "action", [("b", "b", debout("b", "carapace_", 3) + S("carapace_poing_leve") + S("carapace_poing_leve", None, 2, fois=5))], UNE + ", et le retour"),
])]
# Chaque aperçu prend son numéro : (fichier numéroté, titre, mode, cases, manque, rythme), et la forme de Mario de son groupe
APERCUS = []
for groupe, forme, actions in GROUPES:
    for fichier, titre, mode, seqs, manque, *rythme in actions:
        APERCUS.append((groupe, forme, f"{len(APERCUS) + 1:02d}-{fichier}", titre, mode, seqs, manque, *(rythme or [cases.IMAGE])))

HAUTEURS = {"gros_": 18, "carapace_": 18, "": 18}   # px au-dessus des pieds : le milieu de Mario debout


def dessiner(chemin, forme, titre, mode, seqs, rythme):
    """Le GIF d'un aperçu, agrandi trois fois, ou deux s'il ne tenait pas dans la colonne de la page (D-0114)."""
    cases.CENTRE = HAUTEURS[forme]
    for cases.K in (3, 2):
        cases.gif(chemin, titre, mode, [(c, legende, images, 0) for c, legende, images in seqs], False, rythme, milieux=True)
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


# Les séries de la planche dont l'humain n'a pas voulu (D-0195, D-0198), et tout le petit Mario (D-0197) : la recette les garde, elle décrit toute la planche.
ECARTEES = ["marteau_sur_l_epaule", "s_accroupit", "tend_la_main", "serre_la_main", "rit", "rit_fin", "trebuche", "glisse", "reste_a_terre", "couche", "minuscule",
            "emporte_g", "emporte_d", "tombe_la_tete_en_bas", "assis_bras_en_l_air_g", "assis_bras_en_l_air_d",
            *(nom for nom in RECETTE if nom.startswith("mini_"))]
# Ce que la silhouette ne juge pas.
MARTEAU = "🟡 : le marteau apparaît et disparaît d'une image à l'autre"
NEUTRE_A_LA_MAIN = {"debout": "c'est elle", "marteau-au-sol": MARTEAU, "marteau-en-hauteur": MARTEAU,
                    "gros-crache": "au début, celle de Mario tout rond, 🟢 ; à la fin, celle de Mario, 🟢",
                    "goutte-d-eau": "aucune : la goutte, sans lui",
                    "gonfle": "au début 🟢 ; à la fin, celle de Mario tout rond, 🟢"}
# Ce que d'autres scripts dessinent, à la suite des autres : (fichier, groupe, titre, ce qui manque ou s'ajoute)
PLUS_FORT, CONTRE = "Mario crache plus fort", "Mario contre Bowser"
DU_JEU = "rien ; Bowser et son feu sont ceux du jeu, la vapeur est sa fumée en blanc"
LANCE, UN, TROIS = EN_PLUS = [(f"{len(APERCUS) + n:02d}-{fichier}", *reste) for n, (fichier, *reste) in enumerate((
    ("crache-lance", PLUS_FORT, "Crache une lance d'eau, sans la goutte de 32, dans les huit directions",
     "ce jet : la planche n'a que celui de 31 ; il en reprend les teintes et l'étoile, en plus long et plus gros ; Mario est celui de 31, seule l'eau change"),
    ("un-mario", CONTRE, "Un Mario contre Bowser, avec la lance", DU_JEU),
    ("trois-mario", CONTRE, "Trois Mario contre Bowser, avec la lance", DU_JEU)), 1)]


RESUMES = {"Mario": "Les gestes de tous les jours, et beaucoup de scènes de l'histoire, souvent dans une ou deux directions.",
           "Mario rempli d'eau": "Il a bu, il est tout rond, et il recrache.",
           "Mario carapace": "Une carapace bleue sur le dos. Les seuls gestes de la planche.",
           PLUS_FORT: "Le jet de 31, en plus grand.",
           CONTRE: "Un seul Mario et Bowser se repoussent, et personne ne gagne. À trois, le premier recule, puis les deux autres visent la flamme avec lui, la repoussent jusqu'à la gueule "
                   "et l'éteignent ; Bowser rentre dans sa carapace."}


def ecrire_page(dossier):
    """Dans dossier, README.md, vide d'aperçus depuis que l'humain les a tous validés (C-0022, D-0201), et explications.md, à côté : quelques lignes, tous les aperçus dans l'ordre, groupe
    par groupe (C-0025), puis ce qui se dit de tous. Un long texte en tête, suivi des animations, fait clignoter la page dans l'application GitHub (F-0009) : verifier.py en borne la longueur."""
    huit = [f"{fichier[:2]} " + fichier[3:].replace("d-eau", "d'eau").replace("-", " ") for _, _, fichier, titre, *_ in APERCUS if "huit directions" in titre]
    numero = {fichier[3:]: fichier[:2] for _, _, fichier, *_ in APERCUS}
    with open(os.path.join(dossier, "README.md"), "w") as page:
        page.write("# Aperçus de la planche 10, Mario\n\n"
                   f"Une action par GIF, ses directions dedans ; plus rien à retravailler : les {len(APERCUS) + len(EN_PLUS)} sont validés, et les animations de Mario dans\n"
                   "`assets/mario`. Chacun, avec ses notes : [les explications](explications.md).\n")
    with open(os.path.join(dossier, "explications.md"), "w") as page:
        page.write("# Aperçus de la planche 10, Mario : les explications\n\n"
                   "Une action par GIF, ses directions dedans. Tous validés le 28 décembre (D-0199, D-0200, D-0201) : ils ne sont donc plus sur [la page des aperçus](README.md) (C-0022).\n"
                   "Vers la pose debout : 🟢 directement ; 🟡 d'un coup ; 🔴 rien ne l'y relie. Le reste se lit [à la fin](#ce-qui-vaut-pour-tous).\n")
        avant = None
        for groupe, forme, fichier, titre, mode, seqs, manque, _ in APERCUS:
            if groupe != avant:
                page.write(f"\n## {groupe}\n")
                avant = groupe
            neutre = NEUTRE_A_LA_MAIN.get(fichier[3:]) or transition(forme, mode, seqs)
            page.write(f"\n### {fichier[:2]} — {titre}\n\n![{titre}]({fichier}.gif)\n\n- il manque : {manque}\n- pose debout : {neutre}\n")
        for fichier, groupe, titre, manque in EN_PLUS:
            if groupe != avant:
                page.write(f"\n## {groupe}\n")
                avant = groupe
            page.write(f"\n### {fichier[:2]} — {titre}\n\n![{titre}]({fichier}.gif)\n\n- il manque : {manque}\n")
        page.write("\n## Ce qui vaut pour tous\n\n"
                   "Faits par `apercus.py`, la lance d'eau par `imposants.py`, les duels par `face_a_bowser.py`. Les animations de Mario sont dans `assets/mario`, où `recette.py` les range ;\n"
                   f"celle de la lance ({LANCE[0][:2]}) y est Mario sans sa lance, que le jeu calcule (`jets.js`) ; de face et de trois quarts face, il garde l'eau de 31, qui lui cache la bouche. Les duels, des scènes, n'y sont pas.\n\n"
                   f"**Dans les huit directions** : {' ; '.join(huit)} ; {LANCE[0][:2]} crache une lance d'eau.\n\n"
                   "- **La pose debout** : 🟢 l'action en part, ou y revient, directement ; 🟡 d'un coup, en une image ; 🔴 rien sur la planche ne l'y relie. L'aperçu met la\n"
                   "  pose debout avant et après, quand l'action s'y prête.\n"
                   f"- **En boucle** : la planche met un fond mauve aux images à jouer en boucle : la fin des deux coups de marteau ({numero['marteau-au-sol']} et {numero['marteau-en-hauteur']}), et la main à\n"
                   f"  l'oreille ({numero['tend-l-oreille']}). Elles durent autant qu'on veut. Les quatre premières images du coup de marteau sont les mêmes dans les deux.\n"
                   "- **Ajouté par l'aperçu** : la hauteur des sauts, et des retours joués à l'envers. C'est dit sous chacun.\n"
                   f"- **Recomposé** : Mario qui se vide ({numero['gros-crache']}). La planche 10 ne le montre cracher que tout rond ; celle de Mario et Luigi montre comment son ventre rétrécit, mais\n"
                   "  assis dans les mains de Luigi. Les images reprennent donc la tête, l'eau, le ventre et les jambes de la planche 10, et le ventre rétrécit comme sur l'autre.\n"
                   "  Avant, il lève les bras, ceux d'autres images : de face, Mario tout rond sur l'autre planche, puis les manches du jet ; de dos, son saut de joie, et ailleurs sa marche, planche 10. Puis l'eau\n"
                   "  jaillit, petite puis grande.\n"
                   "  Vidé, il baisse les bras : deux images de Mario sur l'autre planche, posées sur ses jambes de la planche 10.\n"
                   + "".join(f"- **{groupe}** : {resume[0].lower()}{resume[1:]}\n" for groupe, resume in RESUMES.items()))


if __name__ == "__main__":
    OUT, QUELS = sys.argv[1], tuple(sys.argv[2:])
    os.makedirs(OUT, exist_ok=True)
    for _, forme, fichier, titre, mode, seqs, _, rythme in APERCUS:
        if fichier.startswith(QUELS or ("",)):
            dessiner(os.path.join(OUT, f"{fichier}.gif"), forme, titre, mode, seqs, rythme)
    ecrire_page(OUT)
