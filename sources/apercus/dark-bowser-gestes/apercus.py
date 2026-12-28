# Aperçus de la planche 12, les gestes de combat de Dark Bowser (L-0037, T-0101) : ce que la planche permet de faire, une action
# par GIF, complète, titrée par ce qu'elle fait (C-0019). Tout vient de la planche et de la recette, qui découpe chaque rangée en
# une animation (p01 à p49), hors de assets/ :
#   python3 sources/apercus/dark-bowser-gestes/apercus.py <sortie> [début de nom de GIF…]
# Les effets de la planche (la boule de feu, le rocher, la lumière) sont dans ../dark-bowser-combat, avec les flammes.
# La planche ne le montre que de trois quarts face, tourné vers la gauche ; vers la droite, c'est son miroir. Elle range ses images à
# pas réguliers, et dans son pas chacune a gardé sa place du jeu : le milieu de Bowser tombe au même endroit dans toutes les cases
# d'une même section (AXES), ses pieds au même niveau (SOLS). Ce qui n'est pas sur la planche est dit sur la page.
# Son trait est noir ; celui de la planche 9, dont toutes les autres couleurs sont les mêmes, est un gris très sombre : l'aperçu le
# prend, pour que les deux aillent ensemble.
import json, os, sys
import numpy as np
from PIL import Image, ImageOps

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "../dark-bowser"))
from cases import gif

RECETTE = {a["nom"]: a["grilles"][0] for a in json.load(open(os.path.join(ICI, "possibilites.json")))["animations"]}
PLANCHE = np.array(Image.open(os.path.join(ICI, "../../planches/dark-bowser-combat.png")).convert("RGBA"))
PLANCHE[(PLANCHE == PLANCHE[0, 0]).all(-1)] = 0
TRAIT = (41, 41, 41)   # le trait de la planche 9
PLANCHE[(PLANCHE == (0, 0, 0, 255)).all(-1)] = (*TRAIT, 255)

# Par section de la planche, sa dernière rangée et l'abscisse du bord gauche de Bowser en garde dans une case : les images que deux
# sections partagent le donnent, au pixel près ; dans la dernière, sans image commune, c'est sa masse qui se cale sur celle de la garde.
AXES = [(10, 8), (24, 21), (46, 17), (49, 4)]
# De combien de px le bas d'une rangée passe sous ses pieds : couché, le bras le plus proche de nous descend plus bas qu'eux ; la
# boule à pics, seule dans sa rangée, flotte au-dessus.
SOLS = {"p20": -4, "p43": 5, "p44": 5, "p45": 4, "p46": 2}


def rangee(nom):
    """Les images d'une rangée, chacune à sa place, (0, 0) étant le bord gauche de Bowser en garde, au sol : [(image, (x, y))]."""
    g = RECETTE[nom]
    axe = next(a for derniere, a in AXES if int(nom[1:]) <= derniere)
    bas = g["y"] + g["hauteur"] - 1 - SOLS.get(nom, 0)
    sortie = []
    for k in range(g["colonnes"]):
        im = Image.fromarray(PLANCHE[g["y"]:g["y"] + g["hauteur"], g["x"] + k * g["largeur"]:g["x"] + (k + 1) * g["largeur"]])
        b = im.getbbox()
        sortie.append((im.crop(b), (g["x"] + b[0] - axe, g["y"] + b[1] - bas)))
    return sortie


def T(nom, debut=1, fin=None, fois=1):
    """Un morceau d'action : les images debut à fin d'une rangée, comptées depuis 1, jouées fois fois."""
    return rangee(nom)[debut - 1:fin] * fois


