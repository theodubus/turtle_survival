// Les aspects proposés pour les biomes (T-0135), une case par variante, ou à l'écran du jeu : un marécage qui va de l'un à l'autre des deux que l'humain aime, 1A et 1C ; des neiges ; des forêts ; et la lande. Ce qu'un geste y fait est dans effets.js.
// Tout sort des mêmes outils que scenes.js : une variante n'est qu'un jeu de teintes, une autre eau, un autre élément, ou un temps qu'il fait.
import { OMBRE, TOUR, bruit, changerSous, enMemoire, lisse, pastille, pinceauDe, poserTampon, reste, rvb, semis, tirages, toile } from './dessin.js';
import * as decors from './decors.js';
import { COULEURS, TOUR_COMPLET, eauDe, eauEnTons, enImage, etendue } from './eaux.js';
import { CASE, ECRAN, auVent, chargerLieux, chose, cortege, courbe, dessinerBowser, dessinerRonds, dessinerTraces, enQuatre, etaler, gelerDans, ombreBleue, ombrer, poserChose, ronde, ronds } from './scenes.js';
import { empreintes, masqueDe, pasBoueux, saleDe, salir } from './boue.js';
import { REGLES, dessinerEnfonce, dessinerUn } from './regles.js';
import { TEINTES_DU_SOL, creerSol } from './sols.js';
import { creerRiviere } from '../eau/eau.js';
import { hasard } from '../../../flammes.js';

const [LARGE, HAUTE] = ECRAN;
const [L, H] = CASE;
const PAS = 80; // ms par image

// Une vue d'un biome : le sol, ce qui est à plat dessus, ce qui se dresse et ce qui marche, le plus haut d'abord, puis le temps qu'il fait. acteurs : une liste, ou acteurs(ctx, t), ceux de cet instant, { y, dessiner() }.
function vue({ sol, choses = [], acteurs = [], aPlat = () => {}, dessus = () => {} }) {
    const debout = choses.map((c) => ({ yDe: () => c.y, dessiner: (ctx, t) => poserChose(ctx, c, t) }));
    return (ctx, t) => {
        ctx.drawImage(sol, 0, 0);
        aPlat(ctx, t);
        const eux = typeof acteurs === 'function' ? acteurs(ctx, t) : acteurs.map((a) => ({ y: a.yDe(t), dessiner: () => a.dessiner(ctx, t) }));
        for (const { dessiner } of [...debout.map((c) => ({ y: c.yDe(), dessiner: () => c.dessiner(ctx, t) })), ...eux].sort((a, b) => a.y - b.y)) dessiner();
        dessus(ctx, t);
    };
}
const enGrand = (dessiner, duree = TOUR_COMPLET) => ({ largeur: LARGE, hauteur: HAUTE, images: duree / PAS, pas: PAS, dessiner: (ctx, t) => dessiner(ctx, reste(t, duree)) });
// Un tour de case, à l'allure du jeu : une ellipse autour de (x, y).
const tour = (x, y, allureEn, [rx, ry] = [96, 48]) => ronde(Array.from({ length: 8 }, (_, k) => [x + rx * Math.cos((k / 8) * TOUR), y + ry * Math.sin((k / 8) * TOUR)]), allureEn);

