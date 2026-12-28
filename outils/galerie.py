# La galerie des versions finales des animations (B-0034, D-0085) : un GIF par animation de
# assets/ — les frames que l'humain a validées, et que le jeu charge ou chargera —, et une page,
# galerie/README.md, qui les montre toutes, par personnage. Refaite depuis assets/ :
#   python3 outils/galerie.py
# galerie/galerie.json garde l'empreinte des frames de chaque animation : un test la recalcule
# sur assets/ et dit quelle animation manque à la galerie, ou a changé depuis.
# Une direction que le jeu retourne, parce qu'une décision le dit (RETOURNEES), est montrée
# retournée, comme il le fera ; ailleurs, seules les directions stockées. Le rythme est celui de
# la galerie : 100 ms par frame, sauf celui des aperçus validés ou du jeu (RYTHMES).
# Un personnage dont les images tiennent sur une feuille (animations.json, ADR-0009) a un seul GIF, une case par animation,
# et la liste de leurs noms, avec le lien de l'aperçu validé de chacune. Le feu, des boules et des réglages (ADR-0010), a une case par
# souffle, vers la droite, en boucle.
import hashlib, json, math, os, random, re, sys
from PIL import Image, ImageDraw, ImageFont

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(RACINE, "assets")
GALERIE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RACINE, "galerie")

FOND = (236, 232, 222, 255)
CASE = (226, 221, 209, 255)
ENCRE = (85, 84, 81)
TAILLE = 150          # le côté visé d'une frame à l'écran, en pixels
ROSACE = {"hg": (0, 0), "h": (1, 0), "hd": (2, 0), "g": (0, 1), "d": (2, 1), "bg": (0, 2), "b": (1, 2), "bd": (2, 2)}
MIROIR = {"bg": "bd", "g": "d", "hg": "hd", "bd": "bg", "d": "g", "hd": "hg"}
FRAME = re.compile(r"^(?:(.+)_)?(\d+)\.(png|jpe?g)$")

# Les personnages, dans l'ordre de la page : (titre, noms, préfixes). Une animation va au
# personnage qui la nomme en toutes lettres, sinon au premier dont un préfixe la commence.
PERSONNAGES = [
    ("Bowser, la planche 11", ["bowser"], []),
    ("Dark Bowser, la planche 9", ["dark_bowser"], []),
    ("Les flammes des deux Bowser", ["flammes"], []),
    ("Mario, la planche 10", ["mario"], []),
    ("La tortue", ["player", "player_up", "player_death", "player_fantome", "eat_food", "boule"], []),
    ("Les ennemis d'origine", [], ["enemy"]),
    ("La nourriture et le fantôme", ["food", "fantome"], []),
    ("Les goombas", ["bouffee"], ["goomba"]),
    ("Le koopa", [], ["koopa_"]),
    ("Le magikoopa", ["boule_de_feu", "formes_magiques"], ["magikoopa"]),
    ("Le wiggler", [], ["wiggler"]),
    ("Les blocs", [], ["bloc_"]),
]
SOURCES = {"bowser": "bowser-overworld", "dark_bowser": "dark-bowser", "flammes": "flammes", "mario": "mario"}   # le dossier des aperçus d'un personnage en feuille
# Les animations dont le jeu retourne des directions, et la décision qui le dit : le koopa ne
# stocke pas bg, g, hg, retournements de bd, d, hd (ADR-0008, D-0078) ; la montée sur le balai du
# magikoopa ne stocke pas d, hg, bg (ADR-0008). Le wiggler stocke ses huit directions (ADR-0007) :
# ses animations de colère qui n'ont que g sont des rangées de la planche, pas des directions à
# retourner.
RETOURNEES = {
    nom: decision
    for noms, decision in [
        ([f"koopa_{c}{s}" for c in ("vert", "rouge", "bleu") for s in ("", "_rentre")], "ADR-0008, D-0078"),
        (["magikoopa_monte_balai"], "ADR-0008"),
    ]
    for nom in noms
}
# Le rythme de la galerie, en ms par frame, quand il n'est pas de 100 ms : celui des aperçus que
# l'humain a validés, ou celui du jeu quand il le fixe. Par nom, sinon par préfixe.
RYTHMES = {
    "koopa_vert_rentre": 90, "koopa_rouge_rentre": 90, "koopa_bleu_rentre": 90,
    "koopa_vert_carapace": 90, "koopa_rouge_carapace": 90, "koopa_bleu_carapace": 90,
    "koopa_vert_carapace_vite": 40, "koopa_rouge_carapace_vite": 40, "koopa_bleu_carapace_vite": 40,
    "magikoopa_monte_balai": 70, "magikoopa_vol": 120,
    "boule_de_feu": 40, "formes_magiques": 20,  # settings.js, entities.magikoopa
    "boule": 70,  # settings.js, player.bouleAnimationSpeed
    "bouffee": 90,
    # la casse des briques et l'activation du « ? », pensées pour 40 ms par image (outils/creations/blocs.js)
    "bloc_brique_gros_casse": 40, "bloc_brique_gros_sans_herbe_casse": 40, "bloc_brique_petit_casse": 40,
    "bloc_question_active": 40,
}
RYTHMES_PREFIXES = [("goomba", 90), ("wiggler", 140)]


