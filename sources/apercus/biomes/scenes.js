// Les scènes des aperçus des biomes (T-0135) et des bouts d'une rivière (T-0136), à l'écran du jeu : un sol de sols.js, ce qui s'y dresse, de decors.js, son eau, d'eaux.js et d'eau.js, et Bowser, d'assets/, qui y fait sa ronde.
// Tout recommence au bout de TOUR_COMPLET ms, Bowser compris. Le filmeur de l'eau les ouvre, comme les siennes.
import { chargerPersonnage, dessinerAnimation, poseA } from '../../../animations.js';
import { dessinerGeyser, dessinerTrou, hasard } from '../../../flammes.js';
import { ANNEAU, COURANT, TEINTES, anneauA, creerRiviere, meandre } from '../eau/eau.js';
import * as decors from './decors.js';
import { OMBRE, TOUR, balancements, bruit, changerSous, enAplats, enMemoire, lisse, pastille, pinceauDe, poserTampon, reste, rvb, tirages, toile } from './dessin.js';
import { COULEURS, TEINTES_DE_GLACE, TOUR_COMPLET, choisir, creerGlace, creerMer, distanceA, eauDe, eauMelee, enImage, etendue, fendre, tremper } from './eaux.js';
import { TEINTES_DU_SOL, creerSol } from './sols.js';

export const ECRAN = [1000, 600]; // le plus grand canvas du jeu, sur un ordinateur (canvas.js)
const [LARGE, HAUTE] = ECRAN;
const SOL = 0.8;  // l'échelle du sol de la prairie dans le jeu
const PAS = 80;   // ms par image
// Le sol du jeu, presque une photo, ramené à ses teintes principales, comme les autres sols : l'œil n'y voit pas de différence, et les couleurs d'un GIF suffisent à tout le reste
const PRAIRIE = ['#5f7a04', '#6a8803', '#709903', '#80ac06', '#94b808', '#b1d118', '#c8de3c', '#7a9d15', '#a0ba32', '#7b8944', '#9ba65f', '#b5be74', '#cfd49a', '#62741f'];

const chargerImage = (src) => new Promise((ok, echec) => { const i = new Image(); Object.assign(i, { onload: () => ok(i), onerror: echec, src }); });
const surTout = (largeur, hauteur, f) => Uint8Array.from({ length: largeur * hauteur }, (_, o) => f(o % largeur, Math.floor(o / largeur), o));