// --- le temps qu'il fait ---
// Des nappes de brume, plates comme le reste, qui vont et viennent.
function brume(ctx, t, l, h, teinte, force, graine = 1, combien = 7) {
    ctx.fillStyle = teinte;
    for (let k = 0; k < combien; k++) {
        const [a, b, c, d] = [0, 1, 2, 3].map((n) => hasard(300 + graine, 4 * k + n));
        const x = a * l + 46 * Math.sin((t / TOUR_COMPLET + b) * TOUR);
        const y = ((k + 0.5) / combien) * h + 12 * (c - 0.5);
        const [rx, ry] = [(0.2 + 0.2 * d) * l, 9 + 9 * c];
        ctx.globalAlpha = force;
        for (const [dx, dy, s] of [[0, 0, 1], [rx * 0.45, -ry * 0.7, 0.62], [-rx * 0.4, ry * 0.6, 0.7]]) pastille(ctx, x + dx, y + dy, rx * s, ry * s, teinte);
    }
    ctx.globalAlpha = 1;
}
// Ce qui tombe du ciel : des flocons ou des feuilles, `tours` traversées de l'écran par boucle, une ou deux si rien n'est dit, `lent` ou une de plus sinon ; force(t) : la part de ceux qui tombent, selon l'instant où chacun est parti, pour une averse qui commence et s'arrête, sur `duree` ms.
export function tombe(ctx, t, l, h, teintes, { combien = 60, taille = 2.4, derive = 40, graine = 1, feuille = false, tours: autant, lent = 1, force, duree = TOUR_COMPLET } = {}) {
    for (let k = 0; k < combien; k++) {
        const [a, b, c, d] = [0, 1, 2, 3].map((n) => hasard(400 + graine, 4 * k + n));
        const tours = autant ?? lent + Math.floor(2 * c); // les plus gros, les plus proches, vont plus vite
        const fait = b + (tours * t) / TOUR_COMPLET;
        if (force && force(reste(((Math.floor(fait) - b) * TOUR_COMPLET) / tours, duree)) <= (k + 0.5) / combien) continue;
        const u = reste(fait, 1);
        const x = reste(a * (l + 40) + derive * u + 12 * Math.sin((2 * u + d) * TOUR), l + 40) - 20;
        const y = u * (h + 20) - 10;
        const s = taille * (0.6 + 0.28 * Math.min(2, tours) + 0.3 * d);
        const teinte = teintes[k % teintes.length];
        if (feuille) { const o = Math.abs(Math.cos((3 * u + d) * TOUR)); pastille(ctx, x, y, s * 1.5, 1 + s * 0.8 * o, teinte); } else pastille(ctx, x, y, s, s, teinte);
    }
}
// Le vent chargé de neige : des traits qui filent de biais, et des nappes blanches qui passent. bas : au ras du sol, sans rien qui tombe.
function rafales(ctx, t, l, h, { combien, long, pente, voiles, force = 0.2, graine = 1 }) {
    for (let k = 0; k < voiles; k++) {
        const [a, b, c] = [0, 1, 2].map((n) => hasard(610 + graine, 3 * k + n));
        const u = reste(a + ((1 + (k % 2)) * t) / TOUR_COMPLET, 1);
        const [rx, ry] = [(0.24 + 0.2 * b) * l, 10 + 14 * c];
        const [x, y] = [(1 - u) * (l + 2.6 * rx) - 1.3 * rx, ((k + 0.5) / voiles) * h + 14 * Math.sin((u + b) * TOUR)];
        ctx.globalAlpha = force;
        for (const [dx, dy, s] of [[0, 0, 1], [rx * 0.5, -ry * 0.6, 0.6], [-rx * 0.45, ry * 0.5, 0.7]]) pastille(ctx, x + dx, y + dy, rx * s, ry * s, '#ffffff');
        ctx.globalAlpha = 1;
    }
    for (let k = 0; k < combien; k++) {
        const [a, b, c, d] = [0, 1, 2, 3].map((n) => hasard(620 + graine, 4 * k + n));
        const u = reste(a + (Math.round(3 + 3 * c) * t) / TOUR_COMPLET, 1);
        const tout = l + long + pente * h;
        const [x, y] = [l + long - u * tout, reste(b * (h + 40) + u * tout * pente * 0.4, h + 40) - 20];
        const s = long * (0.5 + 0.5 * d);
        ctx.strokeStyle = d > 0.25 ? '#ffffff' : '#b9cfe4';
        ctx.lineWidth = c > 0.5 ? 2.6 : 1.6;
        ctx.beginPath(); ctx.moveTo(Math.round(x), Math.round(y)); ctx.quadraticCurveTo(x + s / 2, y - s * pente * 0.2 - 4 * (1 - Math.min(1, pente * 2)), Math.round(x + s), Math.round(y - s * pente * 0.4)); ctx.stroke();
    }
}
// Des bandes de lumière en biais, qui respirent : une aurore, ou le soleil entre les branches.
function lueurs(ctx, t, l, h, teinte, force, { combien = 4, large = 50, pente = 0.55, graine = 1 } = {}) {
    ctx.fillStyle = teinte;
    for (let k = 0; k < combien; k++) {
        const [a, b] = [hasard(500 + graine, 2 * k), hasard(500 + graine, 2 * k + 1)];
        const x = ((k + 0.2 + 0.6 * a) / combien) * (l + pente * h) + 16 * Math.sin((t / TOUR_COMPLET + b) * TOUR);
        const demi = large * (0.6 + 0.6 * b) * (0.85 + 0.15 * Math.sin((t / TOUR_COMPLET + a) * TOUR));
        ctx.globalAlpha = force;
        for (const part of [1, 0.55]) { ctx.beginPath(); ctx.moveTo(x - demi * part, 0); ctx.lineTo(x + demi * part, 0); ctx.lineTo(x + demi * part - pente * h, h); ctx.lineTo(x - demi * part - pente * h, h); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
}
// La nuit, sauf autour de lui : trois cercles de plus en plus clairs.
let nuitDe;
function nuit(ctx, l, h, [x, y], { rayon = 120, teinte = '#081018', force = 0.42, autres = [] } = {}) {
    nuitDe ??= toile(LARGE, HAUTE);
    const p = pinceauDe(nuitDe);
    for (const [part, a] of [[1, force], [0.8, force * 0.7], [0.6, force * 0.5]]) {
        p.globalCompositeOperation = 'source-over';
        p.fillStyle = teinte;
        p.clearRect(0, 0, l, h);
        p.fillRect(0, 0, l, h);
        p.globalCompositeOperation = 'destination-out';
        for (const [cx, cy, r] of [[x, y - 26, rayon], ...autres]) pastille(p, cx, cy, r * part, r * part * 0.82, '#000');
        p.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a;
        ctx.drawImage(nuitDe, 0, 0, l, h, 0, 0, l, h);
    }
    ctx.globalAlpha = 1;
}
// Chaque teinte tirée vers une autre : le même élément, sous une autre lumière.
const versLa = (cible, part) => (teinte) => { const [a, b] = [rvb(teinte), rvb(cible)]; return `#${a.map((v, k) => Math.round(v + (b[k] - v) * part).toString(16).padStart(2, '0')).join('')}`; };

// --- le marécage : de 1A, de la terre et quelques flaques, à 1C, de l'eau où l'on a pied et quelques îlots, sans limite entre les deux (D-0230) ---
// Tout y suit une seule carte, l'humidité, qui monte et descend lentement d'un bout à l'autre du monde : elle dit combien d'eau il y a, et donc sa couleur, celle de la mousse, la largeur de la vase et les arbres.
const [VIEILLE, TENDRE] = [TEINTES_DU_SOL.marais, { ...TEINTES_DU_SOL.marais, encre: '#5c7a28', sombre: '#6b9438', moyen: '#77a23e', clair: '#86b04a' }]; // la mousse de 1A, et celle de 1C
const moitie = (a, b) => Object.fromEntries(Object.keys(a).map((nom) => [nom, versLa(b[nom], 0.5)(a[nom])]));
const MOUSSES = [VIEILLE, moitie(VIEILLE, TENDRE), TENDRE];
const EAUX = ['marais', 'entre', 'mangrove'];
const VERTES = { encre: '#1c3a14', sombre: '#3c7a2a', moyen: '#58a038', clair: '#86c452' };
const MONDE = 6144; // px : ses cartes se répètent au bout de cette distance
// maille : la taille d'une zone, px ; eau : la part d'eau, de la zone la plus sèche à la plus mouillée ; bras : l'eau s'étire en bras qui relient les flaques, au lieu de rester en mares.
export const MELANGES = [{ maille: 1000, eau: [0.05, 0.8] }, { maille: 560, eau: [0.05, 0.8] }, { maille: 1000, eau: [0.06, 0.72], bras: true }, { maille: 780, eau: [0.18, 0.86] }];
export function carteDuMarais({ maille, eau: [peu, beaucoup], bras = false }) {
    const plat = 1.3;
    const [grande, moyenne] = [bruit(301, maille, MONDE, MONDE, plat), bruit(302, maille / 2.6, MONDE, MONDE, plat)];
    const [mares, bosses, rive] = [bruit(303, 210, MONDE, MONDE, plat), bruit(304, 88, MONDE, MONDE, plat), bruit(305, 30, MONDE, MONDE)];
    const [cours, detours] = [bruit(306, 330, MONDE, MONDE, plat), bruit(307, 120, MONDE, MONDE, plat)];
    const humide = (x, y) => lisse(0.5 + 1.15 * grande(x, y) + 0.3 * moyenne(x, y)); // de 0, sec, à 1
    const relief = (x, y) => mares(x, y) + 0.42 * bosses(x, y) + 0.07 * rive(x, y); // ses creux se remplissent les premiers
    // jusqu'où l'eau monte pour couvrir telle part du monde : lu une fois sur le relief lui-même
    const tires = Array.from({ length: 6000 }, (_, k) => relief(hasard(311, 2 * k) * MONDE, hasard(311, 2 * k + 1) * MONDE)).sort((a, b) => a - b);
    const niveau = Array.from({ length: 65 }, (_, k) => tires[Math.min(5999, Math.floor((peu + (beaucoup - peu) * (k / 64)) * 6000))]);
    const mouille = (x, y) => {
        const h = humide(x, y);
        const manque = relief(x, y) - niveau[Math.round(64 * h)];
        if (!bras) return manque < 0;
        return manque < 0 || Math.abs(cours(x, y) + 0.3 * detours(x, y) + 0.05 * rive(x, y)) < 0.035 + 0.06 * h;
    };
    return { humide, mouille };
}
// Sans les miettes : une île ou une flaque de moins de `moins` px de surface rejoint ce qui l'entoure.
function sansMiettes(plein, l, h, moins) {
    const vus = new Uint8Array(l * h);
    for (let debut = 0; debut < l * h; debut++) {
        if (vus[debut]) continue;
        const [suite, quoi] = [[debut], plein[debut]];
        let bord = false; // coupée par le bord, on ne sait pas sa taille
        vus[debut] = 1;
        for (let k = 0; k < suite.length; k++) {
            const o = suite[k];
            const [x, y] = [o % l, Math.floor(o / l)];
            if (x === 0 || y === 0 || x === l - 1 || y === h - 1) bord = true;
            for (const v of [x > 0 ? o - 1 : o, x < l - 1 ? o + 1 : o, y > 0 ? o - l : o, y < h - 1 ? o + l : o]) if (!vus[v] && plein[v] === quoi) { vus[v] = 1; suite.push(v); }
        }
        if (!bord && suite.length < moins) for (const o of suite) plein[o] = 1 - quoi;
    }
    return plein;
}
const solsDuMarais = new Map(); // les trois mousses, une fois pour toutes
const mousse = (k) => { if (!solsDuMarais.has(k)) { const teintes = MOUSSES[k]; solsDuMarais.set(k, creerSol('marais', { graine: 5, teintes: k ? { ...teintes, vase: teintes.moyen, seche: teintes.moyen } : teintes })); } return solsDuMarais.get(k); }; // seule la plus sèche a de la vase loin de l'eau
// Le sol, là où large(o) est plus que 0, devient de la vase : un liseré sombre à son bord.
function envaser(sol, l, h, large, teintes) {
    const ctx = pinceauDe(sol);
    const image = ctx.getImageData(0, 0, l, h);
    const memoire = new Uint32Array(image.data.buffer);
    const [encre, vase, seche] = ['encre', 'vase', 'seche'].map((nom) => enMemoire(rvb(teintes[nom])));
    const nappe = bruit(27, 90);
    for (let o = 0; o < memoire.length; o++) { const d = large(o); if (d <= 0) continue; memoire[o] = d < 2 ? encre : nappe(o % l, Math.floor(o / l)) > 0.05 ? seche : vase; }
    ctx.putImageData(image, 0, 0);
}
// Où est la vase, d'après les teintes du sol, avant ses ombres ; jamais dans l'eau.
function vaseDe(sol, eau, teintes) {
    const { data } = pinceauDe(sol).getImageData(0, 0, sol.width, sol.height);
    const memoire = new Uint32Array(data.buffer);
    const siennes = new Set([teintes].flat().flatMap(({ vase, seche }) => [vase, seche]).map((c) => enMemoire(rvb(c))));
    return (x, y) => { const [i, j] = [Math.round(x), Math.round(y)]; const o = j * sol.width + i; return i >= 0 && j >= 0 && i < sol.width && j < sol.height && !eau.creux[o] && siennes.has(memoire[o]) ? 'vase' : null; };
}
// Un bout de ce monde, de l sur h px, à partir de (cx, cy) : son sol, ses arbres posés, son eau, et la même eau en trois teintes, choisies d'après l'humidité.
function boutDeMarais(l, h, [cx, cy], reglages) {
    const { humide, mouille } = carteDuMarais(reglages);
    const [gros, fin] = [bruit(221, 130, MONDE, MONDE), bruit(222, 34, MONDE, MONDE)];
    const ton = (x, y) => { const v = humide(x, y) + 0.22 * gros(x, y) + 0.07 * fin(x, y); return v < 0.36 ? 0 : v < 0.64 ? 1 : 2; }; // en trois fois, par nappes
    const tons = Uint8Array.from({ length: l * h }, (_, o) => ton(o % l + cx, Math.floor(o / l) + cy));
    const sols = MOUSSES.map((_, k) => etaler(mousse(k), cx, cy, l, h));
    const sol = sols[0];
    const image = pinceauDe(sol).getImageData(0, 0, l, h);
    const [vers, ...autres] = [image, ...sols.slice(1).map((s) => pinceauDe(s).getImageData(0, 0, l, h))].map(({ data }) => new Uint32Array(data.buffer));
    for (let o = 0; o < vers.length; o++) if (tons[o]) vers[o] = autres[tons[o] - 1][o];
    pinceauDe(sol).putImageData(image, 0, 0);
    const noyes = sansMiettes(Uint8Array.from({ length: l * h }, (_, o) => (mouille(o % l + cx, Math.floor(o / l) + cy) ? 1 : 0)), l, h, 2400);
    const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => noyes[y * l + x] === 1, fondEn: () => -9 });
    const [ample, court] = [bruit(25, 60, MONDE, MONDE), bruit(26, 18, MONDE, MONDE)];
    envaser(sol, l, h, (o) => { if (eau.creux[o]) return 0; const [x, y] = [o % l + cx, Math.floor(o / l) + cy]; return (24 - 15 * humide(x, y)) * (1 + 0.7 * ample(x, y) + 0.2 * court(x, y)) - eau.loinDeLEau[o]; }, VIEILLE);
    const solEn = vaseDe(sol, eau, VIEILLE);
    // les arbres, sur la terre, loin les uns des autres : morts au sec, verts dans l'eau ; et des joncs au bord
    const choses = [];
    const loinDe = (x, y, d) => choses.every((c) => Math.hypot(c.x + cx - x, (c.y + cy - y) / 0.7) > d);
    const semer = (graine, ecart, marge, quoi) => { for (const [x, y] of semis(graine, MONDE, MONDE, ecart)) {
        const [i, j] = [Math.round(x - cx), Math.round(y - cy)];
        if (i < -60 || j < 0 || i >= l + 60 || j >= h + 120) continue;
        const o = Math.min(h - 1, j) * l + Math.min(l - 1, Math.max(0, i));
        if (noyes[o] || eau.loinDeLEau[o] < marge[0] || eau.loinDeLEau[o] > marge[1] || !loinDe(x, y, 100)) continue;
        choses.push(quoi(i, j, humide(x, y), Math.floor(hasard(graine, Math.round(x)) * 4)));
    } };
    semer(321, 330, [18, 1e9], (x, y, u, k) => chose(u < 0.5 ? decors.arbreMort([1, 7, 1, 7][k], 150 + 10 * k, decors.GRIS, { mousse: decors.LICHEN }) : decors.arbreMort([4, 12, 4, 12][k], 128 + 8 * k, decors.GRIS, { feuilles: VERTES }), x, y));
    semer(322, 240, [5, 15], (x, y, _u, k) => auVent(decors.joncs(1 + (k % 2), 70 + 3 * k), x, y, 5));
    const teinter = (t) => enImage(eauEnTons(eau, t, EAUX, tons));
    return { sol, eau, solEn, choses, tons, teinter };
}
// Vu de haut, cinq fois plus petit : plus de cinq écrans du jeu, et le cadre de l'un d'eux.
const LOIN = 5;
function vusDeHaut() {
    return { ...enQuatre(MELANGES.map((reglages) => {
        const [l, h] = [L * LOIN, H * LOIN];
        const { sol, choses, teinter } = boutDeMarais(l, h, [660, 1360], reglages);
        ombrer(sol, choses);
        const ctx = pinceauDe(sol);
        ctx.drawImage(teinter(0), 0, 0);
        for (const c of choses.toSorted((a, b) => a.y - b.y)) poserChose(ctx, c, 0);
        return (p) => {
            p.imageSmoothingQuality = 'high';
            p.drawImage(sol, 0, 0, L, H);
            const [x, y, cl, ch] = [(L - LARGE / LOIN) / 2, (H - HAUTE / LOIN) / 2, LARGE / LOIN, HAUTE / LOIN].map(Math.round);
            for (const [plus, teinte] of [[1, '#1c1c1c'], [0, '#ffffff']]) { p.strokeStyle = teinte; p.lineWidth = 2; p.strokeRect(x - plus, y - plus, cl + 2 * plus, ch + 2 * plus); }
        };
    }), PAS), pas: 4000 };
}
const SUITE = [0, 1300, 1840]; // ms : le retard de chacun sur Bowser
// À la taille du jeu, la vue sur Bowser, qui fait un tour du marécage, deux Mario derrière lui ; il va deux fois et demie plus vite que dans le jeu, pour que le tour tienne en six secondes.
const [TOUR_DU_MARAIS, VIF] = [TOUR_COMPLET, 2.5];
const PROMENADE = { coin: [780, 1700], monde: [1800, 900], points: [[560, 440], [720, 392], [900, 380], [1090, 392], [1240, 440], [1110, 490], [900, 506], [700, 496]] };
function promenade({ bowser, mario }) {
    const { coin, monde: [l, h], points } = PROMENADE;
    const { sol, eau, solEn, choses: toutes, tons, teinter } = boutDeMarais(l, h, coin, MELANGES[0]);
    const allureEn = (x, y) => (eau.dansLEau(x, y) ? 62 / 75 : REGLES[solEn(x, y)]?.allure ?? 1);
    const trajet = ronde(points, allureEn, { duree: TOUR_DU_MARAIS, vif: VIF });
    const combien = TOUR_DU_MARAIS / PAS;
    const chemin = Array.from({ length: combien }, (_, n) => trajet.ou(n * PAS));
    const choses = toutes.filter((c) => c.phase !== undefined || chemin.every(([x, y]) => Math.hypot(c.x - x, (c.y - y) / 0.6) > 62)); // aucun tronc sur son chemin ; dans le jeu, il le contournerait
    ombrer(sol, choses);
    const masque = masqueDe(l, h, (x, y) => solEn(x, y) === 'vase');
    // le tour d'avant aussi : ce qu'il a laissé se voit encore quand la boucle reprend
    const images = Array.from({ length: 2 * combien }, (_, n) => ({ gens: SUITE.map((retard, k) => {
        const t = n * PAS - retard / VIF;
        const [[x, y], [ax, ay]] = [trajet.ou(t), trajet.ou(t - 40)];
        return { qui: k ? 'mario' : 'bowser', forme: k ? 'mario' : 'bowser', vu: true, x, y, vx: 25 * (x - ax), vy: 25 * (y - ay), cap: trajet.cap(t), marche: VIF * t, sol: eau.dansLEau(x, y) ? null : solEn(x, y) };
    }) }));
    const debout = choses.map((c) => ({ y: c.y, dessiner: (ctx, t) => poserChose(ctx, c, t) }));
    return { largeur: LARGE, hauteur: HAUTE, images: combien, pas: PAS, trajet, tons, dessiner: (ctx, temps) => {
        const t = reste(temps, TOUR_DU_MARAIS);
        const n = combien + Math.round(t / PAS);
        const [bx, by] = trajet.ou(t);
        const [vx, vy] = [Math.round(bx - LARGE / 2), Math.round(by - HAUTE / 2)];
        ctx.save();
        ctx.translate(-vx, -vy);
        ctx.drawImage(sol, 0, 0);
        pasBoueux(ctx, images.slice(0, n + 1), n, masque);
        empreintes(ctx, images, n, masque);
        ctx.drawImage(teinter(t), 0, 0);
        const eux = images[n].gens.map((g, k) => ({ y: g.y, dessiner: () => {
            const qui = k ? mario : bowser;
            const nom = EAUX[tons[Math.round(g.y) * l + Math.round(g.x)]];
            if (eau.dansLEau(g.x, g.y)) { dessinerBowser(ctx, qui, { ou: () => [g.x, g.y], cap: () => g.cap }, VIF * t, { couleurs: nom, mouille: eau.dansLEau, petit: k > 0, enfonce: (x, y) => 5 + 8 * lisse(eau.loin[Math.round(y) * l + Math.round(x)] / 18) }); return; } // l'eau le lave
            const sale = saleDe(images, n, k);
            const pose = sale ? salir(qui, 'marche', g.cap, g.marche, sale, g.forme) : qui;
            if (g.sol) dessinerEnfonce(ctx, pose, g.forme, g); else dessinerUn(ctx, pose, g.forme, g);
        } }));
        dessinerRonds(ctx, trajet, t, eau.dansLEau, [COULEURS.entre.blanc, COULEURS.entre.pale]);
        for (const { dessiner } of [...debout, ...eux].sort((a, b) => a.y - b.y)) dessiner(ctx, t);
        ctx.restore();
    } };
}

