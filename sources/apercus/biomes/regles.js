// Ce que chaque élément d'un biome fait à qui le touche (C-0033) : quelques règles, les mêmes partout, et de quoi les voir marcher. Rien n'est joué d'avance : chacun a un chemin, avance, et ce sont les règles qui le contournent, le freinent, le font glisser ou le blessent.
// Le corps de chacun est un rond au sol, aplati comme la vue ; un élément qui bloque aussi.
import { dessinerAnimation } from '../../../animations.js';
import { dessinerSouffles, gueuleDe, hasard, momentDuSouffle } from '../../../flammes.js';
import { ROULE, VERS } from '../eau/scenes.js';
import { TOUR, bruit, enMemoire, pastille, pinceauDe, poserTampon, reste, rvb, toile } from './dessin.js';

// bloque : on le contourne ; casse : la boule à pics le brise ; brule : le feu le consume ; pique : Bowser y perd un point en le touchant. allure : la part de sa vitesse qu'on y garde ; enfonce : de combien on y entre, px ; prise : le temps d'y changer de vitesse, s ;
// brulure : Bowser y perd un point, puis un autre à chaque seconde, comme au contact d'un ennemi, et un Mario y disparaît ; la boule, invincible comme dans le jeu, n'y perd rien.
export const REGLES = {
    rocher: { bloque: true },
    arbre: { bloque: true, casse: true, brule: true },
    cactus: { bloque: true, casse: true, brule: true, pique: true },
    joncs: { brule: true },
    vase: { allure: 0.5, enfonce: 8 },
    glace: { prise: 0.8 },
    lave: { allure: 0.8, enfonce: 7, brulure: true },
};
export const VITESSES = { bowser: 75, boule: 210, mario: 64 }; // px par seconde : Bowser et la boule comme dans le jeu, sur un ordinateur ; Mario comme dans les aperçus de l'eau
const CORPS = { bowser: 17, boule: 22, mario: 10 }; // px
export const PLAT = 0.6;
export const COMBUSTION = 1600; // ms : le temps que met un élément à brûler
export const ECLATS = 720;      // ms : celui que ses morceaux mettent à retomber
const REPIT = 1000;             // ms : entre deux points perdus, comme dans le jeu
const PAS = 10;                 // ms
const FEU = { nom: 'bowser_feu', duree: 900 };
const FERME = 560;              // ms : sa gueule se referme
const CAPS = ['d', 'bd', 'b', 'bg', 'g', 'hg', 'h', 'hd'];
const capDe = (x, y) => CAPS[reste(Math.round((Math.atan2(y, x) / TOUR) * 8), 8)];

// Un pas de `ms` pour l'un d'eux, poussé vers (vx, vy), px par seconde, sur ce sol, parmi ces éléments ; touche(element) : ce qu'il touche. C'est tout ce que le jeu aurait à calculer.
export function pousser(g, [vx, vy], sol, elements, ms, touche = () => {}) {
    const { allure = 1, prise } = REGLES[sol] ?? {};
    const part = prise ? ms / 1000 / prise : 1;
    g.vx += (vx * allure - g.vx) * part;
    g.vy += (vy * allure - g.vy) * part;
    g.x += (g.vx * ms) / 1000;
    g.y += (g.vy * ms) / 1000;
    for (const e of elements) {
        if (!e.regle.bloque || e.parti) continue;
        const rayon = e.rayon + CORPS[g.forme];
        const [dx, dy] = [g.x - e.x, (g.y - e.y) / PLAT];
        if (dx * dx + dy * dy >= rayon * rayon) continue;
        if (touche(e)) continue; // brisé : on passe
        // il glisse le long, du côté où il allait déjà
        const ou = Math.atan2(dy, dx);
        if (g.contre !== e) { g.contre = e; g.sens = -Math.sin(ou) * vx + Math.cos(ou) * vy >= 0 ? 1 : -1; }
        const a = ou + (g.sens * Math.hypot(g.vx, g.vy) * ms) / 1000 / rayon;
        [g.x, g.y] = [e.x + rayon * Math.cos(a), e.y + PLAT * rayon * Math.sin(a)];
    }
}

