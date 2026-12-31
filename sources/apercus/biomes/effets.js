// Ce qu'un même geste fait, ou pourrait faire, dans chaque biome (T-0135) : deux ou quatre cases par aperçu, jouées par regles.js, les mêmes gens au même endroit. Rien n'est joué d'avance : d'une case à l'autre, on ne change que les réglages d'une règle, ou ce qu'on en voit.
import * as decors from './decors.js';
import { PLAT, REGLES, SABLE, bouffee, dessinerUn, largeurA } from './regles.js';
import { TOUR, balancements, bruit, enMemoire, pastille, pinceauDe, poserTampon, reste, rvb, tirages, toile } from './dessin.js';
import { hasard } from '../../../flammes.js';
import { dessinerAnimation, poseA } from '../../../animations.js';
import { CASE, chargerLieux, etaler, gelerDans, ombreBleue, ombreChaude, quatreJouees, ronds } from './scenes.js';
import { LANDE } from './variantes.js';
import { creerSol } from './sols.js';

const [L, H] = CASE;
const [GAUCHE, DROITE] = [-34, L + 40];
const MILIEU = [250, 200];
const avec = (genre, plus) => ({ ...REGLES, [genre]: { ...REGLES[genre], ...plus } });
// Deux ou trois Mario derrière Bowser, chacun un peu à côté.
const suivis = (departs, ecarts = [[0, -20], [-14, 20], [-34, 0]]) => departs.map((ou, k) => ({ qui: 'mario', suit: 0, ecart: ecarts[k], chemin: [ou] }));

