// Les scènes des aperçus des biomes (T-0135) et des bouts d'une rivière (T-0136), à l'écran du jeu : un sol de sols.js, ce qui s'y dresse, de decors.js, son eau, d'eaux.js et d'eau.js, et Bowser, d'assets/, qui y fait sa ronde, deux Mario derrière lui.
// Tout y recommence au bout de TOUR_COMPLET ms, Bowser compris. Puis les interactions, une scène par élément, que joue regles.js, et la prairie, avec un lac et l'étoile. Le filmeur de l'eau les ouvre, comme les siennes.
import { chargerPersonnage, dessinerAnimation, poseA } from '../../../animations.js';
import { hasard } from '../../../flammes.js';
import { ANNEAU, TEINTES, anneauA, creerLacDe, creerRiviere, meandre } from '../eau/eau.js';
import * as nage from '../eau/scenes.js';
import * as decors from './decors.js';
import { OMBRE, TOUR, balancements, bruit, changerSous, enAplats, enMemoire, lisse, pastille, pinceauDe, poserTampon, reste, rvb, tirages, toile } from './dessin.js';
import { COULEURS, TEINTES_DE_GLACE, TOUR_COMPLET, choisir, creerGlace, creerMer, distanceA, eauDe, eauMelee, enImage, etendue, tremper } from './eaux.js';
import { PLAT, REGLES, dessinerEnfonce, dessinerMoment, jouer } from './regles.js';
import { TEINTES_DU_SOL, creerSol } from './sols.js';

export const ECRAN = [1000, 600]; // le plus grand canvas du jeu, sur un ordinateur (canvas.js)
const [LARGE, HAUTE] = ECRAN;
const SOL = 0.8;  // l'échelle du sol de la prairie dans le jeu
const PAS = 80;   // ms par image
export const PAPIER = '#ece8de'; // le fond de la page, d'apercus.py
// Le sol du jeu, presque une photo, ramené à ses teintes principales, comme les autres sols : l'œil n'y voit pas de différence, et les couleurs d'un GIF suffisent à tout le reste
const PRAIRIE = ['#5f7a04', '#6a8803', '#709903', '#80ac06', '#94b808', '#b1d118', '#c8de3c', '#7a9d15', '#a0ba32', '#7b8944', '#9ba65f', '#b5be74', '#cfd49a', '#62741f'];

const chargerImage = (src) => new Promise((ok, echec) => { const i = new Image(); Object.assign(i, { onload: () => ok(i), onerror: echec, src }); });
const surTout = (largeur, hauteur, f) => Uint8Array.from({ length: largeur * hauteur }, (_, o) => f(o % largeur, Math.floor(o / largeur), o));

// --- Bowser ---
export const CAPS = ['d', 'bd', 'b', 'bg', 'g', 'hg', 'h', 'hd'];
// Une ronde : une courbe fermée, de la forme de celle qui passe par ces points, agrandie ou réduite autour de son milieu pour qu'à l'allure du jeu il la boucle en TOUR_COMPLET ms ; ou(t), et cap(t), l'une des huit directions. allureEn(x, y) : la part de son allure qu'il garde là.
const ALLURE = 75; // px par seconde : celle du joueur dans le jeu, sur un ordinateur (settings.js)
export function ronde(points, allureEn = () => 1) {
    const duree = TOUR_COMPLET;
    const n = points.length;
    const passe = points.flatMap((_, k) => Array.from({ length: 40 }, (_v, i) => {
        const u = i / 40;
        const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((d) => points[(k + d + n) % n]);
        return [0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u * u + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * u ** 3));
    }));
    const [mx, my] = [0, 1].map((a) => passe.reduce((s, p) => s + p[a], 0) / passe.length);
    let [fins, longs] = [passe, []]; // longs : ce qu'il a déjà fait, en px à pleine allure
    for (let essai = 0; essai < 12; essai++) {
        longs = [0];
        fins.forEach(([x, y], k) => { const [qx, qy] = fins[(k + 1) % fins.length]; longs.push(longs[k] + Math.hypot(qx - x, qy - y) / allureEn(x, y)); });
        const taille = (ALLURE * duree) / 1000 / longs.at(-1);
        if (essai < 11) fins = fins.map(([x, y]) => [mx + (x - mx) * taille, my + (y - my) * taille]);
    }
    const total = longs.at(-1);
    const ou = (t) => {
        const s = reste(t / duree, 1) * total;
        const k = Math.min(fins.length - 1, longs.findLastIndex((l) => l <= s));
        const [[x, y], [qx, qy]] = [fins[k], fins[(k + 1) % fins.length]];
        const u = (s - longs[k]) / (longs[k + 1] - longs[k]);
        return [x + (qx - x) * u, y + (qy - y) * u];
    };
    const cap = (t) => { const [[x, y], [qx, qy]] = [ou(t - 60), ou(t + 60)]; return CAPS[reste(Math.round((Math.atan2(qy - y, qx - x) / TOUR) * 8), 8)]; };
    return { ou, cap };
}

// L'image d'une animation à un instant, et son coin compté depuis le point au sol.
function vueDe(qui, nom, serie, temps) {
    const p = poseA(qui, nom, serie, temps);
    const pinceau = pinceauDe(toile(p.largeur, p.hauteur));
    dessinerAnimation(pinceau, qui, nom, { serie, temps, x: -p.x, y: -p.y });
    return { x: p.x, y: p.y, largeur: p.largeur, hauteur: p.hauteur, pixels: pinceau.getImageData(0, 0, p.largeur, p.hauteur).data };
}
// Bowser sur sa ronde, ou un Mario, s'il est petit. enfonce(x, y, t) : de combien il est dans l'eau, px ; mouille(x, y) : là où il y en a ; couleurs : celles de cette eau ; solEn(x, y) : le genre du sol, de regles.js.
export function dessinerBowser(ctx, qui, trajet, t, { enfonce = () => 0, mouille = () => true, couleurs, solEn = () => null, allure = 1, petit = false } = {}) {
    const [x, y] = trajet.ou(t).map(Math.round);
    const genre = solEn(x, y);
    const cap = trajet.cap(genre === 'glace' ? t + 420 : t); // sur la glace, il regarde où il veut aller, et y va plus tard
    if (REGLES[genre]?.enfonce) { dessinerEnfonce(ctx, qui, petit ? 'mario' : 'bowser', genre, { x, y, cap, marche: t * allure }); return; }
    const vue = vueDe(qui, 'marche', cap, t * allure);
    const e = Math.round(enfonce(x, y, t) * (petit ? 0.7 : 1));
    const vu = e > 0 ? tremper(vue, { x: vue.x, y: vue.y, ligne: e, large: petit ? 13 : 31, temps: t, dansLEau: (px, py) => mouille(x + px, y + e + py) }, couleurs) : vue;
    ctx.drawImage(enImage(vu), x + vue.x, y + e + vue.y);
}
// Les ronds qu'il laisse dans l'eau à chaque pas.
export function dessinerRonds(ctx, trajet, t, mouille, [vif, pale]) {
    for (let ne = 0; ne < TOUR_COMPLET; ne += 320) {
        const [age, [x, y]] = [reste(t - ne, TOUR_COMPLET), trajet.ou(ne)];
        if (age >= ANNEAU || !mouille(x, y)) continue;
        for (const [px, py, teinte] of anneauA({ age, taille: 19, graine: ne })) if (mouille(x + px, y + py)) { ctx.fillStyle = teinte === 'blanc' ? vif : pale; ctx.fillRect(Math.round(x + px), Math.round(y + py), 1, 1); }
    }
}
// Les traces de ses pas, qui s'effacent ; sur(x, y, t, ne) : là où le sol les garde, faites à l'instant ne.
export function dessinerTraces(ctx, trajet, t, [creux, bord], sur = () => true, vie = 4300) {
    for (let ne = 0, k = 0; ne < TOUR_COMPLET; ne += 320, k++) {
        const age = reste(t - ne, TOUR_COMPLET);
        if (age >= vie) continue;
        const [[x, y], [ax, ay]] = [trajet.ou(ne), trajet.ou(ne - 60)];
        const long = Math.hypot(x - ax, y - ay) || 1;
        const cote = k % 2 ? 10 : -10;
        const [px, py] = [x - ((y - ay) / long) * cote, y + ((x - ax) / long) * cote * 0.6 - 2];
        if (!sur(px, py, t, ne)) continue;
        const u = Math.min(1, (vie - age) / 900);
        pastille(ctx, px, py + 1, 7 * u, 4.4 * u, bord);
        pastille(ctx, px, py, 6 * u, 3.4 * u, creux);
    }
}

