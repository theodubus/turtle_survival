// Les variantes proposées pour chaque biome (T-0135) : son aspect, une case par variante, la première étant celle d'aujourd'hui ; d'autres prairies ; et des biomes de plus, à l'écran du jeu.
// Tout sort des mêmes outils que scenes.js : une variante n'est qu'un jeu de teintes, une autre eau, un autre élément, ou un temps qu'il fait. Les effets, eux, sont dans effets.js.
import { OMBRE, TOUR, bruit, lisse, pastille, pinceauDe, reste, rvb, tirages, toile } from './dessin.js';
import * as decors from './decors.js';
import { COULEURS, TOUR_COMPLET, creerMer, eauDe, enImage, etendue } from './eaux.js';
import { CASE, ECRAN, HERBE, PAPIER, TITRE, auVent, chargerLieux, chose, cortege, courbe, dessinerRonds, dessinerTraces, etaler, gelerDans, ombreBleue, ombreChaude, ombrer, poserChose, recouvrir, ronde, ronds } from './scenes.js';
import { creerSol } from './sols.js';
import { creerRiviere } from '../eau/eau.js';
import { hasard } from '../../../flammes.js';

const [LARGE, HAUTE] = ECRAN;
const [L, H] = CASE;
const PAS = 80; // ms par image