// --- la neige, 4A : tantôt il neige, tantôt non, et de plusieurs façons ---
const LACS = [[[352, 158, 82], [420, 176, 58], [286, 182, 48]], 61, { plat: 0.6, bosses: 9 }];
const GRISE = { trait: '#c4d4e4', ombre: '#d8e4ee', moyen: '#e2ecf4', clair: '#ecf4fa' }; // sous un ciel couvert, comme en 4D : les flocons s'y voient
const FROIDE = { trait: '#a9bed4', ombre: '#c0d2e2', moyen: '#cbdae8', clair: '#d6e3ee' }; // dans le vent
// vie : le temps que ses traces restent, ms ; plus il neige, plus vite elles se comblent.
function neige(qui, { teintes, vie, dessus }) {
    const sol = etaler(creerSol('neige', { graine: 3, teintes }), 40, 60, L, H);
    const lac = gelerDans(L, H, ronds(...LACS), 64);
    const trajet = tour(206, 178, () => 1, [100, 44]);
    const solEn = (x, y) => (lac.dedans(x, y) ? 'glace' : null);
    const choses = [[52, 116, 1], [124, 82, 2], [452, 92, 5]].map(([x, y, g]) => chose(decors.sapin(g, 118), x, y));
    ombrer(sol, choses, ombreBleue);
    return vue({ sol, choses, dessus, acteurs: cortege(qui, trajet, { solEn }), aPlat: (ctx, t) => { ctx.drawImage(lac.glace, 0, 0); dessinerTraces(ctx, trajet, t, [teintes.trait, '#ffffff'], (x, y) => !solEn(x, y), vie); } });
}
const BLANCS = ['#ffffff', '#ffffff', '#c8daec'];
// À l'écran du jeu : il ne neige pas, puis la neige vient, épaissit, et s'arrête ; le ciel se couvre avec elle.
export const averse = (t) => { const u = reste(t / (2 * TOUR_COMPLET), 1); return u < 0.2 ? 0 : u < 0.42 ? (u - 0.2) / 0.22 : u < 0.6 ? 1 : u < 0.78 ? 1 - (u - 0.6) / 0.18 : 0; };
function neigeParfois(qui) {
    const sol = etaler(creerSol('neige', { graine: 3 }), 40, 60);
    const lac = gelerDans(LARGE, HAUTE, ronds([[610, 330, 190], [780, 370, 150], [470, 390, 110]], 61, { plat: 0.66, bosses: 14 }), 64);
    const trajet = ronde([[330, 330], [430, 300], [540, 330], [560, 400], [455, 440], [345, 412]]);
    const solEn = (x, y) => (lac.dedans(x, y) ? 'glace' : null);
    const choses = [[84, 200, 165, 1], [196, 150, 145, 2], [930, 196, 170, 5], [120, 590, 165, 9], [880, 590, 150, 4]].map(([x, y, haut, g]) => chose(decors.sapin(g, haut), x, y));
    ombrer(sol, choses, ombreBleue);
    return enGrand(vue({ sol, choses, acteurs: cortege(qui, trajet, { solEn }), aPlat: (ctx, t) => { ctx.drawImage(lac.glace, 0, 0); dessinerTraces(ctx, trajet, t, [TEINTES_DU_SOL.neige.trait, '#ffffff'], (x, y) => !solEn(x, y), 4300 - 2200 * averse(t)); }, dessus: (ctx, t) => {
        const couvert = Math.round(6 * averse(t + 500)) / 6;
        if (couvert) { ctx.globalAlpha = 0.17 * couvert; ctx.fillStyle = '#6f8cac'; ctx.fillRect(0, 0, LARGE, HAUTE); ctx.globalAlpha = 1; }
        tombe(ctx, t, LARGE, HAUTE, BLANCS, { combien: 420, taille: 2.6, lent: 2, force: averse, duree: 2 * TOUR_COMPLET });
    } }), 2 * TOUR_COMPLET);
}