def rythme(nom):
    if nom in RYTHMES:
        return RYTHMES[nom]
    return next((ms for prefixe, ms in RYTHMES_PREFIXES if nom.startswith(prefixe)), 100)


def police(taille, gras=False):
    nom = "DejaVuSans-Bold.ttf" if gras else "DejaVuSans.ttf"
    try:
        return ImageFont.truetype(os.path.join("/usr/share/fonts/truetype/dejavu", nom), taille)
    except OSError:
        return ImageFont.load_default()


F, FB = police(13), police(15, True)


def empreinte(dossier):
    """sha256 des frames d'une animation : chaque fichier, par ordre de nom, son nom, un octet nul, ses octets."""
    h = hashlib.sha256()
    for nom in sorted(os.listdir(dossier)):
        h.update(nom.encode() + b"\0")
        with open(os.path.join(dossier, nom), "rb") as f:
            h.update(f.read())
    return h.hexdigest()


def series(nom):
    """Les séries d'une animation, chacune ses frames dans l'ordre : {série: [chemins]}. La série
    d'une frame sans préfixe est "" ; un préfixe qui redit le nom de l'animation (boule_b_1) s'ôte."""
    trouvees = {}
    for fichier in os.listdir(os.path.join(ASSETS, nom)):
        m = FRAME.match(fichier)
        if not m:
            raise SystemExit(f"{nom}/{fichier} : pas un nom de frame")
        serie = m.group(1) or ""
        if serie.startswith(nom + "_"):
            serie = serie[len(nom) + 1:]
        trouvees.setdefault(serie, []).append((int(m.group(2)), os.path.join(ASSETS, nom, fichier)))
    return {s: [c for _, c in sorted(fs)] for s, fs in trouvees.items()}