// Quatre cases sur une image, sous la place de leur titre, qu'apercus.py écrit ; chacune, dessiner(ctx, t), sur son propre calque.
export function enQuatre(cases, duree = TOUR_COMPLET) {
    const calque = toile(L, H);
    return { largeur: LARGE, hauteur: HAUTE, images: duree / PAS, pas: PAS, dessiner: (ctx, temps) => {
        const t = reste(temps, duree);
        ctx.fillStyle = PAPIER;
        ctx.fillRect(0, 0, LARGE, HAUTE);
        cases.forEach((dessiner, k) => {
            const p = pinceauDe(calque);
            p.clearRect(0, 0, L, H);
            dessiner(p, t);
            ctx.drawImage(calque, (k % 2) * (LARGE - L), (k >> 1) * (HAUTE / 2) + TITRE);
        });
    } };
}
// Une vue d'un biome : le sol, ce qui est à plat dessus, ce qui se dresse et ce qui marche, le plus haut d'abord, puis le temps qu'il fait.
function vue({ sol, choses = [], acteurs = [], aPlat = () => {}, dessus = () => {} }) {
    const debout = choses.map((c) => ({ yDe: () => c.y, dessiner: (ctx, t) => poserChose(ctx, c, t) }));
    return (ctx, t) => {
        ctx.drawImage(sol, 0, 0);
        aPlat(ctx, t);
        for (const { dessiner } of [...debout, ...acteurs].map((a) => ({ ...a, y: a.yDe(t) })).sort((a, b) => a.y - b.y)) dessiner(ctx, t);
        dessus(ctx, t);
    };
}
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
// Ce qui tombe du ciel : des flocons, des cendres ou des feuilles, `tours` traversées de l'écran par boucle.
function tombe(ctx, t, l, h, teintes, { combien = 60, taille = 2.4, derive = 40, graine = 1, feuille = false } = {}) {
    for (let k = 0; k < combien; k++) {
        const [a, b, c, d] = [0, 1, 2, 3].map((n) => hasard(400 + graine, 4 * k + n));
        const tours = 1 + Math.floor(2 * c); // les plus gros, les plus proches, vont plus vite
        const u = reste(b + (tours * t) / TOUR_COMPLET, 1);
        const x = reste(a * (l + 40) + derive * u + 12 * Math.sin((2 * u + d) * TOUR), l + 40) - 20;
        const y = u * (h + 20) - 10;
        const s = taille * (0.6 + 0.4 * tours * 0.7 + 0.3 * d);
        const teinte = teintes[k % teintes.length];
        if (feuille) { const o = Math.abs(Math.cos((3 * u + d) * TOUR)); pastille(ctx, x, y, s * 1.5, 1 + s * 0.8 * o, teinte); } else pastille(ctx, x, y, s, s, teinte);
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

// --- 1. le marécage ---
const PALE = { encre: '#1c2428', sombre: '#5a666a', moyen: '#849296', clair: '#b4c0c0' };
const ETANG = [[[372, 138, 76], [300, 176, 46], [430, 170, 44]], 31];
function marais(qui, { teintes, couleurs, bois = decors.GRIS, mousse = decors.LICHEN, feuilles, jonc = (v) => v, dessus, graine = 5 }) {
    const sol = etaler(creerSol('marais', { graine, teintes }), 372, 250, L, H);
    const bassin = ronds(...ETANG);
    const onde = bruit(35, 60);
    const eau = etendue({ largeur: L, hauteur: H, creux: (x, y) => bassin(x, y) < 0, fondEn: (o, d) => (d - 40 + 13 * onde(o % L, Math.floor(o / L))) * 0.8 });
    const choses = [chose(decors.arbreMort(1, 118, bois, { mousse, feuilles }), 74, 122), auVent(jonc(decors.joncs(1, 66)), 316, 96, 4), auVent(jonc(decors.joncs(2, 70)), 404, 246, 4)];
    ombrer(sol, choses);
    return vue({ sol, choses, acteurs: cortege(qui, tour(170, 194)), aPlat: (ctx, t) => ctx.drawImage(enImage(eauDe(eau, t, couleurs)), 0, 0), dessus });
}
function mangrove(qui) { // l'eau partout, où l'on a pied, et des îlots de mousse
    const sol = etaler(creerSol('marais', { graine: 5, teintes: { encre: '#5c7a28', vase: '#7da044', seche: '#7da044', sombre: '#6b9438', moyen: '#77a23e', clair: '#86b04a' } }), 200, 300, L, H);
    const iles = ronds([[70, 78, 62], [22, 110, 40], [428, 62, 58], [470, 216, 62], [396, 250, 34], [262, 262, 40], [258, 20, 36]], 33, { plat: 0.62, bosses: 12 });
    const eau = etendue({ largeur: L, hauteur: H, creux: (x, y) => iles(x, y) > 0, fondEn: () => -9 });
    const trajet = tour(214, 152, () => 1, [100, 46]);
    const choses = [chose(decors.arbreMort(4, 112, decors.GRIS, { feuilles: { encre: '#1c3a14', sombre: '#3c7a2a', moyen: '#58a038', clair: '#86c452' } }), 66, 88), chose(decors.arbreMort(12, 100, decors.GRIS, { feuilles: { encre: '#1c3a14', sombre: '#3c7a2a', moyen: '#58a038', clair: '#86c452' } }), 440, 74), auVent(decors.joncs(2, 62), 458, 226, 4)];
    ombrer(sol, choses);
    const teintes = COULEURS.mangrove;
    return vue({ sol, choses, acteurs: cortege(qui, trajet, { couleurs: 'mangrove', mouille: eau.dansLEau, enfonce: (x, y) => (eau.dansLEau(x, y) ? 6 + 5 * lisse(eau.loin[y * L + x] / 18) : 0) }),
        aPlat: (ctx, t) => { ctx.drawImage(enImage(eauDe(eau, t, 'mangrove')), 0, 0); dessinerRonds(ctx, trajet, t, eau.dansLEau, [teintes.blanc, teintes.pale]); } });
}

// --- 2. la plage ---
function plage(qui, { teintes, mer, palme = (v) => v, choses: lesChoses, solDe = () => creerSol('plage', { graine: 8, teintes }), traces = ['#dfc07e', '#f6e4b0'], dessus }) {
    const sol = etaler(solDe(), 60, 300, L, H);
    const [large, moyen] = [bruit(51, 230), bruit(52, 80)];
    const [c, s] = [0.9, 0.44];
    const long = (x, y) => -(x - 318) * s + (y - 135) * c;
    const dAu = (x, y) => (x - 318) * c + (y - 135) * s + 20 * large(long(x, y) + 400, 9) + 9 * moyen(long(x, y) + 400, 3);
    const eau = creerMer({ largeur: L, hauteur: H, d: dAu, long, graine: 4, teintes: mer });
    const trajet = tour(200, 176, () => 1, [98, 44]);
    const choses = lesChoses?.() ?? [auVent(palme(decors.palmier(1, 116)), 74, 138, 4), auVent(palme(decors.palmier(2, 104)), 150, 254, 4)];
    ombrer(sol, choses, ombreChaude);
    return vue({ sol, choses, acteurs: cortege(qui, trajet, { enfonce: eau.eauEn, mouille: (x, y) => x > 0 && y > 0 && x < L && y < H }), dessus, aPlat: (ctx, t) => {
        ctx.drawImage(enImage(eau.dessiner(t)), 0, 0);
        if (traces) dessinerTraces(ctx, trajet, t, traces, (x, y) => dAu(x, y) < -68);
    } });
}
const enTeintes = (o) => Object.fromEntries(Object.entries(o).map(([nom, t]) => [nom, rvb(t)]));
const MERS = {
    lagon: { mer: enTeintes({ mince: '#d8faec', rase: '#9cf0e0', basse: '#5ce2d6', large: '#2cc6cc', mouille: '#ecdcb8', frange: '#f4e8cc' }), mailles: enTeintes({ rase: '#b8f6ea', basse: '#7eeee2', large: '#48d6d8' }) },
    nord: { mer: enTeintes({ mince: '#a8bcc0', rase: '#7c9aa4', basse: '#5a7e8e', large: '#456a7e', mouille: '#6c7278', frange: '#7c8288' }), mailles: enTeintes({ rase: '#8eaab2', basse: '#6a8e9c', large: '#53788c' }), ecume: rvb('#eaf0f0') },
    soir: { mer: enTeintes({ mince: '#fbd0b0', rase: '#ee9c9c', basse: '#b878ac', large: '#8060a8', mouille: '#c47e5c', frange: '#d08c66' }), mailles: enTeintes({ rase: '#f8b4a4', basse: '#d090b4', large: '#9c74b4' }), ecume: rvb('#fff0d8') },
};

// --- 3. le désert ---
function desert(qui, { solDe, teintes, rive = HERBE, encre, herbeDe, couleurs = 'oasis', plante = (v) => v, palme = (v) => v, plus = [], ombre = ombreChaude, traces = ['#d9953f', '#f3c072'], dessus, avecRive = true }) {
    const sol = etaler(solDe?.() ?? creerSol('desert', { graine: 13, teintes }), 90, 160, L, H);
    const bassin = ronds([[384, 126, 60], [436, 116, 40], [336, 148, 32]], 41, { plat: 0.6, bosses: 8 });
    const bords = [bruit(43, 90), bruit(44, 26)];
    if (avecRive) recouvrir(sol, herbeDe, (x, y) => bassin(x, y) < 22 + 15 * bords[0](x, y) + 6 * bords[1](x, y), { touffes: rive, graine: 80, eparses: 14, taille: 11, encre });
    const eau = etendue({ largeur: L, hauteur: H, creux: (x, y) => bassin(x, y) < 0, fondEn: (o, d) => (d - 22) * 0.8 });
    const trajet = tour(174, 196);
    const choses = [chose(plante(decors.cactus(1, 96)), 70, 124), chose(plante(decors.cactus(4, 80)), 236, 76), ...(palme ? [auVent(palme(decors.palmier(3, 100)), 452, 92, 4)] : []), ...plus.map(([v, x, y]) => chose(v, x, y))];
    ombrer(sol, choses, ombre);
    return vue({ sol, choses, dessus, acteurs: cortege(qui, trajet), aPlat: (ctx, t) => { ctx.drawImage(enImage(eauDe(eau, t, couleurs)), 0, 0); dessinerTraces(ctx, trajet, t, traces); } });
}

// --- 4. la neige ---
const LACS = [[[352, 158, 82], [420, 176, 58], [286, 182, 48]], 61, { plat: 0.6, bosses: 9 }];
function neige(qui, { teintes, glaceDe = (g) => g, bois = (v) => v, traces, auSol = () => {}, dessus, haut = 118 }) {
    const sol = etaler(creerSol('neige', { graine: 3, teintes }), 40, 60, L, H);
    const lac = gelerDans(L, H, ronds(...LACS), 64);
    const glace = glaceDe({ image: lac.glace }).image;
    const trajet = tour(206, 178, () => 1, [100, 44]);
    const solEn = (x, y) => (lac.dedans(x, y) ? 'glace' : null);
    const choses = [[52, 116, 1], [124, 82, 2], [452, 92, 5]].map(([x, y, g]) => chose(bois(decors.sapin(g, haut)), x, y));
    ombrer(sol, choses, ombreBleue);
    return vue({ sol, choses, dessus, acteurs: cortege(qui, trajet, { solEn }), aPlat: (ctx, t) => { ctx.drawImage(glace, 0, 0); auSol(ctx, t); dessinerTraces(ctx, trajet, t, traces ?? ['#b9d4ec', '#ffffff'], (x, y) => !solEn(x, y)); } });
}
function banquise(qui) { // des plaques de glace, et la mer sombre qu'on voit entre elles
    const sol = etaler(creerSol('volcan', { graine: 11, fente: 4.4, teintes: { joint: '#8fb8dc', sombre: '#e2effa', moyen: '#eef7fd', clair: '#f9fdff', braise: '#3f7fb4', feu: '#2c659c' } }), 210, 60, L, H);
    const trajet = tour(196, 172, () => 1, [100, 46]);
    const choses = [chose(decors.rocher(14, 84, 62, { encre: '#3a5a8c', sombre: '#8db4dc', moyen: '#bfdcf2', clair: '#f4fbff' }), 392, 128), chose(decors.rocher(5, 60, 44, { encre: '#3a5a8c', sombre: '#8db4dc', moyen: '#bfdcf2', clair: '#f4fbff' }), 76, 86), chose(decors.rocher(23, 66, 50, { encre: '#3a5a8c', sombre: '#8db4dc', moyen: '#bfdcf2', clair: '#f4fbff' }), 430, 240)];
    ombrer(sol, choses, ombreBleue);
    return vue({ sol, choses, acteurs: cortege(qui, trajet) });
}

// --- 5. la terre volcanique ---
const COULEE = [[330, -160], [336, -40], [306, 50], [340, 130], [420, 190], [430, 300], [440, 420]];
function volcan(qui, { solDe, teintes, couleurs = 'lave', pierre = decors.PIERRE.brulee, dessus, traces }) {
    const sol = etaler(solDe?.() ?? creerSol('volcan', { graine: 6, teintes }), 330, 180, L, H);
    const lave = creerRiviere({ largeur: L, hauteur: H, cours: courbe(COULEE), demi: 40, graine: 9 });
    const trajet = tour(170, 184);
    const choses = [[14, 74, 50, 74, 104], [23, 62, 42, 238, 78], [9, 60, 40, 460, 120]].map(([g, large, haut, x, y]) => chose(decors.rocher(g, large, haut, pierre), x, y));
    ombrer(sol, choses, ombreBleue);
    return vue({ sol, choses, dessus, acteurs: cortege(qui, trajet), aPlat: (ctx, t) => { ctx.drawImage(enImage(eauDe(lave, t, couleurs)), 0, 0); if (traces) dessinerTraces(ctx, trajet, t, traces); } });
}

// --- 6. la forêt ---
const RUISSEAU = [[352, -160], [346, -40], [372, 60], [350, 140], [396, 220], [390, 320], [400, 420]];
function foret(qui, { solDe, couleurs = 'foret', feuilles = [undefined, undefined, undefined], bois = (v) => v, dessus = () => {} }) {
    const sol = etaler(solDe(), 100, 40, L, H);
    const eau = creerRiviere({ largeur: L, hauteur: H, cours: courbe(RUISSEAU), demi: 27, graine: 12 });
    const trajet = tour(190, 198);
    const choses = [[1, 150, 66, 132], [5, 142, 262, 104], [3, 146, 458, 196]].map(([g, haut, x, y], k) => chose(bois(decors.grandArbre(g, haut, feuilles[k])), x, y));
    ombrer(sol, choses);
    return vue({ sol, choses, acteurs: cortege(qui, trajet), aPlat: (ctx, t) => ctx.drawImage(enImage(eauDe(eau, t, couleurs)), 0, 0), dessus: (ctx, t) => dessus(ctx, t, trajet) });
}

// --- la prairie ---
function prairie(qui, sol, { dessous = () => {}, dessus } = {}) {
    const bassin = ronds([[392, 128, 62], [336, 156, 40]], 21, { plat: 0.66, bosses: 9 });
    const eau = etendue({ largeur: L, hauteur: H, creux: (x, y) => bassin(x, y) < 0, fondEn: (o, d) => (d - 24) * 0.8 });
    const choses = [chose(decors.rocher(4, 72, 48, decors.PIERRE.grise, { coiffe: decors.MOUSSE }), 74, 92)];
    ombrer(sol, choses);
    return vue({ sol, choses, dessus, acteurs: cortege(qui, tour(180, 188)), aPlat: (ctx, t) => { dessous(ctx, t); ctx.drawImage(enImage(eauDe(eau, t)), 0, 0); } });
}
// Le vent dans l'herbe : de larges vagues claires qui la traversent, et chaque touffe se couche à leur passage.
function vent(l, h) {
    const de = tirages(71);
    const touffes = [];
    for (let k = 0; k < 900 && touffes.length < 130; k++) { const [x, y] = [de(0, l), de(8, h)]; if (touffes.every(([a, b]) => Math.hypot(a - x, (b - y) * 1.4) > 25)) touffes.push([x, y, de(12, 17), de()]); }
    const tord = bruit(72, 120);
    const ou = (x, y, t) => reste((x * 0.9 + y * 0.5 + 34 * tord(x, y)) / 420 - t / (TOUR_COMPLET / 2), 1); // 0 : la crête de la vague y passe
    const vagues = new Map();
    const vagueA = (t) => {
        const cle = Math.round(reste(t, TOUR_COMPLET / 2));
        if (!vagues.has(cle)) {
            const canvas = toile(l, h);
            const p = pinceauDe(canvas);
            const image = p.createImageData(l, h);
            const [clair, vif] = [rvb('#8cc95a'), rvb('#9ad566')];
            for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const u = ou(x, y, t); if (u < 0.17) image.data.set([...(u > 0.05 && u < 0.11 ? vif : clair), 255], 4 * (y * l + x)); }
            p.putImageData(image, 0, 0);
            vagues.set(cle, canvas);
        }
        return vagues.get(cle);
    };
    return (ctx, t) => {
        ctx.drawImage(vagueA(t), 0, 0);
        for (const [x, y, s, a] of touffes.sort((p, q) => p[1] - q[1])) {
            const u = ou(x, y, t);
            const penche = u < 0.3 ? Math.sin((u / 0.3) * Math.PI) : 0; // elle se couche, puis se relève
            ctx.strokeStyle = a < 0.4 ? '#a9df74' : '#5c9c38';
            ctx.lineWidth = 2;
            for (const e of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(Math.round(x + e * s * 0.6), Math.round(y)); ctx.quadraticCurveTo(x + e * s * 0.8 + 2 * penche, y - s * 0.6, x + e * s + penche * s * 0.8, y - s * (1 - 0.35 * penche)); ctx.stroke(); }
        }
    };
}

// --- trois biomes de plus, à l'écran du jeu ---
// Le château de Bowser : de grandes dalles, un tapis rouge, des colonnes, et la lave dans ses bassins.
function chateau(qui) {
    const sol = etaler(creerSol('dalles', { graine: 2 }), 40, 20);
    const p = pinceauDe(sol);
    // le tapis : une bande qui traverse, un galon d'or de chaque côté
    const [haut, bas] = [268, 420];
    p.fillStyle = '#1c1626'; p.fillRect(0, bas, LARGE, 5);
    p.fillStyle = '#7c1420'; p.fillRect(0, haut, LARGE, bas - haut);
    p.fillStyle = '#961c28'; p.fillRect(0, haut + 24, LARGE, bas - haut - 48);
    for (const y of [haut + 6, bas - 14]) { p.fillStyle = '#c07f14'; p.fillRect(0, y, LARGE, 8); p.fillStyle = '#f0b428'; p.fillRect(0, y + 1, LARGE, 4); }
    p.fillStyle = '#7c1420';
    for (let x = 40; x < LARGE; x += 120) { p.beginPath(); p.moveTo(x, 344); p.lineTo(x + 20, 330); p.lineTo(x + 40, 344); p.lineTo(x + 20, 358); p.fill(); }
    // deux bassins de lave, taillés dans les dalles
    const bassins = [[120, 486, 330, 78], [600, 74, 300, 112]];
    const dans = (x, y) => bassins.some(([bx, by, l, h]) => x >= bx && x < bx + l && y >= by && y < by + h);
    p.fillStyle = '#6d687c';
    for (const [x, y, l, h] of bassins) { p.beginPath(); p.roundRect(x - 14, y - 14, l + 28, h + 28, 6); p.fill(); p.fillStyle = '#2c2836'; p.fillRect(x - 3, y - 3, l + 6, h + 6); p.fillStyle = '#6d687c'; }
    const lave = etendue({ largeur: LARGE, hauteur: HAUTE, creux: dans, fondEn: (o, d) => (d - 26) * 0.7 });
    const pilier = decors.colonne(150);
    const choses = [[110, 236], [330, 236], [540, 236], [560, 490], [800, 490]].map(([x, y]) => chose(pilier, x, y));
    ombrer(sol, choses, ombreBleue);
    const trajet = ronde([[210, 344], [310, 316], [420, 344], [430, 376], [310, 396], [208, 376]]);
    return { choses, sol, trajet, qui, aPlat: (ctx, t) => {
        ctx.drawImage(enImage(eauDe(lave, t, 'lave')), 0, 0);
    } };
}
// Les champignons géants : une mousse mauve, une mare claire, et des chapeaux de trois couleurs.
export const MOUSSE_MAUVE = { fond: '#5e5490', sombre: '#675d9a', moyen: '#7066a4', clair: '#8278b6', roux: '#c49ad0' };
function champignons(qui) {
    const sol = etaler(creerSol('foret', { graine: 4, teintes: MOUSSE_MAUVE, tons: ['#c49ad0', '#e2c0e4'], feuilles: 200 }), 300, 200);
    const bassin = ronds([[720, 392, 120], [840, 420, 84], [620, 440, 62]], 45, { plat: 0.62, bosses: 11 });
    const eau = etendue({ largeur: LARGE, hauteur: HAUTE, creux: (x, y) => bassin(x, y) < 0, fondEn: (o, d) => (d - 40) * 0.8 });
    const { rouge, bleu, violet } = decors.CHAPEAUX;
    const choses = [[1, 170, rouge, 140, 230], [2, 118, bleu, 262, 172], [3, 190, violet, 900, 250], [4, 128, rouge, 560, 200], [5, 120, bleu, 110, 545], [6, 140, rouge, 470, 566], [7, 96, violet, 790, 200]].map(([g, haut, teinte, x, y]) => chose(decors.champignon(g, haut, teinte), x, y));
    ombrer(sol, choses);
    const trajet = ronde([[210, 372], [310, 330], [430, 366], [430, 424], [310, 452], [208, 424]]);
    return { choses, sol, trajet, qui, aPlat: (ctx, t) => ctx.drawImage(enImage(eauDe(eau, t, 'fee')), 0, 0) };
}
// La lande hantée : une herbe grise, des tombes, des arbres morts, et la brume qui passe.
const LANDE = { encre: '#38405e', vase: '#5c5668', seche: '#665f70', sombre: '#4c5676', moyen: '#556080', clair: '#606c8c' };
function lande(qui, fantomes) {
    const sol = etaler(creerSol('marais', { graine: 9, teintes: LANDE }), 260, 420);
    const choses = [chose(decors.arbreMort(1, 176, PALE), 170, 226), chose(decors.arbreMort(7, 150, PALE), 880, 540),
        ...[[1, 76, 0, 520, 180], [2, 70, 1, 640, 214], [3, 80, 0, 764, 178], [4, 72, 0, 560, 330], [5, 78, 1, 704, 356], [6, 72, 0, 846, 322], [7, 74, 0, 330, 560]].map(([g, haut, forme, x, y]) => chose(decors.tombe(g, haut, forme), x, y))];
    ombrer(sol, choses, ombreBleue);
    const trajet = ronde([[200, 372], [300, 332], [420, 366], [424, 424], [304, 452], [200, 424]]);
    return { choses, sol, trajet, qui, fantomes, dessus: (ctx, t) => brume(ctx, t, LARGE, HAUTE, '#aab6d2', 0.13, 4, 11) };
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
const pleinEcran = ({ choses, sol, trajet, qui, aPlat, dessus, fantomes }) => ({ largeur: LARGE, hauteur: HAUTE, images: TOUR_COMPLET / PAS, pas: PAS, dessiner: (() => { const f = vue({ sol, choses, aPlat, dessus, acteurs: [...cortege(qui, trajet), ...(fantomes ? [flotter(fantomes)] : [])] }); return (ctx, t) => f(ctx, reste(t, TOUR_COMPLET)); })() });

const FEUILLAGES = {
    rouge: { encre: '#3c0e10', sombre: '#9c2a1c', moyen: '#cc4426', clair: '#ec7436' },
    orange: decors.ROUX, or: decors.DORE,
    tendre: { encre: '#14381c', sombre: '#3c7c34', moyen: '#58a044', clair: '#8cc85c' },
    nuit: { encre: '#04101c', sombre: '#0c2c3c', moyen: '#144050', clair: '#205a62' },
};
const NUIT_DE_NEIGE = { trait: '#5872b4', ombre: '#6680c0', moyen: '#738dcb', clair: '#809ad6', encre: '#40589c' };

const SCENES = {
    aspectsMarais: (qui) => enQuatre([
        marais(qui, { couleurs: 'marais' }),
        marais(qui, { couleurs: 'brume', bois: PALE, mousse: { encre: '#1c2c30', sombre: '#40585a', moyen: '#5e7a78', clair: '#86a09a' }, jonc: (v) => decors.recolorer(v, versLa('#3a5058', 0.45)), teintes: { encre: '#2e3e44', vase: '#5a5650', seche: '#645f58', sombre: '#43595c', moyen: '#4b6365', clair: '#557070' }, dessus: (ctx, t) => brume(ctx, t, L, H, '#b4c6c8', 0.16) }),
        mangrove(qui),
        marais(qui, { couleurs: 'tourbe', bois: decors.BRULE, mousse: null, feuilles: decors.ROUX, jonc: (v) => decors.recolorer(v, versLa('#d8a030', 0.5)), teintes: { encre: '#7a5420', vase: '#5c4430', seche: '#664d36', sombre: '#a87a30', moyen: '#b48638', clair: '#c29444' } }),
    ]),
    aspectsPlage: (qui) => enQuatre([
        plage(qui, {}),
        plage(qui, { teintes: { trait: '#efe0c0', ombre: '#f6ead0', moyen: '#fcf4e2', clair: '#fffbf2', encre: '#c8b48c' }, mer: MERS.lagon, traces: ['#ecdcba', '#fffdf6'] }),
        plage(qui, { mer: MERS.nord, solDe: () => creerSol('volcan', { graine: 21, teintes: { joint: '#5c6268', sombre: '#7e868c', moyen: '#8a9298', clair: '#989fa4', braise: '#5c6268', feu: '#5c6268' }, fente: 0.4 }), traces: null,
            choses: () => [chose(decors.rocher(5, 92, 66, decors.PIERRE.froide), 74, 118), chose(decors.rocher(9, 58, 40, decors.PIERRE.froide), 150, 250), chose(decors.rocher(23, 56, 42, decors.PIERRE.froide), 262, 72)] }),
        plage(qui, { teintes: { trait: '#d0845c', ombre: '#de9468', moyen: '#e8a274', clair: '#f2b284', encre: '#8a4c3c' }, mer: MERS.soir, palme: (v) => decors.recolorer(v, versLa('#58284c', 0.42)), traces: ['#d0845c', '#f2b284'] }),
    ]),
    aspectsDesert: (qui) => enQuatre([
        desert(qui, { herbeDe: qui.prairie }),
        desert(qui, { avecRive: false, palme: null, couleurs: 'cristal', traces: ['#e2d8c8', '#ffffff'], solDe: () => creerSol('volcan', { graine: 19, teintes: { joint: '#d6c8b2', sombre: '#eee6d8', moyen: '#f4eee2', clair: '#faf6ee', braise: '#d6c8b2', feu: '#d6c8b2' }, fente: 0.2 }), plus: [[decors.rocher(4, 66, 44, { encre: '#8a7a68', sombre: '#c8bca8', moyen: '#e2d8c8', clair: '#fbf8f0' }), 452, 214]] }),
        desert(qui, { herbeDe: qui.prairie, teintes: { trait: '#a8482a', ombre: '#ba5834', moyen: '#c6643c', clair: '#d07246', encre: '#6a2414' }, traces: ['#a8482a', '#d07246'], palme: null,
            plus: [[decors.rocher(5, 88, 116, { encre: '#4a1a10', sombre: '#94402a', moyen: '#b85636', clair: '#de8050' }), 150, 84], [decors.rocher(14, 74, 82, { encre: '#4a1a10', sombre: '#94402a', moyen: '#b85636', clair: '#de8050' }), 456, 92], [decors.rocher(9, 62, 60, { encre: '#4a1a10', sombre: '#94402a', moyen: '#b85636', clair: '#de8050' }), 444, 236]] }),
        desert(qui, { herbeDe: creerSol('prairie', { graine: 5, teintes: { encre: '#22404c', ombre: '#285058', moyen: '#2e5a60', clair: '#366668', vif: '#437476', joint: '#2e5a60', dalle: '#2e5a60', jour: '#2e5a60' } }), rive: ['#22404c', '#285058', '#437476'], encre: '#1c3644', couleurs: 'minuit', teintes: { trait: '#44508a', ombre: '#4c5996', moyen: '#5562a0', clair: '#606eac', encre: '#2c3468' }, traces: ['#44508a', '#6c7ab8'], ombre: OMBRE,
            plante: (v) => decors.recolorer(v, versLa('#26346c', 0.45)), palme: (v) => decors.recolorer(v, versLa('#26346c', 0.45)) }),
    ]),
    aspectsNeige: (qui) => enQuatre([
        neige(qui, {}),
        neige(qui, { teintes: NUIT_DE_NEIGE, traces: ['#5872b4', '#8ca4dc'], bois: (v) => decors.recolorer(v, versLa('#1c2c6c', 0.4)), glaceDe: (g) => decors.recolorer(g, versLa('#2850a0', 0.45)), auSol: (ctx, t) => { lueurs(ctx, t, L, H, '#58f0b0', 0.16, { combien: 3, large: 46, pente: 0.9, graine: 2 }); lueurs(ctx, t, L, H, '#a878f0', 0.14, { combien: 2, large: 40, pente: 0.9, graine: 5 }); } }),
        banquise(qui),
        neige(qui, { teintes: { trait: '#c4d4e4', ombre: '#d8e4ee', moyen: '#e2ecf4', clair: '#ecf4fa' }, glaceDe: (g) => decors.recolorer(g, versLa('#dce8f2', 0.35)), dessus: (ctx, t) => tombe(ctx, t, L, H, ['#ffffff', '#ffffff', '#c8daec'], { combien: 90, taille: 2.6 }) }),
    ]),
    aspectsVolcan: (qui) => enQuatre([
        volcan(qui, {}),
        volcan(qui, { couleurs: 'croute', teintes: { joint: '#121016', sombre: '#24212a', moyen: '#2a2730', clair: '#312d38', braise: '#c8361a', feu: '#ffa23a' }, pierre: { encre: '#08070a', sombre: '#1c1a22', moyen: '#38343f', clair: '#5a5464' } }),
        volcan(qui, { couleurs: 'claire', solDe: () => creerSol('neige', { graine: 7, teintes: { trait: '#7a767e', ombre: '#88848c', moyen: '#949098', clair: '#9e9aa2', encre: '#605c66' } }), traces: ['#76727a', '#aaa6ae'], pierre: { encre: '#26222a', sombre: '#4c4852', moyen: '#6a666f', clair: '#8e8a94' }, dessus: (ctx, t) => tombe(ctx, t, L, H, ['#e4e0e8', '#c4c0c8', '#6a666f'], { combien: 60, taille: 1.9, derive: 70, graine: 3 }) }),
        volcan(qui, { couleurs: 'acide', teintes: { joint: '#8a6418', sombre: '#c29a2e', moyen: '#cca638', clair: '#d8b346', braise: '#8a6418', feu: '#a87c1e' }, pierre: { encre: '#4a3008', sombre: '#96701c', moyen: '#bc9430', clair: '#ecc85c' } }),
    ]),
    aspectsForet: (qui) => enQuatre([
        foret(qui, { solDe: () => creerSol('foret', { graine: 4 }) }),
        foret(qui, { couleurs: 'rousse', feuilles: [FEUILLAGES.orange, FEUILLAGES.rouge, FEUILLAGES.or], solDe: () => creerSol('foret', { graine: 4, teintes: { fond: '#8f6a34', sombre: '#9a753c', moyen: '#a58045', clair: '#b48e50', roux: '#c4552a' }, tons: ['#c4552a', '#e08a30', '#e8b840'], feuilles: 62 }), dessus: (ctx, t) => tombe(ctx, t, L, H, ['#e08a30', '#c4552a', '#f0c048'], { combien: 14, taille: 2.6, derive: 60, graine: 2, feuille: true }) }),
        foret(qui, { couleurs: 'fee', feuilles: Array(3).fill(FEUILLAGES.tendre), solDe: () => creerSol('foret', { graine: 4, teintes: { fond: '#3f7c44', sombre: '#478a4a', moyen: '#519652', clair: '#66aa60', roux: '#e8d890' } }), dessus: (ctx, t) => lueurs(ctx, t, L, H, '#fff4b0', 0.14, { combien: 4, large: 34, pente: 0.6, graine: 3 }) }),
        foret(qui, { solDe: () => creerSol('foret', { graine: 4 }), dessus: (ctx, t, trajet) => nuit(ctx, L, H, trajet.ou(t)) }),
    ]),
    prairies: (qui) => {
        const herbe = creerSol('fleurie', { graine: 5, teintes: { ombre: '#6fb048', moyen: '#78b94e', clair: '#7fc054', vif: '#8cc95a', blanche: '#78b94e', rose: '#78b94e', jaune: '#78b94e', coeur: '#78b94e' } });
        return enQuatre([
            prairie(qui, etaler(creerSol('fleurie', { graine: 5 }), 120, 60, L, H)),
            prairie(qui, etaler(creerSol('damier', { graine: 5 }), 60, 40, L, H)),
            prairie(qui, etaler(herbe, 120, 60, L, H), { dessous: vent(L, H) }),
            prairie(qui, etaler(creerSol('sentiers', { graine: 3 }), 330, 420, L, H)),
        ]);
    },
    chateau: (qui) => pleinEcran(chateau(qui)),
    champignons: (qui) => pleinEcran(champignons(qui)),
    lande: async (qui) => {
        const charger = (nom) => new Promise((ok, echec) => { const i = new Image(); Object.assign(i, { onload: () => ok(i), onerror: echec, src: `/assets/fantome/${nom}.png` }); });
        const [d, g] = await Promise.all(['d', 'g'].map((c) => Promise.all([1, 2, 3, 4].map((n) => charger(`${c}_${n}`)))));
        return pleinEcran(lande(qui, { d, g }));
    },
};
export const NOMS_DES_SCENES = Object.keys(SCENES);
export const preparer = async (nom) => SCENES[nom](await chargerLieux());