// --- la forêt ---
const FEUILLAGES = {
    rouge: { encre: '#3c0e10', sombre: '#9c2a1c', moyen: '#cc4426', clair: '#ec7436' },
    orange: decors.ROUX, or: decors.DORE,
    tendre: { encre: '#14381c', sombre: '#3c7c34', moyen: '#58a044', clair: '#8cc85c' },
};
const RUISSEAU = [[352, -160], [346, -40], [372, 60], [350, 140], [396, 220], [390, 320], [400, 420]];
function foret(qui, { solDe, couleurs = 'foret', feuilles = [undefined, undefined, undefined], bois = (v) => v, auSol = () => {}, dessus = () => {} }) {
    const sol = etaler(solDe(), 100, 40, L, H);
    const eau = creerRiviere({ largeur: L, hauteur: H, cours: courbe(RUISSEAU), demi: 27, graine: 12 });
    const trajet = tour(190, 198);
    const choses = [[1, 150, 66, 132], [5, 142, 262, 104], [3, 146, 458, 196]].map(([g, haut, x, y], k) => chose(bois(decors.grandArbre(g, haut, feuilles[k])), x, y));
    ombrer(sol, choses);
    return vue({ sol, choses, acteurs: cortege(qui, trajet), aPlat: (ctx, t) => { auSol(ctx, t); ctx.drawImage(enImage(eauDe(eau, t, couleurs)), 0, 0); }, dessus: (ctx, t) => dessus(ctx, t, trajet) });
}

