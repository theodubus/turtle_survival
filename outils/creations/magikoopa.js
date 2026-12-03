// Les frames créées du magikoopa (ADR-0008) : les attaques dans les
// directions que les planches ne dessinent pas, la baguette dans la main
// droite, et la montée sur le balai en h, hd, bd, b. Le portage, pixel pour
// pixel, du prototype qu'a validé l'humain (D-0074) : mêmes pièces, mêmes
// poses, mêmes manches, mêmes traînées, même balai ; les arrondis et les
// divisions suivent ceux de Python (arrondi au pair, division entière vers
// le bas). Toutes les images sont dans le cadre `magikoopa`.
//
// `creer(frames)` reçoit les frames extraites par la recette, par nom
// d'animation ; il rend les animations qu'il écrit, chacune complète :
// l'attaque au feu et l'attaque aux formes magiques en huit directions
// (`bg` : l'attaque de la planche 6 retournée), la montée sur le balai en
// cinq (`d`, `hg`, `bg` : le jeu retourne `g`, `hd`, `bd`, ADR-0004).

const hexa = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255];
const NOIR = hexa('000000');
const GRIS = hexa('4a4a4a');
const GRIS_C = hexa('a4948b');
const BLEU_F = hexa('106a9c');
const BLEU = hexa('208bd5');
const BLEU_C = hexa('4ac5ff');
const BLANC = hexa('ffffff');
const BLANC_G = hexa('e6ded5');
const JAUNE = hexa('ffde29');
const ORANGE = hexa('eea431');
const ORANGE_F = hexa('c55200');
const ROUGE = hexa('cd0000');
const ROUGE_F = hexa('7b2020');
const TRANSPARENT = [0, 0, 0, 0];
const rgbDe = (c) => (c[0] << 16) | (c[1] << 8) | c[2];
const ROBE = new Set([BLEU_F, BLEU, BLEU_C].map(rgbDe));
const SOMBRES = new Set([NOIR, GRIS].map(rgbDe));
const FOURRURE = new Set([BLANC, BLANC_G].map(rgbDe));
const BOIS = new Set([ORANGE_F, ROUGE_F, ORANGE, JAUNE, ROUGE].map(rgbDe));
const BOULE = new Set([ROUGE, ROUGE_F].map(rgbDe));
const PAILLE = { a: ORANGE, o: ORANGE_F, r: ROUGE_F };
const TRACE6 = {
    6: [ORANGE, JAUNE, JAUNE, ORANGE, ORANGE_F, ROUGE],
    5: [ORANGE, JAUNE, ORANGE, ORANGE_F, ROUGE],
    4: [ORANGE, JAUNE, ORANGE, ROUGE],
    3: [ORANGE, ORANGE_F, ROUGE],
    2: [ORANGE, ORANGE_F],
    1: [ORANGE],
};
const LUMIERE = [-0.6, -0.8];

// --- Python dans JavaScript : l'arrondi au pair, et une hypoténuse
// correctement arrondie, comme `math.hypot`.
function arrondi(v) {
    const f = Math.floor(v);
    const d = v - f;
    if (d > 0.5) return f + 1;
    if (d < 0.5) return f;
    return f % 2 === 0 ? f : f + 1;
}
function produitExact(a, b) {
    const p = a * b;
    const SCINDE = 134217729;
    let t = SCINDE * a;
    const ah = t - (t - a);
    const al = a - ah;
    t = SCINDE * b;
    const bh = t - (t - b);
    const bl = b - bh;
    return [p, ah * bh - p + ah * bl + al * bh + al * bl];
}
function hypot(x, y) {
    x = Math.abs(x);
    y = Math.abs(y);
    if (x === 0) return y;
    if (y === 0) return x;
    const [p1, e1] = produitExact(x, x);
    const [p2, e2] = produitExact(y, y);
    const s = p1 + p2;
    const v = s - p1;
    const bas = p1 - (s - v) + (p2 - v) + e1 + e2;
    const h = Math.sqrt(s + bas);
    const [hh, he] = produitExact(h, h);
    return h + (s - hh - he + bas) / (2 * h);
}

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
const opaque = (im, x, y) => im.pixels[(y * W + x) * 4 + 3] !== 0;
const ecrit = (im, x, y, c) => im.pixels.set(c, (y * W + x) * 4);
const px = (im, x, y) => (dedans(x, y) ? lit(im, x, y) : TRANSPARENT);
const estRobe = (c) => c[3] !== 0 && ROBE.has(rgbDe(c));
const estSombre = (c) => c[3] !== 0 && SOMBRES.has(rgbDe(c));
const QUATRE = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function miroir(im) {
    const m = vide();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ecrit(m, W - 1 - x, y, lit(im, x, y));
    return m;
}
function colle(im, p, dx = 0, dy = 0, dessous = false) {
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = lit(p, x, y);
            if (c[3] && dedans(x + dx, y + dy)) {
                if (dessous && opaque(im, x + dx, y + dy)) continue;
                ecrit(im, x + dx, y + dy, c);
            }
        }
    }
}
// Les pixels transparents qu'aucun chemin ne relie au bord de l'image.
function enfermes(im) {
    const vu = new Uint8Array(W * H);
    const pile = [];
    const pousse = (x, y) => {
        if (!opaque(im, x, y) && !vu[y * W + x]) {
            vu[y * W + x] = 1;
            pile.push([x, y]);
        }
    };
    for (let x = 0; x < W; x++) [0, H - 1].forEach((y) => pousse(x, y));
    for (let y = 0; y < H; y++) [0, W - 1].forEach((x) => pousse(x, y));
    while (pile.length) {
        const [x, y] = pile.pop();
        for (const [dx, dy] of QUATRE) if (dedans(x + dx, y + dy)) pousse(x + dx, y + dy);
    }
    const res = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!opaque(im, x, y) && !vu[y * W + x]) res.push([x, y]);
    return res;
}
const boucheTrous = (im) => enfermes(im).forEach(([x, y]) => ecrit(im, x, y, BLEU));
const boucheNoir = (im) => enfermes(im).forEach(([x, y]) => ecrit(im, x, y, NOIR));

