// Ce que chaque élément d'un biome fait à qui le touche (C-0033) : quelques règles, les mêmes partout, et de quoi les voir marcher. Rien n'est joué d'avance : chacun a un chemin, avance, et ce sont les règles qui le contournent, le freinent, le font glisser ou le blessent.
// Le corps de chacun est un rond au sol, aplati comme la vue ; un élément qui bloque aussi.
import { dessinerAnimation } from '../../../animations.js';
import { dessinerSouffles, gueuleDe, hasard, momentDuSouffle } from '../../../flammes.js';
import { ROULE, VERS } from '../eau/scenes.js';
import { TOUR, bruit, enMemoire, pastille, pinceauDe, poserTampon, reste, rvb, toile } from './dessin.js';

// bloque : on le contourne ; casse : la boule à pics le brise ; brule : le feu le consume ; pique : qui le touche s'y pique, Bowser y perd un point, puis un autre à chaque seconde, comme au contact d'un ennemi, et un Mario y disparaît. allure : la part de sa vitesse qu'on y garde ; enfonce : de combien on y entre, px ; prise : le temps d'y changer de vitesse, s.
// touffu : on y passe, et qui y est ne se voit plus : les Mario y perdent Bowser ; tuyau : Bowser y entre, et ressort par l'autre.
export const REGLES = {
    rocher: { bloque: true },
    arbre: { bloque: true, casse: true, brule: true },
    cactus: { bloque: true, casse: true, brule: true, pique: true },
    tombe: { bloque: true, casse: true },
    joncs: { brule: true },
    fougere: { brule: true, feu: 'gagne', touffu: true },
    tuyau: { bloque: true, tuyau: true },
    vase: { allure: 0.5, enfonce: 13 },
    glace: { prise: 0.8 },
};
// Les variantes (effets.js) en changent un ou plusieurs réglages, par `regles` : boule, ce que fait la boule en touchant un élément ('casse', 'rebond', 'secoue' ou 'couche') ; feu, ce qu'il en reste ('cendre', 'tronc' ou 'gagne', qui passe aux voisins) ; cachette, les Mario perdent Bowser de vue derrière lui ;
// ecrase, en tombant il écrase les Mario ; toad, secoué, il lâche celui qui s'y cachait ; recul, piqué, Bowser bondit en arrière.
export const VITESSES = { bowser: 75, boule: 210, mario: 64, toad: 60 }; // px par seconde : Bowser, la boule et Toad, que l'on mange, comme dans le jeu, sur un ordinateur ; Mario comme dans les aperçus de l'eau
const CORPS = { bowser: 17, boule: 22, mario: 10, toad: 9 }; // px
export const VIE = { max: 10, debut: 7, repas: 3 }; // ses points de vie, comme dans le jeu ; celle d'un aperçu commence entamée
export const PLAT = 0.6;
export const COMBUSTION = 1600; // ms : le temps que met un élément à brûler
const GAGNE = 700;             // ms : celui que met le feu à passer au voisin
const VOISIN = 150;            // px
const CHUTE = 900;      // ms : celui que met un arbre à tomber
const SECOUSSE = 700;   // ms
export const ECLATS = 720;      // ms : celui que ses morceaux mettent à retomber
const REPIT = 1000;             // ms : entre deux points perdus, comme dans le jeu
const ECRASE = 500;             // ms : quand un arbre qui tombe touche le sol
const PAS = 10;                 // ms
const FEU = { nom: 'bowser_feu', duree: 900 };
const FERME = 560;              // ms : sa gueule se referme
const CAPS = ['d', 'bd', 'b', 'bg', 'g', 'hg', 'h', 'hd'];
const capDe = (x, y) => CAPS[reste(Math.round((Math.atan2(y, x) / TOUR) * 8), 8)];