// --- poser les choses ---
// L'ombre des choses, d'un seul ton, là où elles touchent le sol.
export const ombreChaude = ([r, v, b]) => [r * 0.78, v * 0.7, b * 0.66]; // sur le sable
export const ombreBleue = ([r, v, b]) => [r * 0.66, v * 0.74, b * 0.88]; // sur la neige et la roche
export function ombrer(sol, choses, teinte = OMBRE) {
    const masque = toile(sol.width, sol.height);
    const ctx = pinceauDe(masque);
    for (const { vue, x, y } of choses) {
        const { ombre } = Array.isArray(vue) ? vue[0] : vue;
        if (!ombre?.[0]) continue;
        const [large, haut, decale] = ombre;
        pastille(ctx, x + decale, y + 1, large, haut, '#000000');
    }
    const { data } = ctx.getImageData(0, 0, sol.width, sol.height);
    changerSous(sol, surTout(sol.width, sol.height, (_x, _y, o) => (data[4 * o + 3] > 0 ? 1 : 0)), teinte);
}
// Un sol qui en recouvre un autre, d'un bord de l'écran à l'autre : dedans(x, y) dit où. Son bord a une épaisseur, une ombre dessous, et des touffes qui débordent, ou rien si `touffes` n'est pas dit.
export const HERBE = [TEINTES_DU_SOL.prairie.encre, TEINTES_DU_SOL.prairie.ombre, TEINTES_DU_SOL.prairie.clair];
export function recouvrir(canvas, sol, dedans, { touffes, graine = 1, encre = '#6f8716', epais = 4, ecart = 9, taille = 15, eparses = 0, decale = [0, 0] }) {
    const [l, h] = [canvas.width, canvas.height];
    const la = surTout(l, h, (x, y) => (dedans(x, y) ? 1 : 0));
    const ctx = pinceauDe(canvas);
    // l'ombre que son épaisseur jette au-dessous
    changerSous(canvas, la.map((plein, o) => { if (!plein) for (let k = 1; k <= epais + 4; k++) if (la[o - k * l]) return 1; return 0; }), OMBRE);
    const calque = toile(l, h);
    const pinceau = pinceauDe(calque);
    for (let x = -reste(decale[0], sol.width); x < l; x += sol.width) for (let y = -reste(decale[1], sol.height); y < h; y += sol.height) pinceau.drawImage(sol, x, y);
    const image = pinceau.getImageData(0, 0, l, h);
    const [r, v, b] = rvb(encre);
    const bords = [];
    for (let o = 0; o < la.length; o++) {
        const [x, y] = [o % l, Math.floor(o / l)];
        if (!la[o]) { image.data[4 * o + 3] = 0; continue; }
        const auBord = (x > 1 && !la[o - 2]) || (x < l - 2 && !la[o + 2]) || (y > 1 && !la[o - 2 * l]) || (y < h - epais && !la[o + epais * l]);
        if (!auBord) continue;
        image.data.set([r, v, b, 255], 4 * o);
        if ((x > 0 && !la[o - 1]) || (x < l - 1 && !la[o + 1]) || (y > 0 && !la[o - l]) || (y < h - 1 && !la[o + l])) bords.push([x, y]);
    }
    pinceau.putImageData(image, 0, 0);
    ctx.drawImage(calque, 0, 0);
    if (!touffes) return la;
    const de = tirages(graine);
    const vues = Array.from({ length: 8 }, (_, k) => decors.herbes(graine + k, taille * (0.75 + 0.07 * k), touffes));
    const points = [];
    for (const [x, y] of bords) if (de() < 0.35 && !points.some(([px, py]) => Math.hypot(px - x, (py - y) * 1.3) < ecart)) points.push([x + de(-2, 2), y + de(0, 5)]);
    for (let k = 0; k < eparses; k++) { const [bx, by] = bords[Math.floor(de(0, bords.length))]; const [a, d] = [de(0, TOUR), 14 + 60 * de() ** 2]; const [x, y] = [bx + d * Math.cos(a), by + d * Math.sin(a)]; if (!la[Math.round(y) * l + Math.round(x)]) points.push([x, y]); }
    for (const [x, y] of points.sort((p, q) => p[1] - q[1])) poserTampon(ctx, vues[Math.floor(de(0, 8))], x, y + 3);
    return la;
}
export const etaler = (sol, dx = 0, dy = 0, largeur = LARGE, hauteur = HAUTE) => { // un sol sur tout l'écran
    const canvas = toile(largeur, hauteur);
    const ctx = pinceauDe(canvas);
    for (let x = -reste(dx, sol.width); x < largeur; x += sol.width) for (let y = -reste(dy, sol.height); y < hauteur; y += sol.height) ctx.drawImage(sol, x, y);
    return canvas;
};
export const chose = (vue, x, y, plus = {}) => ({ vue, x, y, ...plus });
export const auVent = (vue, x, y, force = 4, plus = {}) => ({ vue: balancements(vue, force), x, y, phase: hasard(77, Math.round(x + 7 * y)), ...plus });
export function poserChose(ctx, { vue, x, y, phase }, t) {
    const v = Array.isArray(vue) ? vue[Math.round((0.5 + 0.5 * Math.sin((2 * (t / TOUR_COMPLET) + phase) * TOUR)) * (vue.length - 1))] : vue;
    poserTampon(ctx, v, x, y);
}

// Une scène à l'écran du jeu : son sol, immobile ; l'eau et ce qui est à plat dessus, `aPlat(ctx, t)` ; ce qui se dresse, `choses`, et ce qui bouge, `acteurs`, { yDe(t), dessiner(ctx, t) }, le plus haut à l'écran d'abord ; puis `dessus`.
function monter({ sol, choses = [], acteurs = [], aPlat = () => {}, dessus = () => {}, duree = TOUR_COMPLET, pas = PAS }) {
    const debout = choses.map((c) => ({ yDe: () => c.y, dessiner: (ctx, t) => poserChose(ctx, c, t) }));
    return { largeur: LARGE, hauteur: HAUTE, images: duree / pas, pas, dessiner: (ctx, temps) => {
        const t = reste(temps, duree);
        ctx.drawImage(sol, 0, 0);
        aPlat(ctx, t);
        for (const { dessiner } of [...debout, ...acteurs].map((a) => ({ ...a, y: a.yDe(t) })).sort((a, b) => a.y - b.y)) dessiner(ctx, t);
        dessus(ctx, t);
    } };
}
const bowserSur = (qui, trajet, options) => ({ yDe: (t) => trajet.ou(t)[1], dessiner: (ctx, t) => dessinerBowser(ctx, qui, trajet, t, options) });
// Bowser sur sa ronde, et deux Mario qui le suivent.
export const cortege = ({ bowser, mario }, trajet, options) => [bowserSur(bowser, trajet, options), ...[1300, 1840].map((retard) => bowserSur(mario, { ou: (t) => trajet.ou(t - retard), cap: (t) => trajet.cap(t - retard) }, { ...options, petit: true }))];
// Une forme faite de ronds aplatis qui se fondent, au bord cabossé : moins que 0 dedans, px.
export function ronds(liste, graine, { plat = 0.72, bosses = 13 } = {}) {
    const [gros, fin] = [bruit(graine, 75), bruit(graine + 1, 19)];
    return (x, y) => -11 * Math.log(liste.reduce((s, [cx, cy, r]) => s + Math.exp((r - Math.hypot(x - cx, (y - cy) / plat)) / 11), 1e-9)) + bosses * gros(x, y) + 0.2 * bosses * fin(x, y);
}

// Une courbe qui passe par ces points, un point tous les px : le cours d'une rivière, d'amont en aval.
export function courbe(passe) {
    const outre = ([ax, ay], [bx, by]) => [2 * ax - bx, 2 * ay - by];
    const points = [outre(passe[0], passe[1]), ...passe, outre(passe.at(-1), passe.at(-2))];
    const fins = [];
    for (let k = 1; k < points.length - 2; k++) for (let i = 0; i < 400; i++) {
        const u = i / 400;
        const [p0, p1, p2, p3] = points.slice(k - 1, k + 3);
        fins.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u * u + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * u ** 3)));
    }
    const cours = [fins[0]];
    let reste1 = 1;
    for (let k = 1; k < fins.length; k++) {
        let [[ax, ay], [bx, by]] = [fins[k - 1], fins[k]];
        let long = Math.hypot(bx - ax, by - ay);
        while (long >= reste1) { [ax, ay] = [ax + ((bx - ax) * reste1) / long, ay + ((by - ay) * reste1) / long]; cours.push([ax, ay]); long -= reste1; reste1 = 1; }
        reste1 -= long;
    }
    return cours;
}
// L'eau qui bouillonne en sortant d'un rocher : des bulles blanches qui naissent sur `large` px et s'en vont sur `loin` px.
function bouillon(ctx, t, x, y, large, loin) {
    for (let k = 0; k < 26; k++) {
        const [a, b, c] = [0, 1, 2].map((n) => hasard(61, 3 * k + n));
        const u = reste(t / 800 + a, 1);
        pastille(ctx, x + (2 * b - 1) * large * (1 + 0.25 * u), y + u * loin * (0.5 + 0.5 * c), (4.4 - 3.4 * u) * (0.7 + 0.5 * c), (3 - 2.2 * u) * (0.7 + 0.5 * c), u < 0.6 ? '#ffffff' : '#b4ffff');
    }
}
// Des teintes d'eau.js, et ce qu'elles deviennent, telles que la mémoire les range.
const tableDe = (paires) => new Map(paires.map(([nom, teinte]) => [enMemoire(TEINTES[nom]), enMemoire(rvb(teinte))]));

