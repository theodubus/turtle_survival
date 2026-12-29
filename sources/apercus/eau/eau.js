// L'eau, calculée au pixel, sans image, comme la lance de Mario (jets.js) : sa surface, sa rive, ce qu'un nageur y fait. Proposée en aperçu (T-0131, T-0132), pas encore dans
// le jeu ; scenes.js la met en scène. Tout se répète : la surface tous les TUILE px et toutes les BOUCLE ms, l'écume de la rive toutes les BOUCLE ms.
import { hasard } from '../../../flammes.js';

export const TUILE = 128;   // px : le côté du motif de la surface
export const BOUCLE = 3200; // ms
export const BERGE = 6;     // px : de combien l'eau est plus basse que l'herbe ; la rive du haut montre sa terre
const TOUR = 2 * Math.PI;
const quatre = (graine, n) => [0, 1, 2, 3].map((k) => hasard(graine, 4 * n + k));

// Les teintes : celles de la lance d'eau, et deux bleus plus profonds dessous
export const TEINTES = {
    fond: [52, 160, 236], plein: [66, 178, 246], bord: [98, 208, 255], ligne: [130, 226, 255], pale: [180, 255, 255], blanc: [255, 255, 255],
    herbe: [74, 104, 8], terre: [136, 104, 56], sombre: [98, 72, 40], sous: [44, 132, 206],
};

const borner = (v) => Math.min(1, Math.max(0, v));
const reste = (v, n) => ((v % n) + n) % n;

// Les mailles de la surface : des points semés en grille, un peu de travers, qui tournent chacun sur un petit cercle, un tour par boucle.
const [COLONNES, LIGNES, PLAT] = [4, 7, 1.7]; // PLAT : le sol se voit de biais, les mailles sont plus larges que hautes
const POINTS = Array.from({ length: COLONNES * LIGNES }, (_, n) => {
    const [a, b, c, d] = quatre(11, n);
    return {
        x: ((n % COLONNES) + (Math.floor(n / COLONNES) % 2) / 2 + 0.6 * (a - 0.5)) * (TUILE / COLONNES),
        y: (Math.floor(n / COLONNES) + 0.5 + 0.6 * (b - 0.5)) * (TUILE / LIGNES),
        rayon: 3 + 3 * c, phase: d * TOUR, sens: c < 0.5 ? -1 : 1,
    };
});

// Une houle lente, de -1 à 1, qui se répète comme le reste : des ondes de tailles et de sens différents, chacune un nombre entier de fois dans le motif et dans la boucle.
const ONDES = [[1, 1, 1, 0.4, 0.32], [2, -1, -1, 1.3, 0.24], [-1, 3, 1, 4.1, 0.2], [3, 2, -1, 2.6, 0.14], [1, -4, 1, 5.2, 0.1]]; // tours en x, en y, dans le temps, départ, part
function houle(x, y, temps, decale = 0) {
    const [u, v, t] = [(x / TUILE) * TOUR, (y / TUILE) * TOUR, (temps / BOUCLE) * TOUR];
    return ONDES.reduce((s, [a, b, c, depart, part]) => s + part * Math.sin(a * u + b * v + c * t + depart * (1 + decale)), 0);
}

// Ce qui courbe les mailles, droites sans cela, en px : (dx, dy).
function courbe(x, y, temps) {
    const [u, v, t] = [(x / TUILE) * TOUR, (y / TUILE) * TOUR, (temps / BOUCLE) * TOUR];
    return [3.4 * Math.sin(4 * v + t) + 1.8 * Math.sin(3 * u + 5 * v - t + 1), 2.2 * Math.sin(3 * u - t + 2) + 1.2 * Math.sin(5 * u - 3 * v + t + 4)];
}

