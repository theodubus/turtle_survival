# Les transitions neutres des aperçus de la planche 11 (D-0109, T-0066) : pour chaque case de chaque
# aperçu, si l'action part de la pose neutre (debout, b001_09, ou qui respire, b061) et y revient.
#   python3 sources/apercus/bowser-overworld/transitions.py <frames> <sortie.md>
# À côté de <sortie.md>, transitions.json, le même jugement par aperçu, et README.md, la page des aperçus,
# refaite avec lui : elle dit sous chaque aperçu ses transitions (C-0020).
# <frames> : les frames de la recette d'aperçu, comme pour apercus.py. Une action compare sa première
# et sa dernière image ; une boucle, sa frame la plus proche, par laquelle on y entre et on en sort.
# La ressemblance : la part des pixels, sur l'union des deux sprites, où les deux sont pleins et de
# couleur proche, au meilleur calage à R pixels près autour des pieds. Une mesure, pas un regard :
# un visage de face pèse plus qu'un dos ; les seuils sont ceux vus à l'œil sur les cas limites.
# Le tableau juge la planche : sans les raccords que l'aperçu ajoute (PONTS), et en disant quand
# l'entrée d'une action n'est que sa sortie jouée à l'envers, ou l'inverse.
import json, os, sys, tempfile
from multiprocessing import Pool
import numpy as np
from PIL import Image

A, SORTIE = sys.argv[1], sys.argv[2]
ICI = os.path.dirname(os.path.abspath(__file__))
# les fonctions d'apercus.py, sans ce qu'il fait lancé seul (écrire les GIF)
source = open(os.path.join(ICI, "apercus.py")).read()
sys.argv = ["apercus.py", A, tempfile.gettempdir()]   # apercus.py veut un dossier de sortie
G = {"__name__": "transitions", "__file__": os.path.join(ICI, "apercus.py")}
exec(compile(source, "apercus.py", "exec"), G)
R = 5             # px : le calage cherché autour des pieds
TOILE = 120       # px : la toile où chaque sprite se pose, ses pieds au bas, au milieu
OUI, PROCHE = 0.8, 0.4


def tableau(im):
    """Le sprite rogné posé au bas et au milieu d'une toile commune, en entiers RGBA."""
    im = im.crop(im.getbbox())
    t = np.zeros((TOILE + 2 * R, TOILE + 2 * R, 4), int)
    y0, x0 = R + TOILE - im.height, R + (TOILE - im.width) // 2
    t[y0:y0 + im.height, x0:x0 + im.width] = np.asarray(im.convert("RGBA"))
    return t


def ressemblance(a, b):
    """La part des pixels proches sur l'union des deux sprites, au meilleur décalage de b."""
    plein = (a[..., 3] > 0) | (b[..., 3] > 0)
    ys, xs = np.nonzero(plein)
    y0, y1, x0, x1 = max(0, ys.min() - R), ys.max() + R + 1, max(0, xs.min() - R), xs.max() + R + 1
    a = a[y0:y1, x0:x1]
    pa = a[..., 3] > 0
    meilleure = 0
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1):
            c = np.roll(np.roll(b, dy, 0), dx, 1)[y0:y1, x0:x1]
            pc = c[..., 3] > 0
            proches = pa & pc & (np.abs(a[..., :3] - c[..., :3]).sum(-1) < 60)
            meilleure = max(meilleure, proches.sum() / max(1, (pa | pc).sum()))
    return meilleure


def neutres():
    """Les poses neutres : debout et qui respire, dans les huit directions."""
    poses = []
    for k, d in enumerate(G["HUIT"]):
        poses.append((f"debout {d}", tableau(Image.open(os.path.join(A, "b001_09", f"{k + 1}.png")))))
        for i in range(1, 5):
            poses.append((f"respire {d}", tableau(Image.open(os.path.join(A, f"b061_0{k + 1}", f"{i}.png")))))
    return poses


NEUTRES = neutres()


def plus_proche(im):
    t = tableau(im)
    return max(((ressemblance(n, t), nom) for nom, n in NEUTRES), key=lambda e: e[0])


def pas(frames):
    """Les ressemblances des images successives d'une action, sans celles qui se répètent, de la plus faible à la plus forte :
    ses propres pas."""
    couples = {(a.tobytes(), b.tobytes()): (a, b) for a, b in zip(frames, frames[1:])}
    return sorted(ressemblance(tableau(a), tableau(b)) for (x, y), (a, b) in couples.items() if x != y)