// --- le cactus : il pique tout le monde, et Bowser en recule d'un petit sursaut ; comment un Mario piqué tombe, puis disparaît ---
// Il sursaute, tombe à plat ventre du côté où il allait, puis disparaît, d'une façon ou d'une autre : fin(ctx, pose, x, y, ms), pose : un tampon.
const TOMBE = { sursaute: 380, sol: 1050 }; // ms
// Allongé vers le haut ou vers le bas : ses planches ne l'ont que de côté. La pose est faite de son dos quand il nage, sans rien raccourcir : la tête, le torse et les bras écartés d'une image, les jambes et leurs semelles d'une autre ; vers le bas, la même, retournée.
const TAILLE = 23; // px : la ligne où les deux se rejoignent
const couches = new Map();
export function coucher(mario, cap) {
    if (couches.has(cap)) return couches.get(cap);
    const p = pinceauDe(toile(90, 90));
    if (cap === 'd' || cap === 'g') dessinerAnimation(p, mario, 'tombe_a_plat_ventre', { serie: cap, temps: 500, x: 45, y: 60 });
    else {
        if (cap === 'b') { p.translate(90, 98); p.rotate(Math.PI); }
        for (const [temps, de, a] of [[210, 0, TAILLE], [0, TAILLE, 90]]) {
            const { sx, sy, x, largeur, hauteur } = poseA(mario, 'nage', 'h', temps);
            p.drawImage(mario.feuille, sx, sy + de, largeur, Math.min(a, hauteur) - de, 45 + x, 32 + de, largeur, Math.min(a, hauteur) - de);
        }
    }
    const vue = { image: p.canvas, ax: 45, ay: 60 };
    couches.set(cap, vue);
    return vue;
}
const DE_COTE = { h: [0, 1], b: [0, -1], d: [-1, 0], g: [1, 0] }; // le côté d'où il venait
const tomber = (fin) => (ctx, mario, g) => {
    const age = g.mort;
    const [dx, dy] = DE_COTE[g.contreQuoi];
    const part = Math.min(1, age / TOMBE.sursaute);
    const [x, y] = [g.x + (12 * dx + (dy ? 7 * g.pique : 0)) * part, g.y + 12 * dy * part]; // un peu de côté, s'il venait d'en haut ou d'en bas : le cactus ne le cache pas
    if (age < TOMBE.sursaute) { dessinerAnimation(ctx, mario, 'sursaute', { serie: g.contreQuoi, temps: 260, x: Math.round(x), y: Math.round(y - 4 * 7 * part * (1 - part)) }); return; }
    if (dx && age < TOMBE.sursaute + 120) { dessinerAnimation(ctx, mario, 'tombe_a_plat_ventre', { serie: g.contreQuoi, temps: 300, x: Math.round(x), y: Math.round(y) }); return; } // il bascule
    const pose = coucher(mario, g.contreQuoi);
    if (age < TOMBE.sol) poserTampon(ctx, pose, x, y); else fin(ctx, pose, x, y, age - TOMBE.sol);
};
const clignoter = (ctx, pose, x, y, ms) => { if (ms < 800 && Math.floor(ms / 80) % 2) poserTampon(ctx, pose, x, y); };
const enNuage = (ctx, _pose, x, y, ms) => bouffee(ctx, x, y + 6, ms); // celui d'avant : une bouffée blanche
const rougi = (() => { // sa silhouette en rouge, par-dessus lui, le temps d'un battement
    const calque = Object.assign(document.createElement('canvas'), { width: 180, height: 180 });
    return (ctx, bowser, g, teinte = '#ff3a2a') => {
        const p = calque.getContext('2d');
        p.globalCompositeOperation = 'source-over';
        p.clearRect(0, 0, 180, 180);
        dessinerUn(p, bowser, g.forme, { ...g, x: 90, y: 140, enfonce: Math.round(g.profond), large: largeurA(g.forme, g.profond) });
        p.globalCompositeOperation = 'source-atop';
        p.globalAlpha = 0.62; p.fillStyle = teinte; p.fillRect(0, 0, 180, 180); p.globalAlpha = 1;
        ctx.drawImage(calque, Math.round(g.x) - 90, Math.round(g.y) - 140);
        return true;
    };
})();
const dernier = (coups) => coups.findLast((c) => c >= 0) ?? Infinity; // ms depuis le dernier point perdu
// Il rougit par battements quand il perd un point : la piqûre 2.
const rougir = (ctx, elle, g) => { const c = dernier(g.coups); return g.qui === 'bowser' && g.forme !== 'boule' && c < 640 && Math.floor(c / 80) % 2 === 0 && rougi(ctx, elle, g); };
const DESERT = () => ({ sol: etaler(creerSol('desert', { graine: 13 }), 90, 160, L, H), teinte: ombreChaude });
const unCactus = () => [{ genre: 'cactus', vue: decors.cactus(1, 112), x: MILIEU[0], y: MILIEU[1], rayon: 15 }];
// Quatre Mario qui s'y piquent, l'un après l'autre : par la gauche, par le bas, par la droite et par le haut.
const PIQUES = [[[96, 201], 0], [[252, 296], 1500], [[438, 203], 1500], [[273, 60], 4300]].map(([ou, depart], k) => ({ qui: 'mario', depart, chemin: [ou, [k === 3 ? ou[0] : MILIEU[0], k % 2 ? MILIEU[1] : ou[1]]] })); // le dernier un peu de côté, sinon le cactus le cacherait
function fins(qui) {
    const lieu = DESERT();
    const cas = (fin, zoom) => ({ ...lieu, elements: unCactus(), acteurs: PIQUES, regles: REGLES, mourir: tomber(fin), zoom });
    return quatreJouees(qui, [undefined, [256, 196, 3]].flatMap((zoom) => [clignoter, enNuage].map((fin) => cas(fin, zoom))), 9600);
}
function cactus(qui) {
    const lieu = { ...DESERT(), elements: unCactus(), regles: REGLES };
    return quatreJouees(qui, [
        { ...lieu, barre: true, peindre: rougir, acteurs: [{ qui: 'bowser', chemin: [[110, 204], [250, 204], [170, 250], [330, 254], [400, 206], [250, 198], [420, 170], { attend: 9000 }] }] }, // il s'y pique par la gauche, en fait le tour, et s'y pique par la droite
        { ...lieu, acteurs: [{ qui: 'bowser', forme: 'boule', depart: 900, chemin: [[GAUCHE, 201], [DROITE, 201]] }] },
        { ...lieu, acteurs: [{ qui: 'bowser', chemin: [[GAUCHE, 204], [128, 204], { souffle: 'd' }, [DROITE, 204]] }] },
        { ...lieu, acteurs: PIQUES, mourir: tomber(clignoter) },
    ], 9600);
}

