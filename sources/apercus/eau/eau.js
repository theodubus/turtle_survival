// L'eau, calculée au pixel, sans image, comme la lance de Mario (jets.js) : sa surface, sa rive, un lac, une rivière, ce qu'un nageur y fait. Proposée en aperçu (T-0131, T-0132), pas
// encore dans le jeu ; scenes.js la met en scène. Tout se répète : la surface tous les TUILE px et toutes les BOUCLE ms, l'écume de la rive toutes les BOUCLE ms, une rivière tous les COURS ms.
import { hasard } from '../../../flammes.js';

export const TUILE = 256;   // px : le côté du motif de la surface ; à 128, un grand lac le montrait sept fois côte à côte
export const BOUCLE = 3200; // ms
export const COURS = 6400; // ms : le courant d'une rivière avance d'un motif, deux boucles de la surface
const ETIRE = 1.35;        // les mailles d'une rivière s'allongent dans le sens du courant
export const COURANT = (1000 * TUILE * ETIRE) / COURS; // px par seconde : ce qu'on voit avancer, et ce qui emporte un nageur
export const BERGE = 6;     // px : de combien l'eau est plus basse que l'herbe ; la rive du haut montre sa terre
const TOUR = 2 * Math.PI;
const quatre = (graine, n) => [0, 1, 2, 3].map((k) => hasard(graine, 4 * n + k));

// Les teintes : celles de la lance d'eau, et deux bleus plus profonds dessous
export const TEINTES = {
    fond: [52, 160, 236], plein: [66, 178, 246], bord: [98, 208, 255], ligne: [130, 226, 255], pale: [180, 255, 255], blanc: [255, 255, 255],
    mi: [40, 138, 218], profond: [28, 116, 198], gouffre: [20, 100, 180], reflet: [58, 146, 220], // l'eau profonde, du bord au large, et ses mailles
    herbe: [74, 104, 8], terre: [136, 104, 56], sombre: [98, 72, 40], sous: [44, 132, 206],
};

const borner = (v, bas = 0, haut = 1) => Math.min(haut, Math.max(bas, v));
const reste = (v, n) => ((v % n) + n) % n;

// Les mailles de la surface : des points semés en grille, un peu de travers, qui tournent chacun sur un petit cercle, un tour par boucle.
const [COLONNES, LIGNES, PLAT] = [8, 14, 1.7]; // PLAT : le sol se voit de biais, les mailles sont plus larges que hautes
const POINTS = Array.from({ length: COLONNES * LIGNES }, (_, n) => {
    const [a, b, c, d] = quatre(11, n);
    return {
        x: ((n % COLONNES) + (Math.floor(n / COLONNES) % 2) / 2 + 0.6 * (a - 0.5)) * (TUILE / COLONNES),
        y: (Math.floor(n / COLONNES) + 0.5 + 0.6 * (b - 0.5)) * (TUILE / LIGNES),
        rayon: 3 + 3 * c, phase: d * TOUR, sens: c < 0.5 ? -1 : 1,
    };
});

// Une houle lente, de -1 à 1, qui se répète comme le reste : des ondes de tailles et de sens différents, chacune un nombre entier de fois dans le motif et dans la boucle.
const ONDES = [[2, 1, 1, 0.4, 0.3], [3, -2, -1, 1.3, 0.24], [-1, 5, 1, 4.1, 0.2], [5, 3, -1, 2.6, 0.15], [1, -7, 1, 5.2, 0.11]]; // tours en x, en y, dans le temps, départ, part
function houle(x, y, temps, decale = 0) {
    const [u, v, t] = [(x / TUILE) * TOUR, (y / TUILE) * TOUR, (temps / BOUCLE) * TOUR];
    return ONDES.reduce((s, [a, b, c, depart, part]) => s + part * Math.sin(a * u + b * v + c * t + depart * (1 + decale)), 0);
}

// Ce qui courbe les mailles, droites sans cela, en px : (dx, dy).
function courbe(x, y, temps) {
    const [u, v, t] = [(x / TUILE) * TOUR, (y / TUILE) * TOUR, (temps / BOUCLE) * TOUR];
    return [3.4 * Math.sin(u + 8 * v + t) + 1.8 * Math.sin(5 * u + 9 * v - t + 1), 2.2 * Math.sin(6 * u - v - t + 2) + 1.2 * Math.sin(9 * u - 5 * v + t + 4)];
}