// Les limites du passage : le monde fait l sur h px et se répète de haut en bas. herbeEn et plaqueEn : plus que 0 là où il y a de l'herbe, et là où une plaque de roche a son milieu ; ailleurs, le sable du désert.
export const LIMITES = (() => {
    const [l, h] = [1180, 1050];
    const [n1, n2, n3, p1, p2] = [[150, 81], [44, 82], [13, 83], [170, 84], [62, 85]].map(([maille, graine]) => bruit(graine, maille, 2400, h));
    return { l, h,
        herbeEn: (x, y) => 164 - Math.abs(y - 700) + 140 * n1(x, y) + 62 * n2(x, y) + 11 * n3(x, y),
        plaqueEn: (x, y) => (y < 350 ? 166 - (350 - y) : y < 700 ? 430 - (y - 350) : -260) + 130 * p1(x, y) + 30 * p2(x, y) };
})();

// Le genre du sol là où il a l'une de ces teintes, celles de `marais` : la vase, par exemple. À lire avant d'y poser des ombres.
export function genreDuSol(sol, genre, noms) {
    const memoire = new Uint32Array(pinceauDe(sol).getImageData(0, 0, sol.width, sol.height).data.buffer);
    const [large, teintes] = [sol.width, new Set(noms.map((nom) => enMemoire(rvb(TEINTES_DU_SOL.marais[nom]))))];
    return (x, y) => (teintes.has(memoire[Math.round(y) * large + Math.round(x)]) && x >= 0 && x < large ? genre : null);
}
// Un lac gelé, là où lac(x, y) est moins que 0 : son image, et dedans(x, y).
export function gelerDans(l, h, lac, graine) {
    const gele = surTout(l, h, (x, y) => (lac(x, y) < 0 ? 1 : 0));
    const loin = distanceA(gele.map((g) => 1 - g), l, h);
    const glace = creerGlace({ largeur: l, hauteur: h, dedans: gele, loin, graine });
    // la neige, plus haute que la glace : son ombre bleue sous la rive du haut
    changerSous(glace, surTout(l, h, (x, y, o) => { if (gele[o]) for (let k = 1; k <= 7; k++) if (o - k * l >= 0 && !gele[o - k * l]) return 1; return 0; }), () => rvb(TEINTES_DU_SOL.neige.trait));
    return { glace, dedans: (x, y) => { const [i, j] = [Math.round(x), Math.round(y)]; return i >= 0 && j >= 0 && i < l && j < h && loin[j * l + i] > 3; } };
}

// --- les interactions ---
export const CASE = [497, 270]; // px : une case, sous la place de son titre, qu'apercus.py écrit
export const TITRE = 30;
const DUREE = 11200; // ms
const MILIEU = [250, 208];
export const VASE = [312, 942]; // le coin du sol du marécage où une plaque de vase tient au milieu de la case
// Qui fait quoi, dans chaque case. Un sol n'a rien à contourner : chacun le traverse. Sur la glace, on tourne, pour voir où l'on finit.
const [GAUCHE, DROITE] = [-34, CASE[0] + 40];
const ECARTS = [[0, -20], [-14, 20], [-34, 0]]; // où chaque Mario vise, à côté de Bowser : ils ne se cachent pas l'un l'autre
const PASSAGES = {
    debout: [
        [{ qui: 'bowser', chemin: [[GAUCHE, 206], [DROITE, 209]] }],
        [{ qui: 'bowser', forme: 'boule', depart: 900, chemin: [[GAUCHE, 209], [DROITE, 209], [DROITE, 222], [GAUCHE, 222]] }],
        [{ qui: 'bowser', chemin: [[GAUCHE, 211], [140, 211], { souffle: 'd' }, [DROITE, 211]] }],
        [{ qui: 'bowser', chemin: [[60, 211], [DROITE + 60, 203]] }, ...[[-8, 183], [-30, 232], [-56, 207]].map((ou, k) => ({ qui: 'mario', suit: 0, ecart: ECARTS[k], chemin: [ou] }))],
    ],
    sol: [
        [{ qui: 'bowser', chemin: [[GAUCHE, 160], [DROITE, 160]] }],
        [{ qui: 'bowser', forme: 'boule', depart: 900, chemin: [[GAUCHE, 150], [DROITE, 150], [DROITE, 190], [GAUCHE, 190]] }],
        [{ qui: 'bowser', chemin: [[GAUCHE, 160], [84, 160], { souffle: 'd' }, [GAUCHE, 160]] }],
        [{ qui: 'bowser', chemin: [[90, 160], [DROITE + 60, 160]] }, ...[[-8, 130], [-30, 196], [-56, 160]].map((ou, k) => ({ qui: 'mario', suit: 0, ecart: ECARTS[k], chemin: [ou] }))],
    ],
};
// la vase les retarde : ils partent de plus près, pour être sortis à la fin
PASSAGES.vase = [...PASSAGES.sol.slice(0, 3), [{ qui: 'bowser', chemin: [[172, 160], [DROITE + 60, 160]] }, ...[[100, 134], [78, 192], [58, 160]].map((ou, k) => ({ qui: 'mario', suit: 0, ecart: ECARTS[k], chemin: [ou] }))]];
PASSAGES.glace = [
    [{ qui: 'bowser', chemin: [[GAUCHE, 100], { vers: 'd', ms: 3000 }, { vers: 'b', ms: 1500 }, { vers: 'd', ms: 9000 }] }],
    [{ qui: 'bowser', forme: 'boule', depart: 900, chemin: [[GAUCHE, 90], { vers: 'd', ms: 950 }, { vers: 'b', ms: 720 }, { vers: 'd', ms: 5000 }] }],
    PASSAGES.sol[2],
    [{ qui: 'bowser', chemin: [[70, 96], { vers: 'd', ms: 1900 }, { vers: 'b', ms: 1500 }, { vers: 'd', ms: 9000 }] }, ...PASSAGES.sol[3].slice(1).map((a, k) => ({ ...a, chemin: [[[-8, 90], [-30, 120], [-56, 100]][k]] }))],
];
// Les quatre cases d'un élément. lieu(k) : ce qu'il y a dans la k-ième, { sol, vue, rayon, teinte : de son ombre, autres : où d'autres sont, depuis le premier, solEn, aPlat }.
function quatreCases(qui, genre, lieu) {
    const [l, h] = CASE;
    let premier;
    const cases = [0, 1, 2, 3].map((k) => {
        const { sol, vue, rayon, teinte, autres = [], solEn, aPlat } = (premier && genre !== 'arbre' ? premier : (premier = lieu(k)));
        const elements = vue ? [[0, 0], ...autres].map(([dx, dy]) => ({ genre, vue, rayon, x: MILIEU[0] + dx, y: MILIEU[1] + dy })) : [];
        const ombre = etaler(sol, 0, 0, l, h);
        ombrer(ombre, elements, teinte);
        return { elements, sols: [sol, ombre], aPlat, images: jouer({ elements, solEn, acteurs: (PASSAGES[genre] ?? PASSAGES[vue ? 'debout' : 'sol'])[k], duree: DUREE, pas: PAS }) };
    });
    const calque = toile(l, h);
    return { largeur: LARGE, hauteur: HAUTE, images: DUREE / PAS, pas: PAS, jeu: cases.map(({ elements, images }) => ({ elements, images })), dessiner: (ctx, temps) => {
        const n = Math.round(reste(temps, DUREE) / PAS);
        ctx.fillStyle = PAPIER;
        ctx.fillRect(0, 0, LARGE, HAUTE);
        cases.forEach(({ elements, sols, aPlat, images }, k) => {
            const pinceau = pinceauDe(calque);
            dessinerMoment(pinceau, images[n], elements, qui, sols, (c) => aPlat?.(c, temps));
            ctx.drawImage(calque, (k % 2) * (LARGE - l), (k >> 1) * (HAUTE / 2) + TITRE);
        });
    } };
}