// Joue une petite scène : les éléments, { genre, vue, x, y, rayon } ; solEn(x, y), le genre du sol ; et chacun, { qui, forme, depart, chemin }, chemin : des points où aller, [x, y], { vers: direction, ms }, et { souffle: direction }, où il s'arrête cracher ; suit : le rang de celui qu'il poursuit, et ecart, où il vise à côté de lui. Rend une image tous les `pas` ms.
export function jouer({ elements = [], solEn = () => null, acteurs, duree, pas = 80 }) {
    const choses = elements.map((e) => ({ ...e, regle: REGLES[e.genre] }));
    const gens = acteurs.map((a) => ({ depart: 0, etape: 1, vx: 0, vy: 0, cap: 'd', marche: 0, coup: -1e9, coups: [], ...a, forme: a.forme ?? a.qui, x: a.chemin[0][0], y: a.chemin[0][1] }));
    const images = [];
    for (let t = 0; t < duree; t += PAS) {
        if (t % pas === 0) images.push({ choses: choses.map(({ feu, brise, vers }) => ({ feu: feu === undefined ? undefined : t - feu, brise: brise === undefined ? undefined : t - brise, vers })), gens: gens.map((g) => ({ ...g, vu: t >= g.depart, mort: g.mort === undefined ? undefined : t - g.mort, coups: g.coups.map((c) => t - c) })) });
        for (const e of choses) if (e.feu !== undefined && t - e.feu >= COMBUSTION) e.parti = true;
        for (const g of gens) if (t >= g.depart && g.mort === undefined) vivre(g, t, { gens, choses, solEn });
    }
    return images;
}
const blesser = (g, t) => { if (g.qui === 'bowser' && g.forme !== 'boule' && t - g.coup >= REPIT) { g.coup = t; g.coups.push(t); } };
function vivre(g, t, { gens, choses, solEn }) {
    const but = g.suit === undefined ? g.chemin[g.etape] : [gens[g.suit].x + (g.ecart?.[0] ?? 0), gens[g.suit].y + (g.ecart?.[1] ?? 0)];
    if (!but) return;
    if (but.souffle) {
        g.souffle ??= { serie: but.souffle, debut: t };
        g.cap = but.souffle;
        g.crache = souffler(g, t - g.souffle.debut, choses, t);
        if (g.crache === undefined) { g.souffle = g.portee = undefined; g.etape++; }
        return;
    }
    if (but.vers) { // il va d'un côté, un temps, comme on tient une touche
        g.reste = (g.reste ?? but.ms) - PAS;
        if (g.reste <= 0) { g.reste = undefined; g.etape++; }
    }
    const [dx, dy] = but.vers ? VERS[but.vers].map((v) => v * 100) : [but[0] - g.x, but[1] - g.y];
    const loin = Math.hypot(dx, dy);
    if (g.suit === undefined && loin < 4) { g.etape++; return; }
    if (loin < 40 && g.suit !== undefined) return;
    const vite = VITESSES[g.forme];
    const [ax, ay] = [g.x, g.y];
    g.sol = solEn(g.x, g.y);
    const veut = [(dx / loin) * vite, (dy / loin) * vite];
    let contre = false;
    pousser(g, veut, g.sol, choses, PAS, (e) => {
        if (g.forme === 'boule' && e.regle.casse) { [e.brise, e.parti, e.vers] = [t, true, Math.sign(g.vx) || 1]; return true; }
        if (e.regle.pique) blesser(g, t);
        contre = true;
        return false;
    });
    if (!contre) g.contre = undefined;
    g.cap = contre ? capDe(g.x - ax, g.y - ay) : capDe(...veut);
    g.marche += PAS * (REGLES[g.sol]?.allure ?? 1);
    if (REGLES[g.sol]?.brulure) {
        blesser(g, t);
        g.brule = (g.brule ?? 0) + PAS;
        if (g.qui === 'mario' && g.brule > 260) g.mort = t;
    } else g.brule = 0;
}
// Son souffle, `ms` après qu'il s'est arrêté : il allume ce qui brûle devant lui, et s'arrête à ce qui bloque ; rien une fois sa gueule refermée. La table des flammes n'est pas chargée ici : ses temps sont ceux d'assets/flammes.
const OUVRE = 1360;
const VOLE = 230; // px par seconde
const GUEULE = 37;
function souffler(g, ms, choses, t) {
    if (ms >= OUVRE + FEU.duree + FERME) return undefined;
    const vers = CAPS.indexOf(g.cap) * (TOUR / 8);
    let portee = 125;
    for (const e of choses) {
        if (e.parti || (!e.regle.bloque && !e.regle.brule)) continue;
        const [dx, dy] = [e.x - g.x, e.y - g.y];
        const [loin, cote] = [dx * Math.cos(vers) + dy * Math.sin(vers) - GUEULE, Math.abs(dy * Math.cos(vers) - dx * Math.sin(vers))];
        if (loin < 0 || loin > portee || cote > 30) continue;
        if (e.regle.bloque) portee = Math.max(20, loin - 0.3 * e.rayon);
        if (e.regle.brule && e.feu === undefined && ms >= OUVRE + (1000 * loin) / VOLE) e.feu = t;
    }
    g.portee = Math.min(g.portee ?? 125, portee);
    return ms;
}