// --- les sables mouvants, dans le désert : on s'y enfonce, ou ils tirent vers leur milieu ---
const TROU = { milieu: [252, 146], rayon: 112 };
// bord(x, y) : à combien de px du bord du trou on est, moins que 0 dehors ; trou : ce que jouer en demande.
const ondeDuTrou = bruit(143, 60);
const bord = (x, y) => TROU.rayon - Math.hypot(x - TROU.milieu[0], (y - TROU.milieu[1]) / PLAT) + 8 * ondeDuTrou(x, y);
export const trou = (tourbillon) => ({ solEn: Object.assign((x, y) => (bord(x, y) > 0 ? 'sables' : null), { loin: bord, ...TROU }), regles: avec('sables', { tourbillon }) });
const TONS_DU_SABLE = ['#e0a350', '#d79743', '#ca8936', '#b9792f'];
// Leur surface, à chaque instant : des rides qui glissent vers le milieu ; en spirale, si c'est un tourbillon.
function surfaceDuSable(tourbillon, duree) {
    const tremble = bruit(141, 34);
    return (ctx, t) => {
        const image = ctx.getImageData(0, 0, L, H);
        const memoire = new Uint32Array(image.data.buffer);
        const [encre, clair, creux] = ['#a5662a', '#f0c27a', '#a86c2a'].map((c) => enMemoire(rvb(c)));
        const tons = TONS_DU_SABLE.map((c) => enMemoire(rvb(c)));
        const tours = Math.round(duree / (tourbillon ? 800 : 2400)); // des rides entières : la boucle est sans saut
        for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < L; x++, o++) {
            const dedans = bord(x, y);
            if (dedans <= 0) continue;
            const [dx, dy] = [x - TROU.milieu[0], (y - TROU.milieu[1]) / PLAT];
            const d = Math.hypot(dx, dy);
            const large = tourbillon ? 26 : 24;
            const phase = reste(d / large + (tours * t) / duree + (tourbillon ? (2 * Math.atan2(dy, dx)) / TOUR : 0) + 0.16 * tremble(x, y), 1);
            const u = d / TROU.rayon;
            memoire[o] = dedans < 2 ? encre : dedans < 5 ? creux : phase < (tourbillon ? 0.16 : 0.09) ? creux : phase < (tourbillon ? 0.28 : 0.16) ? clair : tons[u < 0.16 && tourbillon ? 3 : u < 0.36 ? 2 : u < 0.7 ? 1 : 0];
        }
        ctx.putImageData(image, 0, 0);
        if (tourbillon) { pastille(ctx, ...TROU.milieu, 15, 8, '#8a5420'); pastille(ctx, TROU.milieu[0], TROU.milieu[1] + 1, 10, 5, '#5e3714'); }
    };
}
// Un Mario englouti : le sable se referme en ronds.
const engloutir = (ctx, _mario, g) => { if (g.mort >= 700) return; const u = g.mort / 700; for (const [r, teinte] of [[8 + 16 * u, SABLE.creux], [6 + 15 * u, TONS_DU_SABLE[1]], [2 + 9 * u, SABLE.bord], [1 + 7 * u, TONS_DU_SABLE[2]]]) pastille(ctx, g.x, g.y, r, r * 0.45, teinte); };
function sables(qui) {
    const lieu = DESERT();
    const cas = (tourbillon, acteurs, duree = 11200) => ({ ...lieu, ...trou(tourbillon), acteurs, aPlat: surfaceDuSable(tourbillon, duree), mourir: engloutir, barre: true, peindre: rougir });
    return quatreJouees(qui, [
        cas(false, [{ qui: 'bowser', chemin: [[60, 150], [252, 150], { attend: 2700 }, [DROITE, 150]] }]),
        cas(true, [{ qui: 'bowser', chemin: [[84, 118], [196, 122], { attend: 9000 }, [420, 186], { attend: 300 }, [250, 206], [60, 180], { attend: 9000 }] }]),
        cas(false, [{ qui: 'bowser', forme: 'boule', depart: 700, chemin: [[GAUCHE, 140], [DROITE, 146], { attend: 500 }, [DROITE, 172], [GAUCHE, 160]] }]),
        cas(false, [{ qui: 'bowser', chemin: [[424, 146], [425, 146], { attend: 20000 }] }, ...suivis([[70, 126], [30, 176], [-10, 150]], [[-6, -10], [-10, 12], [-16, 0]]), ...suivis([[-30, 172], [-46, 118]]).map((m) => ({ ...m, depart: 4600 }))]),
    ]);
}