// Les mêmes points, à un instant ; gardés tant que l'instant ne change pas, car toute une image les relit.
let places = { temps: null };
function pointsA(temps) {
    if (places.temps !== temps) places = { temps, points: POINTS.map(({ x, y, rayon, phase, sens }) => {
        const a = phase + sens * (temps / BOUCLE) * TOUR;
        return [x + rayon * Math.cos(a), y + (rayon / PLAT) * Math.sin(a)];
    }) };
    return places.points;
}

// La teinte de la surface en (x, y), au large, à un instant. Seuls les points voisins comptent : aucun ne s'écarte de plus d'une demi-case de la sienne.
export function surfaceA(x, y, temps) {
    const [ex, ey] = courbe(x, y, temps);
    let [premier, second] = [Infinity, Infinity];
    const [colonne, ligne] = [Math.floor((x + ex) / (TUILE / COLONNES)), Math.floor((y + ey) / (TUILE / LIGNES))];
    const points = pointsA(temps);
    for (let n = 0; n < 25; n++) {
        const [px, py] = points[reste(ligne + Math.floor(n / 5) - 2, LIGNES) * COLONNES + reste(colonne + (n % 5) - 2, COLONNES)];
        const dx = reste(x + ex - px + TUILE / 2, TUILE) - TUILE / 2;
        const dy = (reste(y + ey - py + TUILE / 2, TUILE) - TUILE / 2) * PLAT;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < premier) [premier, second] = [d, premier];
        else if (d < second) second = d;
    }
    const maille = second - premier; // 0 entre deux mailles
    const large = 1.3 + 5.5 * houle(x, y, temps, 0.7); // px : un trait s'ouvre et se referme en pointe ; à moins d'un px, il ferait des pointillés
    if (large > 2.4 && maille < large - 2.4) return 'pale';
    if (large > 1.2 && maille < large) return 'ligne';
    return houle(x, y, temps) < -0.3 ? 'fond' : 'plein';
}

// Le motif de la surface, une image toutes les `pas` ms : ses teintes, ligne après ligne. Il se calcule une fois.
const motifs = new Map();
export function motifA(temps, pas = 80) {
    const n = Math.floor(reste(temps, BOUCLE) / pas);
    const cle = `${pas} ${n}`;
    if (!motifs.has(cle)) motifs.set(cle, Array.from({ length: TUILE * TUILE }, (_, o) => surfaceA(o % TUILE, Math.floor(o / TUILE), n * pas)));
    return motifs.get(cle);
}

// Une étendue d'eau dans un cadre de `largeur` sur `hauteur` px, son coin en (x0, y0) : `dedans(x, y)` dit ce qui est plus bas que l'herbe, `teinteDe(x, y, temps)` la surface au large.
// Le reste en vient, quelle que soit la forme : la terre de la rive du haut, la distance à la rive, donc l'écume.
// S'il y a deux eaux, `fondDe(loin, x, y)` dit de combien un point est dans l'eau profonde, en px, moins que 0 dans la peu profonde ; loin : sa distance à la rive.
const PRES = 16; // px : au-delà, la rive ne change plus rien
function creuser({ x0, y0, largeur, hauteur, dedans, coursEn, courantEn, fondDe }) {
    const creux = new Uint8Array(largeur * hauteur); // 1 : plus bas que l'herbe
    for (let o = 0; o < creux.length; o++) creux[o] = dedans((o % largeur) + x0, Math.floor(o / largeur) + y0) ? 1 : 0;
    const vaut = (tableau, x, y) => (x < 0 || y < 0 || x >= largeur || y >= hauteur ? -1 : tableau[y * largeur + x]); // -1 : hors du cadre, où l'eau d'une rivière continue
    // terre : de 1 à BERGE, le rang de la terre sous l'herbe de la rive du haut
    const terre = creux.map((plein, o) => {
        if (plein) for (let k = 1; k <= BERGE; k++) if (vaut(creux, o % largeur, Math.floor(o / largeur) - k) === 0) return k;
        return 0;
    });
    // profondeur : 0 hors de l'eau, sinon la distance à la rive, en px, PRES au plus
    const profondeur = Float32Array.from(creux, (plein, o) => (plein && !terre[o] ? PRES : 0));
    const mouille = Uint8Array.from(profondeur, (p) => (p ? 1 : 0));
    for (let o = 0; o < creux.length; o++) {
        const [x, y] = [o % largeur, Math.floor(o / largeur)];
        if (mouille[o] || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => vaut(mouille, x + i, y + j) === 1)) continue;
        for (let j = -PRES; j <= PRES; j++) for (let i = -PRES; i <= PRES; i++) {
            if (vaut(mouille, x + i, y + j) === 1) profondeur[o + j * largeur + i] = Math.min(profondeur[o + j * largeur + i], Math.hypot(i, j));
        }
    }
    const en = (tableau) => (x, y) => vaut(tableau, Math.round(x) - x0, Math.round(y) - y0) > 0;
    const fonds = fondDe && loinDuBord(mouille, largeur, hauteur).map((loin, o) => (loin ? fondDe(loin, (o % largeur) + x0, Math.floor(o / largeur) + y0) : -PRES));
    return { x0, y0, largeur, hauteur, creux, terre, profondeur, fonds, coursEn, courantEn, dansLEau: en(mouille), dansLeCreux: en(creux), enProfond: fonds ? en(fonds) : () => false };
}

