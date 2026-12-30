// Ce qu'un même geste fait, ou pourrait faire, dans chaque biome (T-0135) : quatre cases par aperçu, jouées par regles.js, les mêmes gens au même endroit. Rien n'est joué d'avance : d'une case à l'autre, on ne change que les réglages d'une règle, ou ce qu'on en voit.
import * as decors from './decors.js';
import { TOUR, balancements, pastille, tirages } from './dessin.js';
import { hasard } from '../../../flammes.js';
import { dessinerAnimation } from '../../../animations.js';
import { REGLES, bouffee, dessinerUn } from './regles.js';
import { CASE, VASE, chargerLieux, etaler, gelerDans, genreDuSol, ombreBleue, ombreChaude, quatreJouees, ronds, vaseVisible } from './scenes.js';
import { LANDE } from './variantes.js';
import { creerSol } from './sols.js';

const [L, H] = CASE;
const [GAUCHE, DROITE] = [-34, L + 40];
const MILIEU = [250, 200];
const avec = (genre, plus) => ({ ...REGLES, [genre]: { ...REGLES[genre], ...plus } });
// Deux ou trois Mario derrière Bowser, chacun un peu à côté.
const suivis = (departs, ecarts = [[0, -20], [-14, 20], [-34, 0]]) => departs.map((ou, k) => ({ qui: 'mario', suit: 0, ecart: ecarts[k], chemin: [ou] }));

// --- la vase : ce qu'on en voit, la règle étant choisie, deux fois moins vite pour tous ---
function boue(qui) {
    const sol = etaler(creerSol('marais', { graine: 5 }), ...VASE, L, H);
    const solEn = genreDuSol(sol, 'vase', ['vase', 'seche']);
    const acteurs = [{ qui: 'bowser', chemin: [[74, 160], [DROITE + 60, 160]] }, ...suivis([[20, 134], [-4, 192], [-30, 160]])];
    return quatreJouees(qui, [{ trace: true }, { jets: true }, { creve: true }, { salit: true }].map((effets) => ({ sol, solEn, acteurs, ...vaseVisible(solEn, effets) })));
}

