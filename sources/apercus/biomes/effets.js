// Ce qu'un même geste fait, ou pourrait faire, dans chaque biome (T-0135) : deux ou quatre cases par aperçu, jouées par regles.js, les mêmes gens au même endroit. Rien n'est joué d'avance : d'une case à l'autre, on ne change que les réglages d'une règle, ou ce qu'on en voit.
import * as decors from './decors.js';
import { REGLES, dessinerUn } from './regles.js';
import { TOUR, balancements, pastille, pinceauDe, poserTampon, tirages, toile } from './dessin.js';
import { hasard } from '../../../flammes.js';
import { dessinerAnimation, poseA } from '../../../animations.js';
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
    return quatreJouees(qui, [{ garde: 3600, legeres: true }, { garde: 9000 }].map((traces) => ({ sol, solEn, acteurs, ...vaseVisible(solEn, traces) })));
}

// --- le cactus : il pique tout le monde ; comment on le voit ---
const dernier = (coups) => coups.findLast((c) => c >= 0) ?? Infinity; // ms depuis le dernier point perdu
// Un Mario piqué : il sursaute, tombe à plat ventre du côté où il allait, puis disparaît, d'une façon ou d'une autre : fin(ctx, pose, x, y, ms), pose : un tampon.
const TOMBE = { sursaute: 380, sol: 1050 }; // ms
// Allongé vers le haut ou vers le bas : ses planches ne l'ont que de côté. La pose vient de son dos quand il nage, le torse et les jambes raccourcis, comme on les voit d'en haut ; vers le bas, la même, retournée.
const couches = new Map();
function coucher(mario, cap, temps, surLeCote) {
    const cote = cap === 'g' ? 'g' : 'd';
    const debout = temps < 120; // il bascule
    const cle = `${cap}|${surLeCote}|${debout}`;
    if (couches.has(cle)) return couches.get(cle);
    const p = pinceauDe(toile(90, 90));
    let vue;
    if (surLeCote || cap === 'd' || cap === 'g') {
        dessinerAnimation(p, mario, 'tombe_a_plat_ventre', { serie: cote, temps: debout ? 300 : 500, x: 45, y: 60 });
        vue = { image: p.canvas, ax: 45, ay: 60 };
    } else {
        const { sx, sy, largeur, hauteur } = poseA(mario, 'nage', 'h', 210);
        let haut = 0;
        if (cap === 'b') { p.translate(largeur, 90); p.rotate(Math.PI); }
        for (let y = 0; y < hauteur; y++) if (debout || y < 0.7 * hauteur || y % 2) p.drawImage(mario.feuille, sx, sy + y, largeur, 1, 0, haut++, largeur, 1);
        vue = { image: p.canvas, ax: largeur >> 1, ay: cap === 'b' ? 90 - 8 : haut };
    }
    couches.set(cle, vue);
    return vue;
}
const DE_COTE = { h: [0, 1], b: [0, -1], d: [-1, 0], g: [1, 0] }; // le côté d'où il venait
const tomber = ({ surLeCote = false, fin }) => (ctx, mario, g) => {
    const age = g.mort;
    const [dx, dy] = DE_COTE[g.contreQuoi];
    const cap = surLeCote && dy ? (g.pique < 0 ? 'd' : 'g') : g.contreQuoi;
    const part = Math.min(1, age / TOMBE.sursaute);
    const [x, y] = [g.x + 12 * dx * part, g.y + 12 * dy * part];
    if (age < TOMBE.sursaute) { dessinerAnimation(ctx, mario, 'sursaute', { serie: g.contreQuoi, temps: 260, x: Math.round(x), y: Math.round(y - 4 * 7 * part * (1 - part)) }); return; }
    const pose = coucher(mario, cap, age - TOMBE.sursaute, surLeCote);
    if (age < TOMBE.sol) poserTampon(ctx, pose, x, y); else fin(ctx, pose, x, y, age - TOMBE.sol);
};
// Quatre façons de disparaître, une fois au sol.
const clignoter = (ctx, pose, x, y, ms) => { if (ms < 800 && Math.floor(ms / 80) % 2) poserTampon(ctx, pose, x, y); };
function effacer(ctx, pose, x, y, ms) { // il s'en va par petits carrés
    const u = ms / 640;
    if (u >= 1) return;
    const p = pinceauDe(toile(pose.image.width, pose.image.height));
    p.drawImage(pose.image, 0, 0);
    for (let j = 0, k = 0; j < pose.image.height; j += 2) for (let i = 0; i < pose.image.width; i += 2, k++) if (hasard(71, k) < u) p.clearRect(i, j, 2, 2);
    poserTampon(ctx, { ...pose, image: p.canvas }, x, y);
}
function etoiler(ctx, _pose, x, y, ms) { // il éclate en petites étoiles
    if (ms >= 520) return;
    const u = ms / 520;
    for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k / 5) * TOUR;
        const loin = 6 + 26 * (1 - (1 - u) ** 2);
        const [cx, cy, r] = [x + loin * Math.cos(a), y - 10 + 0.8 * loin * Math.sin(a), 6.5 * (1 - 0.75 * u)];
        for (const [plus, teinte] of [[1.6, '#7a4a00'], [0, '#ffd23a']]) { ctx.fillStyle = teinte; ctx.beginPath(); for (let n = 0; n < 10; n++) { const b = -Math.PI / 2 + (n / 10) * TOUR; const l = (r + plus) * (n % 2 ? 0.5 : 1); ctx.lineTo(cx + l * Math.cos(b), cy + l * Math.sin(b)); } ctx.fill(); }
    }
}
function rapetisser(ctx, { image, ax, ay }, x, y, ms) { // il rapetisse, par paliers, jusqu'à rien
    const part = [1, 0.72, 0.48, 0.28, 0.14][Math.floor(ms / 90)];
    if (!part) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y - 10 * (1 - part)));
    ctx.scale(part, part);
    ctx.drawImage(image, -ax, -ay);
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
const DESERT = () => ({ sol: etaler(creerSol('desert', { graine: 13 }), 90, 160, L, H), teinte: ombreChaude });
// Quatre Mario qui s'y piquent, l'un après l'autre : par la gauche, par le bas, par la droite et par le haut.
const PIQUES = [[[96, 201], 0], [[252, 296], 1500], [[438, 203], 1500], [[273, 60], 4300]].map(([ou, depart], k) => ({ qui: 'mario', depart, chemin: [ou, [k === 3 ? ou[0] : MILIEU[0], k % 2 ? MILIEU[1] : ou[1]]] })); // le dernier un peu de côté, sinon le cactus le cacherait
const unCactus = () => [{ genre: 'cactus', vue: decors.cactus(1, 112), x: MILIEU[0], y: MILIEU[1], rayon: 15 }];
function cactus(qui) {
    const lieu = DESERT();
    // Bowser s'y pique par la gauche, en fait le tour, et s'y pique par la droite
    const lui = [{ qui: 'bowser', chemin: [[110, 204], [250, 204], [170, 250], [330, 254], [400, 206], [250, 198], [420, 170], { attend: 9000 }] }];
    const battre = (c) => c < 640 && Math.floor(c / 80) % 2 === 0;
    const peindre = (ctx, elle, g) => g.qui === 'bowser' && battre(dernier(g.coups)) && rougi(ctx, elle, g);
    return quatreJouees(qui, [
        ...[{ force: 80, duree: 150 }, { force: 105, duree: 220, saut: 5 }].map((recul) => ({ ...lieu, elements: unCactus(), acteurs: lui, regles: avec('cactus', { recul }), barre: true, peindre })),
        ...[true, false].map((surLeCote) => ({ ...lieu, elements: unCactus(), acteurs: PIQUES, regles: REGLES, mourir: tomber({ surLeCote, fin: clignoter }) })),
    ], 9600);
}
function fins(qui) {
    const lieu = DESERT();
    return quatreJouees(qui, [clignoter, effacer, etoiler, rapetisser].map((fin) => ({ ...lieu, elements: unCactus(), acteurs: PIQUES, regles: REGLES, mourir: tomber({ fin }) })), 9600);
}