// La prairie, un lac au milieu, sur ce sol. Bowser entre à gauche, a pied dans l'anse, nage au large, ressort, prend l'étoile, et revient en boule par le même chemin ; quatre Mario le suivent, deux à la nage et deux par l'herbe, et disparaissent quand elle les touche, comme dans le jeu.
export const LAC = [{ bassins: [[0.3, 0, 0.7], [-0.32, 0.08, 0.56], [-0.86, 0.22, 0.32]] }, { rayon: 235, plat: 0.74, graine: 9, profonde: 0.55, pente: 0.5, vers: -0.2 }];
const COIN = [-520, -300]; // le point du monde au coin de l'image, le lac en (0, 0)
const suite = (de, a, pas) => Array.from({ length: Math.floor((a - de) / pas + 1e-6) + 1 }, (_, n) => de + n * pas);
export function deroulerLaPrairie() {
    const eau = creerLacDe(...LAC);
    const nager = (qui, hauteurs, fin) => nage.laBonne(hauteurs.flatMap((y) => suite(1, 6, qui.brasse).map((n) => [y, n])), ([y, n]) => nage.traversee(qui, eau, { depart: [-560, y], caps: 'd', tours: n, puis: [['d', (x) => x > fin]] }));
    const { bowser, mario } = nage.NAGEURS;
    const lui = nager(bowser, suite(20, 60, 1), 372);
    const prise = 300 + lui.duree; // quand il touche l'étoile
    const boule = nage.trajetDeBoule(eau, lui.apres.ou(lui.apres.duree), [{ vers: 'd', fini: (_x, _y, ms) => ms > 160 }, { vers: 'g', fini: (x) => x < -570 }]);
    const nageurs = [[suite(0, 40, 1), 2000], [suite(40, 90, 1), 3300]].map(([hauteurs, depuis]) => ({ passage: nager(mario, hauteurs, 900), depuis }));
    // ceux qui restent sur l'herbe font le tour du lac, puis vont vers lui
    const marcheurs = [[[-560, -120], [-330, -190], [60, -222], [250, -150], [312, 0], [318, 36]], [[-560, 150], [-300, 200], [60, 222], [240, 160], [286, 60], [290, 34]]].map((points) => {
        const chemin = courbe(points);
        const fait = (t) => Math.floor(((t - prise - 350) * nage.NAGEURS.mario.aPied.terre) / 1000) + chemin.length - 1; // il arrive quand la boule part
        return { ou: (t) => chemin[Math.min(chemin.length - 1, Math.max(0, fait(t)))], fini: (t) => fait(t) >= chemin.length - 1 };
    });
    const eux = [...nageurs.map(({ passage, depuis }) => ({ passage, depuis, ou: (t) => nage.ouEst(passage, Math.min(passage.duree, Math.max(0, t - depuis))).ici })), ...marcheurs];
    // le premier instant où la boule est sur lui
    const touches = eux.map(({ ou }) => suite(prise, prise + boule.duree, 40).find((t) => { const [[ax, ay], [bx, by]] = [ou(t), boule.ou(t - prise)]; return Math.hypot(ax - bx, (ay - by) / PLAT) < 38; }) ?? Infinity);
    return { eau, lui, prise, boule, eux: eux.map((e, k) => ({ ...e, touche: touches[k] })), duree: prise + boule.duree };
}
function prairieAuLac({ bowser, mario, etoile }, sol) {
    const { eau, lui, prise, boule, eux, duree } = deroulerLaPrairie();
    const depart = lui.apres.ou(lui.apres.duree);
    const astre = pinceauDe(toile(44, 41));
    astre.imageSmoothingQuality = 'high';
    astre.drawImage(etoile, 0, 0, 44, 41);
    enAplats(astre.canvas, ['#fff7a0', '#ffe14a', '#ffc21a', '#f09a10', '#a85a08', '#3a2206', '#ffffff']);
    const rocher = decors.rocher(4, 92, 60, decors.PIERRE.grise, { coiffe: decors.MOUSSE });
    const pierres = [[-420, -90], [395, 215]].map(([x, y]) => ({ vue: rocher, x: x - COIN[0], y: y - COIN[1] }));
    const dits = { herbe: "Sur l'herbe : il marche", peu: 'Eau peu profonde : il a pied', profond: 'Eau profonde : il nage' };
    const ditsDeLaBoule = { herbe: "En boule, sur l'herbe : elle roule", peu: 'En boule, eau peu profonde : elle roule au fond', profond: 'En boule, eau profonde : elle flotte' };
    return { largeur: LARGE, hauteur: HAUTE, images: Math.ceil(duree / PAS), pas: PAS, dire: (t) => (t < prise ? dits[nage.ouEst(lui, Math.max(0, t - 300)).fait] : ditsDeLaBoule[boule.fond(t - prise)]), dessiner: (ctx, t) => {
        nage.dessinerLesLieux(ctx, sol, eau, t, COIN);
        const ordre = pierres.map((c) => ({ y: c.y, dessiner: () => { const [large, haut, decale] = c.vue.ombre; ctx.globalAlpha = 0.3; pastille(ctx, c.x + decale, c.y + 1, large, haut, '#000000'); ctx.globalAlpha = 1; poserTampon(ctx, c.vue, c.x, c.y); } }));
        if (t < prise) {
            ordre.push({ y: nage.ouEst(lui, t - 300).ici[1] - COIN[1], dessiner: () => nage.dessinerTraversee(ctx, bowser, lui, t - 300, t, COIN) });
            const [x, y] = [depart[0] + 26 - COIN[0], depart[1] - COIN[1]];
            ordre.push({ y: y - 1, dessiner: () => ctx.drawImage(astre.canvas, Math.round(x - 22), Math.round(y - 46 - 4 * Math.sin(t / 200))) });
        } else ordre.push({ y: boule.ou(t - prise)[1] - COIN[1], dessiner: () => nage.dessinerBoule(ctx, bowser, eau, boule, t - prise, COIN) });
        for (const { passage, depuis, ou, fini, touche } of eux) {
            const [x, y] = ou(Math.min(t, touche)).map((v, a) => v - COIN[a]);
            if (t >= touche) { const age = t - touche; if (age < 400) ordre.push({ y, dessiner: () => { for (let k = 0; k < 8; k++) { const a = (k / 8) * TOUR; const r = 6 - age / 80; pastille(ctx, x + (10 + age / 16) * Math.cos(a), y - 20 + (8 + age / 20) * Math.sin(a), r, r, '#ffffff'); } } }); continue; }
            if (passage) { ordre.push({ y, dessiner: () => nage.dessinerTraversee(ctx, mario, passage, t - depuis, t, COIN) }); continue; }
            const [[ax, ay], [bx, by]] = [ou(t - 60), ou(t + 60)];
            const arrive = fini(t);
            const cap = arrive ? 'd' : CAPS[reste(Math.round((Math.atan2(by - ay, bx - ax) / TOUR) * 8), 8)];
            ordre.push({ y, dessiner: () => dessinerAnimation(ctx, mario, arrive ? 'debout' : 'marche', { serie: cap, temps: t, x: Math.round(x), y: Math.round(y) }) });
        }
        for (const { dessiner } of ordre.sort((a, b) => a.y - b.y)) dessiner();
    } };
}