// --- le cactus : il pique tout le monde ; comment on le voit ---
// Une épine, plantée ou qui tombe : un trait clair cerné de sombre.
function epine(ctx, x, y, angle, long) {
    for (const [large, teinte] of [[3.4, '#3a2a10'], [1.6, '#fbf2c4']]) { ctx.strokeStyle = teinte; ctx.lineWidth = large; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(Math.round(x), Math.round(y)); ctx.lineTo(Math.round(x + long * Math.cos(angle)), Math.round(y + long * Math.sin(angle))); ctx.stroke(); }
}
// Celles qu'il a sur lui, du côté du cactus, `age` ms après : elles tombent l'une après l'autre. haut : sa taille, px.
function epinesSur(ctx, { x, y, pique }, age, haut, combien, tient = 2600) {
    for (let k = 0; k < combien; k++) {
        const [a, b, c] = [0, 1, 2].map((n) => hasard(51, 3 * k + n));
        const chute = (age - tient * (0.45 + 0.55 * (k / combien))) / 1000;
        const cote = -pique * (0.26 + 0.12 * a) * haut;
        const [px, py] = [x + cote * (chute > 0 ? 1 + 0.5 * chute : 1), y - haut * (0.18 + 0.62 * ((k + b) / combien))];
        const bas = Math.min(y + 2, py + (chute > 0 ? 420 * chute * chute : 0));
        if (chute > 0.7) continue;
        epine(ctx, px, bas, (pique < 0 ? 0 : Math.PI) + 0.9 * (c - 0.5) + (chute > 0 ? 3 * chute : 0), 0.07 * haut + 3);
    }
}
// Un éclat, là où l'on se cogne : une étoile blanche et jaune qui s'ouvre et s'en va.
function eclat(ctx, x, y, age, taille = 20) {
    if (age < 0 || age >= 320) return;
    const u = age / 320;
    const r = taille * (0.5 + 0.7 * u);
    for (const [part, teinte] of [[1, '#d8401c'], [0.8, '#ffd23a'], [0.5, '#ffffff']]) {
        ctx.fillStyle = teinte;
        ctx.beginPath();
        for (let k = 0; k < 16; k++) { const a = (k / 16) * TOUR; const l = r * part * (k % 2 ? 0.42 + 0.3 * u : 1); ctx.lineTo(Math.round(x + l * Math.cos(a)), Math.round(y + l * Math.sin(a))); }
        ctx.fill();
    }
}
const dernier = (coups) => coups.findLast((c) => c >= 0) ?? Infinity; // ms depuis le dernier point perdu
// Un Mario piqué : il sursaute, tombe à plat ventre, clignote et s'en va.
const TOMBE = { sursaute: 400, sol: 1000, fini: 1500 };
function tomber(ctx, mario, g, plus = () => {}) {
    const age = g.mort;
    const cap = g.pique < 0 ? 'd' : 'g'; // il regarde le cactus
    if (age >= TOMBE.fini) { bouffee(ctx, g.x + 12 * g.pique, g.y + 6, age - TOMBE.fini); return; }
    if (age > TOMBE.sol && Math.floor(age / 80) % 2) return;
    const saut = age < TOMBE.sursaute ? 4 * 12 * (age / TOMBE.sursaute) * (1 - age / TOMBE.sursaute) : 0;
    const x = g.x + 12 * g.pique * Math.min(1, age / TOMBE.sursaute);
    dessinerAnimation(ctx, mario, age < TOMBE.sursaute ? 'sursaute' : 'tombe_a_plat_ventre', { serie: cap, temps: age < TOMBE.sursaute ? 260 : 120 + age - TOMBE.sursaute, x: Math.round(x), y: Math.round(g.y - saut) });
    plus(ctx, { ...g, x, y: g.y - saut }, age);
}
// Un Mario qui s'envole en tournant, et retombe hors de vue.
function voler(ctx, mario, g) {
    const s = g.mort / 1000;
    const [x, y] = [g.x + g.pique * 120 * s, g.y - 260 * s + 300 * s * s];
    if (y > H + 60) return;
    pastille(ctx, x, g.y, Math.max(2, 9 - 6 * s), Math.max(1, 3 - 2 * s), 'rgba(80, 40, 10, 0.35)');
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - 18));
    ctx.rotate(g.pique * Math.floor(s * 12) * (Math.PI / 4));
    ctx.imageSmoothingEnabled = false;
    dessinerAnimation(ctx, mario, 'tombe', { serie: 'b', temps: g.mort, x: 0, y: 18 });
    ctx.restore();
}
const rougi = (() => { // sa silhouette en rouge, par-dessus lui, le temps d'un battement
    const calque = Object.assign(document.createElement('canvas'), { width: 180, height: 180 });
    return (ctx, bowser, g, teinte = '#ff3a2a') => {
        const p = calque.getContext('2d');
        p.globalCompositeOperation = 'source-over';
        p.clearRect(0, 0, 180, 180);
        dessinerUn(p, bowser, g.forme, { ...g, x: 90, y: 140 });
        p.globalCompositeOperation = 'source-atop';
        p.globalAlpha = 0.62; p.fillStyle = teinte; p.fillRect(0, 0, 180, 180); p.globalAlpha = 1;
        ctx.drawImage(calque, Math.round(g.x) - 90, Math.round(g.y) - 140);
        return true;
    };
})();
function cactus(qui) {
    const sol = etaler(creerSol('desert', { graine: 13 }), 90, 160, L, H);
    const elements = [{ genre: 'cactus', vue: decors.cactus(1, 112), x: MILIEU[0], y: MILIEU[1], rayon: 15 }];
// Bowser s'y pique, en fait le tour, et attend plus loin ; deux Mario, qui vont droit vers lui, s'y piquent à leur tour, et le troisième passe à côté
    const acteurs = [{ qui: 'bowser', chemin: [[110, 204], [250, 204], [250, 252], [410, 206], { attend: 9000 }] }, ...[[-14, 196, 2000], [-40, 208, 2400], [-20, 256, 3300]].map(([x, y, depart], k) => ({ qui: 'mario', suit: 0, depart, ecart: [[0, -14], [-8, 4], [-20, 24]][k], chemin: [[x, y]] }))];
    const battre = (c) => c < 640 && Math.floor(c / 80) % 2 === 0;
    const seuls = (faire) => (ctx, images, n) => { for (const g of images[n].gens) if (g.vu && g.qui === 'bowser' && dernier(g.coups) < 4000) faire(ctx, g, dernier(g.coups)); };
    const facons = [
        {}, // rien que la barre, comme au contact d'un Mario aujourd'hui
        { regles: avec('cactus', { recul: true }), mourir: (ctx, mario, g) => tomber(ctx, mario, g), peindre: (ctx, lui, g) => g.qui === 'bowser' && battre(dernier(g.coups)) && rougi(ctx, lui, g) },
        { mourir: (ctx, mario, g) => tomber(ctx, mario, g, (c, la, age) => { if (age < TOMBE.sursaute + 160) epinesSur(c, la, 0, 34, 4); }), dessus: seuls((ctx, g, age) => epinesSur(ctx, g, age, 58, 6)) },
        { regles: avec('cactus', { recul: true }), mourir: voler, dessus: (ctx, images, n) => { for (const g of images[n].gens) if (g.vu) { const age = g.qui === 'mario' ? g.mort ?? Infinity : dernier(g.coups); if (age < 320) eclat(ctx, MILIEU[0] + 17 * g.pique, g.y - (g.qui === 'mario' ? 18 : 28), age, g.qui === 'mario' ? 15 : 24); } } },
    ];
    return quatreJouees(qui, facons.map((facon) => ({ sol, teinte: ombreChaude, elements, acteurs, regles: REGLES, barre: true, ...facon })), 9600);
}