def jugement(s, frames=()):
    """oui, proche ou non. Sous PROCHE, une action dont deux pas au moins sont plus grands que son passage depuis la pose
    neutre, ou vers elle, y passe en une image sans que ça se voie plus que le reste : proche aussi (D-0138 : 05, rouge en
    d, où sa tête baisse de quelques pixels)."""
    if s >= OUI:
        return "oui"
    if s >= PROCHE:
        return "proche"
    propres_pas = pas(frames)
    return "proche" if len(propres_pas) > 1 and s >= propres_pas[1] else "non"


def propres(morceaux, mode, fichier):
    """Les morceaux d'une case que la planche donne à l'action, sans ce que l'aperçu y ajoute (D-0109 : le tableau juge
    l'action, pas ses raccords), et ce que la case en avait : des frames empruntées à d'autres actions (EMPRUNTS) ; des frames créées (CREEES) qui la relient à la
    pose debout, avant son premier morceau de la planche ou après son dernier (06) ; des frames créées au
    milieu de l'action, ou dans une boucle, qui n'en relient rien (04 : la revue, passe 7) ; ce qui, dans l'aperçu, la relie à la
    pose debout, avant, puis après : « cree » (06), « emprunt », les seules images de la planche (08), ou None. La pose debout que
    l'aperçu joue autour d'une action n'en est pas (30) ; une case sans rien de tout cela reste entière (la pose debout
    peut être l'action même)."""
    cree = [m[0].startswith("cree:") for m in morceaux]
    raccord = [(m[0], m[1]) in G["EMPRUNTS"].get(fichier, ()) for m in morceaux]
    debout = [m[0] == "b001_09" for m in morceaux]
    if not (any(cree) or any(raccord) or any(debout) and not all(debout)):
        return morceaux, False, False, False, (None, None)
    garde = [k for k, m in enumerate(morceaux) if not (cree[k] or raccord[k] or debout[k])]
    milieu = [mode == "boucle" or garde[0] < k < garde[-1] for k in range(len(morceaux))]
    # la planche telle qu'elle est : sans les retouches de « retouche: » (06, b et h)
    return ([(G["sur_la_planche"](morceaux[k][0]), *morceaux[k][1:]) for k in garde], any(raccord),
            any(c and not m for c, m in zip(cree, milieu)), any(c and m for c, m in zip(cree, milieu)),
            tuple("cree" if any(cree[cote]) else "emprunt" if any(raccord[cote]) else None
                  for cote in (slice(garde[0]), slice(garde[-1] + 1, None))))


def case(indices):
    """La ligne du tableau d'une case : (légende, (ressemblance, pose, quelle frame, note, jugement) avant, après,
    ce que la page en dit)."""
    a, c = indices
    fichier, titre, mode, cases = G["ACTIONS"][a]
    _, legende, morceaux, miroir = cases[c]
    # une case qui boucle dans un aperçu d'actions (REMPLIR, l'ancien 14) se juge comme une boucle, par sa frame la plus
    # proche, et non par sa première et sa dernière image (la revue, passe 8)
    if any(m[4] == G["REMPLIR"] for m in morceaux):
        mode = "boucle"
    morceaux, empruntees, creees, creees_dedans, reliee = propres(morceaux, mode, fichier)
    page = {"case": G["nom_court"](legende), "mode": mode, "empruntees": empruntees, "creees": creees,
            "creees_dedans": creees_dedans, "entree_envers": False, "sortie_envers": False}
    frames = [im for im, _ in G["sequence"](morceaux, miroir)]
    if mode == "boucle":
        # une boucle : sa frame la plus proche d'une pose neutre, chacune comparée une fois
        uniques = []
        for im in frames:
            if not any(im is u for u in uniques):
                uniques.append(im)
        (s, nom), im = max(((plus_proche(im), im) for im in uniques), key=lambda e: e[0][0])
        k = next(j for j, f in enumerate(frames) if f is im)   # sa place dans la boucle
        page.update(avant=jugement(s), apres=jugement(s))
        return legende, (s, nom, f"frame {k + 1}", "", jugement(s)), (s, nom, f"frame {k + 1}", "", jugement(s)), page
    d, f = plus_proche(frames[0]), plus_proche(frames[-1])
    # ce que le tableau ne doit pas laisser croire de la planche
    note = (" ; l'aperçu la relie à la pose debout par d'autres actions" if empruntees else "") \
        + (" et des frames créées" if empruntees and creees else " ; l'aperçu la relie à la pose debout par des frames créées" if creees else "")
    juges = jugement(d[0], frames), jugement(f[0], frames)
    # la page dit d'abord ce qui la relie dans l'aperçu, quand elle ne part pas, ou ne revient pas, seule
    avant, apres = (r if r and j != "oui" else j for r, j in zip(reliee, juges))
    page.update(avant=avant, apres=apres, entree_envers=bool(morceaux[0][3]),
                sortie_envers=bool(morceaux[-1][3] and len(morceaux) > 1))
    entree = " ; c'est la sortie jouée à l'envers" if page["entree_envers"] else ""
    sortie = " ; c'est l'entrée jouée à l'envers" if page["sortie_envers"] else ""
    return legende, (*d, "première", entree + note, juges[0]), (*f, "dernière", sortie + note, juges[1]), page