// Ne garde que la plus grande composante opaque (8-connexe).
function gardeCorps(im) {
    const vu = new Uint8Array(W * H);
    const comps = [];
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (!opaque(im, x, y) || vu[y * W + x]) continue;
            const pile = [[x, y]];
            vu[y * W + x] = 1;
            const comp = [];
            while (pile.length) {
                const q = pile.pop();
                comp.push(q);
                for (const dx of [-1, 0, 1]) {
                    for (const dy of [-1, 0, 1]) {
                        const rx = q[0] + dx;
                        const ry = q[1] + dy;
                        if (dedans(rx, ry) && !vu[ry * W + rx] && opaque(im, rx, ry)) {
                            vu[ry * W + rx] = 1;
                            pile.push([rx, ry]);
                        }
                    }
                }
            }
            comps.push(comp);
        }
    }
    comps.sort((a, b) => a.length - b.length);
    for (const comp of comps.slice(0, -1)) for (const [x, y] of comp) ecrit(im, x, y, TRANSPARENT);
}
function piece(im, x0, y0, x1, y1, garder, seule = true) {
    const p = vide();
    for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
            const c = lit(im, x, y);
            if (c[3] && garder(x, y, c)) ecrit(p, x, y, c);
        }
    }
    if (seule) gardeCorps(p);
    return p;
}
// Efface la pièce du corps : un pixel effacé entouré de robe redevient robe.
function efface(im, p) {
    const a = copie(im);
    const robe = (x, y) => estRobe(px(a, x, y));
    const op = (x, y) => opaque(p, x, y);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (!op(x, y)) continue;
            const gauche =
                ([1, 2, 3].some((k) => robe(x - k, y)) && !op(Math.max(x - 1, 0), y)) ||
                [1, 2].some((k) => robe(x - k, y) && !op(x - k, y));
            const droite = [1, 2, 3].some((k) => robe(x + k, y) && !op(Math.min(x + k, W - 1), y));
            const haut = [1, 2, 3].some((k) => robe(x, y - k) && !op(x, Math.max(y - k, 0)));
            const bas = [1, 2, 3].some((k) => robe(x, y + k) && !op(x, Math.min(y + k, H - 1)));
            ecrit(im, x, y, (gauche && droite) || (haut && bas && (gauche || droite)) ? BLEU : TRANSPARENT);
        }
    }
}
// Redresse le bord de la robe du côté de la main effacée, interpolé entre les lignes y0 - 1 et y1 + 1.
function lisse(im, y0, y1, cote) {
    const bord = (y) => {
        const xs = [];
        for (let x = 0; x < W; x++) if (estRobe(lit(im, x, y))) xs.push(x);
        return xs.length ? (cote > 0 ? Math.max(...xs) : Math.min(...xs)) : null;
    };
    let ya = y0 - 1;
    while (ya > 0 && bord(ya) === null) ya -= 1;
    let yb = y1 + 1;
    while (yb < H - 1 && bord(yb) === null) yb += 1;
    const a = bord(ya);
    let b = bord(yb);
    if (b === null) {
        const ys = [];
        for (let y = y0; y <= y1; y++) if (bord(y) !== null) ys.push(y);
        yb = Math.max(...ys) + 1;
        b = bord(Math.max(...ys));
    }
    for (let y = y0; y <= Math.min(y1, yb - 1); y++) {
        const cible = arrondi(a + ((b - a) * (y - ya)) / (yb - ya));
        const e = bord(y);
        if (e === null) continue;
        if (cote > 0) for (let x = e + 1; x <= cible; x++) ecrit(im, x, y, BLEU);
        else for (let x = cible; x < e; x++) ecrit(im, x, y, BLEU);
    }
}
// Un pixel transparent qui touche la robe devient contour noir.
function recontour(im) {
    const a = copie(im);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (opaque(a, x, y)) continue;
            if (QUATRE.some(([dx, dy]) => estRobe(px(a, x + dx, y + dy)))) ecrit(im, x, y, NOIR);
        }
    }
}
function corpsSans(im, p, y0, y1, cote) {
    const c = copie(im);
    efface(c, p);
    gardeCorps(c);
    if (cote) lisse(c, y0, y1, cote);
    boucheTrous(c);
    recontour(c);
    return c;
}
// Redresse le devant de la robe, à droite, des lignes y0 à y1, jusqu'à xb à la ligne y1 + 1.
function robeDevant(im, y0, y1, xb) {
    const bord = (y) => {
        let m = null;
        for (let x = 0; x < W; x++) if (estRobe(lit(im, x, y))) m = x;
        return m;
    };
    const xa = bord(y0 - 1);
    for (let y = y0; y <= y1; y++) {
        const t = arrondi(xa + ((xb - xa) * (y - y0 + 1)) / (y1 - y0 + 2));
        const e = bord(y) || 0;
        for (let x = e + 1; x <= t; x++) ecrit(im, x, y, BLEU);
        ecrit(im, t, y, BLEU_F);
        for (let x = t + 1; x < W; x++) if (estSombre(lit(im, x, y))) ecrit(im, x, y, TRANSPARENT);
    }
    recontour(im);
    return im;
}
// Complète le contour d'une pièce : un pixel transparent qui touche un de ses pixels colorés devient noir.
function contourne(p) {
    const a = copie(p);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (opaque(a, x, y)) continue;
            for (const [dx, dy] of QUATRE) {
                const c = px(a, x + dx, y + dy);
                if (c[3] && !SOMBRES.has(rgbDe(c))) {
                    ecrit(p, x, y, NOIR);
                    break;
                }
            }
        }
    }
    return p;
}