// La distance de chaque pixel de l'eau à la rive, en px, à peu près : deux passages, de proche en proche. Le bord du cadre n'est pas une rive.
function loinDuBord(mouille, largeur, hauteur) {
    const loin = Float32Array.from(mouille, (m) => (m ? 1e4 : 0));
    const passer = (o, sens) => {
        const x = o % largeur;
        for (const [i, j, pas] of [[-1, 0, 1], [0, -1, 1], [-1, -1, Math.SQRT2], [1, -1, Math.SQRT2]]) {
            const [vx, v] = [x + sens * i, o + sens * (i + j * largeur)];
            if (vx >= 0 && vx < largeur && v >= 0 && v < loin.length) loin[o] = Math.min(loin[o], loin[v] + pas);
        }
    };
    for (let o = 0; o < loin.length; o++) passer(o, 1);
    for (let o = loin.length - 1; o >= 0; o--) passer(o, -1);
    return loin;
}

// L'eau profonde d'un lac : au large, à `marge` px de la rive environ, un contour qui ondule ; `hauts` : des hauts-fonds, [x, y, rayon], où l'on a pied au milieu.
function fondDuLac({ marge, hauts = [] }, graine) {
    const [a, b, c] = quatre(graine, 31);
    const onde = (x, y) => 11 * Math.sin(x / 47 + a * TOUR) * Math.sin(y / 39 + b * TOUR) + 5 * Math.sin(x / 19 + y / 23 + c * TOUR);
    return (loin, x, y) => Math.min(loin - marge - onde(x, y), ...hauts.map(([hx, hy, rayon]) => Math.hypot(x - hx, (y - hy) / 0.8) - rayon + onde(y, x) / 2));
}

// Le contour d'un lac, une ellipse cabossée, de `rayon` px de large de chaque côté, aplatie de `plat` : la distance du milieu à la rive, dans une direction (radians).
export function contourDe({ rayon, plat = 0.86, graine = 0 }) {
    const [a, b, c, d] = quatre(graine, 1);
    const brin = 138 / rayon; // les brins gardent leur taille, quelle que soit celle du lac
    return (angle) => {
        const bosses = 1 + 0.07 * Math.sin(2 * angle + a * TOUR) + 0.05 * Math.sin(3 * angle + b * TOUR) + 0.03 * Math.sin(5 * angle + c * TOUR);
        const brins = 0.8 * Math.sin(Math.round(23 / brin) * angle + d * TOUR) + 0.4 * Math.sin(Math.round(37 / brin) * angle + a * TOUR); // l'herbe qui dépasse, px
        const ellipse = plat / Math.sqrt((plat * Math.cos(angle)) ** 2 + Math.sin(angle) ** 2);
        return rayon * bosses * ellipse + brins;
    };
}

