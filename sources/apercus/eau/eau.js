// L'eau, calculée au pixel, sans image, comme la lance de Mario (jets.js) : sa surface, sa rive, un lac, une rivière, ce qu'un nageur y fait. Proposée en aperçu (T-0131, T-0132), pas
// encore dans le jeu ; scenes.js la met en scène. Tout se répète : la surface tous les TUILE px et toutes les BOUCLE ms, l'écume de la rive toutes les BOUCLE ms, une rivière tous les COURS ms.
import { hasard } from '../../../flammes.js';

export const TUILE = 256;   // px : le côté du motif de la surface ; à 128, un grand lac le montrait sept fois côte à côte
export const BOUCLE = 3200; // ms
export const COURS = 6400; // ms : le courant d'une rivière avance d'un motif, deux boucles de la surface
const ETIRE = 1.35;        // les mailles d'une rivière s'allongent dans le sens du courant
export const COURANT = (1000 * TUILE * ETIRE) / COURS; // px par seconde : ce qu'on voit avancer, et ce qui emporte un nageur
const RAPPEL = 8;            // px par seconde : ce que le courant ramène vers le milieu du chenal, au plus
export const BERGE = 6;     // px : de combien l'eau est plus basse que l'herbe ; la rive du haut montre sa terre
const TOUR = 2 * Math.PI;
const quatre = (graine, n) => [0, 1, 2, 3].map((k) => hasard(graine, 4 * n + k));

// Les teintes : celles de la lance d'eau, et deux bleus plus profonds dessous
export const TEINTES = {
    fond: [52, 160, 236], plein: [66, 178, 246], bord: [98, 208, 255], ligne: [130, 226, 255], pale: [180, 255, 255], blanc: [255, 255, 255],
    mi: [40, 138, 218], profond: [28, 116, 198], gouffre: [20, 100, 180], reflet: [58, 146, 220], // l'eau profonde, du bord au large, et ses mailles
    herbe: [74, 104, 8], terre: [136, 104, 56], sombre: [98, 72, 40], sous: [44, 132, 206],
    sable: [230, 204, 140], sableClair: [242, 222, 166], grain: [204, 174, 110], sableMouille: [190, 156, 98],
};

const borner = (v, bas = 0, haut = 1) => Math.min(haut, Math.max(bas, v));
const reste = (v, n) => ((v % n) + n) % n;
const lisse = (u) => { const v = borner(u); return v * v * (3 - 2 * v); };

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
// Où elle est profonde, `fondsDe({ mouille, loin, largeur, hauteur })` le dit, point par point : de combien il est dans l'eau profonde, en px, moins que 0 là où l'on a pied ; loin : sa distance à la rive.
const PRES = 16; // px : au-delà, la rive ne change plus rien
const PLAGE = 8; // px : l'eau n'est jamais profonde plus près de la rive
// Le sable d'une plage, là où sableEn(x, y) le dit : plus bas que l'herbe, au sec, il descend dans l'eau sans marche.
function creuser({ x0, y0, largeur, hauteur, dedans, coursEn, courantEn, fondsDe, sableEn }) {
    const creux = new Uint8Array(largeur * hauteur); // 1 : plus bas que l'herbe
    for (let o = 0; o < creux.length; o++) creux[o] = dedans((o % largeur) + x0, Math.floor(o / largeur) + y0) ? 1 : 0;
    const vaut = (tableau, x, y) => (x < 0 || y < 0 || x >= largeur || y >= hauteur ? -1 : tableau[y * largeur + x]); // -1 : hors du cadre, où l'eau d'une rivière continue
    // terre : de 1 à BERGE, le rang de la terre sous l'herbe de la rive du haut
    const terre = creux.map((plein, o) => {
        if (plein) for (let k = 1; k <= BERGE; k++) if (vaut(creux, o % largeur, Math.floor(o / largeur) - k) === 0) return k;
        return 0;
    });
    const sable = creux.map((plein, o) => (plein && sableEn?.((o % largeur) + x0, Math.floor(o / largeur) + y0) ? 1 : 0));
    // profondeur : 0 hors de l'eau, sinon la distance à la rive, en px, PRES au plus
    const profondeur = Float32Array.from(creux, (plein, o) => (plein && !terre[o] && !sable[o] ? PRES : 0));
    const mouille = Uint8Array.from(profondeur, (p) => (p ? 1 : 0));
    for (let o = 0; o < creux.length; o++) {
        if (mouille[o]) continue;
        const x = o % largeur;
        if (!((x > 0 && mouille[o - 1]) || (x < largeur - 1 && mouille[o + 1]) || mouille[o - largeur] || mouille[o + largeur])) continue;
        const y = Math.floor(o / largeur);
        for (let j = -PRES; j <= PRES; j++) for (let i = -PRES; i <= PRES; i++) {
            if (vaut(mouille, x + i, y + j) === 1) profondeur[o + j * largeur + i] = Math.min(profondeur[o + j * largeur + i], Math.hypot(i, j));
        }
    }
    const en = (tableau) => (x, y) => vaut(tableau, Math.round(x) - x0, Math.round(y) - y0) > 0;
    const loin = loinDuBord(mouille, largeur, hauteur);
    const fonds = fondsDe({ mouille, loin, largeur, hauteur }).map((fond, o) => (mouille[o] ? Math.min(fond, loin[o] - PLAGE) : -PRES));
    sansPoches(fonds, largeur);
    const aLaRive = (x, y) => Math.max(0, vaut(profondeur, Math.round(x) - x0, Math.round(y) - y0)); // la distance à la rive, PRES au plus, 0 hors de l'eau
    return {
        x0, y0, largeur, hauteur, creux, terre, sable, profondeur, fonds, coursEn, courantEn, aLaRive,
        loinDeLEau: sableEn && loinDuBord(mouille.map((m) => 1 - m), largeur, hauteur), // en px, sur le sable
        dansLEau: en(mouille), dansLeCreux: en(creux.map((plein, o) => plein && !sable[o])), enProfond: en(fonds), surLeSable: en(sable),
    };
}