def agrandie(im, cote):
    """La frame à l'échelle de la galerie : agrandie d'un facteur entier, pixel pour pixel, si elle
    est petite ; réduite en douceur si elle dépasse le côté visé."""
    grand = max(im.size)
    if grand <= cote:
        k = max(1, cote // grand)
        return im.resize((im.width * k, im.height * k), Image.NEAREST)
    r = cote / grand
    return im.resize((max(1, round(im.width * r)), max(1, round(im.height * r))), Image.LANCZOS)


def disposition(nom, s):
    """Les cases de la galerie : [(étiquette, frames, retournée, (colonne, ligne))], resserrées
    sur les colonnes et les lignes qu'elles occupent."""
    cles = set(s)
    if cles and cles <= set(ROSACE):
        cases = []
        for d, pos in ROSACE.items():
            if d in s:
                cases.append((d, s[d], False, pos))
            elif nom in RETOURNEES and MIROIR.get(d) in s:
                cases.append((d, s[MIROIR[d]], True, pos))
        c0 = min(p[0] for *_, p in cases)
        l0 = min(p[1] for *_, p in cases)
        return [(e, fs, r, (c - c0, l - l0)) for e, fs, r, (c, l) in cases], "directions"
    if cles == {""}:
        return [("", s[""], False, (0, 0))], "simple"
    return [(e, s[e], False, (i, 0)) for i, e in enumerate(sorted(cles))], "états"


def gif(nom):
    s = series(nom)
    cases, genre = disposition(nom, s)
    ouvertes = {}
    def frame(chemin, retournee):
        if chemin not in ouvertes:
            ouvertes[chemin] = Image.open(chemin).convert("RGBA")
        im = ouvertes[chemin]
        return im.transpose(Image.FLIP_LEFT_RIGHT) if retournee else im
    premiere = frame(cases[0][1][0], False)
    ech = agrandie(premiere, TAILLE)
    cw, ch = ech.width + 16, ech.height + 22
    colonnes = max(p[0] for *_, p in cases) + 1
    lignes = max(p[1] for *_, p in cases) + 1
    longueur = max(len(fs) for _, fs, _, _ in cases)
    images = []
    for i in range(longueur):
        toile = Image.new("RGBA", (colonnes * cw + 8, lignes * ch + 8), FOND)
        d = ImageDraw.Draw(toile)
        for etiquette, fs, retournee, (c, l) in cases:
            x, y = 4 + c * cw, 4 + l * ch
            d.rectangle((x + 8, y + 18, x + 8 + ech.width - 1, y + 18 + ech.height - 1), fill=CASE)
            im = agrandie(frame(fs[i % len(fs)], retournee), TAILLE)
            toile.alpha_composite(im, (x + 8, y + 18))
            if etiquette:
                d.text((x + 8, y + 2), etiquette + (" (retournée)" if retournee else ""), font=F, fill=ENCRE)
        images.append(toile.convert("RGB"))
    q = [im.quantize(colors=255, method=Image.MEDIANCUT, dither=Image.NONE) for im in images]
    q[0].save(os.path.join(GALERIE, f"{nom}.gif"), save_all=True, append_images=q[1:],
              duration=rythme(nom), loop=0, disposal=1)
    nb = {e or "-": len(fs) for e, fs, r, _ in cases if not r}
    return genre, nb, [e for e, _, r, _ in cases if r]


COLONNES, PAS = 6, 80   # la mosaïque d'une feuille : ses colonnes, et ms par image
SOL = {"bowser": 6, "dark_bowser": 12, "mario": 12}   # px sous le point au sol, dans sa case : la brume de Dark Bowser descend plus bas, et le marteau de Mario


def mosaique(nom):
    """Le GIF d'un personnage en feuille : une case par animation, sa série de face quand elle en a une, sinon la première,
    au rythme de la table, à l'échelle 1 ; et les lignes de la page, une par animation."""
    with open(os.path.join(ASSETS, nom, "animations.json")) as f:
        table = json.load(f)
    feuille = Image.open(os.path.join(ASSETS, nom, "images.png")).convert("RGBA")
    images = [feuille.crop((x, y, x + l, y + h)) for x, y, l, h in table["images"]]
    cases, lignes = [], []
    for animation, d in table["animations"].items():
        s = d["series"]
        dessinees = [c for c in s if "poses" in s[c]]   # les autres sont le miroir de l'une d'elles
        montree = next((c for c in dessinees if c == "b" or c.endswith("_b")), dessinees[0])
        poses = s[montree]["poses"]
        cases.append((animation, poses, sum(p[3] for p in poses) + (0 if s[montree]["boucle"] else 600)))
        lien = os.path.normpath(f"../sources/apercus/{SOURCES[nom]}/{d['apercu']}.gif")   # son aperçu peut être sur une autre page
        noms = "" if list(s) == ["seule"] else " · " + ", ".join(f"`{c}`" for c in s)
        lignes.append(f"- [`{animation}`]({lien}){noms} : {d['titre'][0].lower() + d['titre'][1:]}")
    demi = max(max(-p[1], p[1] + images[p[0]].width) for _, ps, _ in cases for p in ps) + 2
    haut = max(-p[2] for _, ps, _ in cases for p in ps) + 2
    petite, sol = police(9), SOL[nom]
    cw, ch = 2 * demi + 4, haut + sol + 26
    mesure = ImageDraw.Draw(Image.new("RGB", (1, 1)))

    def plier(nom):
        """Le nom d'une animation, sur deux lignes s'il dépasse sa case."""
        mots = nom.split("_")
        tient = next(n for n in range(len(mots), 0, -1) if mesure.textlength("_".join(mots[:n]), font=petite) <= cw - 6)
        return "_".join(mots[:tient]) + ("_\n" + "_".join(mots[tient:]) if tient < len(mots) else "")

    pages = []
    for i in range(max(duree for *_, duree in cases) // PAS):
        toile = Image.new("RGBA", (COLONNES * cw + 4, -(-len(cases) // COLONNES) * ch + 4), FOND)
        d = ImageDraw.Draw(toile)
        for k, (animation, poses, duree) in enumerate(cases):
            x, y = 4 + k % COLONNES * cw, 4 + k // COLONNES * ch
            d.rectangle((x, y, x + cw - 5, y + haut + sol - 1), fill=CASE)
            t = i * PAS % duree
            for pose in poses:
                t -= pose[3]
                if t < 0:
                    break
            im = images[pose[0]].transpose(Image.FLIP_LEFT_RIGHT) if len(pose) > 4 else images[pose[0]]
            toile.alpha_composite(im, (x + demi - 2 + pose[1], y + haut + pose[2]))
            d.multiline_text((x, y + haut + sol + 1), plier(animation), font=petite, fill=ENCRE, spacing=1)
        pages.append(toile.convert("RGB"))
    q = pages[0].quantize(colors=255, method=Image.MEDIANCUT, dither=Image.NONE)
    q = [im.quantize(palette=q, dither=Image.NONE) for im in pages]
    q[0].save(os.path.join(GALERIE, f"{nom}.gif"), save_all=True, append_images=q[1:], duration=PAS, loop=0)
    return [f"{len(cases)} animations, {len(images)} images, chacune une seule fois. Jouées par leur nom par `animations.js` ; "
            f"[toutes leurs directions](https://theodubus.github.io/turtle_survival/outils/jouer.html#{nom})."], ["", *lignes]


def feu(nom):
    """Le GIF des souffles de feu : chacun vers la droite, une seconde en boucle, agrandi deux fois, tel que flammes.js le joue ; et les lignes de la page."""
    with open(os.path.join(ASSETS, nom, "animations.json")) as f:
        table = json.load(f)
    feuille = Image.open(os.path.join(ASSETS, nom, "images.png")).convert("RGBA")
    images = [feuille.crop((x, y, x + l, y + h)) for x, y, l, h in table["images"]]
    larg, haut, pas = 160, 90, 40   # px d'une case, avant d'agrandir ; ms par image

    def selon(points, px):
        for (p0, v0), (p1, v1) in zip(points, points[1:]):
            if px <= p1:
                return v0 + (v1 - v0) * (px - p0) / (p1 - p0)
        return points[-1][1]

    def boules(s, tirages, t):
        """Les boules du souffle s à t secondes, la plus vieille d'abord : (image, son milieu depuis la gueule)."""
        vie, vues = s["portee"] / s["vitesse"], []
        for n, (ecart, angle, taille) in enumerate(tirages):
            u = (t - n / s["cadence"]) % 1 / vie
            if u >= 1:
                continue
            px, vers = u * s["etendue"], s["ecart"] * (2 * ecart - 1)
            d = s["portee"] * ((1 - math.exp(-s["frein"] * u)) / (1 - math.exp(-s["frein"])) if s["frein"] else u)
            _, image, dx, dy = [e for e in s["etapes"] if px >= e[0]][-1]
            im, k = images[image], selon(s["echelles"], px) * (s["tailles"][0] + (s["tailles"][1] - s["tailles"][0]) * taille)
            boule = Image.new("RGBA", (-2 * dx + 4, -2 * dy + 4))
            boule.paste(im, (dx + boule.width // 2, dy + boule.height // 2))
            boule = boule.resize([max(2, round(c * k)) for c in boule.size], Image.NEAREST).rotate(int(angle * 24) * 15, Image.NEAREST, expand=True)
            boule.putalpha(boule.getchannel("A").point(lambda a, o=selon(s["opacites"], px): round(a * o)))
            vues.append((u, boule, d * math.cos(vers), d * math.sin(vers) - s["monte"] * u * u))
        return [v[1:] for v in sorted(vues, key=lambda v: -v[0])]

    souffles = [(s, [[random.Random(f"{cle} {n} {k}").random() for k in range(3)] for n in range(s["cadence"])]) for cle, s in table["souffles"].items()]
    pages = []
    for i in range(1000 // pas):
        toile = Image.new("RGBA", (2 * larg + 8, (2 * haut + 24) * len(souffles) + 4), FOND)
        for k, ((s, tirages), cle) in enumerate(zip(souffles, table["souffles"])):
            case = Image.new("RGBA", (larg, haut), CASE)
            for boule, x, y in boules(s, tirages, i * pas / 1000):
                case.alpha_composite(boule, (max(0, round(12 + x - boule.width / 2)), max(0, round(haut / 2 + y - boule.height / 2))))
            toile.paste(case.resize((2 * larg, 2 * haut), Image.NEAREST), (4, 4 + k * (2 * haut + 24)))
            ImageDraw.Draw(toile).text((6, 6 + 2 * haut + k * (2 * haut + 24)), cle, font=F, fill=ENCRE)
        pages.append(toile.convert("RGB"))
    q = pages[0].quantize(colors=255, method=Image.MEDIANCUT, dither=Image.NONE)
    q = [im.quantize(palette=q, dither=Image.NONE) for im in pages]
    q[0].save(os.path.join(GALERIE, f"{nom}.gif"), save_all=True, append_images=q[1:], duration=pas, loop=0)
    lignes = [f"- [`{cle}`](../sources/apercus/{SOURCES[nom]}/{s['apercu']}.gif) : {s['titre']}" for cle, s in table["souffles"].items()]
    geysers = table["geysers"]
    lignes += [f"- [`{cle}`](../sources/apercus/{SOURCES[nom]}/{g['apercu']}.gif) : {g['titre']}" for cle, g in geysers.items()]
    return [f"{len(souffles)} souffles de feu, {len(images) - len(geysers)} images de boule, chacune une seule fois. Joués par leur nom dans les huit directions "
            f"par `flammes.js` ; et {len(geysers)} geyser, qui sort du sol, avec son trou."], ["", *lignes]


def personnage(nom):
    for titre, noms, _ in PERSONNAGES:
        if nom in noms:
            return titre
    for titre, _, prefixes in PERSONNAGES:
        if any(nom.startswith(p) for p in prefixes):
            return titre
    return "Les autres"


def frames(n):
    return f"{n} frame" + ("s" if n > 1 else "")


def decrire(genre, nb, retournees, decision=None):
    """La ligne de la page : les séries stockées et leurs frames, puis les directions retournées."""
    if genre == "simple":
        return frames(nb["-"])
    fem = genre == "directions"
    quoi = ("direction" if fem else "état") + ("s" if len(nb) > 1 else "")
    stocke = "stockée" if fem else "stocké"
    stocke += "s" if len(nb) > 1 else ""
    groupes = {}
    for serie, n in nb.items():
        groupes.setdefault(n, []).append(serie)
    if len(groupes) == 1:
        (n, series), = groupes.items()
        ligne = f"{len(nb)} {quoi} {stocke} ({', '.join(series)}), {frames(n)} chacun{'e' if fem else ''}"
    else:
        ligne = f"{len(nb)} {quoi} {stocke} : " + " ; ".join(f"{', '.join(ss)} de {frames(n)}" for n, ss in groupes.items())
    if retournees:
        ligne += f" ; {', '.join(retournees)} retournée{'s' if len(retournees) > 1 else ''} par le jeu ({decision})"
    return ligne


def main():
    os.makedirs(GALERIE, exist_ok=True)
    for vieux in os.listdir(GALERIE):
        if vieux.endswith(".gif"):
            os.remove(os.path.join(GALERIE, vieux))
    animations = sorted(n for n in os.listdir(ASSETS) if os.path.isdir(os.path.join(ASSETS, n)))
    fixes = sorted(n for n in os.listdir(ASSETS) if os.path.isfile(os.path.join(ASSETS, n)))
    manifeste, personnages, retournees, groupes = {}, {}, {}, {}
    listes = {}   # les lignes sous le GIF d'un personnage en feuille
    for nom in animations:
        en_feuille = os.path.exists(os.path.join(ASSETS, nom, "animations.json"))
        if en_feuille:
            genre, retournes = "feuille", []
            tete, listes[nom] = (feu if nom == "flammes" else mosaique)(nom)
        else:
            genre, nb, retournes = gif(nom)
        manifeste[nom] = empreinte(os.path.join(ASSETS, nom))
        personnages[nom] = personnage(nom)
        if retournes:
            retournees[nom] = retournes
        groupes.setdefault(personnages[nom], []).append((nom, tete[0] if en_feuille else decrire(genre, nb, retournes, RETOURNEES.get(nom))))
        print(nom, genre)
    lignes = [
        "# La galerie des animations",
        "",
        "Les versions finales : chaque animation de `assets/`, que l'humain a validée, en mouvement.",
        "Une direction que le jeu retourne, parce qu'une décision le dit, est montrée retournée, comme il",
        "le fera. Le rythme est celui de la galerie : 100 ms par frame, sauf celui des aperçus validés",
        "ou du jeu quand il le fixe.",
        "",
        "Refaite depuis `assets/` par `python3 outils/galerie.py` ; un test dit quand elle n'est plus à jour.",
        "Les [scènes](../scenes/README.md) montrent ces animations qui s'enchaînent, comme le jeu les jouera.",
        "",
    ]
    ordre = [t for t, _, _ in PERSONNAGES] + ["Les autres"]
    lignes += [f"- [{t}](#{ancre(t)})" for t in ordre if t in groupes] + ["- [Les images fixes](#les-images-fixes)", ""]
    for titre in ordre:
        if titre not in groupes:
            continue
        lignes += [f"## {titre}", ""]
        for nom, description in groupes[titre]:
            lignes += [f"### `{nom}`", "", description, "", f"![{nom}]({nom}.gif)", *listes.get(nom, []), ""]
    lignes += ["## Les images fixes", ""]
    for nom in fixes:
        lignes += [f"### `{nom}`", "", f'<img src="../assets/{nom}" alt="{nom}" width="200">', ""]
    with open(os.path.join(GALERIE, "README.md"), "w") as f:
        f.write("\n".join(lignes))
    with open(os.path.join(GALERIE, "galerie.json"), "w") as f:
        json.dump({"animations": manifeste, "images": fixes, "personnages": personnages, "retournees": retournees},
                  f, indent=2, ensure_ascii=False)
        f.write("\n")


def ancre(titre):
    a = titre.lower().replace("'", "").replace(" ", "-")
    return re.sub(r"[^\w-]", "", a)


if __name__ == "__main__":
    main()