// --- la glace, telle qu'il l'a choisie : on y met longtemps à changer de vitesse, moins en boule ---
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
// la boule bute contre un premier arbre, de face, puis en frôle un second, de côté ; quatre façons d'en revenir
const REBONDS = [{ part: 0.62, glisse: 0.3, duree: 300 }, { part: 0.8, glisse: 0.4, duree: 380, saut: 9 }, { part: 0.62, glisse: 1, duree: 300, relance: 160 }, { part: 0.14, glisse: 0, duree: 160, relance: 1300 }];
function rebonds(qui) {
    const sol = solDeForet();
    const elements = [[2, 172, 204], [5, 372, 158]].map(([g, x, y]) => ({ genre: 'arbre', vue: decors.grandArbre(g, 136), x, y, rayon: 26 }));
    const acteurs = [{ qui: 'bowser', forme: 'boule', depart: 500, chemin: [[GAUCHE, 201], [172, 201], [112, 250], [230, 246], [420, 150], [420, 236], [DROITE, 240]] }];
    return quatreJouees(qui, REBONDS.map((renvoie) => ({ sol, elements, acteurs, regles: avec('arbre', { renvoie }) })), 5600);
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
// Se cacher, oui, mais pas sans fin. Il entre dans le fourré, et y reste ; deux ou trois Mario le suivent.
const SCORE = 1240; // un score de partie, comme le jeu l'écrit ; il y gagne 5 points par seconde
function limiteDesFougeres(qui) {
    const sol = solDeForet();
    const elements = fourre(262, 180, [128, 50]);
    const acteurs = [{ qui: 'bowser', chemin: [[96, 180], [250, 176], { attend: 5600 }, [330, 60], [DROITE + 60, 40]] }, ...suivis([[52, 176], [-24, 146], [-40, 214]]).map((m) => ({ ...m, mord: true }))];
    const score = (ctx, images, n) => {
        const caches = images.slice(0, n + 1).filter(({ gens }) => gens[0].cache).length;
        const texte = `Score : ${SCORE + Math.floor(((n + 1 - caches) * 80) / 200)}`;
        ctx.font = '20px Arial'; ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; ctx.fillRect(L - 142, 0, 142, 32);
        ctx.fillStyle = images[n].gens[0].cache ? '#ffd23a' : '#ffffff';
        ctx.fillText(texte, L - 10, 23);
    };
    return quatreJouees(qui, [{ use: 3000 }, { fouille: 1500 }, { pres: 90 }, {}].map((plus, k) => ({ sol, elements, acteurs, regles: avec('fougere', plus), barre: true, dessus: k === 3 ? score : undefined })), 9600);
}
function limiteDesTuyaux(qui) {
    const sol = solDeForet();
    const elements = deuxTuyaux([150, 206], [404, 122]);
    return quatreJouees(qui, [
        [{ suivent: true }, [[56, 206], [150, 206], [440, 214], { attend: 700 }, [300, 250], [DROITE + 60, 250]]],
        [{ rentre: 5200 }, [[56, 206], [150, 206], [440, 190], { attend: 400 }, [404, 128], { attend: 500 }, [300, 60], [120, 70], [60, 120], { attend: 9000 }]],
    ].map(([plus, chemin]) => ({ sol, elements, acteurs: [{ qui: 'bowser', chemin }, ...suivis([[-14, 186], [-36, 226]])], regles: avec('tuyau', plus) })), 9600);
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

const SCENES = { boue, cactus, fins, glace, cachette, rebonds, feu, surprises, limiteDesFougeres, limiteDesTuyaux, fougeres, tuyaux, tombe };
export const NOMS_DES_SCENES = Object.keys(SCENES);
export const preparer = async (nom) => SCENES[nom](await chargerLieux());
