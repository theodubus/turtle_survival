// Les aspects proposés pour les biomes (T-0135), une case par variante, ou à l'écran du jeu : des mélanges des deux marécages que l'humain aime, 1A et 1C ; des neiges ; des forêts ; et la lande. Ce qu'un geste y fait est dans effets.js.
// Tout sort des mêmes outils que scenes.js : une variante n'est qu'un jeu de teintes, une autre eau, un autre élément, ou un temps qu'il fait.
import { OMBRE, TOUR, bruit, changerSous, enMemoire, lisse, pastille, pinceauDe, poserTampon, reste, rvb, tirages, toile } from './dessin.js';
import * as decors from './decors.js';
import { COULEURS, TOUR_COMPLET, choisir, eauDe, eauMelee, enImage, etendue } from './eaux.js';
import { CASE, ECRAN, auVent, chargerLieux, chose, cortege, courbe, dessinerRonds, dessinerTraces, enQuatre, etaler, gelerDans, ombreBleue, ombrer, poserChose, ronde, ronds } from './scenes.js';
import { bulles, eclaboussures, masqueDe, pasBoueux, saleDe, salir, sillon } from './boue.js';
import { REGLES, dessinerEnfonce, dessinerUn } from './regles.js';
import { TEINTES_DU_SOL, creerSol } from './sols.js';
import { TEINTES, creerRiviere } from '../eau/eau.js';
import * as nage from '../eau/scenes.js';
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
function tombe(ctx, t, l, h, teintes, { combien = 60, taille = 2.4, derive = 40, graine = 1, feuille = false, tours: autant, lent = 1, force, duree = TOUR_COMPLET } = {}) {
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

// --- le marécage : 1A, une mousse, de la vase et un étang ; 1C, de l'eau partout, où l'on a pied, et des îlots ; et ce qu'on fait des deux ---
const [VIEILLE, TENDRE] = [TEINTES_DU_SOL.marais, { ...TEINTES_DU_SOL.marais, encre: '#5c7a28', sombre: '#6b9438', moyen: '#77a23e', clair: '#86b04a' }]; // la mousse de 1A, et celle de 1C
const moitie = (a, b) => Object.fromEntries(Object.keys(a).map((nom) => [nom, versLa(b[nom], 0.5)(a[nom])]));
const ENTRE = { ...moitie(VIEILLE, TENDRE), vase: VIEILLE.vase, seche: VIEILLE.seche };
const VERTES = { encre: '#1c3a14', sombre: '#3c7a2a', moyen: '#58a038', clair: '#86c452' };
const mort = (g, haut, x, y) => chose(decors.arbreMort(g, haut, decors.GRIS, { mousse: decors.LICHEN }), x, y); // celui de 1A
const vert = (g, haut, x, y) => chose(decors.arbreMort(g, haut, decors.GRIS, { feuilles: VERTES }), x, y); // celui de 1C
// Le sol, là où dans(o) le dit, devient de la vase : un liseré sombre à son bord.
function envaser(sol, l, h, large, teintes) {
    const ctx = pinceauDe(sol);
    const image = ctx.getImageData(0, 0, l, h);
    const memoire = new Uint32Array(image.data.buffer);
    const [encre, vase, seche] = ['encre', 'vase', 'seche'].map((nom) => enMemoire(rvb(teintes[nom])));
    const nappe = bruit(27, 90);
    for (let o = 0; o < memoire.length; o++) { const d = large(o); if (d <= 0) continue; memoire[o] = d < 2 ? encre : nappe(o % l, Math.floor(o / l)) > 0.05 ? seche : vase; }
    ctx.putImageData(image, 0, 0);
}
const seuilDeVase = (eau, l, combien, graine = 25) => { const [gros, fin] = [bruit(graine, 60), bruit(graine + 1, 18)]; return (o) => { const [x, y] = [o % l, Math.floor(o / l)]; return eau.creux[o] ? 0 : combien(x, y) * (1 + 0.7 * gros(x, y) + 0.2 * fin(x, y)) - eau.loinDeLEau[o]; }; };
// Où est la vase, d'après les teintes du sol, avant ses ombres ; jamais dans l'eau.
function vaseDe(sol, eau, teintes) {
    const { data } = pinceauDe(sol).getImageData(0, 0, sol.width, sol.height);
    const memoire = new Uint32Array(data.buffer);
    const siennes = new Set([teintes].flat().flatMap(({ vase, seche }) => [vase, seche]).map((c) => enMemoire(rvb(c))));
    return (x, y) => { const [i, j] = [Math.round(x), Math.round(y)]; const o = j * sol.width + i; return i >= 0 && j >= 0 && i < sol.width && j < sol.height && !eau.creux[o] && siennes.has(memoire[o]) ? 'vase' : null; };
}
const SUITE = [0, 1300, 1840]; // ms : le retard de chacun sur Bowser
// Bowser et deux Mario sur une ronde, qui passent de la mousse à la vase et à l'eau : tout ce que chacune laisse voir (boue.js, eaux.js). eauA(t) : l'eau de cet instant, si elle change.
function dansLeMarais({ bowser, mario }, trajet, { solEn, eau, couleurs, eauA = () => eau, tours = 1, quand = (t) => t }) {
    const combien = (tours * TOUR_COMPLET) / PAS;
    const [l, h] = [eau.largeur, eau.hauteur];
    const masque = masqueDe(l, h, (x, y) => solEn(x, y) === 'vase');
    const noye = (x, y, t) => eauA(t).dansLEau(x, y);
    // le tour d'avant aussi : ce qu'il a laissé se voit encore quand la boucle reprend
    const images = Array.from({ length: 2 * combien }, (_, n) => ({ gens: SUITE.map((retard, k) => {
        const t = n * PAS - retard;
        const [[x, y], [ax, ay]] = [trajet.ou(t), trajet.ou(t - 40)];
        return { qui: k ? 'mario' : 'bowser', forme: k ? 'mario' : 'bowser', vu: true, x, y, vx: 25 * (x - ax), vy: 25 * (y - ay), cap: trajet.cap(t), marche: t, sol: noye(x, y, n * PAS) ? null : solEn(x, y) };
    }) }));
    const a = (t) => combien + Math.round(t / PAS);
    const { blanc, pale } = COULEURS[couleurs];
    return {
        aPlat: (ctx, t) => {
            const [n, sousLEau] = [a(t), (x, y) => noye(x, y, t)];
            pasBoueux(ctx, images.slice(0, n + 1), n, masque); sillon(ctx, images, n, masque); bulles(ctx, images, n, masque); eclaboussures(ctx, images, n).taches();
            ctx.drawImage(enImage(eauDe(eauA(t), quand(t), couleurs)), 0, 0);
            dessinerRonds(ctx, trajet, reste(t, TOUR_COMPLET), sousLEau, [blanc, pale]);
        },
        acteurs: (ctx, t) => {
            const n = a(t);
            const ici = eauA(t);
            return [...eclaboussures(ctx, images, n).mottes, ...images[n].gens.map((g, k) => ({ y: g.y, dessiner: () => {
                const qui = k ? mario : bowser;
                if (ici.dansLEau(g.x, g.y)) { cortege({ bowser, mario }, trajet, { couleurs, mouille: ici.dansLEau, enfonce: (x, y) => 5 + 8 * lisse(ici.loin[y * l + x] / 18) })[k].dessiner(ctx, reste(t, TOUR_COMPLET)); return; } // l'eau le lave
                const sale = saleDe(images, n, k);
                const pose = sale ? salir(qui, 'marche', g.cap, g.marche, sale, g.forme) : qui;
                if (g.sol) dessinerEnfonce(ctx, pose, g.forme, 'vase', g); else dessinerUn(ctx, pose, g.forme, g);
            } }))];
        },
    };
}
const allureDans = (solEn, dansLEau) => (x, y) => (dansLEau(x, y) ? 62 / 75 : REGLES[solEn(x, y)]?.allure ?? 1);

// 1E : la mousse, la vase et l'eau partout mêlées ; des bras d'eau verte serpentent entre des îles de mousse, bordées de vase.
function entreDeux(qui, l, h, { graine, coin: [cx, cy], large = 0.1, trajet: points, choses: lesChoses }) {
    const sol = etaler(creerSol('marais', { graine: 5, teintes: { ...ENTRE, vase: ENTRE.moyen, seche: ENTRE.sombre, encre: ENTRE.sombre } }), 180, 90, l, h);
    const [bras, mare, fin] = [bruit(graine, 340, 4096, 4096, 1.35), bruit(graine + 1, 300, 4096, 4096, 1.4), bruit(graine + 2, 30)];
    const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => { const [u, v] = [x + cx, y + cy]; return Math.abs(bras(u, v)) + 0.03 * fin(u, v) < large + 0.24 * Math.max(0, mare(u, v)); }, fondEn: () => -9 });
    envaser(sol, l, h, seuilDeVase(eau, l, () => 21), ENTRE);
    const solEn = vaseDe(sol, eau, ENTRE);
    const trajet = ronde(points, allureDans(solEn, eau.dansLEau));
    const choses = lesChoses();
    ombrer(sol, choses);
    return vue({ sol, choses, ...dansLeMarais(qui, trajet, { solEn, eau, couleurs: 'entre' }) });
}
// 1F : on entre par 1A, et l'on s'enfonce dans 1C ; ou(x, y), de 0 à 1 : dans quelle part on est.
function lisiere(qui, l, h, { ou, iles, etang, trajet: points, choses: lesChoses, coin = [180, 90] }) {
    const [sol, tendre] = [VIEILLE, { ...TENDRE, vase: TENDRE.moyen, seche: TENDRE.moyen }].map((teintes) => etaler(creerSol('marais', { graine: 5, teintes }), ...coin, l, h));
    const [gros, fin] = [bruit(221, 130), bruit(222, 34)];
    const part = (x, y) => ou(x, y) + 0.13 * gros(x, y) + 0.04 * fin(x, y);
    const [ile, mare] = [ronds(iles, 33, { plat: 0.62, bosses: 12 }), ronds(etang, 31)];
    const dessous = pinceauDe(tendre).getImageData(0, 0, l, h);
    const vieux = pinceauDe(sol);
    const image = vieux.getImageData(0, 0, l, h);
    const [de, vers] = [image, dessous].map(({ data }) => new Uint32Array(data.buffer));
    for (let o = 0; o < de.length; o++) if (part(o % l, Math.floor(o / l)) > 0.44) de[o] = vers[o];
    vieux.putImageData(image, 0, 0);
    const eau = etendue({ largeur: l, hauteur: h, creux: (x, y) => (part(x, y) > 0.52 && ile(x, y) > 0) || mare(x, y) < 0, fondEn: () => -9 });
    envaser(sol, l, h, seuilDeVase(eau, l, (x, y) => 24 * (1 - 0.7 * lisse((part(x, y) - 0.5) / 0.4))), VIEILLE);
    const solEn = vaseDe(sol, eau, VIEILLE);
    const trajet = ronde(points, allureDans(solEn, eau.dansLEau));
    const choses = lesChoses();
    ombrer(sol, choses);
    const [melee, claire] = [0.4, 0.56].map((debut) => choisir(l, h, 223, (x, y) => 1.4 * lisse((ou(x, y) - debut) / 0.3), [110, 40])); // l'eau s'éclaircit en deux fois
    const marais = dansLeMarais(qui, trajet, { solEn, eau, couleurs: 'mangrove' });
    return vue({ sol, choses, ...marais, aPlat: (ctx, t) => { marais.aPlat(ctx, t); ctx.drawImage(enImage(eauMelee(eauMelee(eauDe(eau, t, 'marais'), eauDe(eau, t, 'entre'), melee), eauDe(eau, t, 'mangrove'), claire)), 0, 0); dessinerRonds(ctx, trajet, t, eau.dansLEau, [COULEURS.mangrove.blanc, COULEURS.mangrove.pale]); } });
}
// 1G : la crue. Le même endroit, tantôt 1A, tantôt 1C : l'eau monte jusqu'aux îlots, puis se retire. Un tour dure deux boucles.
const CRUE = 2 * TOUR_COMPLET;
const uneSurDeux = (t) => 2 * PAS * Math.floor(t / (2 * PAS)); // deux fois plus long, l'aperçu pèserait trop : la surface de l'eau y change une image sur deux
export const niveau = (t) => { const u = reste(t / CRUE, 1); return u < 0.22 ? 0 : u < 0.44 ? lisse((u - 0.22) / 0.22) : u < 0.72 ? 1 : u < 0.94 ? 1 - lisse((u - 0.72) / 0.22) : 0; };
function crue(qui) {
    const sol = etaler(creerSol('marais', { graine: 5, teintes: ENTRE }), 372, 250, L, H);
    const ile = ronds([[62, 84, 62], [20, 126, 44], [446, 40, 54], [476, 214, 60], [404, 256, 36], [244, 268, 30], [236, 14, 34]], 33, { plat: 0.62, bosses: 12 });
    const eaux = new Map();
    const eauA = (t) => { const s = Math.round(88 - 86 * niveau(t)); if (!eaux.has(s)) eaux.set(s, etendue({ largeur: L, hauteur: H, creux: (x, y) => ile(x, y) > s, fondEn: () => -9 })); return eaux.get(s); };
    const eau = eauA(0);
    envaser(sol, L, H, seuilDeVase(eau, L, () => 17), ENTRE);
    const solEn = vaseDe(sol, { ...eau, creux: new Uint8Array(L * H) }, ENTRE);
    const trajet = tour(214, 160, undefined, [100, 46]);
    const choses = [mort(1, 112, 62, 92), vert(12, 96, 448, 56), auVent(decors.joncs(2, 62), 462, 226, 4)];
    ombrer(sol, choses);
    return vue({ sol, choses, ...dansLeMarais(qui, trajet, { solEn, eau, eauA, couleurs: 'entre', tours: 2, quand: uneSurDeux }) });
}
// 1H : la mangrove, et un chenal profond qui la traverse : on y a pied au bord, on nage au milieu. L'eau, vue à travers lui, prend le vert de la mangrove le temps de le dessiner.
function enVert(faire) {
    const change = { ...COULEURS.mangrove, sous: COULEURS.mangrove.mi };
    const avant = Object.keys(change).map((nom) => [nom, [...TEINTES[nom]]]);
    for (const [nom, teinte] of Object.entries(change)) TEINTES[nom].splice(0, 3, ...rvb(teinte));
    try { faire(); } finally { for (const [nom, teinte] of avant) TEINTES[nom].splice(0, 3, ...teinte); }
}
function chenal(qui) {
    const sol = etaler(creerSol('marais', { graine: 5, teintes: { ...TENDRE, vase: TENDRE.moyen, seche: TENDRE.moyen } }), 200, 300, L, H);
    const ile = ronds([[52, 66, 58], [12, 104, 40], [452, 52, 60], [482, 226, 56], [408, 262, 32], [66, 264, 46], [120, 250, 24]], 33, { plat: 0.62, bosses: 12 });
    const onde = bruit(35, 60);
    const milieu = (x, y) => Math.abs(x - 252 - 0.24 * (y - 135) + 10 * onde(x, y));
    const forme = etendue({ largeur: L, hauteur: H, creux: (x, y) => ile(x, y) > 0, fondEn: (o, d) => Math.min(d - 14, 84 - milieu(o % L, Math.floor(o / L))) });
    const au = (x, y) => { const [i, j] = [Math.round(x), Math.round(y)]; return i >= 0 && j >= 0 && i < L && j < H ? j * L + i : -1; };
    // hors de la case, l'eau continue, et l'on y a pied
    const eau = { ...forme, dansLeCreux: (x, y) => { const o = au(x, y); return o < 0 || forme.creux[o] > 0; }, dansLEau: (x, y) => { const o = au(x, y); return o >= 0 && forme.loin[o] > 0; }, enProfond: (x, y) => { const o = au(x, y); return o >= 0 && forme.fonds[o] > 0; }, aLaRive: (x, y) => { const o = au(x, y); return o < 0 ? 40 : forme.loin[o]; } };
    const passer = (nageur, hauteurs, fin) => nage.laBonne(hauteurs.flatMap((y) => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [y, n * nageur.brasse])), ([y, n]) => nage.traversee(nageur, eau, { depart: [-60, y], caps: 'd', tours: n, puis: [['d', (x) => x > fin]] }));
    const { bowser, mario } = nage.NAGEURS;
    const eux = [[bowser, 156, 0], [mario, 128, 1500], [mario, 178, 2300]].map(([nageur, y, depuis]) => ({ passage: passer(nageur, Array.from({ length: 41 }, (_, k) => y - 20 + k), 640), depuis }));
    const choses = [vert(4, 108, 48, 78), vert(12, 100, 456, 68), auVent(decors.joncs(2, 62), 468, 238, 4)];
    ombrer(sol, choses);
    return vue({ sol, choses, aPlat: (ctx, t) => ctx.drawImage(enImage(eauDe(eau, uneSurDeux(t), 'mangrove')), 0, 0), acteurs: (ctx, t) => eux.map(({ passage, depuis }, k) => ({ y: nage.ouEst(passage, t - depuis).ici[1], dessiner: () => enVert(() => nage.dessinerTraversee(ctx, k ? qui.mario : qui.bowser, passage, t - depuis, t, [0, 0])) })) });
}
const PETITE = { graine: 238, coin: [120, 300], trajet: [[130, 190], [180, 142], [262, 136], [330, 168], [322, 214], [238, 232], [160, 226]], choses: () => [mort(1, 112, 64, 104), vert(12, 92, 440, 108), auVent(decors.joncs(2, 62), 388, 250, 4)] };
const GRANDE = { graine: 238, coin: [0, 0], trajet: [[360, 330], [440, 270], [560, 290], [640, 350], [590, 420], [460, 440], [370, 400]], choses: () => [mort(1, 176, 150, 236), vert(12, 150, 860, 226), vert(4, 140, 770, 560), auVent(decors.joncs(2, 80), 300, 520, 5), auVent(decors.joncs(1, 76), 690, 180, 5)] };
const PETITE_LISIERE = { coin: [372, 250], ou: (x, y) => (x + 26 * Math.sin(y / 38)) / L, iles: [[446, 60, 52], [474, 222, 54], [372, 250, 34], [330, 40, 30]], etang: [[96, 226, 40], [60, 238, 30]], trajet: [[150, 150], [206, 116], [290, 122], [348, 158], [318, 196], [230, 200], [164, 186]], choses: () => [mort(1, 112, 70, 116), vert(12, 96, 448, 72), auVent(decors.joncs(1, 62), 150, 238, 4)] };
const GRANDE_LISIERE = { ou: (x, y) => (x + 0.2 * (y - 300)) / LARGE, iles: [[640, 120, 74], [850, 210, 96], [930, 250, 60], [700, 500, 84], [900, 520, 60], [560, 300, 34]], etang: [[210, 470, 74], [140, 440, 52]], trajet: [[330, 330], [410, 262], [540, 268], [660, 330], [600, 410], [470, 430], [360, 400]], choses: () => [mort(1, 180, 170, 226), mort(7, 150, 320, 560), vert(4, 150, 860, 226), vert(12, 140, 704, 506), auVent(decors.joncs(1, 80), 296, 424, 5), auVent(decors.joncs(2, 76), 628, 132, 5)] };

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
    melanges: (qui) => enQuatre([...[entreDeux(qui, L, H, PETITE), lisiere(qui, L, H, PETITE_LISIERE)].map((f) => (ctx, t) => f(ctx, reste(t, TOUR_COMPLET))), crue(qui), chenal(qui)], CRUE),
    entreDeux: (qui) => enGrand(entreDeux(qui, LARGE, HAUTE, GRANDE)),
    lisiere: (qui) => enGrand(lisiere(qui, LARGE, HAUTE, GRANDE_LISIERE)),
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
    lande: async (qui) => {
        const charger = (nom) => new Promise((ok, echec) => { const i = new Image(); Object.assign(i, { onload: () => ok(i), onerror: echec, src: `/assets/fantome/${nom}.png` }); });
        const [d, g] = await Promise.all(['d', 'g'].map((c) => Promise.all([1, 2, 3, 4].map((n) => charger(`${c}_${n}`)))));
        return lande(qui, { d, g });
    },
};
export const NOMS_DES_SCENES = Object.keys(SCENES);
export const preparer = async (nom) => SCENES[nom](await chargerLieux());