// La teinte de la surface en (x, y), au large, à un instant.
export function surfaceA(x, y, temps) {
    const [ex, ey] = courbe(x, y, temps);
    let [premier, second] = [Infinity, Infinity];
    for (const { x: px, y: py, rayon, phase, sens } of POINTS) {
        const a = phase + sens * (temps / BOUCLE) * TOUR;
        const dx = reste(x + ex - px - rayon * Math.cos(a) + TUILE / 2, TUILE) - TUILE / 2;
        const dy = (reste(y + ey - py - (rayon / PLAT) * Math.sin(a) + TUILE / 2, TUILE) - TUILE / 2) * PLAT;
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

// Un lac : son contour, une ellipse cabossée, de `rayon` px de large de chaque côté, aplatie de `plat`. rayonDe : la distance du milieu à la rive, dans une direction (radians).
export function creerLac({ rayon, plat = 0.86, graine = 0 }) {
    const [a, b, c, d] = quatre(graine, 1);
    const rayonDe = (angle) => {
        const bosses = 1 + 0.07 * Math.sin(2 * angle + a * TOUR) + 0.05 * Math.sin(3 * angle + b * TOUR) + 0.03 * Math.sin(5 * angle + c * TOUR);
        const brins = 0.8 * Math.sin(23 * angle + d * TOUR) + 0.4 * Math.sin(37 * angle + a * TOUR); // l'herbe qui dépasse, px
        const ellipse = plat / Math.sqrt((plat * Math.cos(angle)) ** 2 + Math.sin(angle) ** 2);
        return rayon * bosses * ellipse + brins;
    };
    const demi = Math.ceil(rayon * 1.2) + 8;
    const cote = 2 * demi + 1;
    const creux = new Uint8Array(cote * cote); // 1 : plus bas que l'herbe
    for (let o = 0; o < creux.length; o++) {
        const [x, y] = [(o % cote) - demi, Math.floor(o / cote) - demi];
        creux[o] = Math.hypot(x, y) < rayonDe(Math.atan2(y, x)) ? 1 : 0;
    }
    // profondeur : 0 hors de l'eau, sinon la distance à la rive, en px ; terre : de 1 à BERGE, le rang de la terre sous l'herbe de la rive du haut
    const terre = creux.map((plein, o) => {
        if (plein) for (let k = 1; k <= BERGE; k++) if (!creux[o - k * cote]) return k;
        return 0;
    });
    const mouille = (o) => creux[o] && !terre[o];
    const rives = [];
    for (let o = cote; o < creux.length - cote; o++) if (!mouille(o) && (mouille(o - 1) || mouille(o + 1) || mouille(o - cote) || mouille(o + cote))) rives.push([o % cote, Math.floor(o / cote)]);
    const profondeur = Float32Array.from(creux, (_, o) => {
        if (!mouille(o)) return 0;
        let pres = Infinity;
        for (const [x, y] of rives) pres = Math.min(pres, ((o % cote) - x) ** 2 + (Math.floor(o / cote) - y) ** 2);
        return Math.sqrt(pres);
    });
    const en = (x, y) => (Math.abs(x) > demi || Math.abs(y) > demi ? -1 : (Math.round(y) + demi) * cote + Math.round(x) + demi);
    return { rayonDe, demi, cote, creux, terre, profondeur, dansLEau: (x, y) => profondeur[en(x, y)] > 0 };
}

// La teinte de l'eau à `profondeur` px de la rive : l'écume qui avance et recule, une vague qui s'en détache et s'efface, l'eau claire du bord, puis le large.
function teinteDuBord(profondeur, x, y, temps, large) {
    const h = houle(x, y, temps);
    const t = temps / BOUCLE;
    const lent = 0.5 * Math.sin((x / TUILE) * TOUR * 2 + 0.7) + 0.5 * Math.sin((y / TUILE) * TOUR * 3 + 2.1);
    const ecume = 2.1 + 1.1 * Math.sin(TOUR * (2 * t) + 2 * lent) + 0.5 * h;
    if (profondeur < ecume) return 'blanc';
    if (profondeur < ecume + 1.1) return 'pale';
    const part = reste(2 * t + 0.25 * lent, 1); // la vague : 0, elle quitte l'écume ; à 0,6, elle a disparu, avant de faire des pointillés
    if (part < 0.6 && Math.abs(profondeur - (3 + 9 * part)) < 1.2 - part) return 'pale';
    if (profondeur < 9 + 2.5 * h) return large === 'fond' || large === 'plein' ? 'bord' : 'pale';
    return large;
}

// Les pixels d'un lac à un instant : { x, y, largeur, hauteur, pixels }, le coin compté depuis son milieu ; hors de lui, rien.
export function lacA(lac, temps, pas = 80) {
    const { demi, cote, creux, terre, profondeur } = lac;
    const pixels = new Uint8ClampedArray(cote * cote * 4);
    const motif = motifA(temps, pas);
    for (let o = 0; o < creux.length; o++) {
        const [x, y] = [o % cote, Math.floor(o / cote)];
        let teinte = null;
        if (terre[o]) teinte = terre[o] === 1 ? 'herbe' : terre[o] === 2 || terre[o] === BERGE || hasard(5, o) < 0.18 ? 'sombre' : 'terre';
        else if (creux[o]) teinte = teinteDuBord(profondeur[o], x, y, temps, motif[(y % TUILE) * TUILE + (x % TUILE)]);
        else if (creux[o - 1] || creux[o + 1] || creux[o - cote] || creux[o + cote]) teinte = 'herbe'; // l'ombre de l'herbe au bord
        if (teinte) pixels.set([...TEINTES[teinte], 255], o * 4);
    }
    return { x: -demi, y: -demi, largeur: cote, hauteur: cote, pixels };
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

// Une éclaboussure : [x, y, côté, teinte, derrière], y vers le bas, 0 à la surface ; derrière : le nageur la cache. Une couronne d'eau qui se dresse et retombe, puis des gouttes, plus loin et plus haut.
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
            for (let e = 0; e <= haut; e++) morceaux.push([x, y - e, 1, e > haut - 2 ? 'blanc' : e > haut * 0.45 ? 'pale' : 'bord', Math.sin(angle) < 0]);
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

// Plonge une image dans l'eau : sous sa ligne, un arc à `ligne` px au-dessus du point au sol, `large` px de chaque côté, plus bas devant lui, on la voit bleue, à travers l'eau, et qui ondule ; sur la ligne, l'écume.
// image : { largeur, hauteur, pixels } ; (x, y) son coin, compté depuis le point au sol. Rend une image neuve, de la même taille.
export function plonger({ largeur, hauteur, pixels }, { x, y, ligne, large, temps }) {
    const sortie = new Uint8ClampedArray(pixels.length);
    const [r, v, b] = TEINTES.sous;
    for (let o = 0; o < largeur * hauteur; o++) {
        const [px, py] = [(o % largeur) + x, Math.floor(o / largeur) + y];
        const sous = py + ligne - 0.26 * large * Math.sqrt(Math.max(0, 1 - (px / large) ** 2)); // px sous la ligne
        if (sous < 0) {
            sortie.set(pixels.subarray(o * 4, o * 4 + 4), o * 4);
            continue;
        }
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