// 6E : des feuillages au-dessus de tout, plus hauts que l'écran ; ils s'effacent là où quelqu'un passe dessous.
function canopee(qui) {
    const eux = [[1, 190, 96, 60], [2, 220, 330, 40], [3, 200, 470, 176], [4, 210, 250, 232], [5, 170, 30, 220]].map(([g, large, x, y]) => ({ vue: decors.feuillage(g, large), x, y, r: large / 2 }));
    const sol = etaler(creerSol('foret', { graine: 4 }), 100, 40, L, H);
    const eau = creerRiviere({ largeur: L, hauteur: H, cours: courbe(RUISSEAU), demi: 27, graine: 12 });
    const trajet = tour(190, 178);
    // leur ombre au sol a leur forme
    const masque = toile(L, H);
    for (const { vue: v, x, y } of eux) poserTampon(pinceauDe(masque), v, x + 16, y + 42);
    const { data } = pinceauDe(masque).getImageData(0, 0, L, H);
    changerSous(sol, Uint8Array.from({ length: L * H }, (_, o) => (data[4 * o + 3] ? 1 : 0)), OMBRE);
    const dessous = (t, { x, y, r }) => Math.min(...SUITE.map((retard) => { const [px, py] = trajet.ou(t - retard); return Math.hypot(px - x, (py - 24 - y) / 0.8) / r; }));
    return vue({ sol, acteurs: cortege(qui, trajet), aPlat: (ctx, t) => ctx.drawImage(enImage(eauDe(eau, t, 'foret')), 0, 0), dessus: (ctx, t) => {
        for (const f of eux) { ctx.globalAlpha = Math.round(8 * (0.22 + 0.78 * lisse((dessous(t, f) - 0.95) / 0.5))) / 8; poserTampon(ctx, f.vue, f.x, f.y + 5 * Math.sin((t / TOUR_COMPLET + f.x / 90) * TOUR) * 0.4); }
        ctx.globalAlpha = 1;
    } });
}
// 6F : l'ombre des feuillages, au sol, percée de taches de soleil qui bougent.
function sousBois(qui) {
    const [gros, fin, bouge] = [bruit(241, 64, 4096, 4096, 1.3), bruit(242, 30, 4096, 4096, 1.3), bruit(243, 120)];
    const ombres = new Map();
    const ombreA = (t) => {
        const cle = Math.round(t / PAS);
        if (!ombres.has(cle)) {
            const canvas = toile(L, H);
            const p = pinceauDe(canvas);
            const image = p.createImageData(L, H);
            const a = (t / TOUR_COMPLET) * TOUR;
            for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < L; x++, o += 4) {
                const v = gros(x + 9 * Math.cos(a), y + 6 * Math.sin(a)) + 0.55 * fin(x - 7 * Math.cos(a + 1), y + 5 * Math.sin(a + 1)) + 0.3 * bouge(x, y);
                if (v < 0.24) image.data.set([6, 34, 36, v < 0.17 ? 96 : 52], o);
            }
            p.putImageData(image, 0, 0);
            ombres.set(cle, canvas);
        }
        return ombres.get(cle);
    };
    return foret(qui, { couleurs: 'fee', feuilles: Array(3).fill(FEUILLAGES.tendre), solDe: () => creerSol('foret', { graine: 4, teintes: { fond: '#4b8c48', sombre: '#549950', moyen: '#5ea558', clair: '#74b866', roux: '#e8d890' } }), dessus: (ctx, t) => ctx.drawImage(ombreA(t), 0, 0) });
}
// 6G : l'automne, et des feuilles mortes par terre, qui se soulèvent quand on passe.
const AUTOMNE = { couleurs: 'rousse', feuilles: [FEUILLAGES.orange, FEUILLAGES.rouge, FEUILLAGES.or], sol: { fond: '#8f6a34', sombre: '#9a753c', moyen: '#a58045', clair: '#b48e50', roux: '#c4552a' } };
function feuillesMortes(qui) {
    const trajet = tour(190, 198); // celui de `foret`
    const de = tirages(251);
    const tas = Array.from({ length: 8 }, () => [de(20, L - 20), de(40, H - 10), de(26, 42)]);
    for (const a of [0.4, 1.9, 3.3, 4.8]) tas.push([190 + 92 * Math.cos(a), 198 + 46 * Math.sin(a), 34]); // sur son chemin
    const feuilles = tas.flatMap(([x, y, r]) => Array.from({ length: Math.round(r) }, () => { const [a, d] = [de(0, TOUR), Math.sqrt(de()) * r]; return { x: x + d * Math.cos(a), y: y + 0.5 * d * Math.sin(a), s: de(3, 4.6), a: de(0, TOUR), haut: de(16, 46), cote: de(-26, 26), attend: de(0, 160), teinte: ['#c4552a', '#e08a30', '#e8b840', '#a8431a'][Math.floor(de(0, 4))] }; }));
    // quand quelqu'un l'a soulevée pour la dernière fois, ms
    for (const f of feuilles) f.quand = SUITE.flatMap((retard, k) => { const pres = Array.from({ length: TOUR_COMPLET / PAS }, (_, n) => { const [x, y] = trajet.ou(n * PAS - retard); return Math.hypot(f.x - x, (f.y - y) / 0.55) < (k ? 15 : 27); }); return pres.flatMap((la, n) => (la && !pres.at(n - 1) ? [n * PAS + f.attend] : [])); });
    const VOL = 1150;
    const poser = (ctx, t, enLAir) => { for (const f of feuilles) {
        const age = Math.min(...f.quand.map((q) => reste(t - q, TOUR_COMPLET)));
        const u = age < VOL ? age / VOL : 0;
        if (enLAir !== u > 0) continue;
        const plat = u ? Math.abs(Math.cos(f.a + 9 * u)) : 1;
        const [x, y] = [f.x + f.cote * Math.sin(Math.PI * u), f.y - 4 * f.haut * u * (1 - u) ** 1.3];
        if (u) pastille(ctx, x, f.y, 3, 1, '#7a5a2c');
        pastille(ctx, x, y, f.s * (0.7 + 0.3 * Math.abs(Math.cos(f.a))), Math.max(1, f.s * 0.62 * plat), f.teinte);
    } };
    return foret(qui, { ...AUTOMNE, solDe: () => creerSol('foret', { graine: 4, teintes: AUTOMNE.sol, tons: ['#c4552a', '#e08a30', '#e8b840'], feuilles: 190 }), auSol: (ctx, t) => poser(ctx, t, false), dessus: (ctx, t) => { poser(ctx, t, true); tombe(ctx, t, L, H, ['#e08a30', '#c4552a', '#f0c048'], { combien: 9, taille: 2.6, derive: 60, graine: 2, feuille: true }); } });
}
// 6H : la nuit, et des lucioles, dont chacune éclaire autour d'elle.
function lucioles(qui) {
    const elles = Array.from({ length: 15 }, (_, k) => { const [a, b, c, d, e] = [0, 1, 2, 3, 4].map((n) => hasard(260, 5 * k + n)); return (t) => { const u = (t / TOUR_COMPLET) * TOUR; return { x: a * L + 26 * Math.sin(u + c * TOUR) + 9 * Math.sin(3 * u + d * TOUR), y: 24 + b * (H - 40) + 13 * Math.cos((e < 0.5 ? 1 : 2) * u + d * TOUR), vif: 0.5 + 0.5 * Math.sin(2 * u + e * TOUR) }; }; });
    return foret(qui, { solDe: () => creerSol('foret', { graine: 4 }), dessus: (ctx, t, trajet) => {
        const la = elles.map((f) => f(t));
        nuit(ctx, L, H, trajet.ou(t), { force: 0.36, rayon: 112, autres: la.filter(({ vif }) => vif > 0.12).map(({ x, y, vif }) => [x, y, 16 + 20 * Math.round(3 * vif) / 3]) });
        for (const { x, y, vif } of la) { if (vif < 0.12) continue; ctx.globalAlpha = 0.35; pastille(ctx, x, y, 6, 6, '#e8f07a'); ctx.globalAlpha = 1; pastille(ctx, x, y, vif > 0.6 ? 2.4 : 1.6, vif > 0.6 ? 2.4 : 1.6, '#fdffc0'); }
    } });
}