// --- La baguette, ses poses, ses manches, sa traînée.
function tourne(p, main, quarts) {
    const q = vide();
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = lit(p, x, y);
            if (!c[3]) continue;
            let dx = x - main[0];
            let dy = y - main[1];
            for (let n = 0; n < quarts % 4; n++) [dx, dy] = [-dy, dx];
            if (dedans(main[0] + dx, main[1] + dy)) ecrit(q, main[0] + dx, main[1] + dy, c);
        }
    }
    return q;
}
function penche(p, main, k) {
    if (!k) return p;
    const q = vide();
    const sens = k > 0 ? 1 : -1;
    const pas = Math.abs(k);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = lit(p, x, y);
            if (!c[3]) continue;
            const X = x + sens * Math.floor(Math.max(0, main[1] - y) / pas);
            if (X >= 0 && X < W) ecrit(q, X, y, c);
        }
    }
    return q;
}
function bouleCentre(p) {
    let sx = 0;
    let sy = 0;
    let n = 0;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = lit(p, x, y);
            if (c[3] && BOULE.has(rgbDe(c))) {
                sx += x;
                sy += y;
                n += 1;
            }
        }
    }
    return [sx / n, sy / n];
}
function scintille(im, p, dx, dy, phase) {
    if (phase % 2 === 0) return;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = lit(p, x, y);
            if (!c[3] || !dedans(x + dx, y + dy)) continue;
            if (rgbDe(c) === rgbDe(ROUGE)) ecrit(im, x + dx, y + dy, ORANGE);
            else if (rgbDe(c) === rgbDe(ROUGE_F)) ecrit(im, x + dx, y + dy, ROUGE);
        }
    }
}
// La manche en trait (h, hg, dont le bras est caché) : bleue de l'épaule a à la main b, poignet blanc.
function mancheTrait(im, a, b, epais = 1.6) {
    const pts = new Set();
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 3 + 1;
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        const cx = a[0] + (b[0] - a[0]) * t;
        const cy = a[1] + (b[1] - a[1]) * t;
        for (let y = Math.trunc(cy - 3); y < Math.trunc(cy + 4); y++) {
            for (let x = Math.trunc(cx - 3); x < Math.trunc(cx + 4); x++) {
                if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= epais * epais && dedans(x, y)) pts.add(y * W + x);
            }
        }
    }
    const bord = new Set();
    for (const k of pts) {
        const x = k % W;
        const y = (k - x) / W;
        for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) if (dedans(x + dx, y + dy) && !pts.has((y + dy) * W + x + dx)) bord.add((y + dy) * W + x + dx);
    }
    for (const k of bord) {
        const x = k % W;
        const y = (k - x) / W;
        const c = lit(im, x, y);
        if (!c[3]) ecrit(im, x, y, NOIR);
        else if (ROBE.has(rgbDe(c))) ecrit(im, x, y, BLEU_F);
    }
    for (const k of pts) {
        const x = k % W;
        const y = (k - x) / W;
        ecrit(im, x, y, (y - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1]) <= 0 ? BLEU : BLEU_C);
    }
    // le poignet : les trois pixels les plus proches de la main (à égalité, par ligne puis colonne :
    // le manche de la baguette les recouvre, l'ordre est sans effet, ADR-0008)
    const proches = [...pts]
        .map((k) => [k % W, Math.floor(k / W)])
        .sort((p, q) => (p[0] - b[0]) ** 2 + (p[1] - b[1]) ** 2 - ((q[0] - b[0]) ** 2 + (q[1] - b[1]) ** 2) || p[1] - q[1] || p[0] - q[0])
        .slice(0, 3);
    for (const [x, y] of proches) ecrit(im, x, y, BLANC);
}
// La manche de robe (D-0069) : ombrée comme la robe, un revers de fourrure blanche, le poing jaune.
function mancheRobe(im, a, b, r0 = 2.0, r1 = 2.7, rc = 3.4, lc = 2.0, dc = 4.6, rm = 1.8, dm = 2.0) {
    let ux = b[0] - a[0];
    let uy = b[1] - a[1];
    const L = Math.sqrt(ux * ux + uy * uy) || 1;
    ux /= L;
    uy /= L;
    const nx = -uy;
    const ny = ux;
    const cote = nx * LUMIERE[0] + ny * LUMIERE[1] >= 0 ? 1 : -1;
    const tc = L - dc;
    const calque = new Map();
    for (let y = Math.min(a[1], b[1]) - 7; y < Math.max(a[1], b[1]) + 8; y++) {
        for (let x = Math.min(a[0], b[0]) - 7; x < Math.max(a[0], b[0]) + 8; x++) {
            if (!dedans(x, y)) continue;
            const t = (x - a[0]) * ux + (y - a[1]) * uy;
            const s = (x - a[0]) * nx + (y - a[1]) * ny;
            const e = s * cote;
            const mx = x - (b[0] - ux * dm);
            const my = y - (b[1] - uy * dm);
            if (mx * mx + my * my <= rm * rm) {
                calque.set(y * W + x, ['main', e > -0.3 ? JAUNE : ORANGE]);
            } else if (((t - tc) / lc) * ((t - tc) / lc) + (s / rc) * (s / rc) <= 1) {
                calque.set(y * W + x, ['revers', e > -0.2 * rc ? BLANC : e > -0.7 * rc ? BLANC_G : GRIS_C]);
            } else if (t >= -0.5 && t < tc) {
                const r = r0 + ((r1 - r0) * Math.max(0, t)) / Math.max(1, tc);
                if (Math.abs(s) <= r) calque.set(y * W + x, ['manche', e > 0.3 * r ? BLEU_C : e > -0.5 * r ? BLEU : BLEU_F]);
            }
        }
    }
    const bord = new Map();
    for (const [k, [part]] of calque) {
        const x = k % W;
        const y = (k - x) / W;
        for (const [dx, dy] of QUATRE) {
            const q = (y + dy) * W + x + dx;
            if (dedans(x + dx, y + dy) && !calque.has(q) && !bord.has(q)) bord.set(q, part);
        }
    }
    const CONTOUR = { manche: BLEU_F, revers: GRIS, main: ORANGE_F };
    for (const [k, part] of bord) {
        const x = k % W;
        const y = (k - x) / W;
        ecrit(im, x, y, opaque(im, x, y) ? CONTOUR[part] : NOIR);
    }
    for (const [k, [, c]] of calque) ecrit(im, k % W, Math.floor(k / W), c);
}
// La traînée : un arc de p0 à p1, bombé du côté dehors, fine au départ, large de 6 pixels à l'arrivée.
function trace2(p0, p1, dehors, bombe = 0.45, debut = 0.0) {
    const cx = p1[0] - p0[0];
    const cy = p1[1] - p0[1];
    const L = hypot(cx, cy);
    let nx = -cy / L;
    let ny = cx / L;
    if (nx * dehors[0] + ny * dehors[1] < 0) [nx, ny] = [-nx, -ny];
    const ctrl = [(p0[0] + p1[0]) / 2 + nx * bombe * L, (p0[1] + p1[1]) / 2 + ny * bombe * L];
    const lay = vide();
    const n = 500;
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        if (t < debut) continue;
        const x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * ctrl[0] + t * t * p1[0];
        const y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * ctrl[1] + t * t * p1[1];
        const tx = 2 * (1 - t) * (ctrl[0] - p0[0]) + 2 * t * (p1[0] - ctrl[0]);
        const ty = 2 * (1 - t) * (ctrl[1] - p0[1]) + 2 * t * (p1[1] - ctrl[1]);
        const l = hypot(tx, ty) || 1;
        let mx = -ty / l;
        let my = tx / l;
        if (mx * nx + my * ny < 0) [mx, my] = [-mx, -my];
        const w = Math.max(1, Math.min(6, Math.trunc(1 + 5.5 * t)));
        TRACE6[w].forEach((couleur, k) => {
            const o = (w - 1) / 2 - k;
            const X = arrondi(x + mx * o);
            const Y = arrondi(y + my * o);
            if (dedans(X, Y)) ecrit(lay, X, Y, couleur);
        });
    }
    return lay;
}
function place(d, main, quarts, k = 0) {
    return [penche(tourne(d.baguette, d.main, quarts), d.main, k), main[0] - d.main[0], main[1] - d.main[1]];
}
function laPose(d, nom) {
    const [main, quarts, cache, k = 0] = d.poses[nom];
    return { main, quarts, cache, k };
}
function balle(d, nom) {
    const { main, quarts, k } = laPose(d, nom);
    const [p, dx, dy] = place(d, main, quarts, k);
    const c = bouleCentre(p);
    return [c[0] + dx, c[1] + dy];
}
function pose(d, nom, i, manche) {
    if (nom === 'repos') return copie(d.repos);
    const im = copie(d.corps);
    const { main, quarts, cache, k } = laPose(d, nom);
    const [p, dx, dy] = place(d, main, quarts, k);
    if (nom === 'ab') {
        if (d.trace && d.trace[0] === 'devant') {
            const b = balle(d, 'ab');
            const p0 = d.trace[1];
            colle(im, trace2(p0, b, d.dehors), 0, 0, true);
            colle(im, trace2(p0, b, d.dehors, 0.45, 0.35), 0, 0);
        } else if (d.trace) {
            const p1 = balle(d, 'ab');
            colle(im, trace2(d.trace[0], [p1[0] + 2, p1[1]], d.dehors), 0, 0, true);
        } else {
            const a = balle(d, 'l3');
            const b = balle(d, 'ab');
            const p0 = [a[0] - (b[0] - a[0]) * 0.3, a[1] - (b[1] - a[1]) * 0.3];
            colle(im, trace2(p0, b, d.dehors), 0, 0, false);
        }
    }
    if (cache) {
        const calque = vide();
        manche(calque, d.epaule, main);
        colle(calque, p, dx, dy);
        colle(im, calque, 0, 0, true);
    } else {
        manche(im, d.epaule, main);
        colle(im, p, dx, dy);
    }
    if (nom === 'l3' && !cache) scintille(im, p, dx, dy, i);
    return im;
}

