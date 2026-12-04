// Les frames créées du koopa (T-0050, ADR-0008) : sa rentrée dans la
// carapace en h, hd, d et b, que la planche 5 ne dessine qu'en bd (D-0078).
// Chaque direction suit les cinq temps de la rentrée en bd :
// 1, 2. le koopa s'accroupit : la frame 1 de sa marche dans la direction, les
//    jambes pliées (des lignes retirées) et la tête qui descend, devant le
//    corps quand il fait face, derrière la carapace quand il tourne le dos ;
// 3, 4. il plonge : la carapace fermée de la direction, avec les pièces de la
//    rentrée en bd (la tête qui entre, ses yeux étirés, la main) posées où
//    sont ses ouvertures, devant la carapace ou derrière ; de dos, ce sont
//    ses chaussures qu'on voit rentrer ;
// 5. la carapace fermée : la frame de la carapace qui tourne dont l'ouverture
//    de la tête regarde la direction.
// Tout vient des frames de la couleur : la marche, la rentrée en bd et la
// carapace de chaque couleur donnent sa rentrée, sans couleur ajoutée. Le
// jeu retourne hd, d, bd pour hg, g, bg (ADR-0008).

const TRANSPARENT = [0, 0, 0, 0];

// --- Les images du cadre : { largeur, hauteur, pixels }, comme l'outil.
let W = 0;
let H = 0;
const vide = () => ({ largeur: W, hauteur: H, pixels: new Uint8Array(W * H * 4) });
const copie = (im) => ({ largeur: im.largeur, hauteur: im.hauteur, pixels: im.pixels.slice() });
const dedans = (x, y) => x >= 0 && x < W && y >= 0 && y < H;
const lit = (im, x, y) => {
    const o = (y * W + x) * 4;
    return [im.pixels[o], im.pixels[o + 1], im.pixels[o + 2], im.pixels[o + 3]];
};
const opaque = (im, x, y) => dedans(x, y) && im.pixels[(y * W + x) * 4 + 3] !== 0;
const ecrit = (im, x, y, c) => im.pixels.set(c, (y * W + x) * 4);
const memes = (a, b, x, y) => {
    const o = (y * W + x) * 4;
    for (let k = 0; k < 4; k++) if (a.pixels[o + k] !== b.pixels[o + k]) return false;
    return true;
};

function miroir(im) {
    const m = vide();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ecrit(m, W - 1 - x, y, lit(im, x, y));
    return m;
}
// Pose `p` sur `im`, décalée de (dx, dy) ; `dessous` : seulement où `im` est vide.
function colle(im, p, dx = 0, dy = 0, dessous = false) {
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (!opaque(p, x, y) || !dedans(x + dx, y + dy)) continue;
            if (dessous && opaque(im, x + dx, y + dy)) continue;
            ecrit(im, x + dx, y + dy, lit(p, x, y));
        }
    }
}
// Les lignes [y0, y1) de l'image, le reste vide.
function bande(im, y0, y1) {
    const p = vide();
    p.pixels.set(im.pixels.subarray(y0 * W * 4, y1 * W * 4), y0 * W * 4);
    return p;
}
// Retire des lignes : ce qui est au-dessus de chacune descend d'autant, le bas ne bouge pas.
function retireLignes(im, lignes) {
    const sortie = vide();
    const ote = new Set(lignes);
    let cible = H - 1;
    for (let y = H - 1; y >= 0; y--) {
        if (ote.has(y)) continue;
        sortie.pixels.set(im.pixels.subarray(y * W * 4, (y + 1) * W * 4), cible * W * 4);
        cible--;
    }
    return sortie;
}

// --- 1, 2 : le koopa s'accroupit. Pour chaque direction : `cou`, la première
// ligne sous la tête ; `jambes`, les lignes retirées à chaque frame (les
// genoux qui plient) ; `tete`, la descente de la tête en plus, et son pas
// en avant ; `derriere`, la tête passe derrière le corps (le koopa tourne le dos).
const ACCROUPI = {
    h: { cou: 16, jambes: [[29], [28, 29]], tete: [[0, 3], [0, 6]], derriere: true },
    hd: { cou: 16, jambes: [[29], [28, 29]], tete: [[1, 3], [1, 6]], derriere: true },
    d: { cou: 16, jambes: [[29], [28, 29]], tete: [[1, 3], [2, 5]], derriere: false },
    b: { cou: 16, jambes: [[28], [28, 29]], tete: [[0, 3], [0, 5]], derriere: false },
};
function accroupi(debout, reglage, k) {
    const { cou, jambes, tete, derriere } = reglage;
    const corps = retireLignes(bande(debout, cou, H), jambes[k]);
    const [dx, dy] = tete[k];
    const sortie = derriere ? corps : vide();
    const haut = bande(debout, 0, cou);
    if (derriere) {
        colle(sortie, haut, dx, dy + jambes[k].length, true);
    } else {
        colle(sortie, corps);
        colle(sortie, haut, dx, dy + jambes[k].length);
    }
    return sortie;
}