if __name__ == "__main__":
    # une tâche par case, les plus longues (les boucles) d'abord, pour que les quatre processus finissent ensemble
    taches = [(a, c) for a, action in enumerate(G["ACTIONS"]) for c in range(len(action[3]))]
    taches.sort(key=lambda t: G["ACTIONS"][t[0]][2] != "boucle")
    with Pool(4) as p:
        lignes = dict(zip(taches, p.map(case, taches, chunksize=1)))
    resultats = [(f, t, m, [lignes[(a, c)] for c in range(len(cases))])
                 for a, (f, t, m, cases) in enumerate(G["ACTIONS"])]
    with open(SORTIE, "w") as page:
        page.write("# Les transitions neutres des aperçus de la planche 11\n\n"
                   "Fait par `transitions.py` (D-0109, T-0066) : pour chaque case de chaque aperçu, si l'action\n"
                   "part de la pose neutre (debout, `b001_09`, ou qui respire, `b061`) et y revient. Une action\n"
                   "compare sa première et sa dernière image ; une boucle, sa frame la plus proche, par laquelle\n"
                   "on y entre et on en sort. Entre parenthèses, la ressemblance avec la pose neutre la plus\n"
                   "proche (la part des pixels pareils, de 0 à 1). Chaque aperçu sous son nom ; son titre\n"
                   "est dans `README.md`.\n\n"
                   f"- **oui** (au moins {OUI}) : l'action part de la pose neutre, ou y revient ;\n"
                   f"- **proche** ({PROCHE} à {OUI}) : une pose debout qui en diffère par la gueule, un bras, une\n"
                   "  flexion ; ou, plus loin, un passage en une image que deux au moins des pas de l'action elle-même\n"
                   "  dépassent (05, D-0138) ;\n"
                   f"- **non** (moins de {PROCHE}) : une autre posture ; il faut des frames entre les deux, prises\n"
                   "  ailleurs sur la planche ou créées.\n\n"
                   "Une mesure, pas un regard : les seuils ont été vus à l'œil sur les cas limites, un visage\n"
                   "de face pèse plus qu'un dos. Une action qui servira en jeu se regarde frame par frame.\n\n"
                   "Le tableau juge ce que la planche donne : sans les frames que l'aperçu ajoute pour relier une\n"
                   "action à la pose debout (06, le souffle de feu), ni celles qu'il crée au milieu d'une action\n"
                   "(04), et en disant quand l'entrée d'une action n'est que sa sortie jouée à l'envers (08). La page,\n"
                   "elle, dit d'abord ce que l'aperçu joue (D-0138).\n")
        for fichier, titre, mode, lignes in resultats:
            # le nom de l'aperçu, son titre est dans README.md
            page.write(f"\n## {fichier}\n\n| case | avant | après |\n| --- | --- | --- |\n")
            for legende, (sd, nd, qd, ad, jd), (sf, nf, qf, af, jf), _ in lignes:
                legende = legende.replace("\n", " · ")   # une ligne de tableau tient sur une ligne
                page.write(f"| {legende} | {jd} ({sd:.2f}, {qd} ~ {nd}){ad} | "
                           f"{jf} ({sf:.2f}, {qf} ~ {nf}){af} |\n")
    # le même jugement, par aperçu, pour la page des aperçus, refaite avec lui
    pages = {}
    for fichier, _, _, lignes in resultats:
        # deux cases au même nom court gardent leurs rangées (noms_cases)
        for l, nom in zip(lignes, G["noms_cases"]([l[0] for l in lignes])):
            l[3]["case"] = nom
        pages[fichier] = [l[3] for l in lignes]
    dossier = os.path.dirname(os.path.abspath(SORTIE))
    with open(os.path.join(dossier, "transitions.json"), "w") as f:
        json.dump(pages, f, ensure_ascii=False, indent=1)
        f.write("\n")
    G["ecrire_page"](dossier, pages)
    print("transitions écrites dans", SORTIE, "; README.md refait")