// --- Les directions des attaques créées (D-0059 à D-0069).
const SUITE = ['repos', 's1', 'f1', 'l2', 'l2', ...Array(9).fill('l3'), 'ab', 'te', 'te', 'r1', 'r2'];
function directions(ouvre) {
    const nonRobe = (c) => !ROBE.has(rgbDe(c));
    const sombre = (c) => SOMBRES.has(rgbDe(c));
    const D = {};
    const b1 = ouvre('magikoopa', 'b_1.png');
    const wb = contourne(piece(b1, 20, 38, 30, 51, (x, y, c) => nonRobe(c) && !(x >= 29 && sombre(c))));
    D.b = {
        repos: b1, corps: corpsSans(b1, wb, 38, 51, -1), baguette: wb, main: [27, 47], epaule: [30, 38],
        poses: { l1: [[26, 40], 0, false], l2: [[26, 33], 0, false], l3: [[27, 26], 0, false], ab: [[26, 37], 2, false], te: [[27, 41], 2, false], r1: [[26, 37], 0, false], r2: [[26, 40], 0, false] },
        feu: ['repos', 'l1', 'l1', 'l2', 'l2', ...Array(9).fill('l3'), 'ab', 'te', 'te', 'r1', 'r2'], trace: null, dehors: [-1, 0],
    };
    const h1 = ouvre('magikoopa', 'h_1.png');
    const wh = contourne(piece(h1, 44, 35, 52, 49, (x, y, c) => nonRobe(c) && !(x <= 44 && sombre(c))));
    D.h = {
        repos: h1, corps: corpsSans(h1, wh, 35, 49, 1), baguette: wb, baguetteMarche: wh, main: [27, 47], epaule: [43, 35],
        poses: { s1: [[46, 38], 0, false], f1: [[46, 38], 0, false], l2: [[46, 31], 0, false], l3: [[45, 23], 0, false], ab: [[46, 31], 0, false], te: [[47, 27], 0, false], r1: [[46, 38], 0, false], r2: [[46, 38], 0, false] },
        feu: SUITE, trace: [[36, 4]], dehors: [1, -1],
    };
    const hd1 = ouvre('magikoopa', 'hd_1.png');
    const whd = contourne(piece(hd1, 42, 39, 54, 50, (x, y, c) => nonRobe(c) && !(x <= 45 && y <= 42) && !(sombre(c) && x <= 43)));
    D.hd = {
        repos: hd1, corps: corpsSans(hd1, whd, 39, 50, 1), baguette: wb, baguetteMarche: whd, main: [27, 47], epaule: [44, 37],
        poses: { s1: [[46, 42], 0, false, 0], f1: [[49, 39], 0, false, 4], l2: [[50, 32], 0, false, 4], l3: [[48, 27], 0, false, 4], ab: [[52, 35], 0, false, 2], te: [[52, 32], 0, false, 2], r1: [[49, 39], 0, false, 4], r2: [[46, 42], 0, false, 0] },
        feu: SUITE, trace: ['devant', [42, 6]], dehors: [1, -1],
    };
    // D-0067 : d, bd et hg tiennent la baguette de la main droite, comme la marche de la planche 3
    const d1 = ouvre('magikoopa', 'd_1.png');
    const wd = contourne(piece(d1, 36, 40, 54, 50, (x, y, c) => nonRobe(c) && !(sombre(c) && y >= 50)));
    D.d = {
        repos: d1, corps: robeDevant(corpsSans(d1, wd, 40, 50, 1), 40, 49, 45), baguette: wb, main: [27, 47], epaule: [39, 37],
        poses: { s1: [[46, 44], 1, false], f1: [[50, 40], 1, false], l2: [[50, 31], 0, false, 4], l3: [[49, 23], 0, false], ab: [[52, 37], 1, false], te: [[53, 38], 1, false], r1: [[50, 41], 1, false], r2: [[47, 44], 1, false] },
        feu: SUITE, trace: ['devant', [44, 6]], dehors: [1, -1],
    };
    const bd1 = ouvre('magikoopa', 'bd_1.png');
    const wbd = contourne(piece(bd1, 29, 40, 43, 50, (x, y, c) => nonRobe(c) && !(sombre(c) && (y >= 50 || x <= 29))));
    D.bd = {
        repos: bd1, corps: corpsSans(bd1, wbd, 40, 50, -1), baguette: wb, main: [27, 47], epaule: [32, 39],
        poses: { s1: [[31, 42], 0, false], f1: [[30, 38], 0, false], l2: [[29, 32], 0, false], l3: [[29, 25], 0, false], ab: [[37, 44], 1, false], te: [[39, 45], 1, false], r1: [[34, 44], 0, false], r2: [[32, 44], 0, false] },
        feu: SUITE, trace: null, dehors: [-1, 0],
    };
    const hg1 = ouvre('magikoopa', 'hg_1.png');
    D.hg = {
        repos: hg1, corps: copie(hg1), baguette: wb, main: [27, 47], epaule: [41, 33],
        poses: { s1: [[45, 38], 0, true], f1: [[46, 33], 0, true], l2: [[46, 28], 0, true], l3: [[45, 21], 0, true], ab: [[40, 20], 0, true, -2], te: [[37, 17], 0, true, -2], r1: [[37, 21], 0, true, -2], r2: [[37, 30], 0, true, -2] },
        feu: SUITE, trace: [[50, 6]], dehors: [-1, -1],
    };
    return D;
}