// --- la glace, telle qu'il l'a choisie : on y met longtemps à changer de vitesse, moins en boule ---
// Les touches qu'il tient : gauche et droite, et bas s'il s'en sert ; tenue : une direction.
function touches(ctx, x, y, tenue = '', lesquelles = 'gd') {
    for (const [k, cap] of [...lesquelles].entries()) {
        const [px, tient] = [x + k * 34, tenue.includes(cap)];
        ctx.fillStyle = '#26406e'; ctx.beginPath(); ctx.roundRect(px, y, 30, 30, 6); ctx.fill();
        ctx.fillStyle = tient ? '#ffd23a' : '#f4faff'; ctx.beginPath(); ctx.roundRect(px + 2, y + (tient ? 4 : 2), 26, 24, 5); ctx.fill();
        ctx.fillStyle = tient ? '#7a4a00' : '#8aa4c8';
        ctx.save(); ctx.translate(px + 15, y + (tient ? 16 : 14)); ctx.rotate({ g: Math.PI, d: 0, b: Math.PI / 2 }[cap]);
        ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -7); ctx.lineTo(-5, 7); ctx.fill(); ctx.restore();
    }
}
// Un trait sur la glace, en pointillé : là où la touche a changé, puis là où il s'arrête enfin.
const trait = (ctx, x, teinte) => { ctx.fillStyle = teinte; for (let y = 88; y < 214; y += 12) ctx.fillRect(Math.round(x) - 1, y, 3, 7); };
// Ce que la glace fait voir quand il dérape : deux rayures derrière ses pieds, et des éclats devant.
const VERS_LA = { d: 1, g: -1 };
function rayures(ctx, images, n) {
    images[n].gens.forEach((_, k) => {
        for (let i = Math.max(1, n - 24); i <= n; i++) {
            const [g, avant] = [images[i].gens[k], images[i - 1].gens[k]];
            if (g.sol !== 'glace' || !g.touche || g.vx * VERS_LA[g.touche] > -4) continue; // il glisse à l'envers de sa touche
            const age = (n - i) * 80;
            for (const cote of [-5, 4]) { ctx.fillStyle = age < 1200 ? '#f2fbff' : '#dbf2fd'; ctx.fillRect(Math.round(Math.min(g.x, avant.x)), Math.round(g.y + cote), Math.ceil(Math.abs(g.x - avant.x)) + 1, 2); }
            if (age < 400) for (let m = 0; m < 5; m++) { const [a, b, c] = [0, 1, 2].map((q) => hasard(40 + i, 3 * m + q)); const s = age / 1000; const large = g.forme === 'boule' ? 24 : 18; pastille(ctx, g.x + Math.sign(g.vx) * (large + (30 + 60 * a) * s), g.y - (60 + 50 * b) * s + 260 * s * s + 6 * (c - 0.5), 1.6, 1.6, c < 0.5 ? '#ffffff' : '#8dbbe2'); }
        }
    });
}
function glace(qui) {
    const lac = gelerDans(L, H, ronds([[300, 146, 178], [210, 150, 110], [430, 150, 130]], 67, { plat: 0.62, bosses: 8 }), 64);
    const sol = etaler(creerSol('neige', { graine: 3 }), 40, 60, L, H);
    const demiTour = (forme) => {
        const boule = forme === 'boule';
        // il arrive de la neige, lancé, puis change de direction
        const chemin = [[boule ? -120 : 20, 160], { vers: 'd', ms: boule ? 1800 : 3200 }, { vers: 'g', ms: 9000 }];
        return {
            acteurs: [{ qui: 'bowser', forme, depart: boule ? 1400 : 0, chemin }],
            traces: (ctx, images, n) => {
                const suite = images.slice(0, n + 1).map(({ gens: [g] }) => g);
                const { tourne } = suite.at(-1);
                if (tourne) { trait(ctx, tourne, '#d8401c'); const loin = Math.max(...suite.map(({ x }) => x)); if (suite.at(-1).vx < 0) trait(ctx, loin, '#26406e'); }
                rayures(ctx, images, n);
            },
            dessus: (ctx, images, n) => touches(ctx, 14, 226, images[n].gens[0].vu ? images[n].gens[0].touche : undefined),
        };
    };
    return quatreJouees(qui, [demiTour(), demiTour('boule'),
        { acteurs: [{ qui: 'bowser', chemin: [[GAUCHE, 160], [84, 160], { souffle: 'd' }, [GAUCHE, 160]] }] },
        { acteurs: [{ qui: 'bowser', chemin: [[60, 100], [330, 104], [470, 236], [DROITE + 60, 240]] }, ...suivis([[-8, 90], [-30, 130], [-56, 104]])] },
    ].map((c) => ({ sol, regles: REGLES, solEn: (x, y) => (lac.dedans(x, y) ? 'glace' : null), aPlat: (ctx) => ctx.drawImage(lac.glace, 0, 0), ...c })), 9600);
}