// --- la lande hantée, telle qu'il l'a vue ---
const PALE = { encre: '#1c2428', sombre: '#5a666a', moyen: '#849296', clair: '#b4c0c0' };
// La lande hantée : une herbe grise, des tombes, des arbres morts, et la brume qui passe.
export const LANDE = { encre: '#38405e', vase: '#5c5668', seche: '#665f70', sombre: '#4c5676', moyen: '#556080', clair: '#606c8c' };
function lande(qui, fantomes) {
    const sol = etaler(creerSol('marais', { graine: 9, teintes: LANDE }), 260, 420);
    const choses = [chose(decors.arbreMort(1, 176, PALE), 170, 226), chose(decors.arbreMort(7, 150, PALE), 880, 540),
        ...[[1, 76, 0, 520, 180], [2, 70, 1, 640, 214], [3, 80, 0, 764, 178], [4, 72, 0, 560, 330], [5, 78, 1, 704, 356], [6, 72, 0, 846, 322], [7, 74, 0, 330, 560]].map(([g, haut, forme, x, y]) => chose(decors.tombe(g, haut, forme), x, y))];
    ombrer(sol, choses, ombreBleue);
    const trajet = ronde([[200, 372], [300, 332], [420, 366], [424, 424], [304, 452], [200, 424]]);
    return enGrand(vue({ sol, choses, acteurs: [...cortege(qui, trajet), flotter(fantomes)], dessus: (ctx, t) => brume(ctx, t, LARGE, HAUTE, '#aab6d2', 0.13, 4, 11) }));
}
// Le fantôme du jeu, qui flotte entre les tombes.
const flotter = (fantomes) => {
    const ou = ronde([[600, 270], [700, 250], [800, 262], [810, 292], [700, 300], [600, 296]]).ou;
    return { yDe: (t) => ou(t)[1], dessiner: (ctx, t) => {
        const [[x, y], [ax]] = [ou(t), ou(t - 60)];
        const image = fantomes[x >= ax ? 'd' : 'g'][Math.floor(t / 110) % 4];
        const [l, h] = [Math.round(image.width * 46 / image.height), 46];
        ctx.globalAlpha = 0.3; pastille(ctx, x, y, 14, 4, '#10142a'); ctx.globalAlpha = 1;
        ctx.drawImage(image, Math.round(x - l / 2), Math.round(y - h - 8 - 4 * Math.sin((4 * t / TOUR_COMPLET) * TOUR)), l, h);
    } };
};