// --- Le balai.
// Le balai du vol sur place : les composantes de couleur bois ou paille qui descendent au bas de la robe.
function balai(assis) {
    let basRobe = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (estRobe(lit(assis, x, y))) basRobe = Math.max(basRobe, y);
    const bois = (x, y) => {
        const c = lit(assis, x, y);
        return c[3] !== 0 && BOIS.has(rgbDe(c));
    };
    const vu = new Uint8Array(W * H);
    const garde = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (!bois(x, y) || vu[y * W + x]) continue;
            const pile = [[x, y]];
            vu[y * W + x] = 1;
            const comp = [];
            while (pile.length) {
                const q = pile.pop();
                comp.push(q);
                for (const dx of [-1, 0, 1]) {
                    for (const dy of [-1, 0, 1]) {
                        const rx = q[0] + dx;
                        const ry = q[1] + dy;
                        if (dedans(rx, ry) && !vu[ry * W + rx] && bois(rx, ry)) {
                            vu[ry * W + rx] = 1;
                            pile.push([rx, ry]);
                        }
                    }
                }
            }
            if (Math.max(...comp.map((q) => q[1])) >= basRobe - 2) for (const [cx, cy] of comp) garde[cy * W + cx] = 1;
        }
    }
    const p = vide();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (garde[y * W + x]) ecrit(p, x, y, lit(assis, x, y));
    const garde8 = (x, y) => [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => dedans(x + dx, y + dy) && garde[(y + dy) * W + x + dx]));
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = lit(assis, x, y);
            if (!estSombre(c) || !garde8(x, y)) continue;
            const voisins = QUATRE.filter(([dx, dy]) => dedans(x + dx, y + dy)).map(([dx, dy]) => lit(assis, x + dx, y + dy));
            if (!voisins.some((v) => v[3] && (ROBE.has(rgbDe(v)) || FOURRURE.has(rgbDe(v))))) ecrit(p, x, y, c);
        }
    }
    return p;
}
// La boîte des pixels opaques, comme `getbbox` : [x0, y0, x1 + 1, y1 + 1].
function boiteDe(im) {
    let x0 = W;
    let y0 = H;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (!opaque(im, x, y)) continue;
            x0 = Math.min(x0, x);
            y0 = Math.min(y0, y);
            x1 = Math.max(x1, x);
            y1 = Math.max(y1, y);
        }
    }
    return [x0, y0, x1 + 1, y1 + 1];
}
// La paille de face vue sur sa longueur (D-0066), pointes en haut.
function pailleLongueur(cx, yb, L = 13, wb = 2.6, wt = 6.8, motif = 'oaoaoro', pointes = [1, 0, 2, 0, 1, 0, 2], sombreBas = 2) {
    const N = motif.length;
    const lay = vide();
    const yt = yb - L;
    for (let y = yt - 2; y <= yb; y++) {
        const w = wb + (wt - wb) * Math.min(1, Math.max(0, (yb - y) / L));
        for (let x = 0; x < W; x++) {
            const s = (x + 0.5 - cx) / w;
            if (!(s >= -1 && s < 1)) continue;
            const k = Math.min(N - 1, Math.trunc(((s + 1) / 2) * N));
            if (y < yt + 2 - pointes[k] - (Math.abs(s) < 0.85 ? 0 : -1)) continue;
            let c = motif[k];
            if (((s + 1) / 2) * N - k < 1 / ((2 * w) / N + 0.01) && k > 0 && (y + k) % 2 === 0) c = 'r';
            if (yb - y < sombreBas) c = c !== 'a' ? 'r' : 'o';
            ecrit(lay, x, y, PAILLE[c]);
        }
    }
    const a = copie(lay);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (opaque(a, x, y)) continue;
            if (QUATRE.some(([dx, dy]) => px(a, x + dx, y + dy)[3])) ecrit(lay, x, y, NOIR);
            else if ([-1, 1].some((dx) => [-1, 1].some((dy) => px(a, x + dx, y + dy)[3]))) ecrit(lay, x, y, GRIS);
        }
    }
    return lay;
}
function balaiFace(ouvre) {
    const br = balai(ouvre('magikoopa_vol_arret', 'b_1.png'));
    const bb = boiteDe(br);
    const complet = vide();
    colle(complet, pailleLongueur((bb[0] + bb[2]) / 2 + 0.5, bb[1] + 1));
    colle(complet, br);
    return complet;
}
// Le balai bd entier (D-0067 à D-0073) : la paille de la planche prolongée vers le manche jusqu'au lien,
// amincie et assombrie près de lui, puis le manche droit jusqu'au bout du manche du vol sur place.
function balaiCompletBd(ouvre, xLien = 34, pente = 0.4, periode = 6, w1 = 2.0, sombre = 2) {
    const br = balai(ouvre('magikoopa_vol_arret', 'bd_1.png'));
    const yc = (x) => 49.5 + pente * (x - 47);
    const cle = (x, y) => y * W + x;
    const inter = new Map();
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = lit(br, x, y);
            if (c[3] && x <= 30 && y <= 47 && !SOMBRES.has(rgbDe(c))) inter.set(cle(x, y), c);
        }
    }
    const xy = (k) => [k % W, Math.floor(k / W)];
    const fins = new Map();
    for (const k of inter.keys()) {
        const [x, y] = xy(k);
        fins.set(y, Math.max(fins.get(y) ?? 0, x));
    }
    const xc = Math.min(...[...fins].filter(([y, f]) => Math.abs(y - yc(f)) <= 3).map(([, f]) => f));
    const aLaCoupe = [...inter.keys()].map(xy).filter(([x]) => x === xc).map(([, y]) => y);
    const haut0 = yc(xc) - Math.min(...aLaCoupe) + 0.5;
    const bas0 = Math.max(...aLaCoupe) - yc(xc) + 0.5;
    const bande = (x) => {
        const f = Math.min(1, Math.max(0, (x - xc) / (xLien - xc)));
        return [haut0 + (w1 - haut0) * f, bas0 + (w1 - bas0) * f];
    };
    for (const k of [...inter.keys()]) {
        const [x, y] = xy(k);
        if (x >= xc - 4 && y - yc(x) > bande(x)[1]) inter.delete(k);
    }
    for (let x = xc; x <= xLien; x++) {
        const [haut, bas] = bande(x);
        for (let y = Math.trunc(yc(x) - haut) - 1; y < Math.trunc(yc(x) + bas) + 2; y++) {
            if (!(-haut <= y - yc(x) && y - yc(x) <= bas) || inter.has(cle(x, y))) continue;
            let k = 1;
            let xs;
            let ysrc;
            for (;;) {
                xs = x - k * periode;
                ysrc = arrondi(y - pente * k * periode);
                if (inter.has(cle(xs, ysrc)) || k > 3) break;
                k += 1;
            }
            let c = inter.get(cle(xs, ysrc));
            if (c === undefined) {
                let meilleure = Infinity;
                for (const [kk, cc] of inter) {
                    const [qx, qy] = xy(kk);
                    const d2 = (qx - xs) ** 2 + (qy - ysrc) ** 2;
                    if (d2 < meilleure) {
                        meilleure = d2;
                        c = cc;
                    }
                }
            }
            if (xLien - x < sombre) c = rgbDe(c) !== rgbDe(ORANGE) ? ROUGE_F : ORANGE_F;
            inter.set(cle(x, y), c);
        }
    }
    const out = vide();
    for (const [k, c] of inter) ecrit(out, k % W, Math.floor(k / W), c);
    const dans = (x, y) => inter.has(cle(x, y)) && dedans(x, y);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (inter.has(cle(x, y))) continue;
            if (QUATRE.some(([dx, dy]) => dans(x + dx, y + dy))) ecrit(out, x, y, NOIR);
            else if ([-1, 1].some((dx) => [-1, 1].some((dy) => dans(x + dx, y + dy)))) ecrit(out, x, y, GRIS);
        }
    }
    for (let x = xLien - 1; x < 47; x++) {
        const y0 = arrondi(yc(x) - 1.5);
        [ORANGE_F, ORANGE, ORANGE, ROUGE_F].forEach((c, k) => ecrit(out, x, y0 + k, c));
        const dessus = lit(out, x, y0 - 1);
        const dessous = lit(out, x, y0 + 4);
        if (!dessus[3] || SOMBRES.has(rgbDe(dessus))) ecrit(out, x, y0 - 1, NOIR);
        if (!dessous[3] || SOMBRES.has(rgbDe(dessous))) ecrit(out, x, y0 + 4, NOIR);
    }
    for (let y = 47; y < H; y++) for (let x = 46; x < W; x++) if (opaque(br, x, y)) ecrit(out, x, y, lit(br, x, y));
    return out;
}