// --- la glace : le demi-tour ---
// Les deux touches, et celle qu'il tient.
function touches(ctx, x, y, tenue) {
    for (const [k, cap] of ['g', 'd'].entries()) {
        const [px, tient] = [x + k * 34, tenue === cap];
        ctx.fillStyle = '#26406e'; ctx.beginPath(); ctx.roundRect(px, y, 30, 30, 6); ctx.fill();
        ctx.fillStyle = tient ? '#ffd23a' : '#f4faff'; ctx.beginPath(); ctx.roundRect(px + 2, y + (tient ? 4 : 2), 26, 24, 5); ctx.fill();
        ctx.fillStyle = tient ? '#7a4a00' : '#8aa4c8';
        const [cx, cy, sens] = [px + 15, y + (tient ? 16 : 14), k ? 1 : -1];
        ctx.beginPath(); ctx.moveTo(cx + 7 * sens, cy); ctx.lineTo(cx - 5 * sens, cy - 7); ctx.lineTo(cx - 5 * sens, cy + 7); ctx.fill();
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
export const GLISSES = [{ prise: 0.8 }, { prise: 1.6 }, { prise: 2.4 }, { prise: 0.8, forme: 'boule' }];
function demiTour(qui) {
    const lac = gelerDans(L, H, ronds([[300, 146, 178], [210, 150, 110], [430, 150, 130]], 67, { plat: 0.62, bosses: 8 }), 64);
    const sol = etaler(creerSol('neige', { graine: 3 }), 40, 60, L, H);
    return quatreJouees(qui, GLISSES.map(({ prise, forme }) => {
        const boule = forme === 'boule';
        // il arrive de la neige, lancé
        const chemin = [[boule ? -120 : 20, 160], { vers: 'd', ms: boule ? 1800 : 3200 }, { vers: 'g', ms: 9000 }];
        return {
            sol, regles: avec('glace', { prise }), acteurs: [{ qui: 'bowser', forme, depart: boule ? 1400 : 0, chemin }], solEn: (x, y) => (lac.dedans(x, y) ? 'glace' : null), aPlat: (ctx) => ctx.drawImage(lac.glace, 0, 0),
            traces: (ctx, images, n) => {
                const suite = images.slice(0, n + 1).map(({ gens: [g] }) => g);
                const { tourne } = suite.at(-1);
                if (tourne) { trait(ctx, tourne, '#d8401c'); const loin = Math.max(...suite.map(({ x }) => x)); if (suite.at(-1).vx < 0) trait(ctx, loin, '#26406e'); }
                rayures(ctx, images, n);
            },
            dessus: (ctx, images, n) => touches(ctx, 14, 226, images[n].gens[0].vu ? images[n].gens[0].touche : undefined),
        };
    }), 8000);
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
function boule(qui) {
    const sol = solDeForet();
    const vue = decors.grandArbre(1, 168);
    const elements = [grand(...MILIEU, { souche: decors.souche(vue) })];
    const acteurs = [{ qui: 'bowser', forme: 'boule', depart: 700, chemin: [[GAUCHE, 201], [DROITE, 201], [DROITE, 214], [GAUCHE, 214]] }];
    const parLaDroite = [{ qui: 'bowser', forme: 'boule', depart: 700, chemin: [[GAUCHE, 196], [DROITE, 196], [GAUCHE, 176]] }];
    return quatreJouees(qui, [{}, { boule: 'rebond' }, { boule: 'secoue' }, { boule: 'couche' }].map((plus) => ({ sol, elements, acteurs: plus.boule === 'rebond' ? parLaDroite : acteurs, regles: avec('arbre', plus) })), 6400);
}
function feu(qui) {
    const sol = solDeForet();
    const brulee = decors.arbreMort(5, 100, decors.BRULE);
    const petits = [[238, 206, 1], [336, 188, 5], [428, 212, 3]].map(([x, y, g]) => ({ genre: 'arbre', vue: decors.grandArbre(g, 124), brulee, x, y, rayon: 26 }));
    const acteurs = [{ qui: 'bowser', chemin: [[GAUCHE, 208], [112, 208], { souffle: 'd' }, [DROITE, 208]] }];
    return quatreJouees(qui, [{}, { feu: 'tronc' }, { feu: 'gagne' }, { brule: false }].map((plus) => ({ sol, elements: petits, acteurs, regles: avec('arbre', plus) })), 12800);
}

// --- la forêt : ce qui s'y passerait ---
// Un fourré : des touffes serrées, là où l'on passe, autour de (x, y).
function fourre(x, y, [rx, ry], graine = 6) {
    const vues = [1, 2, 3].map((g) => [balancements(decors.fougere(g), 7), [0.55, 1].map((c) => decors.fougere(g, 54, c)).reverse()]);
    const de = tirages(graine);
    const touffes = [];
    for (let j = -Math.floor(ry / 17); j <= ry / 17; j++) for (let i = -Math.floor(rx / 40); i <= rx / 40; i++) {
        const [px, py] = [x + (i + (j % 2 ? 0.5 : 0)) * 40 + de(-6, 6), y + j * 17 + de(-3, 3)];
        if (((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 > 1.05) continue;
        const [vue, pliees] = vues[Math.floor(de(0, 3))];
        touffes.push({ genre: 'fougere', vue, pliees, x: Math.round(px), y: Math.round(py), rayon: 20 });
    }
    return touffes;
}
// Deux tuyaux : on prend le premier, qui dit le rang du second (`mene`) ; l'autre, où l'on s'y pose en sortant (`sortie`).
const deuxTuyaux = ([ax, ay], [bx, by]) => { const vue = decors.tuyau(3); return [{ genre: 'tuyau', vue, x: ax, y: ay, rayon: 34, mene: 1 }, { genre: 'tuyau', vue, x: bx, y: by, rayon: 34, sortie: [bx + 4, by + 34] }]; };
const GESTES = [
    [{ qui: 'bowser', chemin: [[60, 200], [DROITE + 60, 200]] }, ...suivis([[-8, 176], [-30, 226], [-56, 200]])],
    [{ qui: 'bowser', forme: 'boule', depart: 900, chemin: [[GAUCHE, 192], [DROITE, 196], [DROITE, 214], [GAUCHE, 214]] }],
    [{ qui: 'bowser', chemin: [[GAUCHE, 204], [136, 204], { souffle: 'd' }, [DROITE, 204]] }],
];
// Quatre idées, une par case.
function idees(qui) {
    const sol = solDeForet();
    const vue = decors.grandArbre(1, 168);
    const souche = decors.souche(vue);
    return quatreJouees(qui, [
        // caché dans les fougères, il en sort de l'autre côté ; les Mario cherchent où il est entré
        { sol, elements: fourre(262, 176, [128, 50]), acteurs: [{ qui: 'bowser', chemin: [[96, 176], [250, 172], { attend: 4200 }, [300, 60], [DROITE + 60, 40]] }, ...suivis([[20, 156], [-6, 200]])] },
        { sol, elements: deuxTuyaux([150, 206], [404, 122]), acteurs: [{ qui: 'bowser', chemin: [[56, 206], [150, 206], [DROITE + 80, 158]] }, ...suivis([[-14, 186], [-36, 226]])] },
        { sol, barre: true, elements: [grand(250, 200)], regles: avec('arbre', { boule: 'secoue', toad: true }), acteurs: [
            { qui: 'bowser', forme: 'boule', depart: 700, chemin: [[GAUCHE, 204], [420, 204], { devient: 'bowser' }, [300, 232], [GAUCHE, 236]] },
            { qui: 'toad', dans: 0, chemin: [[262, 214], [320, 234], { attend: 9000 }] }] },
        { sol, elements: [grand(220, 176, { souche })], regles: avec('arbre', { boule: 'couche', ecrase: true }), acteurs: [
            { qui: 'bowser', forme: 'boule', depart: 1500, chemin: [[GAUCHE, 180], [150, 180], [226, 180], [250, 120], [150, 60], [GAUCHE, 40]] }, ...[[DROITE - 20, 172], [DROITE + 16, 192], [DROITE + 54, 166]].map((ou) => ({ qui: 'mario', chemin: [ou, [GAUCHE - 60, ou[1]]] }))] },
    ].map((c) => ({ regles: REGLES, ...c })), 9600);
}
function fougeres(qui) {
    const sol = solDeForet();
    const elements = fourre(262, 190, [118, 46]);
    const parDessus = [{ qui: 'bowser', chemin: [[330, 70], { attend: 2600 }, [430, 250], [DROITE + 60, 256]] }, ...suivis([[70, 214], [40, 176], [16, 232]])];
    return quatreJouees(qui, [...GESTES, parDessus].map((acteurs) => ({ sol, elements, acteurs, regles: REGLES })));
}
function tuyaux(qui) {
    const sol = solDeForet();
    const elements = deuxTuyaux([176, 200], [398, 122]);
    const vient = (qui1) => ({ qui: 'bowser', ...qui1, chemin: [[GAUCHE, 200], [176, 200], [DROITE + 80, 158]] });
    const contourne = [{ qui: 'bowser', chemin: [[330, 206], [330, 204], { attend: 3000 }, [DROITE + 60, 220]] }, ...suivis([[20, 196], [-10, 214], [-36, 190]])];
    const auFeu = [{ qui: 'bowser', chemin: [[GAUCHE, 200], [66, 200], { souffle: 'd' }, [66, 252], [DROITE, 252]] }];
    return quatreJouees(qui, [[vient({})], [vient({ forme: 'boule', depart: 900 })], auFeu, contourne].map((acteurs) => ({ sol, elements, acteurs, regles: REGLES })));
}

// --- la lande hantée : la tombe, à pied, en boule, au feu, et les Mario ---
function tombe(qui) {
    const sol = etaler(creerSol('marais', { graine: 9, teintes: LANDE }), 260, 420, L, H);
    const elements = [{ genre: 'tombe', vue: decors.tombe(1, 80), x: MILIEU[0], y: MILIEU[1], rayon: 24 }];
    const gestes = [[{ qui: 'bowser', chemin: [[GAUCHE, 194], [DROITE, 200]] }], GESTES[1], GESTES[2], GESTES[0]];
    return quatreJouees(qui, gestes.map((acteurs) => ({ sol, teinte: ombreBleue, elements, acteurs, regles: REGLES })));
}

const SCENES = { boue, cactus, demiTour, cachette, boule, feu, idees, fougeres, tuyaux, tombe };
export const NOMS_DES_SCENES = Object.keys(SCENES);
export const preparer = async (nom) => SCENES[nom](await chargerLieux());