// Un lac, (0, 0) en son milieu.
export function creerLac(forme) {
    const rayonDe = contourDe(forme);
    const [demi, demiHaut] = [1, forme.plat ?? 0.86].map((part) => Math.ceil(forme.rayon * part * 1.2) + 8);
    return creuser({ x0: -demi, y0: -demiHaut, largeur: 2 * demi + 1, hauteur: 2 * demiHaut + 1, dedans: (x, y) => Math.hypot(x, y) < rayonDe(Math.atan2(y, x)), fondDe: forme.fonds && fondDuLac(forme.fonds, forme.graine) });
}

// Les lacs de formes différentes : des bassins ronds, [x, y, rayon], qui se fondent les uns dans les autres, et des îles, comptés en parts du rayon du lac, (0, 0) en son milieu. Chaque
// famille tire les siens au hasard : quatre(n) rend quatre nombres de 0 à 1, les mêmes pour la même graine.
const enRond = (n, f) => Array.from({ length: n }, (_, k) => f(k / (n - 1), k));
export const FAMILLES = {
    haricot: (h) => { // un croissant
        const [a, b, c] = h(0);
        return { bassins: enRond(7, (u) => { const angle = (0.15 + a * 0.1 + u * 1.15) * Math.PI; return [0.62 * Math.cos(angle), 0.6 * Math.sin(angle) - 0.2, 0.3 + 0.1 * Math.sin(Math.PI * u + b) + 0.04 * c]; }) };
    },
    huit: (h) => { // deux bassins, un passage étroit entre eux
        const [a, b, c] = h(0);
        const [y, creux] = [0.22 * (a - 0.5) + 0.2, 0.13 + 0.03 * c];
        return { bassins: [[-0.5, -y, 0.42 + 0.06 * b], [0.55, y, 0.36], ...enRond(5, (u) => [-0.5 + 1.05 * u, -y + 2 * y * u, creux])] };
    },
    long: (h) => { // presque un bras de rivière
        const [a, b, c] = h(0);
        return { bassins: enRond(9, (u) => [-0.85 + 1.7 * u, 0.3 * Math.sin((u * 1.3 + a) * TOUR), 0.15 + 0.07 * Math.sin(u * 5 + 6 * b) ** 2 + 0.03 * c]) };
    },
    trefle: (h) => { // des anses tout autour
        const tour = h(0)[0];
        return { bassins: [[0, 0, 0.3], ...[0, 1, 2, 3].map((k) => { const [a, b, c] = h(k + 1); const angle = ((k + 0.35 * a) / 4 + tour) * TOUR; return [(0.5 + 0.14 * b) * Math.cos(angle), 0.55 * Math.sin(angle), 0.23 + 0.12 * c]; })] };
    },
    ile: (h) => { // une île au milieu, ou presque
        const [a, b, c, d] = h(0);
        return { bassins: [[-0.2, 0.05 * a, 0.66], [0.25, 0.1 * b, 0.6]], iles: [[0.3 * (c - 0.5), 0.1 * (d - 0.5), 0.27]] };
    },
};

// Un lac d'une de ces familles, `rayon` px de large de chaque côté, aplati de `plat` : la distance à sa rive, fondue entre ses bassins, que des bosses et des brins d'herbe font varier.
const FONDU = 9; // px : l'arrondi, là où deux bassins se rejoignent
export function creerLacDe(famille, { rayon, plat = 0.86, graine = 0 }) {
    const { bassins, iles = [] } = FAMILLES[famille]((n) => quatre(graine, n + 20));
    const [a, b, c, d] = quatre(graine, 19);
    const ecart = ([x, y, r], px, py) => Math.hypot(px - x * rayon, py / plat - y * rayon) - r * rayon;
    const bosses = (x, y) => 4 * Math.sin(x / 31 + a * TOUR) * Math.sin(y / 27 + b * TOUR) + 1.1 * Math.sin(x / 7 + c * TOUR) * Math.sin(y / 6 + d * TOUR);
    const dedans = (x, y) => -FONDU * Math.log(bassins.reduce((s, bassin) => s + Math.exp(-ecart(bassin, x, y) / FONDU), 0)) + bosses(x, y) < 0
        && iles.every((ile) => ecart(ile, x, y) + bosses(y, x) > 0);
    const [demi, demiHaut] = [0, 1].map((axe) => Math.ceil((axe ? plat : 1) * rayon * Math.max(...bassins.map((bassin) => Math.abs(bassin[axe]) + bassin[2])) + 3 * FONDU));
    return creuser({ x0: -demi, y0: -demiHaut, largeur: 2 * demi + 1, hauteur: 2 * demiHaut + 1, dedans });
}