// Les morceaux d'un seul tenant de ce que dedans(o) retient, chacun la liste de ses points, d'un pixel à ses quatre voisins.
function morceauxDe(dedans, largeur, combien) {
    const vu = new Uint8Array(combien);
    const morceaux = [];
    for (let o = 0; o < combien; o++) {
        if (vu[o] || !dedans(o)) continue;
        const points = [o];
        vu[o] = 1;
        for (let k = 0; k < points.length; k++) { // il s'allonge tant qu'il a des voisins
            const p = points[k];
            const x = p % largeur;
            for (const q of [x ? p - 1 : -1, x < largeur - 1 ? p + 1 : -1, p - largeur, p + largeur]) if (q >= 0 && q < combien && !vu[q] && dedans(q)) { vu[q] = 1; points.push(q); }
        }
        morceaux.push(points);
    }
    return morceaux;
}

// Une poche d'eau profonde qui n'atteint pas le premier palier de SOMBRES ne se verrait pas : on y nagerait dans une eau claire. Elle devient peu profonde.
const VISIBLE = 7; // px de fond
function sansPoches(fonds, largeur) {
    for (const poche of morceauxDe((o) => fonds[o] > 0, largeur, fonds.length)) if (poche.every((o) => fonds[o] < VISIBLE)) for (const o of poche) fonds[o] = -4;
}

// La distance de chaque pixel de l'eau à la rive, en px, à peu près : deux passages, de proche en proche. Le bord du cadre n'est pas une rive.
function loinDuBord(mouille, largeur, hauteur) {
    const loin = Float32Array.from(mouille, (m) => (m ? 1e4 : 0));
    const passer = (o, sens) => { // le voisin d'à côté, puis les trois de la ligne d'avant ; dans l'autre sens, d'après
        const x = o % largeur;
        const [gauche, droite, ligne] = [x > 0, x < largeur - 1, o - sens * largeur];
        let v = loin[o];
        if (sens > 0 ? gauche : droite) v = Math.min(v, loin[o - sens] + 1);
        if (ligne >= 0 && ligne < loin.length) {
            v = Math.min(v, loin[ligne] + 1);
            if (gauche) v = Math.min(v, loin[ligne - 1] + Math.SQRT2);
            if (droite) v = Math.min(v, loin[ligne + 1] + Math.SQRT2);
        }
        loin[o] = v;
    };
    for (let o = 0; o < loin.length; o++) if (loin[o]) passer(o, 1);
    for (let o = loin.length - 1; o >= 0; o--) if (loin[o]) passer(o, -1);
    return loin;
}