// --- La montée sur le balai (D-0060 à D-0073) : il range sa baguette (1 à 3), sort son balai de ses mains
// (4 à 8), l'abaisse sous lui (9 à 12), s'assoit (13 à 16).
const MAINS = { b: [37, 41], bd: [41, 41], h: [37, 38], hd: [45, 40] };
const VERS_CENTRE = { b: [3, -2], bd: [-2, -3], h: [-3, -2], hd: [-3, -2] };
const VERS = { b: [0, 1], bd: [1, 1], h: [0, -1], hd: [1, -1] };
const REVELE = [4, 8, 13, 20, 99];
function revele(im, balaiCalque, decalage, main, r) {
    const lev = vide();
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const c = lit(balaiCalque, x, y);
            const X = x + decalage[0];
            const Y = y + decalage[1];
            if (c[3] && dedans(X, Y) && (X - main[0]) ** 2 + (Y - main[1]) ** 2 <= r * r) ecrit(lev, X, Y, c);
        }
    }
    return lev;
}
function montee(D, ouvre) {
    const sorties = {};
    const face = balaiFace(ouvre);
    for (const s of ['h', 'hd', 'bd', 'b']) {
        const d = D[s];
        const assis = ouvre('magikoopa_vol_arret', `${s}_1.png`);
        const br = balai(assis);
        const [vx] = VERS[s];
        const frames = [copie(d.repos)];
        for (const k of [1, 2]) {
            const im = copie(d.corps);
            const [cx, cy] = VERS_CENTRE[s];
            colle(im, d.baguetteMarche ?? d.baguette, cx * k, cy * k, true);
            frames.push(im);
        }
        for (const r of REVELE) {
            const im = copie(d.corps);
            let lev = revele(im, br, [vx * 3, -12], MAINS[s], r);
            if (s === 'b') {
                lev = vide();
                colle(lev, face, { 4: 3, 8: 6, 13: 9, 20: 12, 99: 12 }[r], -7);
            }
            colle(im, lev, 0, 0, true);
            frames.push(im);
        }
        for (const r of [9, 6, 3, 1]) {
            const im = copie(d.corps);
            const bas = vide();
            if (s === 'b') colle(bas, face, { 9: 9, 6: 6, 3: 3, 1: 0 }[r], -{ 9: 5, 6: 3, 3: 1, 1: 0 }[r]);
            else colle(bas, br, vx * Math.floor(r / 4), -r);
            colle(im, bas, 0, 0, true);
            frames.push(im);
        }
        for (let n = 0; n < 4; n++) frames.push(copie(assis));
        sorties[s] = frames;
    }
    // En bd (et bg, que le jeu retourne), le balai passe devant lui (D-0067 à D-0073) : il apparaît à la
    // hauteur qu'il a à la frame 10, puis descend devant lui.
    const bd = sorties.bd;
    const complet = balaiCompletBd(ouvre);
    REVELE.forEach((r, i) => {
        const im = copie(D.bd.corps);
        colle(im, revele(im, complet, [1, -3], MAINS.bd, r));
        bd[3 + i] = im;
    });
    [[1, -3], [1, -2], [0, -1], [0, 0]].forEach(([dx, dy], i) => {
        const im = copie(D.bd.corps);
        colle(im, complet, dx, dy);
        bd[8 + i] = im;
    });
    for (let i = 3; i <= 11; i++) boucheNoir(bd[i]);
    return sorties;
}