// --- les arbres ---
const solDeForet = () => etaler(creerSol('foret', { graine: 4 }), 100, 40, L, H);
const grand = (x, y, plus = {}) => ({ genre: 'arbre', vue: decors.grandArbre(1, 168), x, y, rayon: 30, ...plus });
// se cacher derrière : Bowser s'y arrête, puis repart
function cachette(qui) {
    const sol = solDeForet();
    const elements = [grand(270, 222)];
    const acteurs = [{ qui: 'bowser', chemin: [[60, 172], [270, 166], { attend: 3600 }, [DROITE + 60, 166]] }, ...suivis([[-20, 150], [-44, 196]])];
    return quatreJouees(qui, [['cache'], ['transparent'], ['silhouette'], ['cache', { cachette: true }]].map(([voir, plus]) => ({ sol, elements, acteurs, voir, regles: avec('arbre', plus) })));
}
// La boule touche un arbre de côté, la touche de droite tenue sans la lâcher, puis un autre de face, qu'on lui fait contourner ; deux façons d'en revenir, et la trace de son chemin.
const REBONDS = [REGLES.arbre.renvoie, { part: 0.8, ricoche: true, duree: 560, relance: 120 }];
function rebonds(qui) {
    const sol = solDeForet();
    const elements = [{ genre: 'arbre', vue: decors.grandArbre(5, 140), x: 270, y: 164, rayon: 26 }];
    const tenir = Array.from({ length: 6 }, () => ({ vers: 'd', ms: 9000 }));
    const traces = (ctx, images, n) => {
        const suite = images.slice(0, n + 1).map(({ gens: [g] }) => g).filter((g) => g.vu);
        for (const g of suite) pastille(ctx, g.x, g.y, 2.6, 1.8, g.elan ? '#ff9a3a' : '#fff2a0'); // en orange, son recul
        const chocs = suite.filter((g, k) => k && (g.chocs?.length ?? 0) > (suite[k - 1].chocs?.length ?? 0));
        for (const g of chocs) { ctx.strokeStyle = '#ff5a2a'; ctx.lineWidth = 3; ctx.beginPath(); for (const [dx, dy] of [[-6, -4], [6, -4]]) { ctx.moveTo(g.x - dx, g.y - dy); ctx.lineTo(g.x + dx, g.y + dy); } ctx.stroke(); }
    };
    const cas = (renvoie, y, suite) => ({ sol, elements, acteurs: [{ qui: 'bowser', forme: 'boule', depart: 500, chemin: [[GAUCHE, y], { vers: 'd', ms: 9000 }, ...suite] }], traces, regles: avec('arbre', { renvoie }), dessus: (ctx, images, n) => { const [g] = images[n].gens; touches(ctx, 14, 226, g.vu ? g.touche : '', 'gbd'); } });
    return quatreJouees(qui, [[178, tenir], [164, [{ vers: 'bd', ms: 420 }, ...tenir]]].flatMap(([y, suite]) => REBONDS.map((renvoie) => cas(renvoie, y, suite))), 5600);
}