// --- 3, 4 : il plonge. Les pièces de la rentrée en bd : ce qui, dans ses
// frames 3 et 4, n'est pas la carapace fermée (sa frame 5), en deux : le pied
// à gauche, la tête et sa traînée à droite.
const COUPE = 13;
function pieces(plonge, fermee) {
    const pied = vide();
    const tete = vide();
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (!opaque(plonge, x, y) || memes(plonge, fermee, x, y)) continue;
            ecrit(x < COUPE ? pied : tete, x, y, lit(plonge, x, y));
        }
    }
    return { pied, tete };
}
// La tête de face ou de dos : la pièce rendue symétrique autour de ses yeux
// étirés (les pixels blancs et gris clair), son côté droit retourné à
// gauche, puis centrée sur le cadre (D-0080) ; de trois quarts, ses yeux
// sont à droite de la tête.
const YEUX = new Set(['255,255,255', '189,189,189']);
function centree(tete) {
    let x0 = W;
    let x1 = -1;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (opaque(tete, x, y) && YEUX.has(lit(tete, x, y).slice(0, 3).join(','))) {
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
            }
        }
    }
    if (x1 < 0) throw new Error('la tête qui plonge, en bd, n’a pas de quoi faire ses yeux');
    const axe2 = x0 + x1;
    const sortie = vide();
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (2 * x < axe2 || !opaque(tete, x, y)) continue;
            const c = lit(tete, x, y);
            ecrit(sortie, x, y, c);
            if (dedans(axe2 - x, y)) ecrit(sortie, axe2 - x, y, c);
        }
    }
    const centre = vide();
    colle(centre, sortie, Math.floor((W - 1 - axe2) / 2), 0);
    return centre;
}
// Où vont les pièces, dans chaque direction : la tête, avec son décalage, et
// si elle passe derrière la carapace, `centree` de face et de dos ; le pied
// (la main) et `pied2`, le pied retourné, de l'autre côté ; ou, quand il
// tourne le dos, `chaussures` : ce sont ses chaussures qu'on voit rentrer
// (D-0081), celles de sa marche, sans la peau des jambes. Elles montent
// dans les trous des jambes, sous le bord de la carapace (D-0082) : de 2
// pixels à la frame 3, de 4 à la frame 4 ; ce qui passe au-dessus du haut
// des trous est rentré, caché par la carapace. `chaussures` dit leur
// décalage : en hd, 2 pixels à gauche, la chaussure gauche sur le trou de
// sa jambe, pas sur celui de la queue (D-0084).
const PLONGE = {
    h: { tete: [0, -5, true], centree: true, chaussures: 0 },
    hd: { tete: [0, -4, true], chaussures: -2 },
    d: { tete: [1, 0, false], pied: [0, 0, false] },
    b: { tete: [0, 0, false], centree: true, pied: [0, -1, false], pied2: [0, -1, false] },
};
const PIEDS = 31;
const MONTEE = { 3: 2, 4: 4 };
const TROUS = 30;
const PEAU = new Set(['255,238,0', '238,180,0', '213,115,0', '123,49,16']);
function chaussures(debout, y0) {
    const p = bande(debout, y0, H);
    for (let y = y0; y < H; y++) {
        for (let x = 0; x < W; x++) if (opaque(p, x, y) && PEAU.has(lit(p, x, y).slice(0, 3).join(','))) ecrit(p, x, y, TRANSPARENT);
    }
    return p;
}
function plonge(fermee, { pied, tete }, reglage, debout, k) {
    const sortie = copie(fermee);
    const pose = (p, [dx, dy, derriere]) => colle(sortie, p, dx, dy, derriere);
    if (reglage.chaussures !== undefined) {
        const p = chaussures(debout, PIEDS);
        for (let y = 0; y < TROUS + MONTEE[k]; y++) for (let x = 0; x < W; x++) ecrit(p, x, y, TRANSPARENT);
        pose(p, [reglage.chaussures, -MONTEE[k], false]);
    }
    if (reglage.pied) pose(pied, reglage.pied);
    if (reglage.pied2) pose(miroir(pied), reglage.pied2);
    pose(reglage.centree ? centree(tete) : tete, reglage.tete);
    return sortie;
}

// --- 5 : la carapace fermée, la frame de la carapace qui tourne dont
// l'ouverture de la tête regarde la direction : la 1 de face, la 7 de dos,
// la 10 de profil ; la 12, celle de bd, est à 30° de la 1, et la 8 à 30° de la 7.
const CARAPACE = { h: 7, hd: 8, d: 10, b: 1 };

// --- L'entrée de l'outil.
const CINQ = ['h', 'hd', 'd', 'bd', 'b'];
const COULEURS = ['vert', 'rouge', 'bleu'];

export function creer(frames) {
    const sorties = [];
    for (const couleur of COULEURS) {
        const ouvre = (anim, nom) => {
            const f = (frames.get(anim) ?? []).find((g) => g.nom === nom);
            if (!f) throw new Error(`la création du koopa demande ${anim}/${nom}, absente de la recette`);
            return f.image;
        };
        const marche = `koopa_${couleur}`;
        const rentre = `koopa_${couleur}_rentre`;
        const carapace = `koopa_${couleur}_carapace`;
        const premiere = ouvre(rentre, 'bd_5.png');
        W = premiere.largeur;
        H = premiere.hauteur;
        const bd = [1, 2, 3, 4, 5].map((n) => copie(ouvre(rentre, `bd_${n}.png`)));
        const p3 = pieces(bd[2], bd[4]);
        const p4 = pieces(bd[3], bd[4]);
        const series = { bd };
        for (const s of ['h', 'hd', 'd', 'b']) {
            const debout = ouvre(marche, `${s}_1.png`);
            const fermee = ouvre(carapace, `${CARAPACE[s]}.png`);
            series[s] = [
                accroupi(debout, ACCROUPI[s], 0),
                accroupi(debout, ACCROUPI[s], 1),
                plonge(fermee, p3, PLONGE[s], debout, 3),
                plonge(fermee, p4, PLONGE[s], debout, 4),
                copie(fermee),
            ];
        }
        const liste = CINQ.flatMap((s) => series[s].map((image, i) => ({ nom: `${s}_${i + 1}.png`, image })));
        sorties.push({ nom: rentre, frames: liste });
    }
    return sorties;
}