// Un pas de `ms` pour l'un d'eux, poussé vers (vx, vy), px par seconde, sur ce sol, parmi ces éléments ; touche(element) : ce qu'il touche. C'est tout ce que le jeu aurait à calculer.
export function pousser(g, [vx, vy], sol, elements, ms, touche = () => {}, regles = REGLES) {
    const { allure = 1, prise } = regles[sol] ?? {};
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

// Joue une petite scène : les éléments, { genre, vue, x, y, rayon } ; solEn(x, y), le genre du sol ; et chacun, { qui, forme, depart, chemin }, chemin : des points où aller, [x, y], { vers: direction, ms }, { attend: ms }, { devient: forme } et { souffle: direction }, où il s'arrête cracher ; suit : le rang de celui qu'il poursuit, et ecart, où il vise à côté de lui ;
// dans : le rang de l'arbre où il se cache. regles : celles d'une variante. Rend une image tous les `pas` ms.
export function jouer({ elements = [], solEn = () => null, acteurs, duree, pas = 80, regles = REGLES }) {
    const choses = elements.map((e) => ({ ...e, regle: regles[e.genre] }));
    const gens = acteurs.map((a) => ({ depart: a.dans === undefined ? 0 : Infinity, etape: 1, vx: 0, vy: 0, cap: 'd', marche: 0, coup: -1e9, coups: [], repas: [], ...a, forme: a.forme ?? a.qui, x: a.chemin[0][0], y: a.chemin[0][1] }));
    const images = [];
    for (let t = 0; t < duree; t += PAS) {
        const depuis = (quand) => (quand === undefined ? undefined : t - quand);
        if (t % pas === 0) images.push({ t, choses: choses.map(({ feu, brise, vers, secoue, couche, plie, regle }) => ({ feu: depuis(feu), brise: depuis(brise), secoue: depuis(secoue), couche: depuis(couche), plie: depuis(plie), vers, tronc: regle.feu === 'tronc' })), gens: gens.map((g) => ({ ...g, vu: t >= g.depart, mort: depuis(g.mort), coups: g.coups.map(depuis), repas: g.repas.map(depuis) })) });
        choses.forEach((e, k) => {
            if (e.couche !== undefined && e.regle.ecrase && t - e.couche === ECRASE) for (const g of gens) if (g.qui === 'mario' && g.mort === undefined && Math.abs(g.y - e.y) < 34 && (g.x - e.x) * e.vers > 0 && (g.x - e.x) * e.vers < 185) g.mort = t;
            if (e.secoue === t - PAS && e.regle.toad) for (const g of gens) if (g.dans === k && g.depart === Infinity) { g.depart = t; g.coupe = true; lancer(g, t, [e.vers * 60, 0], 620, 46); }
            if (e.feu === undefined) return;
            if (t - e.feu >= COMBUSTION && e.regle.feu !== 'tronc') e.parti = true;
            if (e.regle.feu === 'gagne' && t - e.feu >= GAGNE) for (const v of choses) if (v.regle.brule && v.feu === undefined && !v.parti && Math.hypot(v.x - e.x, v.y - e.y) < VOISIN) v.feu = t;
        });
        for (const g of gens) if (t >= g.depart && g.mort === undefined) vivre(g, t, { gens, choses, solEn, regles });
    }
    return images;
}
const blesser = (g, t) => { if (g.qui !== 'bowser' || g.forme === 'boule' || t - g.coup < REPIT) return false; g.coup = t; g.coups.push(t); return true; };
// Lancé en l'air ou renvoyé, il ne se dirige plus : `duree` ms, de moins en moins vite s'il ne vole pas ; haut : jusqu'où, px.
const lancer = (g, t, [vx, vy], duree, haut = 0) => { g.sol = null; g.elan = { debut: t, duree, vx, vy, haut }; };
// Ce qui le cache aux Mario : un arbre devant lui, ou des touffes tout autour.
const cachePar = (g, choses) => Boolean(g.passe) || choses.some((e) => e.regle.cachette && !e.parti && Math.abs(g.x - e.x) < 44 && g.y < e.y + 2 && g.y > e.y - 92)
    || choses.filter((e) => e.regle.touffu && !e.parti && (e.feu ?? 0) === 0 && ((g.x - e.x) / 42) ** 2 + ((g.y + 6 - e.y) / 26) ** 2 < 1).length >= 2;
// Le passage d'un tuyau, ms : il saute sur le bord, y descend, n'est plus là, remonte dans l'autre, et en descend d'un saut.
export const TUYAU = { bord: 280, dedans: 600, sort: 1200, dehors: 1520, fini: 1800, haut: 40 };
function vivre(g, t, monde) {
    const { gens, choses, solEn, regles } = monde;
    if (g.passe) {
        const { debut, de, a, d } = g.passe;
        const ms = t - debut;
        const monte = (u) => TUYAU.haut * u + 16 * 4 * u * (1 - u) * 0.6; // un petit saut
        const u = ms < TUYAU.bord ? ms / TUYAU.bord : ms >= TUYAU.dehors ? 1 - (ms - TUYAU.dehors) / (TUYAU.fini - TUYAU.dehors) : 1;
        const ou = ms < TUYAU.dedans + 200 ? de : a;
        const vers = ms < TUYAU.bord ? d : a.sortie;
        [g.x, g.y] = [ou.x + (vers[0] - ou.x) * (1 - u), ou.y + (vers[1] - ou.y) * (1 - u)];
        g.haut = monte(Math.max(0, u));
        g.dansTuyau = ms < TUYAU.bord ? 0 : ms < TUYAU.dedans ? (ms - TUYAU.bord) / (TUYAU.dedans - TUYAU.bord) : ms < TUYAU.sort ? 1 : ms < TUYAU.dehors ? 1 - (ms - TUYAU.sort) / (TUYAU.dehors - TUYAU.sort) : 0;
        g.tuyau = [ou.x, ou.y];
        if (ms >= TUYAU.sort) g.cap = 'd';
        if (ms >= TUYAU.fini) { g.passe = g.tuyau = undefined; g.haut = 0; g.dansTuyau = 0; g.etape++; }
        return;
    }
    if (g.elan) {
        const u = (t - g.elan.debut) / g.elan.duree;
        const part = g.elan.haut ? 1 : 1.6 * (1 - u);
        // lâché d'un arbre, il tombe ; lancé, il monte d'abord
        g.haut = g.coupe ? g.elan.haut * (1 - u * u) : 4 * g.elan.haut * u * (1 - u);
        g.marche += PAS;
        if (u < 1) { g.x += (g.elan.vx * part * PAS) / 1000; g.y += (g.elan.vy * part * PAS) / 1000; return; }
        g.elan = g.coupe = undefined;
        g.haut = 0;
    }
    if (g.qui === 'bowser') for (const eux of gens) if (eux.qui === 'toad' && t >= eux.depart && !eux.elan && eux.mort === undefined && Math.hypot(eux.x - g.x, (eux.y - g.y) / PLAT) < 34) { eux.mort = t; eux.mange = true; g.repas.push(t); }
    let but = g.chemin[g.etape];
    if (g.suit !== undefined) {
        const lui = gens[g.suit];
        if (cachePar(lui, choses)) g.perdu ??= [lui.x, lui.y]; else g.perdu = undefined; // il ne le voit plus : il va là où il l'a vu pour la dernière fois
        const [x, y] = g.perdu ?? [lui.x, lui.y];
        but = [x + (g.ecart?.[0] ?? 0) * (g.perdu ? 1.9 : 1), y + (g.ecart?.[1] ?? 0) * (g.perdu ? 1.9 : 1)];
    }
    g.arrete = false;
    if (!but) return;
    if (but.souffle) {
        g.souffle ??= { serie: but.souffle, debut: t };
        g.cap = but.souffle;
        g.crache = souffler(g, t - g.souffle.debut, choses, t);
        if (g.crache === undefined) { g.souffle = g.portee = undefined; g.etape++; }
        return;
    }
    const compter = (ms) => { g.reste = (g.reste ?? ms) - PAS; if (g.reste <= 0) { g.reste = undefined; g.etape++; } };
    if (but.devient) { g.forme = but.devient; g.etape++; return; } // l'étoile a fini son effet
    if (but.attend) { g.arrete = true; g.marche += PAS; compter(but.attend); return; }
    if (but.vers) compter(but.ms); // il va d'un côté, un temps, comme on tient une touche
    if (but.vers && g.touche && but.vers !== g.touche) g.tourne = g.x; // là où la touche a changé
    g.touche = but.vers;
    const [dx, dy] = but.vers ? VERS[but.vers].map((v) => v * 100) : [but[0] - g.x, but[1] - g.y];
    const loin = Math.hypot(dx, dy);
    if (g.suit === undefined && loin < 4) { g.etape++; return; }
    if (g.suit !== undefined && loin < (g.perdu ? 6 : 40)) { g.arrete = true; g.marche += PAS; return; }
    const vite = VITESSES[g.forme];
    const [ax, ay] = [g.x, g.y];
    g.sol = solEn(g.x, g.y);
    const regle = regles[g.sol] ?? {};
    const veut = [(dx / loin) * vite, (dy / loin) * vite];
    let contre = false;
    pousser(g, veut, g.sol, choses, PAS, (e) => {
        const boule = g.forme === 'boule';
        if (e.couche !== undefined) return true; // sa souche ne gêne personne
        if (boule && e.regle.boule === 'secoue') { if (t - (e.secoue ?? -1e9) > SECOUSSE) [e.secoue, e.vers] = [t, Math.sign(g.vx) || 1]; return true; }
        if (e.regle.tuyau && e.mene !== undefined && g.qui === 'bowser') { g.passe = { debut: t, de: e, a: choses[e.mene], d: [g.x, g.y] }; g.sol = null; return true; }
        if (boule && e.regle.boule === 'rebond') { // renvoyée, un peu de côté : elle ne revient pas au même endroit
            const [nx, ny] = [g.x - e.x, (g.y - e.y) / PLAT];
            const n = Math.hypot(nx, ny);
            const cote = (veut[0] * -ny + veut[1] * nx) / n >= 0 ? 1 : -1;
            const force = 1.1 * vite;
            lancer(g, t, [((nx - 0.7 * cote * ny) / n) * force, ((ny + 0.7 * cote * nx) / n) * force * PLAT], 520);
            [e.secoue, e.vers] = [t, 1];
            g.etape++;
            return true;
        }
        if (boule && e.regle.boule === 'couche') { [e.couche, e.vers] = [t, Math.sign(g.vx) || 1]; return true; }
        if (boule && e.regle.casse) { [e.brise, e.parti, e.vers] = [t, true, Math.sign(g.vx) || 1]; return true; }
        if (e.regle.pique && g.qui === 'mario') { [g.mort, g.pique, e.secoue, e.vers] = [t, Math.sign(g.x - e.x) || -1, t, 1]; return true; }
        if (e.regle.pique && blesser(g, t)) {
            [g.pique, e.secoue, e.vers] = [Math.sign(g.x - e.x) || -1, t, 1];
            if (g.chemin[g.etape + 1]) g.etape++; // il n'insiste pas
            if (e.regle.recul) { const [nx, ny] = [g.x - e.x, (g.y - e.y) / PLAT]; const n = Math.hypot(nx, ny); lancer(g, t, [(nx / n) * 110, (ny / n) * 110 * PLAT + 34], 400, 20); }
        }
        contre = true;
        return false;
    }, regles);
    if (g.forme === 'boule') for (const e of choses) if (e.regle.touffu && Math.abs(g.x - e.x) < 34 && Math.abs(g.y - e.y) < 20) [e.plie, e.vers] = [t, Math.sign(g.vx) || 1]; // elle les couche
    if (!contre) g.contre = undefined;
    g.cap = contre ? capDe(g.x - ax, g.y - ay) : capDe(...veut);
    g.marche += PAS * Math.min(1, regle.allure ?? 1);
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
function flamber(ctx, vue, x, y, age, combien = 46) {
    const u = age / COMBUSTION;
    poserTampon(ctx, defait(vue, u), x, y);
    const { l, pleins, quand } = cendres.get(vue);
    for (let k = 0; k < combien; k++) { // des flammes, d'où il en reste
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
// La barre de vie, celle du jeu (drawHealthBar, player.js) : 33 px sur 5, sous ses pieds, le vert qui baisse ou remonte d'un coup. C'est tout ce que le jeu montre d'un point perdu.
function barreDeVie(ctx, g) {
    const perdus = g.coups.filter((c) => c >= 0).length;
    const pv = Math.min(VIE.max, VIE.debut - perdus + VIE.repas * g.repas.filter((c) => c >= 0).length);
    const [x, y] = [Math.round(g.x - 16.5), Math.round(g.y + 8)];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.fillRect(x, y, 33, 5);
    ctx.fillStyle = 'rgb(0, 255, 0)'; ctx.fillRect(x, y, Math.round((33 * pv) / VIE.max), 5);
}
// Une petite bouffée : de quoi faire disparaître quelqu'un.
export function bouffee(ctx, x, y, age, teintes = ['#ffffff', '#e8e4da']) {
    if (age < 0 || age >= 480) return;
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TOUR; const r = 6 * (1 - age / 480) + 1; pastille(ctx, x + (8 + age / 22) * Math.cos(a), y - 16 + (6 + age / 30) * Math.sin(a) - age / 26, r, r, teintes[k % 2]); }
}
// L'un d'eux, un personnage ou sa pose déjà prête, un tampon, son point au sol en (x, y) ; enfonce : de combien le sol le cache, px, et large : la demi-largeur de ce qui se referme devant lui, en arc.
export function dessinerUn(ctx, qui, forme, { x, y, cap, marche, enfonce = 0, large = 21, arrete = false, haut = 0, perdu, geste }) {
    const [px, py] = [Math.round(x), Math.round(y)];
    const [nom, serie, temps] = geste ?? (forme === 'boule' ? ['boule_a_pics', ROULE[cap][0], ROULE[cap][1] * marche] : haut > 0 ? ['saute', cap, 420] : perdu && arrete ? ['dit_non', 'b', marche] : [arrete ? 'debout' : 'marche', cap, marche]); // il l'a perdu de vue : il cherche, de la tête
    ctx.save();
    if (enfonce) { // ligne par ligne, pour que rien ne soit flou
        ctx.beginPath();
        ctx.rect(px - 90, py - 160, 180, 160);
        for (let j = 0; j < 6; j++) { const l = Math.round(large * Math.sqrt(1 - (j / 6) ** 2)); ctx.rect(px - l, py + j, 2 * l, 1); }
        ctx.clip();
    }
    if (qui.image) poserTampon(ctx, qui, px, py + enfonce - Math.round(haut)); else dessinerAnimation(ctx, qui, nom, { serie, temps, x: px, y: py + enfonce - Math.round(haut) });
    ctx.restore();
}
// Le même, dans la vase, qui se referme autour de ses jambes : un trou plus sombre derrière lui, un bourrelet clair devant.
const TEINTES_DE_VASE = { trou: '#4f3e1e', bord: '#9a8252' };
export const largeurDe = (forme) => (forme === 'mario' ? 11 : forme === 'boule' ? 24 : 22);
export function dessinerEnfonce(ctx, qui, forme, genre, ou, noie = REGLES[genre].enfonce) {
    const large = largeurDe(forme);
    const [px, py] = [Math.round(ou.x), Math.round(ou.y)];
    const profond = forme === 'mario' ? Math.round(0.6 * noie) : noie;
    pastille(ctx, px, py, large + 5, 8, TEINTES_DE_VASE.bord);
    pastille(ctx, px, py, large + 3, 6.4, TEINTES_DE_VASE.trou);
    dessinerUn(ctx, qui, forme, { ...ou, enfonce: profond, large });
    for (let l = -large - 2; l <= large + 2; l++) { const j = 6 * Math.sqrt(Math.max(0, 1 - (l / (large + 2)) ** 2)); ctx.fillStyle = TEINTES_DE_VASE.bord; ctx.fillRect(px + l, py + Math.round(j), 1, 2); }
}
// Bowser qui passe un tuyau : au-dessus du bord, on le voit ; dessous, non.
function dansLeTuyau(ctx, qui, g) {
    if (g.dansTuyau >= 1) return;
    const [tx, ty] = [Math.round(g.tuyau[0]), Math.round(g.tuyau[1])];
    ctx.save();
    if (g.dansTuyau > 0) { ctx.beginPath(); ctx.rect(tx - 90, ty - 200, 180, 200 - TUYAU.haut + 6); ctx.clip(); }
    dessinerUn(ctx, qui, g.forme, { ...g, haut: Math.max(0.1, g.haut - 74 * g.dansTuyau), geste: g.dansTuyau > 0 && g.forme !== 'boule' ? ['debout', 'b', 0] : undefined });
    ctx.restore();
}
// Un Toad, de la nourriture du jeu, à la taille où il la dessine.
function dessinerToad(ctx, toads, g) {
    if (g.haut > 0) pastille(ctx, g.x, g.y, 9, 3, 'rgba(20, 10, 20, 0.35)');
    ctx.drawImage((toads[g.cap] ?? toads.d)[g.arrete ? 0 : Math.floor(g.marche / 90) % 8], Math.round(g.x - 15), Math.round(g.y - 37 - g.haut), 30, 39);
}
// Un tampon incliné autour de son pied : `angle`, en radians.
function pencher(ctx, vue, x, y, angle) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(vue.image, -vue.ax, -vue.ay);
    ctx.restore();
}
// Une image de `jouer`. sols : [nu, ombré], le même sol sans puis avec l'ombre des éléments, qui s'en va avec eux ; aPlat(ctx) : ce qui est au sol, l'eau, la glace.
// voir : ce que devient l'arbre qui cache quelqu'un, 'cache', 'transparent' ou 'silhouette' ; regles : celles de la variante ; peindre(ctx, qui, g) : dessine quelqu'un à sa façon, ou rend faux ; enPlus : ce qui se dresse en plus, { y, dessiner() } ;
// mourir(ctx, mario, g) : comment un Mario disparaît, d'habitude une bouffée ; barre : montrer la barre de vie.
export function dessinerMoment(ctx, { choses, gens }, elements, { bowser, mario, flammes, toads }, [nu, ombre], aPlat = () => {}, { voir = 'cache', regles = REGLES, peindre = () => false, enPlus = [], mourir = (c, _qui, g) => bouffee(c, g.x, g.y, g.mort), barre = false } = {}) {
    ctx.drawImage(nu, 0, 0);
    aPlat(ctx);
    const debout = [...enPlus];
    const presents = gens.filter((g) => g.vu && g.mort === undefined && !g.dansTuyau);
    elements.forEach((e, k) => {
        const { feu, brise, vers, secoue, couche, plie, tronc } = choses[k];
        const vues = Array.isArray(e.vue) ? e.vue : [e.vue];
        const milieu = vues[vues.length >> 1];
        if (brise !== undefined) { if (brise < ECLATS) debout.push({ y: e.y, dessiner: () => voler(ctx, milieu, e.x, e.y, brise, vers) }); return; }
        if (feu >= COMBUSTION && tronc) { debout.push({ y: e.y, dessiner: () => poserTampon(ctx, e.brulee, e.x, e.y) }); return; }
        if (feu >= COMBUSTION && e.genre === 'fougere') { pastille(ctx, e.x, e.y, 27, 10, '#26302e'); if (k % 3 === 0) pastille(ctx, e.x + 5, e.y - 1, 9, 3, '#3c4644'); return; }
        if (feu >= COMBUSTION) { pastille(ctx, e.x, e.y, 24, 7, '#4a4244'); pastille(ctx, e.x - 4, e.y - 1, 14, 4, '#6a6062'); return; }
        const [large, haut, decale] = milieu.ombre;
        const [ox, oy, ol, oh] = [e.x + decale - large - 2, e.y - haut - 2, 2 * large + 5, 2 * haut + 6].map(Math.round);
        if (couche === undefined) ctx.drawImage(ombre, ox, oy, ol, oh, ox, oy, ol, oh);
        if (feu !== undefined) { debout.push({ y: e.y, dessiner: () => { if (tronc && feu > 0.6 * COMBUSTION) poserTampon(ctx, e.brulee, e.x, e.y); flamber(ctx, milieu, e.x, e.y, feu, e.genre === 'fougere' ? 12 : 46); } }); return; }
        if (couche !== undefined) { // il bascule de plus en plus vite, rebondit à peine, puis il n'en reste que la souche
            debout.push({ y: e.y, dessiner: () => {
                poserTampon(ctx, e.souche, e.x, e.y);
                const u = Math.min(1, couche / (0.6 * CHUTE));
                if (couche < 2 * CHUTE && !(couche > 1.5 * CHUTE && Math.floor(couche / 80) % 2)) pencher(ctx, milieu, e.x, e.y - 6, vers * 1.5 * u * u);
            } });
            return;
        }
        // ce qu'on traverse s'écarte de qui passe
        const pres = vues.length > 1 && presents.find((g) => Math.abs(g.x - e.x) < 34 && Math.abs(g.y - e.y) < 24);
        const tremble = secoue < SECOUSSE ? Math.sin(secoue / 45) * (1 - secoue / SECOUSSE) : 0;
        const derriere = voir === 'cache' ? [] : presents.filter((g) => g.y < e.y && g.y > e.y - milieu.ay && Math.abs(g.x - e.x) < milieu.ax * 0.8);
        debout.push({ y: e.y, dessiner: () => {
            if (plie < 2600 && e.pliees) { poserTampon(ctx, e.pliees[plie < 2200 ? 1 : 0], e.x, e.y); return; }
            if (tremble) { pencher(ctx, milieu, e.x, e.y, 0.07 * tremble); return; }
            if (derriere.length && voir === 'transparent') ctx.globalAlpha = 0.35;
            poserTampon(ctx, pres ? vues.at(pres.x < e.x ? -1 : 0) : milieu, e.x, e.y);
            ctx.globalAlpha = 1;
            if (derriere.length && voir === 'silhouette') silhouettes(ctx, milieu, e, derriere, { bowser, mario });
        } });
    });
    for (const g of gens) {
        if (!g.vu) continue;
        const qui = g.qui === 'mario' ? mario : bowser;
        if (g.mort !== undefined) { debout.push({ y: g.y, dessiner: () => (g.qui === 'mario' ? mourir(ctx, qui, g) : bouffee(ctx, g.x, g.y, g.mort)) }); continue; }
        if (g.qui === 'toad') { debout.push({ y: g.y, dessiner: () => dessinerToad(ctx, toads, g) }); continue; }
        if (g.tuyau) { debout.push({ y: g.tuyau[1] + 1, dessiner: () => dansLeTuyau(ctx, qui, g) }); continue; }
        debout.push({ y: g.y, dessiner: () => {
            const feux = g.crache === undefined ? [] : [{ nom: FEU.nom, serie: g.cap, duree: FEU.duree, portee: g.portee, graine: 7, x: Math.round(g.x), y: Math.round(g.y), temps: momentDuSouffle(flammes, FEU.nom, { serie: g.cap, temps: g.crache, duree: FEU.duree }).feu }];
            const derriere = feux.length && gueuleDe(flammes, FEU.nom, g.cap).derriere;
            if (derriere) dessinerSouffles(ctx, flammes, feux);
            if (feux.length) dessinerAnimation(ctx, qui, 'souffle_de_feu', { serie: g.cap, temps: momentDuSouffle(flammes, FEU.nom, { serie: g.cap, temps: g.crache, duree: FEU.duree }).corps, x: Math.round(g.x), y: Math.round(g.y) });
            else if (!peindre(ctx, qui, g)) {
                if (g.haut > 0) pastille(ctx, g.x, g.y, g.qui === 'mario' ? 9 : 18, 4, 'rgba(20, 10, 20, 0.35)');
                if (regles[g.sol]?.enfonce) dessinerEnfonce(ctx, qui, g.forme, g.sol, g); else dessinerUn(ctx, qui, g.forme, g);
            }
            if (feux.length && !derriere) dessinerSouffles(ctx, flammes, feux);
        } });
    }
    for (const { dessiner } of debout.sort((a, b) => a.y - b.y)) dessiner();
    if (barre) for (const g of gens) if (g.qui === 'bowser' && g.forme !== 'boule' && !g.dansTuyau) barreDeVie(ctx, g);
}
// Ceux qu'un élément cache, en une seule teinte par-dessus lui.
function silhouettes(ctx, vue, e, eux, { bowser, mario }) {
    const [l, h] = [vue.image.width, vue.image.height];
    const [x, y] = [Math.round(e.x) - vue.ax, Math.round(e.y) - vue.ay];
    const calque = toile(l, h);
    const p = pinceauDe(calque);
    for (const g of eux) dessinerUn(p, g.qui === 'mario' ? mario : bowser, g.forme, { ...g, x: g.x - x, y: g.y - y });
    p.globalCompositeOperation = 'source-in';
    p.fillStyle = '#ffe9a0';
    p.fillRect(0, 0, l, h);
    p.globalCompositeOperation = 'destination-in';
    p.drawImage(vue.image, 0, 0);
    ctx.globalAlpha = 0.6;
    ctx.drawImage(calque, x, y);
    ctx.globalAlpha = 1;
}