// --- les scènes ---
const SCENES = {
    async marais({ bowser, mario }) {
        const sol = etaler(creerSol('marais', { graine: 5 }), 180, 90);
        const solEn = genreDuSol(sol, 'vase', ['vase', 'seche']);
        const bassin = ronds([[690, 300, 150], [850, 400, 140], [560, 420, 95]], 31);
        const onde = bruit(35, 60);
        const eau = etendue({ largeur: LARGE, hauteur: HAUTE, creux: (x, y) => bassin(x, y) < 0, fondEn: (o, d) => (d - 60 + 13 * onde(o % LARGE, Math.floor(o / LARGE))) * 0.8 });
        const auSol = (x, y) => (eau.dansLeCreux(x, y) ? null : solEn(x, y));
        const trajet = ronde([[180, 372], [260, 330], [350, 372], [352, 452], [262, 492], [176, 446]], (x, y) => REGLES[auSol(x, y)]?.allure ?? 1);
        const choses = [
            chose(decors.arbreMort(1, 180, decors.GRIS, { mousse: decors.LICHEN }), 262, 412), chose(decors.arbreMort(7, 150, decors.GRIS, { mousse: decors.LICHEN }), 925, 214),
            ...[[590, 236, 78], [648, 532, 88]].map(([x, y, h], k) => auVent(decors.joncs(k + 1, h), x, y, 5)),
        ];
        ombrer(sol, choses);
        const teintes = COULEURS.marais;
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet, { couleurs: 'marais', solEn: auSol, mouille: eau.dansLEau, enfonce: (x, y) => (eau.dansLeCreux(x, y) ? 6 + 10 * lisse(eau.loin[y * LARGE + x] / 18) : 0) }),
            aPlat: (ctx, t) => { ctx.drawImage(enImage(eauDe(eau, t, 'marais')), 0, 0); dessinerRonds(ctx, trajet, t, eau.dansLEau, [teintes.blanc, teintes.pale]); } });
    },

    async plage({ bowser, mario, prairie }) {
        const sol = etaler(creerSol('plage', { graine: 8 }), 60, 300);
        const [large, moyen] = [bruit(51, 230), bruit(52, 80)];
        const [c, s] = [0.83, 0.56];
        const long = (x, y) => -(x - 590) * s + (y - 300) * c;
        const dAu = (x, y) => (x - 590) * c + (y - 300) * s + 46 * large(long(x, y) + 400, 9) + 12 * moyen(long(x, y) + 400, 3);
        const lisiere = [bruit(53, 120), bruit(54, 34), bruit(55, 11)];
        const herbe = (x, y) => (x * c + y * s) * 1 + 0.12 * (y - x) < 214 + 70 * lisiere[0](x, y) + 24 * lisiere[1](x, y) + 6 * lisiere[2](x, y);
        recouvrir(sol, prairie, herbe, { touffes: HERBE, graine: 60, eparses: 26 });
        const mer = creerMer({ largeur: LARGE, hauteur: HAUTE, d: dAu, long, graine: 4 });
        const trajet = ronde([[438, 296], [520, 250], [592, 262], [575, 330], [492, 398], [420, 372]]);
        const choses = [auVent(decors.palmier(1, 165), 196, 214, 5), auVent(decors.palmier(9, 135), 500, 326, 5), auVent(decors.palmier(2, 150), 130, 520, 5)];
        ombrer(sol, choses, ombreChaude);
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet, { enfonce: mer.eauEn, mouille: (x, y) => x > 0 && y > 0 && x < LARGE && y < HAUTE }), aPlat: (ctx, t) => {
            ctx.drawImage(enImage(mer.dessiner(t)), 0, 0);
            dessinerTraces(ctx, trajet, t, ['#dfc07e', '#f6e4b0'], (x, y, quand, ne) => dAu(x, y) < -12 && ![0, 80, 160, 240, 320, 640, 960, 1280, 1600, 1920, 2240, 2560, 2880, 3200, 3520, 3840, 4160].some((k) => k <= reste(quand - ne, TOUR_COMPLET) && mer.eauEn(x, y, ne + k) > 0));
        } });
    },

    async desert({ bowser, mario, prairie }) {
        const sol = etaler(creerSol('desert', { graine: 13 }), 90, 160);
        const bassin = ronds([[720, 330, 128], [830, 296, 96], [615, 372, 66]], 41, { plat: 0.62, bosses: 11 });
        const rive = [bruit(43, 110), bruit(44, 30)];
        recouvrir(sol, prairie, (x, y) => bassin(x, y) < 40 + 26 * rive[0](x, y) + 9 * rive[1](x, y), { touffes: HERBE, graine: 80, eparses: 34 });
        const onde = bruit(45, 50);
        const eau = etendue({ largeur: LARGE, hauteur: HAUTE, creux: (x, y) => bassin(x, y) < 0, fondEn: (o, d) => (d - 34 + 9 * onde(o % LARGE, Math.floor(o / LARGE))) * 0.8 });
        const trajet = ronde([[210, 372], [300, 330], [385, 372], [380, 446], [285, 474], [205, 440]]);
        const choses = [
            auVent(decors.palmier(1, 160), 866, 226, 5), auVent(decors.palmier(3, 140), 612, 256, 5),
            chose(decors.cactus(1, 128), 296, 410), chose(decors.cactus(4, 104), 120, 206), chose(decors.cactus(7, 116), 470, 150), chose(decors.cactus(9, 110), 560, 560),
        ];
        ombrer(sol, choses, ombreChaude);
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet), aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauDe(eau, t, 'oasis')), 0, 0);
            dessinerTraces(ctx, trajet, t, ['#d9953f', '#f3c072']);
        } });
    },

    async neige({ bowser, mario }) {
        const sol = etaler(creerSol('neige', { graine: 3 }), 40, 60);
        const lac = gelerDans(LARGE, HAUTE, ronds([[610, 330, 190], [780, 370, 150], [470, 390, 110]], 61, { plat: 0.66, bosses: 14 }), 64);
        const trajet = ronde([[330, 330], [430, 300], [540, 330], [560, 400], [455, 440], [345, 412]]);
        const solEn = (x, y) => (lac.dedans(x, y) ? 'glace' : null);
        const choses = [[84, 200, 165, 1], [196, 150, 145, 2], [930, 196, 170, 5], [120, 590, 165, 9], [880, 590, 150, 4]].map(([x, y, haut, g]) => chose(decors.sapin(g, haut), x, y));
        ombrer(sol, choses, ombreBleue);
        const reflet = (ctx, qui, t) => { // un reflet, dans les bleus de la glace, là où il y en a
            const [x, y] = trajet.ou(t).map(Math.round);
            const vue = vueDe(qui, 'marche', trajet.cap(t + 420), t);
            const image = new Uint8ClampedArray(vue.pixels.length);
            for (let o = 0; o < vue.largeur * vue.hauteur; o++) {
                const [px, py] = [o % vue.largeur, Math.floor(o / vue.largeur)];
                const s = 4 * ((vue.hauteur - 1 - py) * vue.largeur + px);
                if (!vue.pixels[s + 3] || py > vue.hauteur * 0.82 || !lac.dedans(x + vue.x + px, y + py - 4)) continue;
                const jour = (vue.pixels[s] + vue.pixels[s + 1] + vue.pixels[s + 2]) / 3;
                image.set([...(jour > 150 ? TEINTES_DE_GLACE.sombre : jour > 70 ? TEINTES_DE_GLACE.creuse : TEINTES_DE_GLACE.bord), 255], 4 * o);
            }
            ctx.drawImage(enImage({ largeur: vue.largeur, hauteur: vue.hauteur, pixels: image }), x + vue.x, y - 4);
        };
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet, { solEn }), aPlat: (ctx, t) => {
            ctx.drawImage(lac.glace, 0, 0);
            reflet(ctx, bowser, t);
            dessinerTraces(ctx, trajet, t, [TEINTES_DU_SOL.neige.trait, '#ffffff'], (x, y) => !solEn(x, y));
        } });
    },

    async volcan({ bowser, mario }) {
        const sol = etaler(creerSol('volcan', { graine: 6 }), 30, 200);
        const cours = meandre({ x: 742, y: 300, angle: 0.95, tour: 900, avant: 620, apres: 700, vers: 2.05 });
        const lave = creerRiviere({ largeur: LARGE, hauteur: HAUTE, cours, demi: 58, graine: 9 });
        const trajet = ronde([[212, 360], [302, 318], [390, 360], [382, 436], [297, 474], [212, 440]]);
        const choses = [[14, 88, 60, 302, 402], [5, 110, 76, 150, 170], [23, 92, 58, 470, 210], [9, 84, 56, 900, 500]].map(([g, large, haut, x, y]) => chose(decors.rocher(g, large, haut, decors.PIERRE.brulee), x, y));
        ombrer(sol, choses, ombreBleue);
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet), aPlat: (ctx, t) => { ctx.drawImage(enImage(eauDe(lave, t, 'lave')), 0, 0); } });
    },

    async foret({ bowser, mario }) {
        const sol = etaler(creerSol('foret', { graine: 4 }), 100, 40);
        const cours = meandre({ x: 700, y: 250, angle: 0.8, tour: 620, avant: 640, apres: 620, vers: 1.15 });
        const eau = creerRiviere({ largeur: LARGE, hauteur: HAUTE, cours, demi: 40, graine: 12 });
        const trajet = ronde([[330, 392], [425, 350], [520, 392], [508, 466], [415, 498], [326, 460]]);
        const choses = [[1, 240, 130, 262], [2, 225, 424, 432], [5, 235, 900, 316], [6, 225, 150, 560], [8, 215, 500, 190], [3, 225, 600, 610]].map(([g, haut, x, y]) => chose(decors.grandArbre(g, haut), x, y));
        ombrer(sol, choses);
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet), aPlat: (ctx, t) => { ctx.drawImage(enImage(eauDe(eau, t, 'foret')), 0, 0); } });
    },

    // La prairie, en deux aperçus où tout est pareil sauf le sol : celui d'aujourd'hui, puis le plus calme.
    prairieDAujourdhui: (lieux) => prairieAuLac(lieux, lieux.aujourdhui),
    prairieCalme: (lieux) => prairieAuLac(lieux, lieux.prairie),

    async passage({ bowser, mario, prairie }) {
        // Un monde qui se répète de haut en bas : la prairie, puis le désert, puis la roche volcanique, puis la prairie. Bowser le descend, la vue sur lui.
        const { l, h, herbeEn, plaqueEn } = LIMITES;
        const sol = etaler(creerSol('desert', { large: l, haute: h, graine: 13 }), 0, 0, l, h);
        const roche = creerSol('volcan', { large: l, haute: h, graine: 6, garder: (x, y) => plaqueEn(x, y) > 0 });
        const vues = pinceauDe(roche).getImageData(0, 0, l, h).data;
        recouvrir(sol, roche, (x, y) => vues[4 * (y * l + x) + 3] > 0, { encre: TEINTES_DU_SOL.volcan.joint, epais: 4 });
        recouvrir(sol, prairie, (x, y) => herbeEn(x, y) > 0, { touffes: HERBE, graine: 90, eparses: 60, ecart: 10 });
        const duree = 7000; // il va deux fois plus vite que dans le jeu, pour que le tour tienne en sept secondes
        const ou = (t) => [590 + 66 * Math.sin((t / duree) * TOUR + 0.4) + 22 * Math.sin((2 * t / duree) * TOUR), 691 + (h * t) / duree];
        const cap = (t) => { const [[x, y], [qx, qy]] = [ou(t - 60), ou(t + 60)]; return CAPS[reste(Math.round((Math.atan2(qy - y, qx - x) / TOUR) * 8), 8)]; };
        const choses = [ // la prairie, le désert, puis la roche
            chose(decors.rocher(4, 96, 62, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 830, 630), chose(decors.rocher(13, 76, 50, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 330, 712),
            chose(decors.cactus(1, 130), 410, 998), chose(decors.cactus(4, 108), 850, 930), chose(decors.cactus(7, 118), 930, 35),
            chose(decors.rocher(14, 92, 62, decors.PIERRE.brulee), 400, 300), chose(decors.rocher(5, 112, 76, decors.PIERRE.brulee), 860, 411),
        ];
        ombrer(sol, choses, ombreChaude);
        const suite = [[bowser, 0, 11 * 1280], [mario, 640, 22 * 640], [mario, 900, 22 * 640]]; // chacun, de combien il est en retard sur Bowser, ms, et autant de tours entiers de sa marche
        return { largeur: LARGE, hauteur: HAUTE, images: 70, pas: duree / 70, dessiner: (ctx, temps) => {
            const t = reste(temps, duree);
            const [x, y] = ou(t).map(Math.round);
            const [gauche, haut] = [x - LARGE / 2, y - HAUTE / 2 - 20];
            for (let dy = -h; dy <= h; dy += h) ctx.drawImage(sol, -gauche, reste(-haut, h) + dy);
            const visibles = choses.flatMap((c) => [-1, 0, 1, 2].map((k) => ({ ...c, x: c.x - gauche, y: c.y - haut + k * h }))).filter((c) => c.y > -20 && c.y < HAUTE + 260);
            const eux = suite.map(([qui, retard, marche], k) => { const [px, py] = ou(t - retard); return { y: py - haut, dessiner: () => dessinerBowser(ctx, qui, { ou: () => [px - gauche, py - haut], cap: () => cap(t - retard) }, t, { allure: marche / duree, petit: k > 0 }) }; });
            for (const c of [...visibles, ...eux].sort((a, b) => a.y - b.y)) if (c.dessiner) c.dessiner(); else poserTampon(ctx, c.vue, c.x, c.y);
        } };
    },

    // --- les interactions : une scène par élément, quatre cases, toujours les mêmes : à pied, en boule, au feu, et les Mario ---
    rocher: (lieux) => quatreCases(lieux, 'rocher', () => ({ sol: etaler(lieux.prairie, 420, 250, ...CASE), vue: decors.rocher(4, 92, 60, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), rayon: 38 })),
    // une case par biome : l'arbre change, la règle non
    arbre: (lieux) => quatreCases(lieux, 'arbre', (k) => [
        () => ({ sol: etaler(creerSol('marais', { graine: 5 }), 320, 640, ...CASE), vue: decors.arbreMort(1, 145, decors.GRIS, { mousse: decors.LICHEN }), rayon: 15 }),
        () => ({ sol: etaler(creerSol('plage', { graine: 8 }), 60, 300, ...CASE), vue: decors.palmier(1, 135), rayon: 13, teinte: ombreChaude }),
        () => ({ sol: etaler(creerSol('neige', { graine: 3 }), 40, 60, ...CASE), vue: decors.sapin(1, 150), rayon: 17, teinte: ombreBleue }),
        () => ({ sol: etaler(creerSol('foret', { graine: 4 }), 100, 40, ...CASE), vue: decors.grandArbre(1, 172), rayon: 34 }),
    ][k]()),
    cactus: (lieux) => quatreCases(lieux, 'cactus', () => ({ sol: etaler(creerSol('desert', { graine: 13 }), 90, 160, ...CASE), vue: decors.cactus(1, 118), rayon: 15, teinte: ombreChaude })),
    joncs: (lieux) => quatreCases(lieux, 'joncs', () => ({ sol: etaler(creerSol('marais', { graine: 5 }), 320, 640, ...CASE), vue: balancements(decors.joncs(1, 80), 9), rayon: 16, autres: [[-116, 12], [118, -8]] })),
    vase: (lieux) => quatreCases(lieux, 'vase', () => {
        const sol = etaler(creerSol('marais', { graine: 5 }), ...VASE, ...CASE);
        return { sol, solEn: genreDuSol(sol, 'vase', ['vase', 'seche']) };
    }),
    glace: (lieux) => quatreCases(lieux, 'glace', () => {
        const lac = gelerDans(...CASE, ronds([[190, 130, 120], [300, 170, 130]], 67, { plat: 0.62, bosses: 10 }), 64);
        return { sol: etaler(creerSol('neige', { graine: 3 }), 40, 60, ...CASE), solEn: (x, y) => (lac.dedans(x, y) ? 'glace' : null), aPlat: (ctx) => ctx.drawImage(lac.glace, 0, 0) };
    }),
    lave: (lieux) => quatreCases(lieux, 'lave', () => {
        const [l, h] = CASE;
        const eau = creerRiviere({ largeur: l, hauteur: h, cours: courbe([[270, -160], [262, -40], [232, 60], [262, 160], [240, 260], [250, 420]]), demi: 48, graine: 9 });
        return { sol: etaler(creerSol('volcan', { graine: 6 }), 330, 180, l, h), solEn: (x, y) => (eau.dansLeCreux(x, y) ? 'lave' : null), aPlat: (ctx, t) => ctx.drawImage(enImage(eauDe(eau, t, 'lave')), 0, 0) };
    }),

    async debuts({ bowser, mario, prairie }) {
        const sol = etaler(prairie, 420, 250);
        const [l, h] = ECRAN;
        // à gauche, une source sous un rocher ; à droite, un petit lac
        const source = courbe([[248, 188], [250, 230], [232, 300], [262, 380], [330, 440], [352, 520], [330, 640], [326, 700]]);
        const deborde = courbe([[728, 150], [726, 230], [742, 300], [800, 360], [822, 440], [790, 520], [800, 640], [806, 700]]);
        const grossir = (cours, de, a, sur, depart = 0) => { const demi = Float32Array.from(cours, (_, i) => de + (a - de) * lisse((i - depart) / sur)); return [demi, demi]; };
        const [une, deux] = [creerRiviere({ largeur: l, hauteur: h, cours: source, demi: grossir(source, 30, 58, 420), graine: 21 }), creerRiviere({ largeur: l, hauteur: h, cours: deborde, demi: grossir(deborde, 24, 56, 420, 110), graine: 27 })];
        const lac = ronds([[700, 178, 112], [806, 160, 84], [632, 214, 62]], 95, { plat: 0.6, bosses: 9 });
        const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => une.dansLeCreux(x, y) || deux.dansLeCreux(x, y) || lac(x, y) < 0,
            fondEn: (o, d) => { const [x, y] = [o % l, Math.floor(o / l)]; return Math.max(d - 36 + 6 * Math.sin(x / 23) * Math.sin(y / 19), lac(x, y) < -40 ? -lac(x, y) - 40 : -20); }, coursEn: (o, t) => (o % l < 520 ? une : deux).coursEn(o, t) });
        const calme = choisir(l, h, 97, (x, y) => (lac(x, y) < 12 ? 1.2 - 1.5 * lisse((y - 214) / 70) : une.dansLeCreux(x, y) || deux.dansLeCreux(x, y) ? 0 : 1));
        const immobile = { ...eau, coursEn: undefined };
        const trajet = ronde([[430, 330], [500, 270], [585, 300], [610, 385], [540, 440], [455, 420]]);
        const choses = [
            chose(decors.grotte(3), 248, 196), auVent(decors.joncs(2, 76), 596, 196, 4), auVent(decors.joncs(7, 70), 868, 236, 4),
            chose(decors.rocher(13, 70, 46, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 812, 98),
        ];
        ombrer(sol, choses);
        const sourd = [[704, 156], [746, 182]]; // là où l'eau sourd du fond du lac
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet), aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauMelee(eauDe(eau, t), eauDe(immobile, t), calme)), 0, 0);
            sourd.forEach(([x, y], k) => [0, 1].forEach((n) => { const age = reste(t - k * 530 - n * 800, 1600); for (const [px, py, teinte] of anneauA({ age: age * 0.68, taille: 3, graine: k + 5 * n })) { ctx.fillStyle = teinte === 'blanc' ? '#ffffff' : '#b4ffff'; ctx.fillRect(x + px, y + py, 1, 1); } }));
            sourd.forEach(([x, y], k) => { for (let n = 0; n < 3; n++) { const u = reste(t / 800 + n / 3 + k * 0.21, 1); pastille(ctx, x + 7 * Math.sin(n * 2.4 + k), y + 5 - 9 * u, 1 + 2 * u, 1 + 1.6 * u, '#ffffff'); } });
            bouillon(ctx, t, 248, 200, 27, 40);
        } });
    },

    async finlac({ bowser, mario, prairie }) {
        const sol = etaler(prairie, 100, 520);
        const [l, h] = ECRAN;
        const cours = courbe([[-260, 120], [-120, 150], [40, 240], [180, 262], [310, 236], [430, 262], [560, 310], [720, 330], [900, 340], [1080, 350]]);
        const demi = Float32Array.from(cours, (_, i) => 62 + 96 * lisse((i - 660) / 330));
        const riviere = creerRiviere({ largeur: l, hauteur: h, cours, demi: [demi, demi], graine: 31 });
        const lac = ronds([[690, 320, 215], [860, 250, 190], [560, 360, 130], [900, 440, 130]], 101, { plat: 0.74, bosses: 15 });
        const bancs = ronds([[486, 330, 26], [522, 338, 20]], 103, { plat: 0.6, bosses: 6 });
        const banc2 = ronds([[520, 212, 24], [556, 206, 17]], 105, { plat: 0.6, bosses: 5 });
        const dansBanc = (x, y) => Math.min(bancs(x, y), banc2(x, y));
        const onde = bruit(107, 70);
        const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => riviere.dansLeCreux(x, y) || lac(x, y) < 0, sable: (x, y) => dansBanc(x, y) < 0,
            fondEn: (o, d) => { const [x, y] = [o % l, Math.floor(o / l)]; return Math.min((d - 34 - 22 * lisse((x - 380) / 200) + 9 * onde(x, y)) * 0.75, dansBanc(x, y) * 0.55 - 12); }, coursEn: riviere.coursEn });
        const calme = choisir(l, h, 109, (x, y) => (riviere.dansLeCreux(x, y) ? 1.35 * lisse((x - 400) / 360) : 1), [90, 26]);
        const immobile = { ...eau, coursEn: undefined };
        const trajet = ronde([[180, 440], [280, 400], [370, 432], [385, 505], [285, 540], [190, 512]]);
        const choses = [
            auVent(decors.joncs(9, 50), 500, 328, 4), auVent(decors.joncs(11, 72), 716, 104, 4), auVent(decors.joncs(6, 78), 640, 560, 4),
            chose(decors.rocher(4, 98, 64, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 330, 120),
        ];
        ombrer(sol, choses);
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet), aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauMelee(eauDe(eau, t), eauDe(immobile, t), calme)), 0, 0);
        } });
    },

    async finmer({ bowser, mario, prairie }) {
        const [l, h] = ECRAN;
        const sol = etaler(creerSol('plage', { graine: 8 }), 300, 120);
        const [large, moyen] = [bruit(151, 230), bruit(152, 80)];
        const [c, s] = [0.62, 0.785];
        const long = (x, y) => -(x - 560) * s + (y - 380) * c;
        const dAu = (x, y) => (x - 560) * c + (y - 380) * s + 40 * large(long(x, y) + 700, 9) + 11 * moyen(long(x, y) + 700, 3);
        const lisiere = [bruit(153, 120), bruit(154, 34), bruit(155, 11)];
        const herbeEn = (x, y) => dAu(x, y) + 40 * lisiere[0](x, y) + 20 * lisiere[1](x, y) + 6 * lisiere[2](x, y) < -205;
        const herbe = recouvrir(sol, prairie, herbeEn, { touffes: HERBE, graine: 160, eparses: 24 });
        const cours = courbe([[60, -220], [70, -80], [130, 40], [250, 110], [330, 200], [430, 270], [540, 345], [640, 440], [740, 560], [840, 700]]);
        const demi = Float32Array.from(cours, (_, i) => 54 + 80 * lisse((i - 640) / 260));
        const riviere = creerRiviere({ largeur: l, hauteur: h, cours, demi: [demi, demi], graine: 33 });
        const auSec = bruit(157, 70);
        const bord = distanceA(surTout(l, h, (x, y) => (riviere.dansLeCreux(x, y) ? 0 : 1)), l, h);
        const surLeSable = (x, y) => !herbe[y * l + x] && dAu(x, y) > -225;
        const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => riviere.dansLeCreux(x, y) || dAu(x, y) > -6, sable: (x, y) => surLeSable(x, y) && dAu(x, y) < 0 && bord[y * l + x] < (7 + 6 * auSec(x, y)) * lisse((-dAu(x, y) - 34) / 50),
            fondEn: (o, d) => Math.min((d - 24) * 0.8, 30) - 44 * lisse((dAu(o % l, Math.floor(o / l)) + 150) / 120), coursEn: riviere.coursEn }); // elle s'ouvre sur la mer, et devient claire en s'en approchant
        const mer = creerMer({ largeur: l, hauteur: h, d: dAu, long, graine: 4, ailleurs: riviere.dansLeCreux });
        const seche = tableDe([['herbe', TEINTES_DU_SOL.plage.trait], ['terre', TEINTES_DU_SOL.plage.ombre], ['sombre', TEINTES_DU_SOL.plage.trait]]);
        const repeindre = (o, couleur) => { // sur le sable, la rive n'a ni herbe ni terre ; tout près de la mer, elle n'a plus de bord
            const ici = seche.has(couleur) && !herbe[o] ? dAu(o % l, Math.floor(o / l)) : -1e4;
            return ici > -70 ? 0 : ici > -240 ? seche.get(couleur) : couleur;
        };
        const trajet = ronde([[180, 330], [262, 300], [345, 345], [352, 425], [262, 462], [178, 415]]);
        const choses = [
            auVent(decors.palmier(1, 160), 92, 330, 5), auVent(decors.palmier(2, 165), 610, 176, 5), chose(decors.rocher(4, 92, 60, decors.PIERRE.grise), 770, 74),
        ];
        ombrer(sol, choses, ombreChaude);
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet, { enfonce: (x, y, t) => (eau.dansLEau(x, y) ? 0 : mer.eauEn(x, y, t)) }), aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauDe(eau, t, undefined, repeindre)), 0, 0);
            ctx.drawImage(enImage(mer.dessiner(t)), 0, 0);
            dessinerTraces(ctx, trajet, t, ['#dfc07e', '#f6e4b0'], (x, y) => !herbe[Math.round(y) * l + Math.round(x)] && dAu(x, y) < -70);
        } });
    },

    async finmarais({ bowser, mario, prairie }) {
        const [l, h] = ECRAN;
        const sol = etaler(creerSol('marais', { graine: 5 }), 700, 300);
        const lisiere = [bruit(171, 130), bruit(172, 36), bruit(173, 11)];
        recouvrir(sol, prairie, (x, y) => x + 0.25 * (y - 300) + 85 * lisiere[0](x, y) + 30 * lisiere[1](x, y) + 8 * lisiere[2](x, y) < 372, { touffes: HERBE, graine: 180, eparses: 36 });
        const tronc = courbe([[-280, 330], [-140, 300], [0, 262], [140, 250], [260, 290], [370, 310], [480, 300], [600, 300]]);
        const bras = [
            [courbe([[380, 312], [450, 270], [530, 190], [640, 160], [760, 186], [860, 150]]), 36, 12],
            [courbe([[400, 308], [500, 318], [600, 296], [700, 330], [800, 318], [900, 350]]), 40, 13],
            [courbe([[380, 312], [450, 372], [520, 440], [640, 470], [740, 452], [830, 500]]), 34, 12],
        ].map(([cours, de, a], k) => { const demi = Float32Array.from(cours, (_, i) => de + (a - de) * (i / cours.length)); return creerRiviere({ largeur: l, hauteur: h, cours, demi: [demi, demi], graine: 40 + k }); });
        const demiTronc = Float32Array.from(tronc, (_, i) => 60 - 34 * lisse((i - 640) / 200));
        const riviere = creerRiviere({ largeur: l, hauteur: h, cours: tronc, demi: [demiTronc, demiTronc], graine: 39 });
        const mares = ronds([[640, 158, 52], [872, 146, 74], [712, 326, 46], [905, 344, 72], [660, 474, 50], [846, 506, 68], [540, 312, 30]], 111, { plat: 0.66, bosses: 10 });
        const tous = [riviere, ...bras];
        const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => mares(x, y) < 0 || tous.some((r) => r.dansLeCreux(x, y)), fondEn: (o, d) => (d - 30) * 0.9 - 40 * lisse((o % l - 330) / 160), coursEn: (o, t) => (tous.find((r) => r.dansLeCreux(o % l, Math.floor(o / l))) ?? riviere).coursEn(o, t) });
        const [trouble, verte] = [270, 370].map((ou) => choisir(l, h, 113, (x) => 1.3 * lisse((x - ou) / 330), [80, 24])); // le bleu, puis une eau trouble, puis le vert
        const immobile = { ...eau, coursEn: undefined };
        const trajet = ronde([[150, 430], [245, 402], [345, 436], [350, 508], [255, 542], [160, 508]]);
        const choses = [
            chose(decors.arbreMort(1, 160, decors.GRIS, { mousse: decors.LICHEN }), 610, 124),
            ...[[620, 398, 78], [740, 262, 74]].map(([x, y, haut], k) => auVent(decors.joncs(k + 1, haut), x, y, 5)),
            chose(decors.rocher(4, 86, 56, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 300, 130),
        ];
        ombrer(sol, choses);
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet), aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauMelee(eauMelee(eauDe(eau, t), eauDe(eau, t, 'trouble'), trouble), eauDe(immobile, t, 'marais'), verte)), 0, 0);
        } });
    },

    async fingouffre({ bowser, mario, prairie }) {
        const [l, h] = ECRAN;
        const trou = ronds([[655, 408, 178], [790, 420, 128], [530, 436, 104]], 191, { plat: 0.62, bosses: 15 });
        const vide = surTout(l, h, (x, y) => (trou(x, y) < 0 ? 1 : 0));
        const sous = new Int16Array(l * h); // de combien on est sous le bord du haut, px : c'est la paroi d'en face que l'on voit
        for (let o = l; o < sous.length; o++) sous[o] = vide[o] ? sous[o - l] + 1 : 0;
        const [couche, faille] = [bruit(193, 46), bruit(194, 26, 4096, 4096, 0.14)];
        const PAROI = [[5, '#3a2814'], [20, '#8a6a3a'], [50, '#7a8060'], [80, '#565c4a'], [108, '#363d38'], [134, '#1f2828'], [1e9, '#10181a']];
        const paroi = pinceauDe(toile(l, h));
        const image = paroi.createImageData(l, h);
        for (let o = 0; o < sous.length; o++) {
            if (!vide[o]) continue;
            const [x, y] = [o % l, Math.floor(o / l)];
            const k = sous[o] + 7 * couche(x, y);
            let n = PAROI.findIndex(([jusqua]) => k < jusqua);
            const f = faille(x, sous[o]);
            if (n > 1 && n < 6 && f < -0.42) n++; // des failles plus sombres, et des arêtes plus claires
            if (n > 2 && n < 6 && f > 0.42) n--;
            image.data.set([...rvb(PAROI[n][1]), 255], 4 * o);
        }
        paroi.putImageData(image, 0, 0);
        const sol = paroi.canvas;
        recouvrir(sol, prairie, (x, y) => !vide[y * l + x], { touffes: HERBE, graine: 195, ecart: 12, taille: 12, epais: 0, decale: [560, 60] });
        const cours = courbe([[150, -160], [190, -40], [270, 60], [410, 120], [540, 150], [620, 210], [640, 300], [645, 420]]);
        const demi = Float32Array.from(cours, () => 56);
        const riviere = creerRiviere({ largeur: l, hauteur: h, cours, demi: [demi, demi], graine: 35 });
        const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => riviere.dansLeCreux(x, y) || vide[y * l + x], fondEn: (o, d) => (d - 26) * 0.8 - 40 * lisse((Math.floor(o / l) - 190) / 90), coursEn: riviere.coursEn });
        const horsDuTrou = (o, couleur) => (vide[o] ? 0 : couleur);
        // la chute : ce qui est sous la rivière, le long de la paroi
        const chute = [];
        for (let x = 0; x < l; x++) { let y = 1; while (y < h && !(vide[y * l + x] && riviere.dansLeCreux(x, y - 3) && !vide[(y - 1) * l + x])) y++; if (y < h) for (let k = 0; k < 150 && vide[(y + k) * l + x]; k++) chute.push([x, y + k, k]); }
        const [gauche, droite] = [chute[0][0], chute.at(-1)[0]];
        const filets = bruit(197, 8, 4096, 256, 0.16);
        const bas = bruit(198, 20);
        const NAPPE = ['blanc', 'pale', 'bord', 'plein', 'fond', 'mi', 'profond', 'gouffre'].map((nom) => TEINTES[nom]);
        const milieu = (gauche + droite) / 2;
        const pied = chute.filter(([x, , k]) => Math.abs(x - milieu) < 1 && k === 0)[0][1] + 122;
        const tomber = (ctx, t) => {
            const vue = ctx.getImageData(gauche - 1, 0, droite - gauche + 3, h);
            for (const [x, y, k] of chute) {
                const cote = Math.min(x - gauche, droite - x);
                const long = 118 + 9 * bas(x, 0) - (cote < 8 ? 12 - 1.5 * cote : 0);
                if (k > long) continue;
                const v = filets(x, k * 0.8 - (t / TOUR_COMPLET) * 1024 + 3 * bas(x, 40));
                const n = (cote < 2 || k < 4 ? 0 : v > 0.4 ? 0 : v > 0.1 ? 1 : v > -0.28 ? 2 : 3) + (k > 96 ? 2 : k > 62 ? 1 : 0);
                vue.data.set(NAPPE[n], 4 * (y * vue.width + x - gauche + 1));
            }
            ctx.putImageData(vue, gauche - 1, 0);
            for (let k = 0; k < 34; k++) { // l'écume, tout en bas
                const [a, b, c] = [0, 1, 2].map((n) => hasard(63, 3 * k + n));
                const u = reste(t / 1600 + a, 1);
                const r = (6 + 12 * c) * Math.sin(Math.PI * u);
                const ecart = 2 * b - 1;
                pastille(ctx, milieu + ecart * (0.5 * (droite - gauche) + 12 * u), pied + 10 - 9 * ecart * ecart - 24 * u * c, r, r * 0.7, ['#98d8f0', '#62d0ff', '#b4ffff'][k % 3]);
            }
        };
        const trajet = ronde([[180, 350], [280, 312], [372, 350], [366, 424], [270, 462], [182, 424]]);
        const choses = [
            chose(decors.rocher(4, 92, 60, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 770, 262), chose(decors.rocher(17, 60, 42, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 530, 284),
            auVent(decors.joncs(2, 76), 440, 220, 4),
        ];
        ombrer(sol, choses);
        return monter({ sol, choses, acteurs: cortege({ bowser, mario }, trajet), aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauDe(eau, t, undefined, horsDuTrou)), 0, 0);
            tomber(ctx, t);
        } });
    },
};
export const NOMS_DES_SCENES = Object.keys(SCENES);

let lieux;
export const chargerLieux = () => {
    lieux ??= (async () => {
        const [herbe, etoile, bowser, mario, flammes] = await Promise.all([...['ground.jpeg', 'star.png'].map((f) => chargerImage(`/assets/${f}`)), ...['bowser', 'mario', 'flammes'].map((d) => chargerPersonnage(`/assets/${d}`))]);
        const aujourdhui = toile(herbe.width * SOL, herbe.height * SOL);
        const ctx = pinceauDe(aujourdhui);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(herbe, 0, 0, aujourdhui.width, aujourdhui.height);
        enAplats(aujourdhui, PRAIRIE);
        return { aujourdhui, prairie: creerSol('prairie', { graine: 5 }), etoile, bowser, mario, flammes };
    })();
    return lieux;
};
export const preparer = async (nom) => SCENES[nom](await chargerLieux());