// Où un lac est profond. Son fond est celui d'une toile tendue sur ses rives, et qu'un même poids creuse partout (∆h = -1, 0 sur la rive) : il descend vite contre une pointe qui avance dans l'eau, et doucement au fond d'une anse, au bout d'un bras
// ou dans un passage étroit. `profonde` : la part du lac qui l'est, 0 s'il ne l'est nulle part ; `pente` et `vers` : de combien un côté descend plus vite que l'autre, et lequel, en radians ; loinDUneIle(x, y), s'il y en a : autour d'elle, l'eau reste basse.
const MAILLE = 6;     // px : la toile se calcule en gros, puis se lisse
const HAUT_FOND = 46; // px : autour d'une île
function fondDuLac({ x0, y0, rayon, graine, profonde, pente = 0, vers = 0, loinDUneIle }) {
    return ({ mouille, largeur, hauteur }) => {
        const [colonnes, lignes] = [Math.ceil(largeur / MAILLE) + 1, Math.ceil(hauteur / MAILLE) + 1];
        const eau = (i, j) => i * MAILLE < largeur && j * MAILLE < hauteur && mouille[j * MAILLE * largeur + i * MAILLE];
        const toile = new Float32Array(colonnes * lignes);
        const mailles = Int32Array.from(toile.keys()).filter((k) => eau(k % colonnes, Math.floor(k / colonnes)));
        const elan = 2 / (1 + Math.sin(Math.PI / Math.max(colonnes, lignes))); // la surrelaxation : chaque maille dépasse la moyenne de ses voisines, et la toile se tend en peu de tours
        for (let tour = 0; tour < 1.6 * Math.max(colonnes, lignes); tour++) {
            for (const k of mailles) toile[k] += elan * ((toile[k - 1] + toile[k + 1] + toile[k - colonnes] + toile[k + colonnes] + MAILLE ** 2) / 4 - toile[k]);
        }
        const [a, b, c] = quatre(graine, 31);
        const onde = (x, y) => 4 * Math.sin(x / 43 + a * TOUR) * Math.sin(y / 34 + b * TOUR) + 2.5 * Math.sin(x / 17 + y / 21 + c * TOUR);
        const creuse = Float32Array.from(mouille, (m, o) => {
            if (!m) return 0;
            const [x, y] = [o % largeur, Math.floor(o / largeur)];
            const [i, j, u, v] = [Math.floor(x / MAILLE), Math.floor(y / MAILLE), (x % MAILLE) / MAILLE, (y % MAILLE) / MAILLE];
            const k = j * colonnes + i;
            const h = (toile[k] * (1 - u) + toile[k + 1] * u) * (1 - v) + (toile[k + colonnes] * (1 - u) + toile[k + colonnes + 1] * u) * v;
            const versLeCreux = 1 + (pente * ((x + x0) * Math.cos(vers) + (y + y0) * Math.sin(vers))) / rayon;
            return h * Math.max(0.1, versLeCreux) * (loinDUneIle ? lisse(loinDUneIle(x + x0, y + y0) / HAUT_FOND) : 1);
        });
        if (!profonde) return creuse.fill(-PRES);
        // le seuil qui laisse sa part à l'eau profonde ; puis la pente à cet endroit, qui change une différence de fond en px
        const triees = creuse.filter((_, o) => mouille[o] && o % 3 === 0).sort();
        const seuil = triees[Math.min(triees.length - 1, Math.floor(triees.length * (1 - profonde)))];
        let [somme, combien] = [0, 0];
        for (let o = largeur; o < creuse.length - largeur; o++) {
            if (!mouille[o] || Math.abs(creuse[o] - seuil) > 0.05 * seuil) continue;
            somme += Math.hypot(creuse[o + 1] - creuse[o - 1], creuse[o + largeur] - creuse[o - largeur]) / 2;
            combien++;
        }
        return creuse.map((h, o) => ((h - seuil) * combien) / somme + onde((o % largeur) + x0, Math.floor(o / largeur) + y0));
    };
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

// La part d'eau profonde d'un lac et sa pente, tirées au hasard : un petit lac sur deux n'en a pas.
const PETIT = 110; // px : le rayon, en dessous
function fondAuHasard({ rayon, graine }) {
    const [a, b, c, d] = quatre(graine, 37);
    return { profonde: rayon < PETIT && d < 0.5 ? 0 : 0.36 + 0.2 * a, pente: 0.25 + 0.4 * b, vers: c * TOUR };
}

// Un lac, (0, 0) en son milieu ; profonde, pente et vers : son fond (fondDuLac), au hasard s'ils ne sont pas dits.
export function creerLac({ rayon, plat = 0.86, graine = 0, ...fond }) {
    const rayonDe = contourDe({ rayon, plat, graine });
    const [demi, demiHaut] = [1, plat].map((part) => Math.ceil(rayon * part * 1.2) + 8);
    const [x0, y0] = [-demi, -demiHaut];
    return creuser({ x0, y0, largeur: 2 * demi + 1, hauteur: 2 * demiHaut + 1, dedans: (x, y) => Math.hypot(x, y) < rayonDe(Math.atan2(y, x)),
        fondsDe: fondDuLac({ x0, y0, rayon, graine, ...fondAuHasard({ rayon, graine }), ...fond }) });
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

// Un lac d'une de ces familles, ou d'une forme donnée, { bassins, iles }, `rayon` px de large de chaque côté, aplati de `plat` : la distance à sa rive, fondue entre ses bassins, que des bosses et des brins d'herbe font varier ; son fond, comme celui de creerLac.
const FONDU = 9; // px : l'arrondi, là où deux bassins se rejoignent
const fondre = (ronds, plat = 1) => (x, y) => -FONDU * Math.log(ronds.reduce((s, [cx, cy, rayon]) => s + Math.exp((rayon - Math.hypot(x - cx, y / plat - cy)) / FONDU), 0)); // la distance au bord de tous ces ronds, en px, moins que 0 dedans
export function creerLacDe(forme, { rayon, plat = 0.86, graine = 0, ...fond }) {
    const { bassins, iles = [] } = typeof forme === 'string' ? FAMILLES[forme]((n) => quatre(graine, n + 20)) : forme;
    const [a, b, c, d] = quatre(graine, 19);
    const ecart = ([x, y, r], px, py) => Math.hypot(px - x * rayon, py / plat - y * rayon) - r * rayon;
    const bosses = (x, y) => 4 * Math.sin(x / 31 + a * TOUR) * Math.sin(y / 27 + b * TOUR) + 1.1 * Math.sin(x / 7 + c * TOUR) * Math.sin(y / 6 + d * TOUR);
    const auBord = fondre(bassins.map((bassin) => bassin.map((v) => v * rayon)), plat);
    const dedans = (x, y) => auBord(x, y) + bosses(x, y) < 0
        && iles.every((ile) => ecart(ile, x, y) + bosses(y, x) > 0);
    const [demi, demiHaut] = [0, 1].map((axe) => Math.ceil((axe ? plat : 1) * rayon * Math.max(...bassins.map((bassin) => Math.abs(bassin[axe]) + bassin[2])) + 3 * FONDU));
    const [x0, y0] = [-demi, -demiHaut];
    const loinDUneIle = iles.length ? (x, y) => Math.min(...iles.map((ile) => ecart(ile, x, y))) : undefined;
    return creuser({ x0, y0, largeur: 2 * demi + 1, hauteur: 2 * demiHaut + 1, dedans, fondsDe: fondDuLac({ x0, y0, rayon, graine, loinDUneIle, ...fondAuHasard({ rayon, graine }), ...fond }) });
}

// Les bancs d'une rivière, faits de même : des ronds, [le long du courant, de travers, rayon], en parts de la demi-longueur du banc. Le courant les a taillés : ils s'étirent avec lui.
export const BANCS = {
    goutte: (h) => { const [a, b] = h(0); return enRond(7, (u) => [-0.55 + 1.35 * u, 0.3 * (a - 0.5) * u * u, 0.45 * (1 - u) ** 0.8 + 0.06 + 0.03 * b]); }, // ronde en amont, effilée en aval
    croissant: (h) => { const [a, b] = h(0); const cote = a < 0.5 ? -1 : 1; return enRond(9, (u) => { const angle = (u - 0.5) * (2 + 0.4 * b); return [1.02 * Math.sin(angle), cote * (0.95 * Math.cos(angle) - 0.75), 0.08 + 0.17 * Math.sin(Math.PI * u)]; }); },
    haricot: (h) => { const [a, b, c] = h(0); const y = 0.16 + 0.1 * a; return [[-0.55, -y, 0.38 + 0.06 * b], [-0.05, 0, 0.24], [0.5, y, 0.32 + 0.08 * c]]; }, // deux ronds, un passage entre eux
    ruban: (h) => { const [a, b] = h(0); return enRond(11, (u) => [-0.9 + 1.8 * u, 0.13 * Math.sin((1.1 * u + a) * TOUR), 0.09 + 0.05 * Math.sin((2 * u + b) * TOUR) ** 2]); }, // long et mince, qui ondule
    trefle: (h) => { const [a, b, c, d] = h(0); return [[0, 0, 0.55], [-0.62, 0.2 * a - 0.3, 0.2 + 0.05 * b], [0.2, 0.5, 0.2 + 0.05 * c], [0.72, -0.12, 0.2 + 0.05 * d]]; }, // des avancées tout autour
};

// Le milieu d'une rivière à méandres, un point tous les px : [x, y], de `avant` px en amont de (x, y) à `apres` px en aval. En (x, y), elle descend, penchée de `angle` radians ; elle tourne, remonte
// d'autant, puis redescend, un méandre tous les `tour` px de cours. C'est la courbe que prennent les vraies rivières, aux virages ronds. vers : où elle va en tout, en radians, 0 vers la droite.
export function meandre({ x, y, angle, tour, avant, apres, vers = 0 }) {
    const versOu = (s) => { const a = vers + angle * Math.cos((s / tour) * TOUR); return [Math.cos(a), Math.sin(a)]; };
    const suivre = (combien, sens) => {
        const points = [];
        for (let k = 0, ici = [x, y]; k < combien; k++) { const [dx, dy] = versOu(sens * (k + 0.5)); ici = [ici[0] + sens * dx, ici[1] + sens * dy]; points.push(ici); }
        return points;
    };
    return [...suivre(avant, -1).reverse(), [x, y], ...suivre(apres, 1)];
}

// Une rivière, dans un cadre, (0, 0) en son coin : `cours`, les points de son milieu, d'amont en aval, un tous les px, qui débordent du cadre là où elle continue ; `demi`, sa demi-largeur, en px, que des bosses font varier, ou demi(i), au point i du cours.
// Le courant la descend : sa surface se compte le long du cours, et non sur l'écran, donc ses mailles tournent avec elle.
// Elle est profonde dans un chenal qui passe d'une rive extérieure à l'autre, un peu après le creux de chaque virage, et une plage lui fait face. chenal, ou chenal(i) : sa demi-largeur dans un virage (large) et entre deux (serre), et de combien il s'écarte du milieu
// dans un virage (decale), en parts de `demi`. Il ne se coupe jamais : d'une rive à l'autre, il faut nager.
// Ce qu'on y trouve d'autre : iles, { au, long, demi, bras, plage }, qui la partagent en deux bras, le profond à droite du courant (bras : 1) ou à gauche (-1) ; plage, s'il y en a une, du côté où l'on a pied : { au, long, large }, au plus large au point `au` du cours, sur `long` px de chaque côté ;
// bancs, [forme, au, travers, long, ile, plage], des hauts-fonds au milieu du profond : une forme de BANCS, comptée de travers depuis le milieu, à droite du courant en plus, sa demi-longueur, et, s'il porte une petite île, de combien l'eau claire l'entoure, en px, et sa plage, s'il y en a une, [de quel côté, en radians, 0 vers l'aval, sa largeur] ; le chenal les contourne ;
// plages, [au, long, peu, sable, longSable], une bande d'eau peu profonde qui longe la rive intérieure d'un virage : elle en suit la courbe, `peu` px de large, et la rejoint en pente douce `long` px plus loin de chaque côté, comptés le long de cette rive ; ses `sable` premiers px sont une plage au
// sec, faite de même, sur `longSable` px de chaque côté ; le chenal s'en écarte.
const EFFILE = 0.8; // la part de sa demi-longueur où une plage s'amincit, jusqu'à la rive
const CHENAL = { large: 0.7, serre: 0.56, decale: 0.26 };
const VIF = 0.34;   // radians : ce dont tourne un virage serré, en 60 px
const VOIE = 26;    // px : autour du milieu du chenal, l'eau est toujours profonde
const EVITE = 45;   // px : de combien le chenal s'écarte d'un banc
export function creerRiviere({ largeur, hauteur, cours, demi, graine = 0, chenal = CHENAL, iles = [], bancs = [], plages = [] }) {
    const [a, b, c, d] = quatre(graine, 2);
    const points = []; // { x, y, long }, long : le chemin depuis le départ
    for (const [x, y] of cours) {
        const avant = points[points.length - 1];
        points.push({ x, y, long: avant ? avant.long + Math.hypot(x - avant.x, y - avant.y) : 0 });
    }
    const enCloche = (i, au, long) => Math.max(0, 1 - ((i - au) / long) ** 2) ** 1.5; // 1 en `au`, 0 à `long` px de là, sans angle
    const [demis, formes] = [demi, chenal].map((de) => points.map((_, i) => (typeof de === 'function' ? de(i) : de)));
    const terres = points.map((_, i) => iles.reduce((s, ile) => s + ile.demi * enCloche(i, ile.au, ile.long), 0)); // la demi-largeur de l'île, qui écarte l'eau de chaque côté
    // chaque pixel, à son point du milieu le plus proche : la distance le long du cours, et de travers, à gauche ou à droite du courant
    const pres = new Float32Array(largeur * hauteur).fill(Infinity);
    const lequel = new Int32Array(largeur * hauteur).fill(-1);
    points.forEach(({ x, y }, i) => {
        const portee = Math.ceil((demis[i] + terres[i]) * 1.25) + 4;
        for (let py = Math.max(0, Math.ceil(y - portee)); py <= Math.min(hauteur - 1, y + portee); py++) {
            for (let px = Math.max(0, Math.ceil(x - portee)); px <= Math.min(largeur - 1, x + portee); px++) {
                const [loin, o] = [(px - x) ** 2 + (py - y) ** 2, py * largeur + px];
                if (loin < pres[o] && loin < portee ** 2) [pres[o], lequel[o]] = [loin, i];
            }
        }
    });
    const [longs, travers] = [new Float32Array(largeur * hauteur), new Float32Array(largeur * hauteur).fill(Infinity)]; // travers : sans l'île, comme si les deux bras se touchaient ; moins que 0 à gauche du courant
    const surLIle = new Uint8Array(largeur * hauteur);
    const plageDIle = new Uint8Array(largeur * hauteur); // le sable au pied d'une île
    const versOu = new Map(); // au point i du milieu, le sens du courant
    lequel.forEach((i, o) => {
        if (i < 1 || i > points.length - 2) return;
        const [avant, apres] = [points[i - 1], points[i + 1]];
        const pas = Math.hypot(apres.x - avant.x, apres.y - avant.y);
        const [sx, sy] = [(apres.x - avant.x) / pas, (apres.y - avant.y) / pas];
        versOu.set(i, [sx, sy]);
        const [dx, dy] = [(o % largeur) - points[i].x, Math.floor(o / largeur) - points[i].y];
        if (Math.abs(dx * sx + dy * sy) > 3) return; // plus loin que la portée du point du cours qui est vraiment en face : hors de la rivière
        longs[o] = points[i].long + dx * sx + dy * sy;
        const vrai = dy * sx - dx * sy;
        const bosses = 0.06 * terres[i] * Math.sin(longs[o] / 23 + c * TOUR) + 0.8 * Math.sin(longs[o] / 5 + a * TOUR);
        if (terres[i] > 3 && Math.abs(vrai) < terres[i] + bosses) surLIle[o] = 1;
        travers[o] = vrai - Math.sign(vrai) * Math.min(terres[i], Math.abs(vrai));
        for (const { bras, plage } of iles) {
            const large = plage ? plage.large * lisse(1.6 * (1 - Math.abs(i - plage.au) / plage.long)) : 0;
            if (large > 3 && !surLIle[o] && terres[i] > 3 && vrai * bras < 0 && Math.abs(vrai) < terres[i] + large + 1.5 * Math.sin(longs[o] / 9 + b * TOUR)) plageDIle[o] = 1;
        }
    });
    // de combien elle tourne à chaque point, sur 60 px, en radians : plus que 0 vers la droite
    const tourne = points.map((_, i) => {
        const vers = (k) => { const [p, q] = [points[borner(k - 1, 0, points.length - 1)], points[borner(k + 1, 0, points.length - 1)]]; return Math.atan2(q.y - p.y, q.x - p.x); };
        return reste(vers(i + 30) - vers(i - 30) + Math.PI, TOUR) - Math.PI;
    });
    // la largeur d'une plage au point i du cours, sur `long` px de rive de chaque côté, de 1 à 0 : à l'intérieur d'un virage, la rive est plus courte que le milieu de la rivière
    const rives = new Map(plages.map((plage) => {
        const cote = Math.sign(tourne[plage[0]]);
        let long = 0;
        return [plage, tourne.map((v, i) => (long += Math.max(0.1, 1 - (cote * v * demis[i]) / 60)))];
    }));
    const enBande = (plage, i, long) => lisse((1 - Math.abs(rives.get(plage)[i] - rives.get(plage)[plage[0]]) / long) / EFFILE);
    // le chenal en chaque point : son milieu, compté de travers, sa demi-largeur et son fond, en px
    const lits = tourne.map((_, i) => {
        const { large, serre, decale } = formes[i];
        const virage = tourne[borner(i - Math.round(0.4 * demis[i]), 0, tourne.length - 1)] / VIF;
        const creux = lisse(Math.abs(virage) / 0.8);
        const ile = iles.find(({ au, long }) => Math.abs(i - au) < 1.5 * long);
        const enBras = ile ? lisse((1.5 - Math.abs(i - ile.au) / ile.long) / 0.5) : 0; // 1 le long de l'île : il ne prend qu'un bras
        const entre = (ici, la) => ici * (1 - enBras) + la * enBras;
        const ecarts = [...plages.map((plage) => (-Math.sign(tourne[plage[0]]) * plage[2] * enBande(plage, i, plage[1])) / 2), ...bancs.map(([, au, deCote, long]) => -Math.sign(deCote) * EVITE * enCloche(i, au, 1.7 * long))];
        return {
            milieu: ecarts.reduce((s, v) => s + v, 0) + demis[i] * entre(-Math.sign(virage) * decale * creux, 0.5 * (ile?.bras ?? 0)),
            demi: demis[i] * entre(serre + (large - serre) * creux, 0.43),
            fond: 26 + 29 * creux,
        };
    });
    const pente = (de) => points.map((_, i) => { const [p, q] = [borner(i - 12, 0, points.length - 1), borner(i + 12, 0, points.length - 1)]; return (de(q) - de(p)) / (q - p); });
    const [glisse, ecarte] = [pente((i) => lits[i].milieu), pente((i) => terres[i])]; // de combien le chenal se décale de travers, et de combien l'île écarte l'eau, par px
    const auPoint = (o) => Math.max(0, lequel[o]);
    const demiA = (o, cote, long = longs[o]) => demis[auPoint(o)] * (1 + 0.08 * Math.sin(long / 90 + (cote < 0 ? a : b) * TOUR) + 0.05 * Math.sin(long / 41 + (cote < 0 ? c : d) * TOUR))
        + 0.8 * Math.sin(long / 6 + d * TOUR) + 0.4 * Math.sin(long / 3.7 + cote);
    // de combien un point est au-delà d'une plage, en px, moins que 0 dessus ; large(plage, i) : sa largeur au point i du cours, comptée depuis la rive du côté où la rivière tourne
    const auDela = (o, large) => plages.reduce((loin, plage) => {
        const [i, cote] = [auPoint(o), Math.sign(tourne[plage[0]])];
        const l = large(plage, i);
        return l > 0 ? Math.min(loin, demiA(o, cote) - cote * travers[o] - l) : loin;
    }, Infinity);
    // de combien un point est au-delà d'un banc, en px, moins que 0 dessus ; son île, s'il en a une, commence à `marge` px de son bord
    const auxBancs = bancs.map(([forme, au, deCote, long, marge, plage], n) => {
        const ecart = fondre(BANCS[forme]((k) => quatre(graine, 80 + 10 * n + k)).map(([u, v, rayon]) => [au + u * long, deCote + v * long, rayon * long]));
        return { marge, plage, ecart: (o) => (Math.abs(longs[o] - au) < 1.5 * long && Math.abs(travers[o] - deCote) < 1.5 * long ? ecart(longs[o], travers[o]) : Infinity) };
    });
    for (const { marge, plage, ecart } of auxBancs) {
        if (!marge) continue;
        const auBord = (o) => ecart(o) + marge + 1.5 * Math.sin(longs[o] / 9 + c * TOUR) + 0.8 * Math.sin(travers[o] / 4 + longs[o] / 6); // px : à combien de son bord, moins que 0 dessus
        const plusGrande = morceauxDe((o) => auBord(o) < 0, largeur, surLIle.length).sort((p, q) => q.length - p.length)[0] ?? []; // sans ses miettes
        for (const o of plusGrande) surLIle[o] = 1;
        if (!plage || !plusGrande.length) continue;
        const [u, v] = [longs, travers].map((axe) => plusGrande.reduce((somme, o) => somme + axe[o], 0) / plusGrande.length); // son milieu
        for (const o of plusGrande) { // le sable s'étend depuis chaque point de son bord, plus ou moins loin selon le côté
            if ([o - 1, o + 1, o - largeur, o + largeur].every((q) => surLIle[q])) continue;
            const angle = Math.atan2(travers[o] - v, longs[o] - u);
            const loin = plage[1] * lisse(0.5 + 1.1 * Math.cos(angle - plage[0])) + Math.sin(3 * angle + c * TOUR);
            if (loin < 3) continue;
            const [x, y] = [o % largeur, Math.floor(o / largeur)];
            for (let j = Math.max(0, Math.ceil(y - loin)); j <= Math.min(hauteur - 1, y + loin); j++) for (let i = Math.max(0, Math.ceil(x - loin)); i <= Math.min(largeur - 1, x + loin); i++) if (!surLIle[j * largeur + i] && Math.hypot(i - x, j - y) < loin) plageDIle[j * largeur + i] = 1;
        }
    }
    const fondsDe = ({ mouille }) => Float32Array.from(mouille, (m, o) => {
        if (!m) return -PRES;
        const onde = 3 * Math.sin(longs[o] / 31 + a * TOUR) + 2 * Math.sin(longs[o] / 13 + travers[o] / 17);
        const { milieu, demi: large, fond } = lits[auPoint(o)];
        const ecart = travers[o] - milieu;
        const creuse = Math.min(large - Math.abs(ecart), fond * (1 - (ecart / large) ** 2), auxBancs.reduce((loin, banc) => Math.min(loin, banc.ecart(o)), Infinity), auDela(o, (plage, i) => plage[2] * enBande(plage, i, plage[1]))) + onde; // ses côtés remontent
        return Math.max(creuse, VOIE - Math.abs(ecart));
    });
    return creuser({
        x0: 0, y0: 0, largeur, hauteur,
        dedans: (x, y) => { const o = y * largeur + x; return !surLIle[o] && Math.abs(travers[o]) < demiA(o, Math.sign(travers[o])); },
        fondsDe,
        sableEn: plages.some(([, , , sable]) => sable) || plageDIle.includes(1) ? (x, y) => {
            const o = y * largeur + x;
            return plageDIle[o] || auDela(o, (plage, i) => { const l = (plage[3] ?? 0) * enBande(plage, i, plage[4]); return l > 3 ? l + 1.5 * Math.sin(longs[o] / 9 + b * TOUR) : 0; }) < 0;
        } : undefined,
        // le courant suit le chenal : ce qui flotte y reste, et la surface qu'on voit glisse avec lui
        coursEn: (o, temps) => [longs[o] / ETIRE - (temps / COURS) * TUILE, travers[o] - lits[auPoint(o)].milieu],
        courantEn: (x, y) => { // px par seconde, à droite et vers le bas ; il ramène un peu vers le milieu du chenal
            const o = borner(Math.round(y), 0, hauteur - 1) * largeur + borner(Math.round(x), 0, largeur - 1);
            const i = lequel[o];
            if (!versOu.has(i)) return [0, 0];
            const [sx, sy] = versOu.get(i);
            const detour = Math.max(0.4, 1 - (tourne[i] / 60) * travers[o]); // du dehors d'un virage au dedans, le même bout de cours est plus long ou plus court : le chenal s'y décale moins vite, ou plus vite
            const deCote = ((glisse[i] + Math.sign(travers[o]) * ecarte[i]) * COURANT) / detour - RAPPEL * borner((travers[o] - lits[i].milieu) / Math.max(20, lits[i].demi), -1, 1);
            return [sx * COURANT - sy * deCote, sy * COURANT + sx * deCote];
        },
    });
}

// Une rivière au hasard, pour creerRiviere, qui traverse le cadre de gauche à droite : des morceaux l'un après l'autre, un virage chacun, à droite puis à gauche. Un morceau est d'une sorte : `calme`, de la rivière ordinaire, profonde d'une rive à l'autre, ou l'un des cinq détails. Les cinq passent,
// dans un ordre tiré au sort, avant qu'un seul ne revienne, et entre deux détails vient de la rivière calme, sur ENTRE_DEUX px : un détail tous les deux écrans à peu près. angle : de combien elle penche à ses bouts, en degrés, d'où des virages vifs ou presque droits ; long : px de cours. Le même hasard rend la même rivière.
const SORTES = {
    calme: { angle: [8, 46], long: [420, 760] },
    plage: { angle: [38, 58], long: [430, 520] },   // de l'eau peu profonde le long de la rive intérieure
    sable: { angle: [34, 50], long: [440, 540] },   // la même, avec une plage de sable
    chenal: { angle: [48, 62], long: [560, 640] },  // un chenal contre la rive extérieure, une large eau peu profonde en face
    bancs: { angle: [6, 14], long: [1100, 1250] },  // elle s'élargit, avec trois bancs, et parfois une petite île dessus
    ile: { angle: [10, 18], long: [800, 950] },     // une île : un bras profond, un bras où l'on a pied
};
const DEMI = 100; // px : sa demi-largeur, hors des bancs
const D_UNE_RIVE_A_L_AUTRE = { large: 1.2, serre: 1.2, decale: 0 };
const LITS = { chenal: { large: 0.62, serre: 0.56, decale: 0.32 }, bancs: { large: 1.5, serre: 1.5, decale: 0 }, ile: { large: 0.8, serre: 0.8, decale: 0 } };
export const ENTRE_DEUX = [700, 2100]; // px de cours
export function riviereAuHasard({ graine, largeur, hauteur }) {
    let n = 0;
    const tirer = (de = 0, a = 1) => de + (a - de) * hasard(graine, 200 + n++);
    const melanger = (liste) => liste.map((v) => [tirer(), v]).sort(([p], [q]) => p - q).map(([, v]) => v);
    const sac = [];
    let calme = tirer(0, ENTRE_DEUX[1]); // ce qu'il reste de rivière calme avant le prochain détail
    const sorteSuivante = () => {
        if (calme > 0) return 'calme';
        if (!sac.length) sac.push(...melanger(Object.keys(SORTES).slice(1)));
        calme = tirer(...ENTRE_DEUX);
        return sac.shift();
    };
    const penche = (sorte) => (tirer(...SORTES[sorte].angle) * Math.PI) / 180;

    const [cours, morceaux, plages, bancs, iles] = [[[-350, hauteur / 2]], [], [], [], []];
    let [sorte, cote] = [sorteSuivante(), tirer() < 0.5 ? -1 : 1];
    let vers = cote * penche(sorte);
    while (cours.at(-1)[0] < largeur + 350) {
        const suivante = sorteSuivante();
        const apres = -cote * (penche(sorte) + penche(suivante)) / 2 - (0.6 * (cours.at(-1)[1] - hauteur / 2)) / hauteur; // elle revient vers le milieu du cadre
        const long = Math.round(Math.max(tirer(...SORTES[sorte].long), 2.25 * DEMI * Math.abs(apres - vers))); // jamais plus serrée qu'elle n'est large
        if (sorte === 'calme') calme -= long;
        const [de, au] = [cours.length - 1, cours.length - 1 + Math.round(long / 2)];
        for (let k = 0; k < long; k++) {
            const angle = (vers + apres) / 2 + ((vers - apres) / 2) * Math.cos((Math.PI * (k + 0.5)) / long);
            const [x, y] = cours.at(-1);
            cours.push([x + Math.cos(angle), y + Math.sin(angle)]);
        }
        morceaux.push({ sorte, de, a: de + long });
        if (sorte === 'plage') plages.push([au, 0.66 * long, tirer(54, 70)]);
        if (sorte === 'sable') plages.push([au, 0.7 * long, tirer(72, 86), tirer(27, 36), 0.49 * long]);
        if (sorte === 'ile') iles.push({ au, long: tirer(220, 290), demi: tirer(46, 64), bras: tirer() < 0.5 ? -1 : 1, ...(tirer() < 0.6 ? { plage: { au: au + Math.round(tirer(-70, 70)), long: tirer(90, 150), large: tirer(18, 28) } } : {}) });
        if (sorte === 'bancs') {
            const [bord, portee] = [tirer() < 0.5 ? -1 : 1, Math.floor(tirer(0, 3))]; // portee : lequel des trois porte une île, à coup sûr
            melanger(Object.keys(BANCS)).slice(0, 3).forEach((forme, k) => {
                const ile = 'goutte haricot trefle'.includes(forme) && (k === portee || tirer() < 0.4);
                bancs.push([forme, de + Math.round((0.23 + 0.27 * k) * long), bord * (k % 2 ? -1 : 1) * tirer(76, 88), ile ? tirer(118, 134) : tirer(92, 118), ...(ile ? [tirer(32, 38), ...(tirer() < 0.6 ? [[tirer(0, TOUR), tirer(12, 17)]] : [])] : [])]);
            });
        }
        [sorte, vers, cote] = [suivante, apres, -cote];
    }
    const dedans = (i, { de, a }) => Math.min(i - de, a - i); // px : à combien du bout du morceau
    const large = morceaux.filter((morceau) => morceau.sorte === 'bancs');
    return {
        largeur, hauteur, graine, cours, plages, bancs, iles, morceaux,
        demi: (i) => DEMI + 78 * large.reduce((s, morceau) => s + lisse(dedans(i, morceau) / 270), 0),
        chenal: (i) => morceaux.reduce((lit, morceau) => {
            const part = LITS[morceau.sorte] ? lisse((dedans(i, morceau) + 80) / 160) : 0;
            return Object.fromEntries(Object.entries(lit).map(([quoi, v]) => [quoi, v + part * (part ? LITS[morceau.sorte][quoi] - D_UNE_RIVE_A_L_AUTRE[quoi] : 0)]));
        }, D_UNE_RIVE_A_L_AUTRE),
    };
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
const SOMBRES = [[VISIBLE, { plein: 'fond', bord: 'fond' }], [15, { plein: 'mi', fond: 'mi', bord: 'mi', ligne: 'bord', pale: 'ligne' }], [Infinity, { plein: 'profond', fond: 'gouffre', bord: 'profond', ligne: 'reflet', pale: 'fond' }]];
export const auFond = (teinte, fond) => (fond <= 0 ? teinte : SOMBRES.find(([jusqu]) => fond < jusqu)[1][teinte] ?? teinte);

// Les pixels d'un lac ou d'une rivière à un instant : { x, y, largeur, hauteur, pixels }, le coin compté depuis son (0, 0) ; hors de l'eau et de sa rive, rien.
// Le sable en (x, y), à `loin` px de l'eau : ses grains, et le bord que la vague mouille et laisse sécher.
function teinteDuSable(o, x, y, loin, temps) {
    if (loin < 5 + 2 * Math.sin((2 * TOUR * temps) / BOUCLE + 1) + Math.sin(x / 11 + y / 7)) return 'sableMouille';
    const grain = hasard(8, o);
    if (grain < 0.05) return 'grain';
    return grain > 0.96 || Math.sin(x / 19 + 2 * Math.sin(y / 23)) + Math.sin(y / 9 + x / 31) > 1.4 ? 'sableClair' : 'sable';
}

export function eauA({ x0, y0, largeur, hauteur, creux, terre, sable, loinDeLEau, profondeur, fonds, coursEn }, temps, pas = 80) {
    const pixels = new Uint8ClampedArray(largeur * hauteur * 4);
    const motif = motifA(temps, pas);
    for (let o = 0; o < creux.length; o++) {
        const [x, y] = [o % largeur, Math.floor(o / largeur)];
        let teinte = null;
        if (terre[o]) teinte = terre[o] === 1 ? 'herbe' : terre[o] === 2 || terre[o] === BERGE || hasard(5, o) < 0.18 ? 'sombre' : 'terre';
        else if (sable[o]) teinte = teinteDuSable(o, x, y, loinDeLEau[o], temps);
        else if (creux[o] && coursEn) {
            const [u, v] = coursEn(o, temps);
            teinte = teinteDuBord(profondeur[o], u, v, temps, surfaceA(u, v, temps));
        } else if (creux[o]) teinte = teinteDuBord(profondeur[o], x, y, temps, motif[(y % TUILE) * TUILE + (x % TUILE)]);
        else if ((x > 0 && creux[o - 1]) || (x < largeur - 1 && creux[o + 1]) || creux[o - largeur] || creux[o + largeur]) teinte = 'herbe'; // l'ombre de l'herbe au bord
        if (fonds[o] > -4) teinte = auFond(teinte, fonds[o] + 3 * houle(x, y, temps, 0.4)); // sa limite bouge avec la houle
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