// Le milieu d'une rivière à méandres, un point tous les px : [x, y], de `avant` px en amont de (x, y) à `apres` px en aval. En (x, y), elle descend, penchée de `angle` radians ; elle tourne, remonte
// d'autant, puis redescend, un méandre tous les `tour` px de cours. C'est la courbe que prennent les vraies rivières, aux virages ronds.
export function meandre({ x, y, angle, tour, avant, apres }) {
    const versOu = (s) => { const a = angle * Math.cos((s / tour) * TOUR); return [Math.cos(a), Math.sin(a)]; };
    const suivre = (combien, sens) => {
        const points = [];
        for (let k = 0, ici = [x, y]; k < combien; k++) { const [dx, dy] = versOu(sens * (k + 0.5)); ici = [ici[0] + sens * dx, ici[1] + sens * dy]; points.push(ici); }
        return points;
    };
    return [...suivre(avant, -1).reverse(), [x, y], ...suivre(apres, 1)];
}

// Une rivière, dans un cadre, (0, 0) en son coin : `cours`, les points de son milieu, d'amont en aval, un tous les px, qui débordent du cadre là où elle continue ; `demi`, sa demi-largeur, en px, que des bosses font varier.
// Le courant la descend : sa surface se compte le long du cours, et non sur l'écran, donc ses mailles tournent avec elle. deuxEaux : elle est profonde dans ses virages, plus près de leur rive extérieure, et se passe à gué entre deux.
export function creerRiviere({ largeur, hauteur, cours, demi, graine = 0, deuxEaux = false }) {
    const [a, b, c, d] = quatre(graine, 2);
    const points = []; // { x, y, long }, long : le chemin depuis le départ
    for (const [x, y] of cours) {
        const avant = points[points.length - 1];
        points.push({ x, y, long: avant ? avant.long + Math.hypot(x - avant.x, y - avant.y) : 0 });
    }
    // chaque pixel, à son point du milieu le plus proche : la distance le long du cours, et de travers, à gauche ou à droite du courant
    const portee = Math.ceil(demi * 1.25) + 4;
    const pres = new Float32Array(largeur * hauteur).fill(portee ** 2);
    const lequel = new Int32Array(largeur * hauteur).fill(-1);
    points.forEach(({ x, y }, i) => {
        for (let py = Math.max(0, Math.ceil(y - portee)); py <= Math.min(hauteur - 1, y + portee); py++) {
            for (let px = Math.max(0, Math.ceil(x - portee)); px <= Math.min(largeur - 1, x + portee); px++) {
                const [loin, o] = [(px - x) ** 2 + (py - y) ** 2, py * largeur + px];
                if (loin < pres[o]) [pres[o], lequel[o]] = [loin, i];
            }
        }
    });
    const [longs, travers] = [new Float32Array(largeur * hauteur), new Float32Array(largeur * hauteur).fill(Infinity)];
    const versOu = new Map(); // au point i du milieu, le sens du courant
    lequel.forEach((i, o) => {
        if (i < 1 || i > points.length - 2) return;
        const [avant, apres] = [points[i - 1], points[i + 1]];
        const pas = Math.hypot(apres.x - avant.x, apres.y - avant.y);
        const [sx, sy] = [(apres.x - avant.x) / pas, (apres.y - avant.y) / pas];
        versOu.set(i, [sx, sy]);
        const [dx, dy] = [(o % largeur) - points[i].x, Math.floor(o / largeur) - points[i].y];
        longs[o] = points[i].long + dx * sx + dy * sy;
        travers[o] = dy * sx - dx * sy;
    });
    // de combien elle tourne à chaque point, sur 60 px, en radians : plus que 0 vers la droite
    const tourne = points.map((_, i) => {
        const vers = (k) => { const [p, q] = [points[borner(k - 1, 0, points.length - 1)], points[borner(k + 1, 0, points.length - 1)]]; return Math.atan2(q.y - p.y, q.x - p.x); };
        return reste(vers(i + 30) - vers(i - 30) + Math.PI, TOUR) - Math.PI;
    });
    const plus = tourne.slice(40, -40).reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
    const fondDe = (loin, x, y) => {
        const o = y * largeur + x;
        const virage = lequel[o] < 0 ? 0 : borner(tourne[lequel[o]] / plus, -1, 1);
        const onde = 4 * Math.sin(longs[o] / 31 + a * TOUR) + 3 * Math.sin(longs[o] / 13 + travers[o] / 17);
        return Math.min(demi * (1.25 * Math.abs(virage) - 0.5) - Math.abs(travers[o] + 0.14 * demi * virage) + onde, loin - 10);
    };
    const demiA = (long, cote) => demi * (1 + 0.08 * Math.sin(long / 90 + (cote < 0 ? a : b) * TOUR) + 0.05 * Math.sin(long / 41 + (cote < 0 ? c : d) * TOUR))
        + 0.8 * Math.sin(long / 6 + d * TOUR) + 0.4 * Math.sin(long / 3.7 + cote);
    return creuser({
        x0: 0, y0: 0, largeur, hauteur,
        dedans: (x, y) => Math.abs(travers[y * largeur + x]) < demiA(longs[y * largeur + x], Math.sign(travers[y * largeur + x])),
        coursEn: (o, temps) => [longs[o] / ETIRE - (temps / COURS) * TUILE, travers[o]],
        fondDe: deuxEaux && fondDe,
        courantEn: (x, y) => (versOu.get(lequel[borner(Math.round(y), 0, hauteur - 1) * largeur + borner(Math.round(x), 0, largeur - 1)]) ?? [0, 0]).map((v) => v * COURANT), // px par seconde, à droite et vers le bas
    });
}