// --- L'entrée de l'outil.
const HUIT = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];
const MANCHE_ROBE = new Set(['b', 'hd', 'd', 'bd']);
const nommer = (series) => HUIT.filter((s) => series[s]).flatMap((s) => series[s].map((image, i) => ({ nom: `${s}_${i + 1}.png`, image })));

export function creer(frames) {
    const premiere = frames.get('magikoopa')?.[0]?.image;
    if (!premiere) throw new Error('la création du magikoopa part de sa marche, absente de la recette');
    W = premiere.largeur;
    H = premiere.hauteur;
    const serie = (anim, prefixe) => {
        const liste = (frames.get(anim) ?? []).filter((f) => f.nom.startsWith(`${prefixe}_`));
        liste.sort((a, b) => parseInt(a.nom.slice(prefixe.length + 1), 10) - parseInt(b.nom.slice(prefixe.length + 1), 10));
        return liste.map((f) => f.image);
    };
    const ouvre = (anim, nom) => {
        const f = (frames.get(anim) ?? []).find((g) => g.nom === nom);
        if (!f) throw new Error(`la création du magikoopa demande ${anim}/${nom}, absente de la recette`);
        return copie(f.image);
    };
    const D = directions(ouvre);
    const sorties = [];
    for (const attaque of ['magikoopa_attaque_feu', 'magikoopa_attaque_magie']) {
        const series = {};
        for (const s of ['b', 'h', 'hd', 'd', 'bd', 'hg']) {
            const d = D[s];
            const manche = MANCHE_ROBE.has(s) ? (im, a, b) => mancheRobe(im, a, b) : (im, a, b) => mancheTrait(im, a, b);
            const suite = attaque.endsWith('feu') ? d.feu : d.feu.filter((n) => n !== 'ab');
            series[s] = suite.map((k, i) => {
                const im = pose(d, k, i, manche);
                if (s !== 'h' && k !== 'repos') boucheNoir(im);
                return im;
            });
        }
        // g : la planche 3 ; bg : l'attaque de la planche 6 retournée (ADR-0008)
        series.g = serie(attaque, 'g').map(copie);
        series.bg = serie(attaque, 'bd').map(miroir);
        sorties.push({ nom: attaque, frames: nommer(series) });
    }
    // la montée garde la direction des planches (g) ; ses directions créées s'y ajoutent
    const nbd = ouvre('magikoopa', 'bd_1.png');
    const wbd = contourne(piece(nbd, 31, 39, 44, 50, (x, y, c) => !ROBE.has(rgbDe(c)) && !FOURRURE.has(rgbDe(c)) && !(SOMBRES.has(rgbDe(c)) && (y >= 50 || x <= 31))));
    const DM = { ...D, bd: { repos: nbd, corps: corpsSans(nbd, wbd, 39, 50, 0), baguette: wbd } };
    const m = montee(DM, ouvre);
    m.g = serie('magikoopa_monte_balai', 'g').map(copie);
    sorties.push({ nom: 'magikoopa_monte_balai', frames: nommer(m) });
    return sorties;
}