// --- la forêt : ce qui s'y passerait ---
// Un fourré : des touffes serrées, là où l'on passe, autour de (x, y) ; massif : son rang dans la case ; spores : ses touffes en ont, tant qu'elles ne sont pas parties.
const fourres = new Map();
const vuesDeFougere = (spores) => { if (!fourres.has(spores)) fourres.set(spores, [1, 2, 3].map((g) => [balancements(decors.fougere(g, 54, 0, { spores }), 7), [0.55, 1].map((c) => decors.fougere(g, 54, c)).reverse()])); return fourres.get(spores); };
function fourre({ x, y, rx, ry }, { graine = 6, massif = 0, spores = false } = {}) {
    const de = tirages(graine);
    const touffes = [];
    for (let j = -Math.floor(ry / 17); j <= ry / 17; j++) for (let i = -Math.floor(rx / 40); i <= rx / 40; i++) {
        const [px, py] = [x + (i + (j % 2 ? 0.5 : 0)) * 40 + de(-6, 6), y + j * 17 + de(-3, 3)];
        if (((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 > 1.05) continue;
        const k = Math.floor(de(0, 3));
        const [[vue, pliees], [nue]] = [spores, false].map((s) => vuesDeFougere(s)[k]);
        touffes.push({ genre: 'fougere', vue, nue, pliees, massif, x: Math.round(px), y: Math.round(py), rayon: 20 });
    }
    return touffes;
}
// Deux tuyaux : on prend l'un, qui dit le rang de l'autre (`mene`), où l'on se pose en sortant (`sortie`).
const deuxTuyaux = ([ax, ay], [bx, by]) => { const vue = decors.tuyau(3); return [[ax, ay], [bx, by]].map(([x, y], k) => ({ genre: 'tuyau', vue, x, y, rayon: 34, mene: 1 - k, sortie: [x + 4, y + 36] })); };
const GESTES = [
    [{ qui: 'bowser', chemin: [[60, 200], [DROITE + 60, 200]] }, ...suivis([[-8, 176], [-30, 226], [-56, 200]])],
    [{ qui: 'bowser', forme: 'boule', depart: 900, chemin: [[GAUCHE, 192], [DROITE, 196], [DROITE, 214], [GAUCHE, 214]] }],
    [{ qui: 'bowser', chemin: [[GAUCHE, 204], [136, 204], { souffle: 'd' }, [DROITE, 204]] }],
];
// Ce qui tombe d'un arbre où la boule a buté : l'un des trois objets du jeu, ou rien.
function surprises(qui) {
    const sol = solDeForet();
    const lui = (puis) => ({ qui: 'bowser', forme: 'boule', depart: 500, chemin: [[GAUCHE, 201], [250, 201], [168, 246], { devient: 'bowser' }, ...puis] });
    const dedans = (quoi) => ({ dans: 0, chemin: [[0, 0]], ...quoi });
    return quatreJouees(qui, [
        [lui([[262, 252], [330, 244], [DROITE + 40, 236]]), dedans({ qui: 'toad', chemin: [[0, 0], [DROITE - 60, 236]] })],
        [lui([[262, 252], [306, 224], [DROITE, 214]]), dedans({ qui: 'etoile' })],
        [lui([[262, 256], { attend: 900 }, [330, 224], [DROITE, 220]]), dedans({ qui: 'fantome', flotte: true })],
        [lui([[262, 252], [DROITE, 230]])],
    ].map((acteurs) => ({ sol, elements: [grand(250, 204)], acteurs, regles: REGLES, barre: true })), 8000);
}
// Quatre fougères où l'on ne se cache pas sans fin : elles servent à autre chose, ou elles se défendent.
function fougeres(qui) {
    const sol = solDeForet();
    const grand1 = { x: 262, y: 168, rx: 118, ry: 48 };
    const deux = [{ x: 138, y: 176, rx: 66, ry: 40 }, { x: 368, y: 158, rx: 66, ry: 40 }];
    const mords = (liste) => liste.map((m) => ({ ...m, mord: true }));
    const cas = (massifs, regle, acteurs) => ({ sol, massifs, elements: massifs.flatMap((m, massif) => fourre(m, { massif, graine: 6 + massif, spores: Boolean(regle.spores) })), acteurs, regles: avec('fougere', regle), barre: true, peindre: rougir });
    return quatreJouees(qui, [
        cas([grand1], { freine: 0.32 }, [{ qui: 'bowser', chemin: [[120, 170], [450, 166], [452, 74], [250, 60], [60, 66], { attend: 9000 }] }, ...mords(suivis([[50, 150], [30, 196], [4, 168]]))]),
        cas(deux, {}, [{ qui: 'bowser', chemin: [[GAUCHE, 226], [100, 222], [160, 206], [278, 232], [362, 196], { attend: 900 }, [440, 236], [DROITE + 40, 240]] }, { qui: 'toad', tapi: true, chemin: [[168, 186], [214, 222], [DROITE, 236]] }, { qui: 'mario', tapi: true, suit: 0, mord: true, chemin: [[384, 170]] }]),
        cas([grand1], { spores: 7000 }, [{ qui: 'bowser', chemin: [[60, 170], [400, 166], [452, 112], [420, 50], [260, 42], { attend: 9000 }] }, ...mords(suivis([[-8, 150], [-24, 196], [-50, 168]]))]),
        cas([grand1], { piranha: 2400 }, [{ qui: 'bowser', chemin: [[96, 172], [236, 172], { attend: 20000 }, [120, 60], [330, 44], [DROITE, 40]] }, ...suivis([[40, 150], [-10, 196], [-40, 168]])]),
    ], 9600);
}
// Il prend le tuyau, qui rentre dans le sol, puis revient : il le reprend dans l'autre sens. Et la boule le prend aussi.
function tuyau(qui) {
    const sol = solDeForet();
    const elements = deuxTuyaux([140, 196], [398, 130]);
    return quatreJouees(qui, [
        [{ qui: 'bowser', chemin: [[40, 200], [140, 200], [452, 214], [470, 150], { attend: 1500 }, [398, 134], [60, 246], { attend: 9000 }] }, ...suivis([[-30, 180], [-52, 222]])],
        [{ qui: 'bowser', forme: 'boule', depart: 700, chemin: [[GAUCHE, 196], [140, 196], [330, 232], [230, 60], { attend: 1700 }, [300, 60], [398, 130], [250, 246], [DROITE, 246]] }],
    ].map((acteurs) => ({ sol, elements, acteurs })), 11200);
}
// Le tuyau redessiné, deux fois plus grand, et ce qui peut pousser dessus.
function decosDuTuyau(qui) {
    const sol = etaler(creerSol('foret', { graine: 4 }), 100, 40, L / 2, Math.ceil(H / 2));
    return quatreJouees(qui, ['rien', 'herbe', 'lierre', 'champignons'].map((deco) => ({ sol: etaler(sol, 0, 0, L, H), elements: [{ genre: 'tuyau', vue: decors.tuyau(3, deco), x: 88, y: 92, rayon: 34 }], acteurs: [{ qui: 'bowser', chemin: [[186, 100], { attend: 9000 }] }], zoom: [L / 4, H / 4, 2] })), 1280);
}

// --- la lande hantée : la tombe, à pied, en boule, au feu, et les Mario ---
function tombe(qui) {
    const sol = etaler(creerSol('marais', { graine: 9, teintes: LANDE }), 260, 420, L, H);
    const elements = [{ genre: 'tombe', vue: decors.tombe(1, 80), x: MILIEU[0], y: MILIEU[1], rayon: 24 }];
    const gestes = [[{ qui: 'bowser', chemin: [[GAUCHE, 194], [DROITE, 200]] }], GESTES[1], GESTES[2], GESTES[0]];
    return quatreJouees(qui, gestes.map((acteurs) => ({ sol, teinte: ombreBleue, elements, acteurs, regles: REGLES })));
}

const SCENES = { cactus, fins, sables, glace, cachette, rebonds, surprises, fougeres, tuyau, decosDuTuyau, tombe };
export const NOMS_DES_SCENES = Object.keys(SCENES);
export const preparer = async (nom) => SCENES[nom](await chargerLieux());