// La teinte de l'eau à `profondeur` px de la rive : l'écume qui avance et recule, une vague qui s'en détache et s'efface, l'eau claire du bord, puis le large.
function teinteDuBord(profondeur, x, y, temps, large) {
    if (profondeur >= PRES) return large;
    const h = houle(x, y, temps);
    const t = temps / BOUCLE;
    const lent = 0.5 * Math.sin((x / TUILE) * TOUR * 4 + 0.7) + 0.5 * Math.sin((y / TUILE) * TOUR * 6 + 2.1);
    const ecume = 2.1 + 1.1 * Math.sin(TOUR * (2 * t) + 2 * lent) + 0.5 * h;
    if (profondeur < ecume) return 'blanc';
    if (profondeur < ecume + 1.1) return 'pale';
    const part = reste(2 * t + 0.25 * lent, 1); // la vague : 0, elle quitte l'écume ; à 0,6, elle a disparu, avant de faire des pointillés
    if (part < 0.6 && Math.abs(profondeur - (3 + 9 * part)) < 1.2 - part) return 'pale';
    if (profondeur < 9 + 2.5 * h) return large === 'fond' || large === 'plein' ? 'bord' : 'pale';
    return large;
}

// La même teinte dans l'eau profonde, à `fond` px dedans : plus sombre par paliers, ses mailles plus discrètes.
const SOMBRES = [[7, { plein: 'fond', bord: 'fond' }], [15, { plein: 'mi', fond: 'mi', bord: 'mi', ligne: 'bord', pale: 'ligne' }], [Infinity, { plein: 'profond', fond: 'gouffre', bord: 'profond', ligne: 'reflet', pale: 'fond' }]];
const auFond = (teinte, fond) => (fond <= 0 ? teinte : SOMBRES.find(([jusqu]) => fond < jusqu)[1][teinte] ?? teinte);

// Les pixels d'un lac ou d'une rivière à un instant : { x, y, largeur, hauteur, pixels }, le coin compté depuis son (0, 0) ; hors de l'eau et de sa rive, rien.
export function eauA({ x0, y0, largeur, hauteur, creux, terre, profondeur, fonds, coursEn }, temps, pas = 80) {
    const pixels = new Uint8ClampedArray(largeur * hauteur * 4);
    const motif = motifA(temps, pas);
    for (let o = 0; o < creux.length; o++) {
        const [x, y] = [o % largeur, Math.floor(o / largeur)];
        let teinte = null;
        if (terre[o]) teinte = terre[o] === 1 ? 'herbe' : terre[o] === 2 || terre[o] === BERGE || hasard(5, o) < 0.18 ? 'sombre' : 'terre';
        else if (creux[o] && coursEn) {
            const [u, v] = coursEn(o, temps);
            teinte = teinteDuBord(profondeur[o], u, v, temps, surfaceA(u, v, temps));
        } else if (creux[o]) teinte = teinteDuBord(profondeur[o], x, y, temps, motif[(y % TUILE) * TUILE + (x % TUILE)]);
        else if ((x > 0 && creux[o - 1]) || (x < largeur - 1 && creux[o + 1]) || creux[o - largeur] || creux[o + largeur]) teinte = 'herbe'; // l'ombre de l'herbe au bord
        if (fonds && fonds[o] > -4) teinte = auFond(teinte, fonds[o] + 3 * houle(x, y, temps, 0.4)); // sa limite bouge avec la houle
        if (teinte) pixels.set([...TEINTES[teinte], 255], o * 4);
    }
    return { x: x0, y: y0, largeur, hauteur, pixels };
}