GARDE = T("p01", 1, 1)
# Les actions : (fichier, titre, mode, ses images, ses rangées, ms par image s'il n'en a pas 80). « action » se joue une fois et tient
# sa dernière image, « boucle » recommence.
ACTIONS = [
    # ce qu'aucune de ses animations ne fait
    ("01-garde", "En garde : respire, gronde et cligne des yeux", "boucle", T("p01"), "1"),
    ("02-encaisse-un-coup", "Encaisse un coup : se tasse, la gueule ouverte, puis se remet en garde", "action",
     T("p01", 1, 7) + T("p02", fois=6) + T("p01", 1, 3), "1, 2"),
    ("03-serre-les-poings", "Serre les poings et gronde, tout tremblant, puis se remet en garde", "action",
     T("p01", 1, 7) + T("p05") + T("p01", 17, 23), "1, 5"),
    ("04-enrage-et-rugit", "Se dresse, les poings serrés, enrage, puis s'abat en avant en rugissant", "action",
     T("p29", 1, 7) + T("p30") + T("p31") + T("p32") + T("p33") + T("p34") + GARDE, "29 à 34"),
    ("05-griffes-derriere-la-tete", "Abat ses griffes des deux mains, armées derrière la tête", "action",
     GARDE * 3 + T("p25") + T("p26") + GARDE, "25, 26"),
    ("06-griffes-bras-leves", "Abat ses griffes des deux mains, les bras levés au-dessus de la tête", "action",
     T("p39") + T("p40", fois=2) + T("p41") + GARDE, "39 à 41"),
    ("07-montre-du-doigt", "Lève le poing, puis montre du doigt devant lui", "action",
     T("p36") + T("p36", 12, 15) + T("p37") + GARDE, "36, 37"),
    ("08-se-met-en-boule", "Se met en boule, tourne, devient la grosse boule à pics, puis se déroule et se remet en garde", "action",
     T("p19", 1, 5) + T("p19", 6, 8, fois=3) + T("p20", fois=6) + T("p21", 2, 4, fois=3) + T("p21", 5, 9) + T("p22", 2) + T("p23") + GARDE, "19 à 23"),
    ("09-aspire-mache-avale", "Aspire, la tête en arrière, serre les dents et mâche, puis se redresse et avale", "action",
     T("p01", 1, 2) + T("p06") + T("p07", fois=2) + T("p08", fois=4) + T("p10") + GARDE, "6 à 8, 10"),
    ("10-boule-violette", "Une boule violette dans la gueule", "boucle", T("p35"), "35"),
    ("11-tombe-et-se-releve", "Titube, tombe à plat ventre, reste couché, puis se relève", "action",
     T("p43") + T("p44", fois=4) + T("p45", fois=2) + T("p46") + GARDE, "43 à 46"),
    ("12-vaincu", "Vaincu : se tient la tête et hurle, puis bascule en arrière", "action",
     T("p47", fois=2) + T("p48", fois=4) + T("p49", fois=5), "47 à 49"),
    # ce qu'il a déjà, autrement
    ("13-marche-en-garde", "Marche en garde, à petits pas", "boucle", T("p03"), "3"),
    ("14-grand-coup-de-poing", "Grand coup de poing : tourne le buste, arme loin derrière, frappe, tient le poing tendu, revient", "action",
     GARDE + T("p11") + T("p12", fois=2) + T("p13") + T("p14", fois=2) + T("p15") + T("p18") + GARDE, "11 à 15, 18"),
    ("15-aspire-puis-crache", "Aspire, la tête en arrière, se jette en avant et crache, sur ses jambes", "action",
     T("p01", 1, 2) + T("p06") + T("p07", fois=2) + T("p09", 1, 4) + T("p09", 5, 8, fois=3) + T("p09", 9) + GARDE, "6, 7, 9"),
    ("16-rugit-en-avant", "Se redresse, puis se tasse et rugit, penché en avant", "action",
     T("p27") + T("p28", 1, 4, fois=2) + T("p28", 5) + GARDE, "27, 28"),
]