// --- le dessin ---
// Un tampon qui brûle, à la part u de sa combustion : il noircit, puis se défait de haut en bas, un liseré de braise au bord.
const cendres = new Map();
function defait(vue, u) {
    if (!cendres.has(vue)) {
        const { width: l, height: h } = vue.image;
        const grain = bruit(17, 15);
        const { data } = pinceauDe(vue.image).getImageData(0, 0, l, h);
        const pleins = [];
        const quand = Float32Array.from({ length: l * h }, (_, o) => { if (data[4 * o + 3]) pleins.push(o); return 0.3 + 0.5 * (Math.floor(o / l) / h) + 0.16 * grain(o % l, Math.floor(o / l)); });
        cendres.set(vue, { l, h, data, pleins, quand });
    }
    const { l, h, data, pleins, quand } = cendres.get(vue);
    const image = new ImageData(l, h);
    const memoire = new Uint32Array(image.data.buffer);
    const [braise, vif] = [enMemoire(rvb('#d9481a')), enMemoire(rvb('#ffb02a'))];
    const nuit = [1, 0.72, 0.5, 0.34][Math.min(3, Math.floor(u * 9))];
    for (const o of pleins) if (quand[o] >= u) memoire[o] = quand[o] < u + 0.025 ? vif : quand[o] < u + 0.06 ? braise : enMemoire([0, 1, 2].map((k) => Math.round(data[4 * o + k] * nuit)));
    const canvas = toile(l, h);
    pinceauDe(canvas).putImageData(image, 0, 0);
    return { image: canvas, ax: vue.ax, ay: vue.ay };
}
function flamber(ctx, vue, x, y, age) {
    const u = age / COMBUSTION;
    poserTampon(ctx, defait(vue, u), x, y);
    const { l, pleins, quand } = cendres.get(vue);
    for (let k = 0; k < 46; k++) { // des flammes, d'où il en reste
        const v = age / 420 + hasard(81, k);
        const o = pleins[Math.floor(hasard(83 + Math.floor(v), k) * pleins.length)];
        if (quand[o] < u - 0.05 || u > 0.9) continue;
        const p = v % 1;
        const r = (4 + 5 * hasard(85, k)) * (1 - 0.75 * p) * Math.min(1, u * 8);
        pastille(ctx, x - vue.ax + (o % l) + 3 * Math.sin(8 * p + k), y - vue.ay + Math.floor(o / l) - 26 * p, r, r * 1.15, p < 0.25 ? '#fff07c' : p < 0.5 ? '#ffb02a' : p < 0.75 ? '#f0601a' : '#b0301a');
    }
}
// Un tampon brisé : ses morceaux volent du côté où allait la boule, et retombent.
const COTE = 18;
function voler(ctx, { image, ax, ay }, x, y, age, vers) {
    const s = age / 1000;
    for (let j = 0, k = 0; j < image.height; j += COTE) for (let i = 0; i < image.width; i += COTE, k++) {
        const [a, b, c] = [0, 1, 2].map((n) => hasard(91, 3 * k + n));
        if (a < 0.3) continue;
        const haut = ay - j; // sa hauteur, d'où il tombe
        const py = y - haut - (70 + 130 * b) * s + 520 * s * s;
        if (py > y + 6 + 14 * c) continue;
        const cote = COTE * (1 - 0.35 * a);
        ctx.drawImage(image, i, j, cote, cote, Math.round(x - ax + i + (vers * (50 + 150 * c) + 70 * (b - 0.5)) * s), Math.round(py), cote, cote);
    }
}
// Un point de vie perdu : un « −1 » rouge, cerné de blanc, qui monte.
const MOINS_UN = ['....#', '...##', '##..#', '....#', '....#'];
function perdre(ctx, x, y, age) {
    const [px, py] = [Math.round(x) - 9, Math.round(y - 74 - age / 40)];
    for (const [marge, teinte] of [[2, '#ffffff'], [0, '#d3202a']]) { ctx.fillStyle = teinte; MOINS_UN.forEach((ligne, j) => [...ligne].forEach((c, i) => { if (c === '#') ctx.fillRect(px + 4 * i - marge, py + 4 * j - marge, 4 + 2 * marge, 4 + 2 * marge); })); }
}
// L'un d'eux, son point au sol en (x, y) ; enfonce : de combien le sol le cache, px.
export function dessinerUn(ctx, qui, forme, { x, y, cap, marche, enfonce = 0 }) {
    const [px, py] = [Math.round(x), Math.round(y)];
    const [nom, serie, temps] = forme === 'boule' ? ['boule_a_pics', ROULE[cap][0], ROULE[cap][1] * marche] : ['marche', cap, marche];
    ctx.save();
    if (enfonce) { ctx.beginPath(); ctx.rect(px - 90, py - 160, 180, 160); ctx.clip(); }
    dessinerAnimation(ctx, qui, nom, { serie, temps, x: px, y: py + enfonce });
    ctx.restore();
}
// Le même, dans la vase ou la lave, qui se referme autour de ses pieds.
const ANNEAUX = { vase: ['#5d4a26', '#8f774a'], lave: ['#fdb346', '#ffe07a'] };
export function dessinerEnfonce(ctx, qui, forme, genre, ou) {
    const large = forme === 'mario' ? 12 : 21;
    ANNEAUX[genre].toReversed().forEach((teinte, k) => pastille(ctx, ou.x, ou.y - 2, large + 2 - 2 * k, 7 - 2 * k, teinte));
    dessinerUn(ctx, qui, forme, { ...ou, enfonce: REGLES[genre].enfonce });
}
// Une image de `jouer`. sols : [nu, ombré], le même sol sans puis avec l'ombre des éléments, qui s'en va avec eux ; aPlat(ctx) : ce qui est au sol, l'eau, la lave.
export function dessinerMoment(ctx, { choses, gens }, elements, { bowser, mario, flammes }, [nu, ombre], aPlat = () => {}) {
    ctx.drawImage(nu, 0, 0);
    aPlat(ctx);
    const debout = [];
    elements.forEach((e, k) => {
        const { feu, brise, vers } = choses[k];
        const vues = Array.isArray(e.vue) ? e.vue : [e.vue];
        const milieu = vues[vues.length >> 1];
        if (brise !== undefined) { if (brise < ECLATS) debout.push({ y: e.y, dessiner: () => voler(ctx, milieu, e.x, e.y, brise, vers) }); return; }
        if (feu >= COMBUSTION) { pastille(ctx, e.x, e.y, 24, 7, '#4a4244'); pastille(ctx, e.x - 4, e.y - 1, 14, 4, '#6a6062'); return; }
        const [large, haut, decale] = milieu.ombre;
        const [ox, oy, ol, oh] = [e.x + decale - large - 2, e.y - haut - 2, 2 * large + 5, 2 * haut + 6].map(Math.round);
        ctx.drawImage(ombre, ox, oy, ol, oh, ox, oy, ol, oh);
        if (feu !== undefined) { debout.push({ y: e.y, dessiner: () => flamber(ctx, milieu, e.x, e.y, feu) }); return; }
        // ce qu'on traverse s'écarte de qui passe
        const pres = vues.length > 1 && gens.find((g) => g.vu && g.mort === undefined && Math.abs(g.x - e.x) < 34 && Math.abs(g.y - e.y) < 24);
        debout.push({ y: e.y, dessiner: () => poserTampon(ctx, pres ? vues.at(pres.x < e.x ? -1 : 0) : milieu, e.x, e.y) });
    });
    for (const g of gens) {
        if (!g.vu) continue;
        const qui = g.qui === 'mario' ? mario : bowser;
        if (g.mort !== undefined) { if (g.mort < 480) debout.push({ y: g.y, dessiner: () => { for (let k = 0; k < 9; k++) { const a = (k / 9) * TOUR; const r = 6 * (1 - g.mort / 480) + 1; pastille(ctx, g.x + (8 + g.mort / 22) * Math.cos(a), g.y - 16 + (6 + g.mort / 30) * Math.sin(a) - g.mort / 26, r, r, k % 2 ? '#ffb02a' : '#fff07c'); } } }); continue; }
        debout.push({ y: g.y, dessiner: () => {
            const feux = g.crache === undefined ? [] : [{ nom: FEU.nom, serie: g.cap, duree: FEU.duree, portee: g.portee, graine: 7, x: Math.round(g.x), y: Math.round(g.y), temps: momentDuSouffle(flammes, FEU.nom, { serie: g.cap, temps: g.crache, duree: FEU.duree }).feu }];
            const derriere = feux.length && gueuleDe(flammes, FEU.nom, g.cap).derriere;
            if (derriere) dessinerSouffles(ctx, flammes, feux);
            const touche = g.coups.some((c) => c < 640 && Math.floor(c / 80) % 2 === 1); // touché, il clignote
            if (feux.length) dessinerAnimation(ctx, qui, 'souffle_de_feu', { serie: g.cap, temps: momentDuSouffle(flammes, FEU.nom, { serie: g.cap, temps: g.crache, duree: FEU.duree }).corps, x: Math.round(g.x), y: Math.round(g.y) });
            else if (!touche) { if (REGLES[g.sol]?.enfonce) dessinerEnfonce(ctx, qui, g.forme, g.sol, g); else dessinerUn(ctx, qui, g.forme, g); }
            if (feux.length && !derriere) dessinerSouffles(ctx, flammes, feux);
        } });
    }
    for (const { dessiner } of debout.sort((a, b) => a.y - b.y)) dessiner();
    for (const g of gens) for (const c of g.coups) if (c >= 0 && c < 800) perdre(ctx, g.x, g.y, c);
}