// Ce qu'un nageur laisse sur l'eau, en px depuis son milieu à lui : `anneaux`, { age, taille }, des ronds qui s'élargissent et se défont ; `gerbes`, { age, force, graine }, une éclaboussure.
export const ANNEAU = 1100; // ms : la vie d'un rond
export const GERBE = 660;   // ms : celle d'une éclaboussure, sa dernière goutte retombée

// Les points d'un rond : [x, y, teinte].
export function anneauA({ age, taille, graine = 0 }) {
    const u = age / ANNEAU;
    if (u < 0 || u >= 1) return [];
    const large = taille + 24 * u ** 0.7;
    const points = [];
    const n = Math.ceil(large * 7);
    for (let k = 0; k < n; k++) {
        const angle = (k / n) * TOUR;
        // il se défait : ses trous s'élargissent avec l'âge
        if (Math.sin(5 * angle + graine) + 0.6 * Math.sin(8 * angle + 2 * graine) < 3 * u - 1.8) continue;
        for (const e of u < 0.35 ? [0, 1] : [0]) points.push([Math.round((large - e) * Math.cos(angle)), Math.round((large - e) * 0.5 * Math.sin(angle)), u < 0.3 ? 'blanc' : 'pale']);
    }
    return points;
}

// Une éclaboussure : [x, y, côté, teinte, derrière, pied], y vers le bas, 0 à la surface ; derrière : le nageur la cache ; pied : pour la couronne, le y d'où elle sort de l'eau, et là où il n'y a pas d'eau, elle ne se dresse pas. Une couronne d'eau qui se dresse et retombe, puis des gouttes, plus loin et plus haut.
export function gerbeA({ age, force, graine = 0 }) {
    if (age < 0 || age >= GERBE) return [];
    const [t, morceaux] = [age / 1000, []];
    const u = age / 300; // la couronne : dressée à 0,4, retombée à 1
    if (u < 1) {
        const n = Math.ceil(force * 9); // assez pour qu'aucune colonne ne manque
        for (let k = 0; k < n; k++) {
            const angle = (k / n) * TOUR;
            const large = force * (0.8 + 0.45 * u);
            const dents = 0.55 + 0.3 * Math.sin(9 * angle + graine) + 0.15 * Math.sin(17 * angle + 2 * graine);
            const haut = force * (Math.sin(angle) < 0 ? 0.8 : 0.5) * dents * Math.sin(Math.PI * u ** 0.6);
            const [x, y] = [Math.round(large * Math.cos(angle)), Math.round(large * 0.5 * Math.sin(angle))];
            for (let e = 0; e <= haut; e++) morceaux.push([x, y - e, 1, e > haut - 2 ? 'blanc' : e > haut * 0.45 ? 'pale' : 'bord', Math.sin(angle) < 0, y]);
        }
    }
    for (let k = 0; k < 30; k++) {
        const [a, b, c, d] = quatre(graine, k);
        const angle = (k / 30 + 0.03 * a) * TOUR;
        const haut = force * (4.5 + 4 * b) * t - 13 * force * t * t;
        if (haut < 0) continue;
        const loin = force * (0.8 + (1.2 + 1.4 * c) * t);
        morceaux.push([Math.round(loin * Math.cos(angle)), Math.round(loin * 0.5 * Math.sin(angle) - haut), force > 20 && d > 0.4 && t < 0.45 ? 3 : 2, k % 3 ? 'blanc' : d < 0.5 ? 'pale' : 'bord', Math.sin(angle) < 0]);
    }
    return morceaux;
}