# Ce que la page dit de chacun : ce que Dark Bowser a déjà (la planche 9), ce que le Bowser classique a (la planche 11), et ce qui manque.
NEUF = "Ce que Dark Bowser ne sait pas encore faire"
AUTREMENT = "Ce qu'il fait déjà, autrement"
PAGE = {
    "01": ("sa pose debout (05), immobile", "la respiration, huit directions (03)", "rien"),
    "02": ("rien", "blessé, couvert de pansements (33)", "rien ; la planche n'a qu'une image du coup, tenue ici une demi-seconde"),
    "03": ("rien", "poings serrés, quatre directions (19)", "rien"),
    "04": ("rugir sur place (10, 16)", "la rage, de profil (30)", "le passage de la garde aux poings serrés, en une image"),
    "05": ("rien", "rien de pareil", "rien ; les deux traînées des griffes sont sur la planche"),
    "06": ("rien", "rien de pareil", "rien"),
    "07": ("rien", "tendre le bras, de face (27)", "rien"),
    "08": ("la boule qui roule (12) et la culbute (13), sans rien pour y entrer ni en sortir : ces images-là les relient", "la boule et la culbute (14, 15), sans rien non plus",
           "la grosse boule n'a qu'une image ; 12 a celles qui roulent"),
    "09": ("aspirer et souffler, en flottant (08)", "avaler un champignon, une carapace, de face (21, 22)", "ce qu'il avale : la planche ne le montre pas. Le sens du geste est deviné d'après les images"),
    "10": ("rien", "rien de pareil", "ce qui vient avant et après. La planche n'a que ces images, et ne dit pas d'où vient la boule"),
    "11": ("rien", "tomber et se relever, de face (11, 17)", "rien"),
    "12": ("rien", "rien de pareil", "le passage d'une pose à l'autre : trois poses qui tremblent, au contour déchiqueté, dans l'ordre de la planche ; et de quoi se relever"),
    "13": ("la marche recolorée, dans les huit directions", "la marche, huit directions (01)", "rien"),
    "14": ("le coup de poing, en flottant et debout, dans les huit directions (06, 07)", "un grand coup de poing, de profil (31)", "rien ; il prend plus d'élan que les nôtres, et le poing part dans une traînée"),
    "15": ("aspirer et souffler en flottant (08), rugir sur ses jambes (16)", "le souffle de feu, huit directions (06)", "le feu : celui d'`assets/flammes` s'y pose"),
    "16": ("rugir sur ses jambes, dans les huit directions (16)", "se tourner et crier (35)", "rien"),
}
# La garde encadre les autres : leur première et leur dernière image à elles en changent la silhouette de 13 % au plus, 20 en 05, comme la marche de Mario en partant.
NEUTRES = {"01": "c'est elle", "04": "au début 🟡, d'un coup, en une image ; à la fin 🟢", "10": "🔴 ni au début ni à la fin", "12": "🔴 ni au début ni à la fin"}


def ecrire_page(dossier):
    """README.md dans dossier : tous les aperçus (C-0025), ce que Dark Bowser n'a pas d'abord."""
    with open(os.path.join(dossier, "README.md"), "w") as page:
        page.write("# Aperçus de la planche 12, les gestes de combat de Dark Bowser\n\n"
                   "Une action par GIF, faits par `apercus.py`. Les numéros entre parenthèses renvoient à [la planche 9](../dark-bowser/explications.md) pour\n"
                   "Dark Bowser, et à [la planche 11](../bowser-overworld/explications.md) pour le Bowser classique.\n\n"
                   "- **Une seule direction** : de trois quarts face, vers la gauche (bg) ; vers la droite (bd), c'est son miroir. Les six autres seraient à créer.\n"
                   "- **Mêmes couleurs, même taille que la planche 9** ; seul le trait change, noir ici : l'aperçu prend celui de la planche 9.\n"
                   "- **Pose neutre** : la garde (01). 🟢 l'action en part, ou y revient, directement ; 🟡 d'un coup, en une image ; 🔴 la planche n'a pas ce qui l'y relie. De la pose debout de\n"
                   "  la planche 9 (05) à la garde, 🔴 : il s'y tient autrement, et aucune image ne passe de l'une à l'autre.\n")
        for k, (fichier, titre, *_) in enumerate(ACTIONS):
            numero = fichier[:2]
            if numero in ("01", "13"):
                page.write(f"\n## {NEUF if k == 0 else AUTREMENT}\n")
            deja, classique, manque = PAGE[numero]
            neutre = NEUTRES.get(numero, "au début 🟢, à la fin 🟢")
            page.write(f"\n### {numero} — {titre}\n\n![{titre}]({fichier}.gif)\n\n"
                       f"- il a déjà : {deja}\n- le classique a : {classique}\n- il manque : {manque}\n- pose neutre : {neutre}\n")
        page.write("\n## Ses effets, pas encore extraits non plus\n\n"
                   "![Le rocher en feu, les flammes couchées, la lumière bleue, le rocher](../dark-bowser-combat/06-les-autres-effets.gif)\n\n"
                   "Le rocher en feu, les flammes couchées, la lumière bleue, et le rocher dans ses douze tailles. Seule la boule de feu de la planche\n"
                   "est déjà dans `assets/flammes`.\n")


def dessiner(fichier, titre, mode, images, rangees, rythme=None):
    miroir = [(ImageOps.mirror(im), (-x - im.width, y)) for im, (x, y) in images]
    gif(os.path.join(OUT, f"{fichier}.gif"), titre, mode,
        [("bg", f"bg · {rangees}", images, 0), ("bd", "bd · la même, en miroir", miroir, 0)], False, rythme)


if __name__ == "__main__":
    OUT, QUELS = sys.argv[1], tuple(sys.argv[2:])
    os.makedirs(OUT, exist_ok=True)
    for action in ACTIONS:
        if action[0].startswith(QUELS or ("",)):
            dessiner(*action)
    ecrire_page(OUT)