// --- Bowser ---
const CAPS = ['d', 'bd', 'b', 'bg', 'g', 'hg', 'h', 'hd'];
// Une ronde : une courbe fermée, de la forme de celle qui passe par ces points, agrandie ou réduite autour de son milieu pour qu'à l'allure du jeu il la boucle en TOUR_COMPLET ms ; ou(t), et cap(t), l'une des huit directions.
const ALLURE = 75; // px par seconde : celle du joueur dans le jeu, sur un ordinateur (settings.js)
export function ronde(points) {
    const duree = TOUR_COMPLET;
    const n = points.length;
    const passe = points.flatMap((_, k) => Array.from({ length: 40 }, (_v, i) => {
        const u = i / 40;
        const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((d) => points[(k + d + n) % n]);
        return [0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u * u + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * u ** 3));
    }));
    const tour = passe.reduce((s, [x, y], k) => s + Math.hypot(passe[(k + 1) % passe.length][0] - x, passe[(k + 1) % passe.length][1] - y), 0);
    const [mx, my] = [0, 1].map((a) => passe.reduce((s, p) => s + p[a], 0) / passe.length);
    const taille = (ALLURE * duree) / 1000 / tour;
    const fins = passe.map(([x, y]) => [mx + (x - mx) * taille, my + (y - my) * taille]);
    const longs = [0];
    fins.forEach(([x, y], k) => { const [qx, qy] = fins[(k + 1) % fins.length]; longs.push(longs[k] + Math.hypot(qx - x, qy - y)); });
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
// Bowser sur sa ronde. enfonce(x, y, t) : de combien il est dans l'eau, px ; mouille(x, y) : là où il y en a ; couleurs : celles de cette eau.
function dessinerBowser(ctx, qui, trajet, t, { enfonce = () => 0, mouille = () => true, couleurs, allure = 1 } = {}) {
    const [x, y] = trajet.ou(t).map(Math.round);
    const vue = vueDe(qui, 'marche', trajet.cap(t), t * allure);
    const e = Math.round(enfonce(x, y, t));
    const vu = e > 0 ? tremper(vue, { x: vue.x, y: vue.y, ligne: e, large: 31, temps: t, dansLEau: (px, py) => mouille(x + px, y + e + py) }, couleurs) : vue;
    ctx.drawImage(enImage(vu), x + vue.x, y + e + vue.y);
}
// Les ronds qu'il laisse dans l'eau à chaque pas.
function dessinerRonds(ctx, trajet, t, mouille, [vif, pale]) {
    for (let ne = 0; ne < TOUR_COMPLET; ne += 320) {
        const [age, [x, y]] = [reste(t - ne, TOUR_COMPLET), trajet.ou(ne)];
        if (age >= ANNEAU || !mouille(x, y)) continue;
        for (const [px, py, teinte] of anneauA({ age, taille: 19, graine: ne })) if (mouille(x + px, y + py)) { ctx.fillStyle = teinte === 'blanc' ? vif : pale; ctx.fillRect(Math.round(x + px), Math.round(y + py), 1, 1); }
    }
}
// Les traces de ses pas, qui s'effacent ; sur(x, y, t, ne) : là où le sol les garde, faites à l'instant ne.
function dessinerTraces(ctx, trajet, t, [creux, bord], sur = () => true, vie = 4300) {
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
const ombreChaude = ([r, v, b]) => [r * 0.78, v * 0.7, b * 0.66]; // sur le sable
const ombreBleue = ([r, v, b]) => [r * 0.66, v * 0.74, b * 0.88]; // sur la neige et la roche
function ombrer(sol, choses, teinte = OMBRE) {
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
function recouvrir(canvas, sol, dedans, { touffes, graine = 1, encre = '#6f8716', epais = 4, ecart = 9, taille = 15, eparses = 0, decale = [0, 0] }) {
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
const etaler = (sol, dx = 0, dy = 0, largeur = LARGE, hauteur = HAUTE) => { // un sol sur tout l'écran
    const canvas = toile(largeur, hauteur);
    const ctx = pinceauDe(canvas);
    for (let x = -reste(dx, sol.width); x < largeur; x += sol.width) for (let y = -reste(dy, sol.height); y < hauteur; y += sol.height) ctx.drawImage(sol, x, y);
    return canvas;
};
const chose = (vue, x, y, plus = {}) => ({ vue, x, y, ...plus });
const auVent = (vue, x, y, force = 4, plus = {}) => ({ vue: balancements(vue, force), x, y, phase: hasard(77, Math.round(x + 7 * y)), ...plus });
function poserChose(ctx, { vue, x, y, phase }, t) {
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
// Une forme faite de ronds aplatis qui se fondent, au bord cabossé : moins que 0 dedans, px.
function ronds(liste, graine, { plat = 0.72, bosses = 13 } = {}) {
    const [gros, fin] = [bruit(graine, 75), bruit(graine + 1, 19)];
    return (x, y) => -11 * Math.log(liste.reduce((s, [cx, cy, r]) => s + Math.exp((r - Math.hypot(x - cx, (y - cy) / plat)) / 11), 1e-9)) + bosses * gros(x, y) + 0.2 * bosses * fin(x, y);
}

// Une courbe qui passe par ces points, un point tous les px : le cours d'une rivière, d'amont en aval.
function courbe(passe) {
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
// L'écume autour d'un rocher que la mer entoure : un anneau blanc qui respire, un autre plus pâle et troué au-dehors.
function ecumeAutour(ctx, t, x, y, rx, ry) {
    const u = (2 * t) / TOUR_COMPLET;
    for (let k = 0; k < 90; k++) {
        const a = (k / 90) * TOUR;
        const r = 1 + 0.05 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a - u * TOUR);
        const dehors = r + 0.16 + 0.07 * Math.sin(u * TOUR);
        if (Math.sin(4 * a + 2) + 0.7 * Math.sin(9 * a + u * TOUR) > -0.35) pastille(ctx, x + rx * dehors * Math.cos(a), y + ry * dehors * Math.sin(a), 2, 1.4, '#b4ffff');
        pastille(ctx, x + rx * r * Math.cos(a), y + ry * r * Math.sin(a), 3.4 + Math.sin(7 * a), 2.6, '#ffffff');
    }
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

// --- les scènes ---
const SCENES = {
    async marais({ bowser }) {
        const sol = etaler(creerSol('marais', { graine: 5 }), 180, 90);
        const bassin = ronds([[690, 300, 150], [850, 400, 140], [560, 420, 95]], 31);
        const onde = bruit(35, 60);
        const eau = etendue({ largeur: LARGE, hauteur: HAUTE, creux: (x, y) => bassin(x, y) < 0, fondEn: (o, d) => (d - 60 + 13 * onde(o % LARGE, Math.floor(o / LARGE))) * 0.8 });
        const trajet = ronde([[300, 330], [395, 318], [500, 385], [492, 452], [400, 440], [315, 392]]);
        const choses = [
            chose(decors.arbreMort(1, 180, decors.GRIS, { mousse: decors.LICHEN }), 150, 300), chose(decors.arbreMort(7, 150, decors.GRIS, { mousse: decors.LICHEN }), 925, 214),
            ...[[590, 236, 78], [648, 532, 88], [262, 556, 80]].map(([x, y, h], k) => auVent(decors.joncs(k + 1, h), x, y, 5)),
            chose(decors.champignons(1, 32, 'violet'), 380, 130),
        ];
        ombrer(sol, choses);
        const feuilles = [[740, 262, 27, 1], [790, 292, 21, 0], [880, 440, 26, 0]].map(([x, y, r, fleur], k) => ({ vue: decors.nenuphar(k + 1, r, Boolean(fleur)), x, y, k }));
        const bulles = [[650, 330], [800, 390], [590, 430]];
        const lucioles = Array.from({ length: 5 }, (_, k) => { const de = tirages(900 + k); return { x: de(60, 940), y: de(70, 540), a: de(18, 46), b: de(10, 26), f: 1 + Math.floor(de(0, 2)), p: de(), c: de() }; });
        const teintes = COULEURS.marais;
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet, { couleurs: 'marais', mouille: eau.dansLEau, enfonce: (x, y) => (eau.dansLeCreux(x, y) ? 6 + 10 * lisse(eau.loin[y * LARGE + x] / 18) : 0) })],
            aPlat: (ctx, t) => {
                ctx.drawImage(enImage(eauDe(eau, t, 'marais')), 0, 0);
                for (const { vue, x, y, k } of feuilles) poserTampon(ctx, vue, x + 1.6 * Math.sin((t / TOUR_COMPLET + k * 0.37) * TOUR), y + 1.4 * Math.sin((2 * t / TOUR_COMPLET + k * 0.21) * TOUR));
                dessinerRonds(ctx, trajet, t, eau.dansLEau, [teintes.blanc, teintes.pale]);
                bulles.forEach(([x, y], k) => { // une bulle gonfle, crève, et laisse un rond
                    const age = reste(t - k * 1270, TOUR_COMPLET / 2);
                    const r = 3 + 7 * lisse(age / 1000);
                    if (age < 1000) { pastille(ctx, x, y - r * 0.4, r, r * 0.9, '#24380f'); pastille(ctx, x, y - r * 0.4, r - 1.6, r * 0.9 - 1.6, teintes.ligne); pastille(ctx, x - r * 0.3, y - r * 0.75, r * 0.3, r * 0.22, '#eef8b8'); } else if (age < 1500) for (const [px, py] of anneauA({ age: (age - 1000) * 1.6, taille: 8, graine: k })) if (eau.dansLEau(x + px, y + py)) { ctx.fillStyle = teintes.blanc; ctx.fillRect(x + px, y + py, 1, 1); }
                });
            },
            dessus: (ctx, t) => lucioles.forEach(({ x, y, a, b, f, p, c }) => {
                const u = t / TOUR_COMPLET + p;
                const brille = Math.sin((2 * u + c) * TOUR);
                if (brille < -0.2) return;
                const [px, py] = [x + a * Math.sin(f * u * TOUR), y + b * Math.sin((f + 1) * u * TOUR + 1)];
                if (brille > 0.35) pastille(ctx, px, py, 5, 5, '#c8e85a');
                pastille(ctx, px, py, 3, 3, '#f4ff9a'); pastille(ctx, px, py, 1, 1, '#ffffff');
            }) });
    },

    async plage({ bowser, prairie }) {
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
        const choses = [
            auVent(decors.palmier(1, 165), 196, 214, 5), auVent(decors.palmier(9, 135), 120, 536, 5), chose(decors.parasol(), 330, 508),
            chose(decors.rocher(19, 104, 78, decors.PIERRE.grise), 862, 330), chose(decors.etoileDeMer(8, 15), 470, 150),
        ];
        ombrer(sol, choses, ombreChaude);
        const crabes = [decors.crabe(0), decors.crabe(1)];
        const vaEtVient = (t) => 300 + 62 * Math.sin((t / TOUR_COMPLET) * TOUR);
        return monter({ sol, choses, acteurs: [
            bowserSur(bowser, trajet, { enfonce: mer.eauEn, mouille: (x, y) => x > 0 && y > 0 && x < LARGE && y < HAUTE }),
            { yDe: () => 250, dessiner: (ctx, t) => poserTampon(ctx, crabes[Math.floor(t / 160) % 2], vaEtVient(t), 250) },
        ], aPlat: (ctx, t) => {
            ctx.drawImage(enImage(mer.dessiner(t)), 0, 0);
            ecumeAutour(ctx, t, 864, 330, 56, 17);
            dessinerTraces(ctx, trajet, t, ['#dfc07e', '#f6e4b0'], (x, y, quand, ne) => dAu(x, y) < -12 && ![0, 80, 160, 240, 320, 640, 960, 1280, 1600, 1920, 2240, 2560, 2880, 3200, 3520, 3840, 4160].some((k) => k <= reste(quand - ne, TOUR_COMPLET) && mer.eauEn(x, y, ne + k) > 0));
        } });
    },
    async desert({ bowser, prairie }) {
        const sol = etaler(creerSol('desert', { graine: 13 }), 90, 160);
        const bassin = ronds([[720, 330, 128], [830, 296, 96], [615, 372, 66]], 41, { plat: 0.62, bosses: 11 });
        const rive = [bruit(43, 110), bruit(44, 30)];
        recouvrir(sol, prairie, (x, y) => bassin(x, y) < 40 + 26 * rive[0](x, y) + 9 * rive[1](x, y), { touffes: HERBE, graine: 80, eparses: 34 });
        const onde = bruit(45, 50);
        const eau = etendue({ largeur: LARGE, hauteur: HAUTE, creux: (x, y) => bassin(x, y) < 0, fondEn: (o, d) => (d - 34 + 9 * onde(o % LARGE, Math.floor(o / LARGE))) * 0.8 });
        const trajet = ronde([[330, 372], [420, 330], [505, 372], [500, 446], [405, 474], [325, 440]]);
        const roches = decors.PIERRE.ocre;
        const choses = [
            auVent(decors.palmier(1, 160), 866, 226, 5), auVent(decors.palmier(3, 140), 612, 256, 5), auVent(decors.joncs(5, 70), 700, 462, 4),
            chose(decors.cactus(1, 128), 150, 270), chose(decors.cactusRond(3, 25), 214, 300), chose(decors.crane(), 330, 560),
            chose(decors.colonne(1, 96), 356, 142), chose(decors.colonne(4, 128), 428, 120), chose(decors.rocher(23, 92, 58, roches), 890, 560),
        ];
        ombrer(sol, choses, ombreChaude);
        const boules = Array.from({ length: 16 }, (_, k) => decors.buisson((k / 16) * TOUR, 20));
        const roule = (t, decale) => { const u = reste(t / TOUR_COMPLET + decale, 1); return { x: -50 + 1100 * u, saut: 20 * Math.abs(Math.sin(u * 7 * Math.PI)), image: boules[Math.floor(u * 80) % 16] }; };
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet), { yDe: () => 505, dessiner: (ctx, t) => {
            const { x, saut, image } = roule(t, 0.55);
            pastille(ctx, x + 4, 505, 15 - saut * 0.25, 5 - saut * 0.08, '#b06a2a');
            poserTampon(ctx, image, x, 505 - saut);
        } }], aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauDe(eau, t, 'oasis')), 0, 0);
            dessinerTraces(ctx, trajet, t, ['#d9953f', '#f3c072']);
        } });
    },

    async neige({ bowser }) {
        const sol = etaler(creerSol('neige', { graine: 3 }), 40, 60);
        const lac = ronds([[610, 330, 190], [780, 370, 150], [470, 390, 110]], 61, { plat: 0.66, bosses: 14 });
        const trou = ronds([[790, 392, 62], [838, 372, 40]], 63, { plat: 0.62, bosses: 9 });
        const [l, h] = ECRAN;
        const gele = surTout(l, h, (x, y) => (lac(x, y) < 0 ? 1 : 0));
        const loin = distanceA(gele.map((g) => 1 - g), l, h);
        const de = tirages(66);
        const glace = creerGlace({ largeur: l, hauteur: h, dedans: gele, loin, graine: 64, fentes: fendre(de, 806, 385, 5, 5) });
        // la neige, plus haute que la glace : son ombre bleue sous la rive du haut
        changerSous(glace, surTout(l, h, (x, y, o) => { if (gele[o]) for (let k = 1; k <= 7; k++) if (o - k * l >= 0 && !gele[o - k * l]) return 1; return 0; }), () => rvb(TEINTES_DU_SOL.neige.trait));
        const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => trou(x, y) < 0, fondEn: (o, d) => d - 12 });
        const trajet = ronde([[330, 330], [430, 300], [540, 330], [560, 400], [455, 440], [345, 412]]);
        const surLaGlace = (x, y) => { const o = Math.round(y) * l + Math.round(x); return gele[o] && loin[o] > 3; };
        const coiffe = { encre: '#4c6c9c', sombre: '#a9c9ea', moyen: '#dfeefa', clair: '#ffffff' };
        const froide = decors.PIERRE.froide;
        const choses = [
            ...[[84, 200, 165, 1], [196, 150, 145, 2], [930, 196, 170, 5], [120, 590, 165, 9]].map(([x, y, haut, g]) => chose(decors.sapin(g, haut), x, y)),
            chose(decors.bonhomme(), 250, 400), chose(decors.cristaux(1, 54, decors.GLACE), 720, 176), chose(decors.rocher(9, 78, 50, froide, { coiffe }), 640, 566),
        ];
        ombrer(sol, choses, ombreBleue);
        const plaques = [[768, 384, 15, 0], [806, 398, 11, 1], [832, 372, 13, 2]].map(([x, y, r, k]) => ({ x, y, r, k }));
        const flocons = Array.from({ length: 34 }, (_, k) => { const d = tirages(700 + k); return { x: d(0, l), y: d(0, h), fois: d() < 0.4 ? 2 : 1, derive: d(-40, 40), r: d(1, 3.2), p: d() }; });
        const reflet = (ctx, t) => { // son reflet, dans les bleus de la glace, là où il y en a
            const [x, y] = trajet.ou(t).map(Math.round);
            const vue = vueDe(bowser, 'marche', trajet.cap(t), t);
            const image = new Uint8ClampedArray(vue.pixels.length);
            for (let o = 0; o < vue.largeur * vue.hauteur; o++) {
                const [px, py] = [o % vue.largeur, Math.floor(o / vue.largeur)];
                const s = 4 * ((vue.hauteur - 1 - py) * vue.largeur + px);
                if (!vue.pixels[s + 3] || py > vue.hauteur * 0.82 || !surLaGlace(x + vue.x + px, y + py - 4)) continue;
                const jour = (vue.pixels[s] + vue.pixels[s + 1] + vue.pixels[s + 2]) / 3;
                image.set([...(jour > 150 ? TEINTES_DE_GLACE.sombre : jour > 70 ? TEINTES_DE_GLACE.creuse : TEINTES_DE_GLACE.bord), 255], 4 * o);
            }
            ctx.drawImage(enImage({ largeur: vue.largeur, hauteur: vue.hauteur, pixels: image }), x + vue.x, y - 4);
        };
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet)], aPlat: (ctx, t) => {
            ctx.drawImage(glace, 0, 0);
            ctx.drawImage(enImage(eauDe(eau, t, 'gelee')), 0, 0);
            for (const { x, y, r, k } of plaques) { const [px, py] = [x + 3 * Math.sin((t / TOUR_COMPLET + k / 3) * TOUR), y + 2 * Math.sin((2 * t / TOUR_COMPLET + k / 3) * TOUR)]; pastille(ctx, px, py + 3, r, r * 0.55, '#5a9ad2'); pastille(ctx, px, py, r, r * 0.55, '#abdaf6'); pastille(ctx, px - 2, py - 1, r * 0.66, r * 0.3, '#e6f8ff'); }
            dessinerTraces(ctx, trajet, t, ['#b9d4ec', '#ffffff'], (x, y) => !gele[Math.round(y) * l + Math.round(x)]);
            reflet(ctx, t);
        }, dessus: (ctx, t) => { for (const { x, y, fois, derive, r, p } of flocons) { const u = reste(fois * (t / TOUR_COMPLET) + p, 1); const [px, py] = [reste(x + derive * Math.sin(u * TOUR), l), reste(y + u * h, h)]; pastille(ctx, px, py, r, r, '#ffffff'); if (r > 2.2) { ctx.fillStyle = '#b9d4ec'; ctx.fillRect(Math.round(px) - 1, Math.round(py) + Math.floor(r) + 1, 3, 1); } } } });
    },

    async volcan({ bowser, flammes }) {
        const sol = etaler(creerSol('volcan', { graine: 6 }), 30, 200);
        const cours = meandre({ x: 742, y: 300, angle: 0.95, tour: 900, avant: 620, apres: 700, vers: 2.05 });
        const lave = creerRiviere({ largeur: LARGE, hauteur: HAUTE, cours, demi: 58, graine: 9 });
        const trajet = ronde([[272, 380], [362, 338], [450, 380], [442, 456], [357, 494], [272, 460]]);
        const brulee = decors.PIERRE.brulee;
        const choses = [
            chose(decors.cone(1, 230), 190, 240), chose(decors.cristaux(2, 70, decors.OBSIDIENNE), 420, 176), chose(decors.cristaux(6, 52, decors.OBSIDIENNE), 474, 200),
            chose(decors.arbreMort(5, 120), 900, 470), chose(decors.rocher(14, 88, 60, brulee), 130, 556),
        ];
        ombrer(sol, choses, ombreBleue);
        const trous = [{ x: 660, y: 150, graine: 8, decale: 0 }];
        const GEYSER = 2250; // ms : un tour du geyser du jeu ; trois tours par tour de la scène
        // les plaques de croûte que la lave emporte : l'une derrière l'autre, à la distance que le courant parcourt en un tour
        const parTour = (COURANT * TOUR_COMPLET) / 1000;
        const croutes = Array.from({ length: 3 }, (_, k) => { const de = tirages(300 + k); return { au: (k / 3) * parTour + de(-14, 14), travers: de(-26, 26), r: de(9, 19), graine: k }; });
        const vues = croutes.map(({ r, graine }) => decors.croute(graine, r));
        const braises = Array.from({ length: 16 }, (_, k) => { const de = tirages(500 + k); const [x, y] = cours[Math.floor(de(200, 1150))]; return { x: x + de(-40, 40), y: y + de(-10, 30), monte: de(90, 210), a: de(6, 20), fois: 1 + Math.floor(de(0, 2)), p: de(), r: de(0.6, 2.1) }; });
        const fumees = Array.from({ length: 4 }, (_, k) => ({ p: k / 4, dx: hasard(41, k) * 20 - 10, r: 9 + 8 * hasard(42, k) }));
        const dansLaLave = (x, y) => lave.dansLEau(x, y) && lave.aLaRive(x, y) > 5;
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet),
            ...trous.map(({ x, y, graine, decale }) => ({ yDe: () => y + 4, dessiner: (ctx, t) => dessinerGeyser(ctx, flammes, 'geyser_de_feu', { temps: reste(t / TOUR_COMPLET + decale, 1) * 3 * GEYSER, x, y, graine }) })),
            { yDe: () => 241, dessiner: (ctx, t) => { // la fumée du volcan, en boules cernées qui montent et rapetissent
                for (const { p, dx, r } of fumees.map((f) => ({ ...f, p: reste(2 * (t / TOUR_COMPLET) + f.p, 1) })).sort((a, b) => b.p - a.p)) {
                    const [x, y, R] = [190 + dx + 34 * p * p, 94 - 120 * p, r * (0.5 + 1.1 * Math.sin(Math.PI * Math.min(1, 0.22 + 0.78 * p)))];
                    if (R < 3) continue;
                    pastille(ctx, x, y, R + 2, R + 1, '#34273a'); pastille(ctx, x, y, R, R - 1, '#6a5866'); pastille(ctx, x - R * 0.22, y - R * 0.25, R * 0.66, R * 0.62, '#7b6875');
                }
            } }],
        aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauDe(lave, t, 'lave')), 0, 0);
            const n = Math.floor(cours.length / parTour);
            croutes.forEach(({ au, travers }, k) => { for (let j = 0; j <= n; j++) {
                const i = Math.round(au + j * parTour + (t / TOUR_COMPLET) * parTour);
                if (i < 3 || i > cours.length - 4) continue;
                const [[ax, ay], [bx, by]] = [cours[i - 3], cours[i + 3]];
                const [x, y] = [cours[i][0] - ((by - ay) / 6) * travers, cours[i][1] + ((bx - ax) / 6) * travers];
                if (x > -30 && x < LARGE + 30 && y > -30 && y < HAUTE + 30) poserTampon(ctx, vues[k], x, y);
            } });
            for (const { x, y } of trous) dessinerTrou(ctx, flammes, 'geyser_de_feu', { x, y });
        },
        dessus: (ctx, t) => { for (const { x, y, monte, a, fois, p, r } of braises) { const u = reste(fois * (t / TOUR_COMPLET) + p, 1); if (u > 0.9 || !dansLaLave(Math.round(x), Math.round(y))) continue; pastille(ctx, x + a * Math.sin(u * 2 * TOUR), y - monte * u, r * (1 - 0.5 * u), r * (1 - 0.5 * u), u < 0.35 ? '#fff07c' : u < 0.65 ? '#ffa22a' : '#e0481a'); } } });
    },

    async foret({ bowser }) {
        const sol = etaler(creerSol('foret', { graine: 4 }), 100, 40);
        const cours = meandre({ x: 700, y: 250, angle: 0.8, tour: 620, avant: 640, apres: 620, vers: 1.15 });
        const eau = creerRiviere({ largeur: LARGE, hauteur: HAUTE, cours, demi: 40, graine: 12 });
        const trajet = ronde([[330, 352], [425, 320], [520, 356], [508, 430], [415, 462], [326, 424]]);
        const lueurs = [[230, 350, 34], [560, 520, 34], [912, 440, 30]];
        const [tremble, fin] = [bruit(71, 60), bruit(72, 16)];
        // la clairière : plus on s'en éloigne, plus il fait nuit, par paliers aux bords cabossés ; autour des champignons, leur lueur
        const nuit = surTout(LARGE, HAUTE, (x, y) => {
            const bosses = 22 * tremble(x, y) + 7 * fin(x, y);
            for (const [cx, cy] of lueurs) { const d = Math.hypot(x - cx, (y - cy) * 1.45) + bosses * 0.5; if (d < 46) return 4; if (d < 78) return 3; }
            const d = Math.hypot((x - 420) * 0.8, (y - 385) * 1.35) + bosses;
            return d > 400 ? 2 : d > 270 ? 1 : 0;
        });
        const teinter = ([r, v, b], n) => (n === 4 ? [r * 0.9 + 26, v * 1.12 + 44, b * 1.08 + 52] : n === 3 ? [r * 0.95 + 8, v * 1.06 + 20, b * 1.05 + 26] : n === 2 ? [r * 0.55, v * 0.58, b * 0.74] : [r * 0.77, v * 0.79, b * 0.9]);
        const choses = [
            chose(decors.grandArbre(1, 262), 120, 250), chose(decors.grandArbre(2, 268, { visage: true }), 380, 196), chose(decors.grandArbre(5, 258), 900, 316), chose(decors.grandArbre(6, 240), 60, 600),
            ...lueurs.map(([x, y, r], k) => chose(decors.champignons(k + 3, r, 'lueur'), x, y)),
            auVent(decors.fougere(1, 46), 330, 566, 3), auVent(decors.fougere(4, 40), 560, 236, 3),
        ];
        ombrer(sol, choses);
        changerSous(sol, nuit, teinter);
        const lucioles = Array.from({ length: 7 }, (_, k) => { const de = tirages(1200 + k); return { x: de(80, 930), y: de(120, 560), a: de(20, 60), b: de(12, 30), f: 1 + Math.floor(de(0, 2)), p: de(), c: de() }; });
        const yeux = [[74, 366, 0.1], [936, 134, 0.6]]; // on le regarde
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet)], aPlat: (ctx, t) => { ctx.drawImage(enImage(eauDe(eau, t, 'foret')), 0, 0); }, dessus: (ctx, t) => {
            for (const [x, y, p] of yeux) { const u = reste(t / TOUR_COMPLET + p, 1); if (u > 0.55) continue; const ouvert = u < 0.03 || u > 0.52 || (u > 0.26 && u < 0.285) ? 1 : 4; for (const c of [-7, 7]) { pastille(ctx, x + c, y, 5, ouvert + 1, '#071c24'); pastille(ctx, x + c, y, 4, ouvert, '#ffd23c'); if (ouvert > 1) pastille(ctx, x + c + 1, y, 1, 2, '#071c24'); } }
            for (const { x, y, a, b, f, p, c } of lucioles) {
                const u = t / TOUR_COMPLET + p;
                const brille = Math.sin((2 * u + c) * TOUR);
                if (brille < -0.1) continue;
                const [px, py] = [x + a * Math.sin(f * u * TOUR), y + b * Math.sin((f + 1) * u * TOUR + 1)];
                if (brille > 0.4) pastille(ctx, px, py, 5, 5, '#4fc49a');
                pastille(ctx, px, py, 3, 3, '#c8ffb0'); pastille(ctx, px, py, 1, 1, '#ffffff');
            }
        } });
    },

    async prairies({ bowser, prairie, aujourdhui }) { // à gauche, le sol d'aujourd'hui ; à droite, le même en plus calme
        const sol = etaler(prairie);
        pinceauDe(sol).drawImage(etaler(aujourdhui, 420, 250), 0, 0, LARGE / 2, HAUTE, 0, 0, LARGE / 2, HAUTE);
        const trait = pinceauDe(sol);
        trait.fillStyle = '#ffffff';
        trait.fillRect(LARGE / 2 - 2, 0, 4, HAUTE);
        const trajet = ronde([[380, 330], [470, 268], [580, 280], [640, 350], [560, 410], [440, 404]]);
        const choses = [0, 500].flatMap((x) => [chose(decors.rocher(4, 92, 60, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 350 + x, 150), chose(decors.fleurs(2), 130 + x, 470), chose(decors.souche(5, undefined, 52), 130 + x, 200)]);
        ombrer(sol, choses);
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet)] });
    },

    async passage({ bowser, prairie }) {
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
        const ocre = decors.PIERRE.ocre;
        const choses = [ // la prairie
            chose(decors.rocher(4, 96, 62, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 830, 630), chose(decors.fleurs(2), 450, 763), chose(decors.souche(2, undefined, 54), 330, 712),
            // le désert
            chose(decors.cactus(1, 130), 410, 998), chose(decors.cactusRond(3, 27), 330, 1019), chose(decors.crane(), 850, 930), chose(decors.colonne(4, 132), 960, 35), chose(decors.rocher(5, 110, 76, ocre), 180, 52),
            // la roche
            chose(decors.cristaux(2, 74, decors.OBSIDIENNE), 430, 289), chose(decors.arbreMort(3, 130), 290, 455), chose(decors.cone(1, 190), 905, 411),
        ];
        ombrer(sol, choses, ombreChaude);
        return { largeur: LARGE, hauteur: HAUTE, images: 70, pas: duree / 70, dessiner: (ctx, temps) => {
            const t = reste(temps, duree);
            const [x, y] = ou(t).map(Math.round);
            const [gauche, haut] = [x - LARGE / 2, y - HAUTE / 2 - 20];
            for (let dy = -h; dy <= h; dy += h) ctx.drawImage(sol, -gauche, reste(-haut, h) + dy);
            const visibles = choses.flatMap((c) => [-1, 0, 1, 2].map((k) => ({ ...c, x: c.x - gauche, y: c.y - haut + k * h }))).filter((c) => c.y > -20 && c.y < HAUTE + 260);
            for (const c of [...visibles, { y: y - haut, lui: true }].sort((a, b) => a.y - b.y)) {
                if (c.lui) dessinerBowser(ctx, bowser, { ou: () => [x - gauche, y - haut], cap: () => cap(t) }, t, { allure: (11 * 1280) / duree }); // onze tours de sa marche
                else poserTampon(ctx, c.vue, c.x, c.y);
            }
        } };
    },

    async debuts({ bowser, prairie }) {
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
            chose(decors.rocher(13, 70, 46, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 812, 98), chose(decors.fleurs(2), 560, 540),
        ];
        ombrer(sol, choses);
        const feuilles = [[646, 206, 20, 1], [800, 150, 24, 0]].map(([x, y, r, f], k) => ({ vue: decors.nenuphar(k + 3, r, Boolean(f)), x, y, k }));
        const sourd = [[704, 156], [746, 182]]; // là où l'eau sourd du fond du lac
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet)], aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauMelee(eauDe(eau, t), eauDe(immobile, t), calme)), 0, 0);
            for (const { vue, x, y, k } of feuilles) poserTampon(ctx, vue, x + 1.4 * Math.sin((t / TOUR_COMPLET + k * 0.3) * TOUR), y + Math.sin((2 * t / TOUR_COMPLET + k * 0.2) * TOUR));
            sourd.forEach(([x, y], k) => [0, 1].forEach((n) => { const age = reste(t - k * 530 - n * 800, 1600); for (const [px, py, teinte] of anneauA({ age: age * 0.68, taille: 3, graine: k + 5 * n })) { ctx.fillStyle = teinte === 'blanc' ? '#ffffff' : '#b4ffff'; ctx.fillRect(x + px, y + py, 1, 1); } }));
            sourd.forEach(([x, y], k) => { for (let n = 0; n < 3; n++) { const u = reste(t / 800 + n / 3 + k * 0.21, 1); pastille(ctx, x + 7 * Math.sin(n * 2.4 + k), y + 5 - 9 * u, 1 + 2 * u, 1 + 1.6 * u, '#ffffff'); } });
            bouillon(ctx, t, 248, 200, 27, 40);
        } });
    },

    async finlac({ bowser, prairie }) {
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
            chose(decors.rocher(4, 98, 64, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 330, 120), chose(decors.fleurs(2), 90, 380),
        ];
        ombrer(sol, choses);
        const feuilles = [[596, 440, 26, 1], [640, 470, 21, 0]].map(([x, y, r, f], k) => ({ vue: decors.nenuphar(k + 3, r, Boolean(f)), x, y, k }));
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet)], aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauMelee(eauDe(eau, t), eauDe(immobile, t), calme)), 0, 0);
            for (const { vue, x, y, k } of feuilles) poserTampon(ctx, vue, x + 1.4 * Math.sin((t / TOUR_COMPLET + k * 0.3) * TOUR), y + Math.sin((2 * t / TOUR_COMPLET + k * 0.2) * TOUR));
        } });
    },

    async finmer({ bowser, prairie }) {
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
            auVent(decors.palmier(1, 160), 92, 330, 5), auVent(decors.palmier(2, 165), 610, 176, 5), chose(decors.rocher(4, 92, 60, decors.PIERRE.grise), 770, 74), chose(decors.etoileDeMer(5, 15), 230, 540),
        ];
        ombrer(sol, choses, ombreChaude);
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet, { enfonce: (x, y, t) => (eau.dansLEau(x, y) ? 0 : mer.eauEn(x, y, t)) })], aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauDe(eau, t, undefined, repeindre)), 0, 0);
            ctx.drawImage(enImage(mer.dessiner(t)), 0, 0);
            dessinerTraces(ctx, trajet, t, ['#dfc07e', '#f6e4b0'], (x, y) => !herbe[Math.round(y) * l + Math.round(x)] && dAu(x, y) < -70);
        } });
    },

    async finmarais({ bowser, prairie }) {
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
            chose(decors.champignons(1, 30, 'violet'), 780, 584), chose(decors.rocher(4, 86, 56, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 300, 130),
        ];
        ombrer(sol, choses);
        const feuilles = [[880, 140, 25, 1], [905, 350, 24, 0], [850, 510, 24, 1]].map(([x, y, r, f], k) => ({ vue: decors.nenuphar(k + 1, r, Boolean(f)), x, y, k }));
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet)], aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauMelee(eauMelee(eauDe(eau, t), eauDe(eau, t, 'trouble'), trouble), eauDe(immobile, t, 'marais'), verte)), 0, 0);
            for (const { vue, x, y, k } of feuilles) poserTampon(ctx, vue, x + 1.4 * Math.sin((t / TOUR_COMPLET + k * 0.3) * TOUR), y + Math.sin((2 * t / TOUR_COMPLET + k * 0.2) * TOUR));
        } });
    },

    async fingouffre({ bowser, prairie }) {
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
            auVent(decors.joncs(2, 76), 440, 220, 4), chose(decors.souche(5, undefined, 52), 108, 540), chose(decors.fleurs(2), 880, 575),
        ];
        ombrer(sol, choses);
        return monter({ sol, choses, acteurs: [bowserSur(bowser, trajet)], aPlat: (ctx, t) => {
            ctx.drawImage(enImage(eauDe(eau, t, undefined, horsDuTrou)), 0, 0);
            tomber(ctx, t);
        } });
    },
};
export const NOMS_DES_SCENES = Object.keys(SCENES);

let lieux;
export async function preparer(nom) {
    lieux ??= (async () => {
        const [herbe, bowser, flammes] = await Promise.all([chargerImage('/assets/ground.jpeg'), chargerPersonnage('/assets/bowser'), chargerPersonnage('/assets/flammes')]);
        const aujourdhui = toile(herbe.width * SOL, herbe.height * SOL);
        const ctx = pinceauDe(aujourdhui);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(herbe, 0, 0, aujourdhui.width, aujourdhui.height);
        enAplats(aujourdhui, PRAIRIE);
        return { aujourdhui, prairie: creerSol('prairie', { graine: 5 }), bowser, flammes };
    })();
    return SCENES[nom](await lieux);
}