// La vague que pousse ce qui avance vite, à `large` px devant lui, vers `angle` (radians) : [x, y, côté, teinte, derrière, pied], comme une éclaboussure qui ne retombe pas.
export function proueA({ large, haut, angle, temps }) {
    const morceaux = [];
    for (let k = -60; k <= 60; k++) {
        const e = (k / 60) * 1.45; // de part et d'autre, presque jusqu'au travers
        const t = (temps / 400) * TOUR;
        const dents = 0.65 + 0.22 * Math.sin(7 * e + t) + 0.13 * Math.sin(13 * e - 2 * t);
        const monte = haut * Math.cos(e) ** 0.7 * dents;
        const [x, y] = [Math.round((large + 2) * Math.cos(angle + e)), Math.round((large + 2) * 0.5 * Math.sin(angle + e))];
        for (let j = 0; j <= monte; j++) morceaux.push([x, y - j, 1, j > monte - 2 ? 'blanc' : j > monte * 0.4 ? 'pale' : 'bord', Math.sin(angle + e) < 0, y]);
    }
    return morceaux;
}

// Le sillage qui s'ouvre derrière lui : les deux vagues, là où il est passé il y a `age` ms, à `large` px de chaque côté de sa route au départ ; elles s'écartent et se défont. `n` : le numéro du passage, un toutes les 4 ms, qui place les trous.
export const SILLAGE = 900; // ms : la vie d'une vague
export function sillageA({ age, large, angle, n }) {
    const u = age / SILLAGE;
    if (u < 0 || u >= 1 || 0.5 + 0.3 * Math.sin(n * 0.13) + 0.2 * Math.sin(n * 0.31) < 1.4 * u - 0.4) return [];
    const loin = large + 26 * u ** 0.8;
    return [-1, 1].flatMap((cote) => [0, 1, 2].slice(0, u < 0.3 ? 3 : u < 0.6 ? 2 : 1).map((e) => [
        Math.round(-loin * cote * Math.sin(angle)), Math.round(loin * 0.5 * cote * Math.cos(angle)) - e, u < 0.35 && e < 2 ? 'blanc' : 'pale']));
}

// Plonge une image dans l'eau : sous sa ligne, un arc à `ligne` px au-dessus du point au sol, `large` px de chaque côté, plus bas devant lui, on la voit bleue, à travers l'eau, et qui ondule ; sur la ligne, l'écume.
// image : { largeur, hauteur, pixels } ; (x, y) son coin, compté depuis le point au sol. dansLEau(px, py), compté de même : là où il n'y a pas d'eau, la rive, plus haute, cache ce qui est sous la ligne.
// Rend une image neuve, de la même taille.
export function plonger({ largeur, hauteur, pixels }, { x, y, ligne, large, temps, dansLEau = () => true }) {
    const sortie = new Uint8ClampedArray(pixels.length);
    const [r, v, b] = TEINTES.sous;
    for (let o = 0; o < largeur * hauteur; o++) {
        const [px, py] = [(o % largeur) + x, Math.floor(o / largeur) + y];
        const sous = py + ligne - 0.26 * large * Math.sqrt(Math.max(0, 1 - (px / large) ** 2)); // px sous la ligne
        if (sous < 0) {
            sortie.set(pixels.subarray(o * 4, o * 4 + 4), o * 4);
            continue;
        }
        if (!dansLEau(px, py)) continue;
        const glisse = sous < 2 ? 0 : Math.round(1.2 * Math.sin(py / 2.6 + (temps / 400) * TOUR));
        const [cx, ligneY] = [(o % largeur) + glisse, Math.floor(o / largeur)];
        if (cx < 0 || cx >= largeur) continue;
        const s = (ligneY * largeur + cx) * 4;
        if (!pixels[s + 3]) continue;
        if (sous < 1) sortie.set([...TEINTES.blanc, 255], o * 4);
        else {
            const m = 0.5 + 0.35 * borner(sous / 16); // plus c'est profond, plus c'est bleu
            sortie.set([pixels[s] * (1 - m) + r * m, pixels[s + 1] * (1 - m) + v * m, pixels[s + 2] * (1 - m) + b * m, 255], o * 4);
        }
    }
    return { largeur, hauteur, pixels: sortie };
}