const SCENES = {
    vusDeHaut,
    promenade,
    neiges: (qui) => enQuatre([
        neige(qui, { teintes: GRISE, vie: 4300, dessus: (ctx, t) => tombe(ctx, t, L, H, BLANCS, { combien: 74, taille: 3.9, tours: 1, derive: 36 }) }),
        neige(qui, { teintes: GRISE, vie: 2600, dessus: (ctx, t) => tombe(ctx, t, L, H, BLANCS, { combien: 230, taille: 2.3 }) }),
        neige(qui, { teintes: FROIDE, vie: 1500, dessus: (ctx, t) => rafales(ctx, t, L, H, { combien: 190, long: 34, pente: 0.9, voiles: 7, force: 0.24 }) }),
        neige(qui, { teintes: FROIDE, vie: 1900, dessus: (ctx, t) => rafales(ctx, t, L, H, { combien: 34, long: 90, pente: 0.04, voiles: 9, force: 0.3, graine: 5 }) }),
    ]),
    neigeParfois,
    aspectsForet: (qui) => enQuatre([
        foret(qui, { solDe: () => creerSol('foret', { graine: 4 }) }),
        foret(qui, { couleurs: 'rousse', feuilles: [FEUILLAGES.orange, FEUILLAGES.rouge, FEUILLAGES.or], solDe: () => creerSol('foret', { graine: 4, teintes: { fond: '#8f6a34', sombre: '#9a753c', moyen: '#a58045', clair: '#b48e50', roux: '#c4552a' }, tons: ['#c4552a', '#e08a30', '#e8b840'], feuilles: 62 }), dessus: (ctx, t) => tombe(ctx, t, L, H, ['#e08a30', '#c4552a', '#f0c048'], { combien: 14, taille: 2.6, derive: 60, graine: 2, feuille: true }) }),
        foret(qui, { couleurs: 'fee', feuilles: Array(3).fill(FEUILLAGES.tendre), solDe: () => creerSol('foret', { graine: 4, teintes: { fond: '#3f7c44', sombre: '#478a4a', moyen: '#519652', clair: '#66aa60', roux: '#e8d890' } }), dessus: (ctx, t) => lueurs(ctx, t, L, H, '#fff4b0', 0.14, { combien: 4, large: 34, pente: 0.6, graine: 3 }) }),
        foret(qui, { solDe: () => creerSol('foret', { graine: 4 }), dessus: (ctx, t, trajet) => nuit(ctx, L, H, trajet.ou(t)) }),
    ]),
    ambiances: (qui) => enQuatre([canopee(qui), sousBois(qui), feuillesMortes(qui), lucioles(qui)]),
    lande: (qui) => lande(qui, qui.fantomes),
};
export const NOMS_DES_SCENES = Object.keys(SCENES);
export const preparer = async (nom) => SCENES[nom](await chargerLieux());
