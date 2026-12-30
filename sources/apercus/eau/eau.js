// L'eau, calculée au pixel, sans image, comme la lance de Mario (jets.js) : sa surface, sa rive, un lac, une rivière, ce qu'un nageur y fait. Validée en aperçu (T-0131 à T-0133, D-0225, D-0228), pas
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

export const NOMS = Object.keys(TEINTES); // une image se calcule en rangs dans cette liste, puis d'un coup en couleurs : bien plus vite qu'en noms
const RANG = Object.fromEntries(NOMS.map((nom, k) => [nom, k]));
const COULEURS = Uint32Array.from(NOMS, (nom) => { const [rouge, vert, bleu] = TEINTES[nom]; return 0xff000000 + bleu * 65536 + vert * 256 + rouge; }); // tels qu'un canvas les range en mémoire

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
// Tous les sinus d'une image se lisent dans des tables d'un tour, un rang par px du motif.
const TOUR_DU_MOTIF = TUILE - 1; // rang & TOUR_DU_MOTIF : le rang, ramené dans le motif
const sinus = (depart = 0) => Float32Array.from({ length: TUILE }, (_, k) => Math.sin((k / TUILE) * TOUR + depart));
const SINUS = sinus();
const ONDES = [[2, 1, 1, 0.4, 0.3], [3, -2, -1, 1.3, 0.24], [-1, 5, 1, 4.1, 0.2], [5, 3, -1, 2.6, 0.15], [1, -7, 1, 5.2, 0.11]]; // tours en x, en y, dans le temps, départ, part
function houleA(temps, decale = 0) { // (x, y), entiers : la houle, à cet instant
    const [o1, o2, o3, o4, o5] = ONDES.map(([, , c, depart, part]) => sinus(c * (temps / BOUCLE) * TOUR + depart * (1 + decale)).map((v) => part * v));
    const m = TOUR_DU_MOTIF;
    return (x, y) => o1[(2 * x + y) & m] + o2[(3 * x - 2 * y) & m] + o3[(5 * y - x) & m] + o4[(5 * x + 3 * y) & m] + o5[(x - 7 * y) & m];
}

// Le motif de la surface, au large, à un instant : ses teintes, par leur rang dans NOMS, ligne après ligne. Une maille est ce qui est plus près d'un point que des autres ; seuls les points voisins comptent : aucun ne s'écarte de plus d'une demi-case de la sienne.
function calculerMotif(temps) {
    const t = (temps / BOUCLE) * TOUR;
    const [c1, c2, c3, c4] = [t, 1 - t, 2 - t, 4 + t].map(sinus); // ce qui courbe les mailles, droites sans cela
    const [large, haute, m] = [TUILE / COLONNES, TUILE / LIGNES, TOUR_DU_MOTIF];
    const [xs, ys] = [0, 1].map((axe) => Float32Array.from(POINTS, ({ x, y, rayon, phase, sens }) => (axe ? y + (rayon / PLAT) * Math.sin(phase + sens * t) : x + rayon * Math.cos(phase + sens * t))));
    const [ouverture, houle] = [houleA(temps, 0.7), houleA(temps)];
    // les 25 points voisins de chaque case, d'une case au-delà du motif à l'autre, l'un derrière l'autre
    const voisins = new Float32Array((COLONNES + 2) * (LIGNES + 2) * 50);
    let place = 0;
    for (let l = -1; l <= LIGNES; l++) for (let c = -1; c <= COLONNES; c++) for (let j = l - 2; j <= l + 2; j++) for (let i = c - 2; i <= c + 2; i++) {
        const k = reste(j, LIGNES) * COLONNES + reste(i, COLONNES);
        voisins[place++] = xs[k] + TUILE * Math.floor(i / COLONNES);
        voisins[place++] = ys[k] + TUILE * Math.floor(j / LIGNES);
    }
    const motif = new Uint8Array(TUILE * TUILE);
    for (let y = 0; y < TUILE; y++) for (let x = 0; x < TUILE; x++) {
        const px = x + 3.4 * c1[(x + 8 * y) & m] + 1.8 * c2[(5 * x + 9 * y) & m];
        const py = y + 2.2 * c3[(6 * x - y) & m] + 1.2 * c4[(9 * x - 5 * y) & m];
        const debut = ((Math.floor(py / haute) + 1) * (COLONNES + 2) + Math.floor(px / large) + 1) * 50;
        let premier = Infinity; // les carrés de ses deux plus petites distances à un point
        let second = Infinity;
        for (let k = debut; k < debut + 50; k += 2) {
            const dx = px - voisins[k];
            const dy = (py - voisins[k + 1]) * PLAT;
            const d = dx * dx + dy * dy;
            if (d < premier) { second = premier; premier = d; } else if (d < second) second = d;
        }
        const maille = Math.sqrt(second) - Math.sqrt(premier); // 0 entre deux mailles
        const trait = 1.3 + 5.5 * ouverture(x, y); // px : un trait s'ouvre et se referme en pointe ; à moins d'un px, il ferait des pointillés
        motif[y * TUILE + x] = trait > 2.4 && maille < trait - 2.4 ? RANG.pale : trait > 1.2 && maille < trait ? RANG.ligne : houle(x, y) < -0.3 ? RANG.fond : RANG.plein;
    }
    return motif;
}

// Le motif, une image toutes les `pas` ms, chacune calculée une fois.
const motifs = new Map();
export function motifA(temps, pas = 80) {
    const instant = Math.floor(reste(temps, BOUCLE) / pas) * pas;
    if (!motifs.has(instant)) motifs.set(instant, calculerMotif(instant));
    return motifs.get(instant);
}

// Une étendue d'eau dans un cadre de `largeur` sur `hauteur` px, son coin en (x0, y0) : `dedans(x, y)` dit ce qui est plus bas que l'herbe, `teinteDe(x, y, temps)` la surface au large.
// Le reste en vient, quelle que soit la forme : la terre de la rive du haut, la distance à la rive, donc l'écume.
// Où elle est profonde, `fondsDe({ mouille, loin, largeur, hauteur })` le dit, point par point : de combien il est dans l'eau profonde, en px, moins que 0 là où l'on a pied ; loin : sa distance à la rive.
const PRES = 16; // px : au-delà, la rive ne change plus rien
const DISQUE = Float32Array.from(Array.from({ length: (2 * PRES) ** 2 }, (_, k) => [(k % (2 * PRES)) - PRES, Math.floor(k / (2 * PRES)) - PRES]).map(([i, j]) => [i, j, Math.hypot(i, j)]).filter(([, , loin]) => loin < PRES).flat()); // tout ce qui en est plus près : [de travers, vers le bas, à combien], l'un derrière l'autre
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
        for (let k = 0; k < DISQUE.length; k += 3) {
            const i = DISQUE[k];
            const j = DISQUE[k + 1];
            const q = o + j * largeur + i;
            if (x + i >= 0 && x + i < largeur && y + j >= 0 && y + j < hauteur && mouille[q] && DISQUE[k + 2] < profondeur[q]) profondeur[q] = DISQUE[k + 2];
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
    for (const sens of [1, -1]) { // dans un sens, le voisin d'à côté, puis les trois de la ligne d'avant ; dans l'autre, d'après
        const [debut, fin, premiere, derniere] = sens > 0 ? [0, loin.length, 0, largeur - 1] : [loin.length - 1, -1, largeur - 1, 0];
        for (let o = debut, x = premiere; o !== fin; o += sens) {
            let v = loin[o];
            if (v) {
                const ligne = o - sens * largeur;
                if (x !== premiere) v = Math.min(v, loin[o - sens] + 1);
                if (ligne >= 0 && ligne < loin.length) {
                    v = Math.min(v, loin[ligne] + 1);
                    if (x !== premiere) v = Math.min(v, loin[ligne - sens] + Math.SQRT2);
                    if (x !== derniere) v = Math.min(v, loin[ligne + sens] + Math.SQRT2);
                }
                loin[o] = v;
            }
            x = x === derniere ? premiere : x + sens;
        }
    }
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

const rondsDuBanc = ({ forme, au, deCote, long }, graine) => BANCS[forme]((k) => quatre(graine, 80 + 10 * Math.round(au) + k)).map(([u, v, rayon]) => [au + u * long, deCote + v * long, rayon * long]);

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

// Un nombre de 0 à 1 qui varie sans à-coup le long de i : une valeur tirée au hasard tous les `pas` px, et ce qu'il faut entre elles. n : lequel, pour une même graine.
const bruit = (graine, n, pas) => (i) => {
    const k = Math.floor(i / pas);
    const [a, b] = [hasard(graine, 10000 * n + k), hasard(graine, 10000 * n + k + 1)];
    return a + (b - a) * lisse(i / pas - k);
};
const enCloche = (w) => Math.max(0, 1 - w * w) ** 1.5; // 1 au milieu, 0 à -1 et à 1, sans angle

// Une île, le long du courant : ronde en amont, où l'eau la bat, effilée en aval, où elle s'abrite. { au, amont, aval, large: [à gauche, à droite], axe, biais } : son point le plus large, au point `au` du cours, ce qu'elle a de long de chaque côté, sa demi-largeur, et où elle est de travers, px, et de combien elle est de biais.
const rangDIle = ({ au, amont, aval }, i) => (i - au) / (i < au ? amont : aval); // -1 à sa tête, 1 à sa queue
const profilDIle = (w) => (Math.abs(w) >= 1 ? 0 : w < 0 ? (1 - (-w) ** 2.4) ** 0.6 : (1 - w ** 1.7) ** 1.15);
const axeDIle = ({ au, axe, biais }, i) => axe + biais * (i - au);

// De combien `de` monte par px autour du point i du cours.
const penteDe = (de, n) => Float32Array.from({ length: n }, (_, i) => { const [p, q] = [borner(i - 12, 0, n - 1), borner(i + 12, 0, n - 1)]; return (de(q) - de(p)) / (q - p); });
// De combien la rivière tourne à chaque point de son cours, sur 60 px, en radians : plus que 0 vers la droite.
function virageDe(cours) {
    const n = cours.length;
    const vers = Float32Array.from(cours, (_, k) => { const [[px, py], [qx, qy]] = [cours[Math.max(0, k - 1)], cours[Math.min(n - 1, k + 1)]]; return Math.atan2(qy - py, qx - px); });
    return vers.map((_, i) => reste(vers[Math.min(n - 1, i + 30)] - vers[Math.max(0, i - 30)] + Math.PI, TOUR) - Math.PI);
}

// Une rivière, dans un cadre, (0, 0) en son coin : `cours`, les points de son milieu, d'amont en aval, un tous les px, qui débordent du cadre là où elle continue ; `demi`, sa demi-largeur, en px, que des bosses font varier. Ce qui va par côté va par deux, [à gauche, à droite] du courant ;
// ce qui change le long du cours a une valeur par point. De travers, on compte depuis le milieu, à droite du courant en plus.
// Le courant la descend : sa surface se compte le long du cours, et non sur l'écran, donc ses mailles tournent avec elle.
// Son fond, si `peu` n'est pas dit : un chenal passe d'une rive extérieure à l'autre, un peu après le creux de chaque virage, et une plage lui fait face (CHENAL). Sinon, elle est profonde d'une rive à l'autre, moins ce qui suit, que riviereAuHasard tire :
// peu, ce que l'eau peu profonde prend le long de chaque rive, px, et `sable`, ce qu'en prend une plage, au sec ; voie, le milieu du couloir où l'on nage toujours ;
// iles, { …rangDIle, bras, comble, plage }, qui la partagent : le bras profond passe à droite (bras : 1) ou à gauche (-1), l'autre est comblé de `comble` px, plus ou moins selon l'endroit ; plage, s'il y en a une : { au, long, large, cote } ;
// bancs, { forme, au, deCote, long, ile }, des hauts-fonds : une forme de BANCS, sa demi-longueur, et, s'il porte une petite île, { marge, plage } : de combien l'eau claire l'entoure, et sa plage, s'il y en a une, [de quel côté, en radians, 0 vers l'aval, sa largeur].
const CHENAL = { large: 0.7, serre: 0.56, decale: 0.26 }; // sa demi-largeur dans un virage et entre deux, et de combien il s'écarte du milieu dans un virage, en parts de `demi`
const VIF = 0.34;   // radians : ce dont tourne un virage serré, en 60 px
const VOIE = 26;    // px : autour du milieu de la voie, l'eau est toujours profonde
export function creerRiviere({ largeur, hauteur, cours, demi, graine = 0, peu, sable, voie, iles = [], bancs = [] }) {
    const [a, b, c, d] = quatre(graine, 2);
    const [n, combien] = [cours.length, largeur * hauteur];
    const demis = [0, 1].map((k) => (typeof demi === 'number' ? new Float32Array(n).fill(demi) : demi[k]));
    const [lequel, longs, vrai, travers] = [new Int32Array(combien).fill(-1), new Float32Array(combien), new Float32Array(combien).fill(Infinity), new Float32Array(combien).fill(Infinity)];
    // chaque pixel, à son point du milieu le plus proche : un sur quatre d'abord, puis ses voisins
    const pres = new Float32Array(combien).fill(Infinity);
    const [xs, ys] = [0, 1].map((axe) => Float64Array.from(cours, (point) => point[axe]));
    const portee = (i) => Math.ceil(Math.max(demis[0][i], demis[1][i]) * 1.25) + 4;
    for (let i = 0; i < n; i += 4) {
        const [x, y, loin] = [xs[i], ys[i], portee(i)];
        const [gauche, droite, plusLoin] = [Math.max(0, Math.ceil(x - loin)), Math.min(largeur - 1, x + loin), loin * loin];
        for (let py = Math.max(0, Math.ceil(y - loin)); py <= Math.min(hauteur - 1, y + loin); py++) for (let px = gauche, o = py * largeur + gauche; px <= droite; px++, o++) {
            const v = (px - x) ** 2 + (py - y) ** 2;
            if (v < pres[o] && v < plusLoin) { pres[o] = v; lequel[o] = i; }
        }
    }
    const versOu = new Float32Array(2 * n); // le sens du courant, en chaque point
    for (let i = 1; i < n - 1; i++) { const [dx, dy] = [cours[i + 1][0] - cours[i - 1][0], cours[i + 1][1] - cours[i - 1][1]]; versOu.set([dx / Math.hypot(dx, dy), dy / Math.hypot(dx, dy)], 2 * i); }
    let [premier, dernier] = [n, 0]; // ce que le cadre voit du cours
    for (let o = 0; o < combien; o++) {
        if (lequel[o] < 0) continue;
        const x = o % largeur;
        const y = (o - x) / largeur;
        let i = lequel[o];
        let v = pres[o];
        for (let k = Math.max(0, lequel[o] - 4); k <= Math.min(n - 1, lequel[o] + 4); k++) { const w = (x - xs[k]) ** 2 + (y - ys[k]) ** 2; if (w < v) { i = k; v = w; } }
        lequel[o] = i;
        if (i < 1 || i > n - 2) continue;
        const dx = x - xs[i];
        const dy = y - ys[i];
        const sx = versOu[2 * i];
        const sy = versOu[2 * i + 1];
        if (Math.abs(dx * sx + dy * sy) > 3) continue; // plus loin que la portée du point du cours qui est vraiment en face : hors de la rivière
        longs[o] = i + dx * sx + dy * sy;
        vrai[o] = dy * sx - dx * sy;
        premier = Math.min(premier, i);
        dernier = Math.max(dernier, i);
    }
    const tourne = virageDe(cours);
    const auCadre = (au, long) => au + long > premier && au - long < dernier;
    const [ilesVues, bancsVus] = [iles.filter(({ au, amont, aval }) => auCadre(au, 1.5 * Math.max(amont, aval))), bancs.filter(({ au, long }) => auCadre(au, long + 70))];
    // l'eau s'écarte autour d'une île, puis se referme : de combien, de chaque côté, en chaque point du cours, et autour de quel axe
    const [ecarts, axes] = [[new Float32Array(n), new Float32Array(n)], new Float32Array(n)];
    for (const ile of ilesVues) for (let i = Math.max(0, Math.ceil(ile.au - 1.2 * ile.amont)); i < Math.min(n, ile.au + 1.2 * ile.aval); i++) {
        const w = enCloche(rangDIle(ile, i) / 1.2);
        if (ile.large[0] * w > ecarts[0][i]) { ecarts.forEach((e, k) => { e[i] = ile.large[k] * w; }); axes[i] = axeDIle(ile, i); }
    }
    const partDEcart = (i, t) => { const [x, e] = [t - axes[i], ecarts[t > axes[i] ? 1 : 0][i]]; return e > 0.5 ? Math.sign(x) * lisse(Math.abs(x) / (2 * e)) : 0; };
    const auFil = (i, t) => t - ecarts[t > axes[i] ? 1 : 0][i] * partDEcart(i, t); // de travers, sans l'île, comme si les deux bras se touchaient
    for (let o = 0; o < combien; o++) if (vrai[o] !== Infinity) travers[o] = auFil(lequel[o], vrai[o]);
    // la rive : à combien du milieu, d'un côté, au point du cours le plus proche d'un pixel
    const riveEn = (i, long, k) => demis[k][i] * (1 + 0.08 * Math.sin(long / 90 + (k ? b : a) * TOUR) + 0.05 * Math.sin(long / 41 + (k ? d : c) * TOUR)) + 0.8 * Math.sin(long / 6 + d * TOUR) + 0.4 * Math.sin(long / 3.7 + (k ? 1 : -1));
    const riveA = (o, k) => riveEn(lequel[o], longs[o], k);
    const onde = (o) => 3 * Math.sin(longs[o] / 31 + a * TOUR) + 2 * Math.sin(longs[o] / 13 + travers[o] / 17);

    const surLIle = new Uint8Array(combien);
    const plageDIle = new Uint8Array(combien); // le sable au pied d'une île
    let fondEn, milieux, demiVoie; // le fond d'un pixel, px, avant ce que la rive en rogne ; le milieu de la voie en chaque point, et sa demi-largeur
    if (peu) {
        milieux = voie;
        demiVoie = demis[0].map((l, i) => Math.max(VOIE, (l + demis[1][i] - peu[0][i] - peu[1][i]) / 2));
        for (const ile of ilesVues) {
            const phases = quatre(graine, 60 + Math.round(ile.au)).map((v) => v * TOUR);
            for (let o = 0; o < combien; o++) {
                const p = vrai[o] === Infinity ? 0 : profilDIle(rangDIle(ile, longs[o]));
                if (!p) continue;
                const [x, s] = [vrai[o] - axeDIle(ile, longs[o]), longs[o]];
                const k = x > 0 ? 1 : 0;
                const demiLarge = ile.large[k] * p * (1 + 0.2 * Math.sin(s / 31 + phases[k]) + 0.13 * Math.sin(s / 13 + phases[k + 2]));
                if (demiLarge > 3 && Math.abs(x) < demiLarge + 1.2 * Math.sin(s / 5 + phases[k])) surLIle[o] = 1; // plus mince, sa pointe ferait des miettes
            }
        }
        const auxBancs = bancsVus.map((banc) => {
            const [{ au, deCote, long, ile }, ecart] = [banc, fondre(rondsDuBanc(banc, graine))];
            return { ile, ecart: (o) => (Math.abs(longs[o] - au) < long + 70 && Math.abs(vrai[o] - deCote) < long + 70 ? ecart(longs[o], vrai[o]) : Infinity) };
        });
        for (const { ile, ecart } of auxBancs) if (ile) sortirUneIle(ile, ecart);
        const loinDesIles = surLIle.includes(1) ? loinDuBord(surLIle.map((ici) => 1 - ici), largeur, hauteur) : null;
        const sableDIle = (o, i) => ilesVues.reduce((large, { plage, ...ile }) => { // la largeur d'une plage, au pied d'une île
            if (!plage) return large;
            const l = plage.large * lisse(1.5 * (1 - Math.abs(i - plage.au) / plage.long)) * lisse(0.5 + (plage.cote * (vrai[o] - axeDIle(ile, i))) / 30);
            return Math.max(large, l > 3 ? l + 1.2 * Math.sin(longs[o] / 9 + b * TOUR) : 0);
        }, 0);
        if (loinDesIles) for (let o = 0; o < combien; o++) if (vrai[o] !== Infinity && !surLIle[o] && loinDesIles[o] < 40 && loinDesIles[o] < sableDIle(o, lequel[o])) plageDIle[o] = 1;
        const loinDuSec = loinDesIles && loinDuBord(surLIle.map((ici, o) => (ici || plageDIle[o] ? 0 : 1)), largeur, hauteur); // la plage comprise
        // ce qui varie lentement le long du cours : où est chaque rive, moins son eau claire ; la pente de chaque côté, douce ici, raide là ; ce qui entoure les îles ; et de combien le petit bras est comblé, peu à peu dès avant l'île, plus ou moins selon l'endroit
        const auFilDeLEau = (f) => { const table = new Float32Array(n); for (let i = Math.max(0, premier); i <= Math.min(n - 1, dernier); i++) table[i] = f(i); return table; };
        const [limites, pentes] = [[0, 1].map((k) => auFilDeLEau((i) => riveEn(i, i, k) - peu[k][i])), [41, 42].map((graineDe) => { const pente = bruit(graine, graineDe, 330); return auFilDeLEau((i) => 0.3 + 0.9 * pente(i)); })];
        const [fonce, verse] = [bruit(graine, 43, 70), bruit(graine, 44, 85)];
        const tablier = auFilDeLEau((i) => 17 + 10 * fonce(i));
        const combles = ilesVues.map((ile) => auFilDeLEau((i) => ile.comble * lisse((i - ile.au + ile.amont + 110) / 170) * lisse((ile.au + ile.aval + 90 - i) / 190) * (0.45 + 1.1 * verse(i))));
        const enPente = (x, part) => (x > VISIBLE ? VISIBLE + (x - VISIBLE) * part : x);
        fondEn = (o) => {
            const [i, s, t] = [lequel[o], longs[o], vrai[o]];
            let fond = Math.min(enPente(limites[0][i] + t, pentes[0][i]), enPente(limites[1][i] - t, pentes[1][i]));
            if (loinDuSec && loinDuSec[o] < 120) fond = Math.min(fond, enPente(loinDuSec[o] - tablier[i], 0.55));
            for (const { ecart } of auxBancs) fond = Math.min(fond, enPente(ecart(o), 0.7));
            for (let k = 0; k < combles.length; k++) if (combles[k][i]) fond -= combles[k][i] * lisse(0.35 - (ilesVues[k].bras * (t - axeDIle(ilesVues[k], i))) / 60);
            const creux = Math.sin(s / 97 + a * TOUR + 0.8 * Math.sin(t / 37)) * Math.sin(t / 41 + s / 230 + b * TOUR) + 0.6 * Math.sin(s / 53 - t / 29 + c * TOUR); // le fond n'est plat nulle part, même au large
            const auPlus = loinDuSec ? loinDuSec[o] - 12 : Infinity; // jamais profond contre une île ni sa plage, même dans la voie
            return Math.min(auPlus, Math.max(Math.min(fond, 12 + 15 * (creux + 1.1)) + onde(o), Math.min(12, VOIE - Math.abs(t - voie[i]))));
        };
    } else {
        // le chenal en chaque point : son milieu, sa demi-largeur et son fond, en px
        const lits = Array.from(tourne, (_, i) => {
            const virage = tourne[borner(i - Math.round(0.4 * demis[0][i]), 0, n - 1)] / VIF;
            const creux = lisse(Math.abs(virage) / 0.8);
            return { milieu: -demis[0][i] * Math.sign(virage) * CHENAL.decale * creux, demi: demis[0][i] * (CHENAL.serre + (CHENAL.large - CHENAL.serre) * creux), fond: 26 + 29 * creux };
        });
        [milieux, demiVoie] = [lits.map(({ milieu }) => milieu), lits.map((lit) => lit.demi)];
        fondEn = (o) => {
            const { milieu, demi: large, fond } = lits[Math.max(0, lequel[o])];
            const ecart = travers[o] - milieu;
            return Math.max(Math.min(large - Math.abs(ecart), fond * (1 - (ecart / large) ** 2)) + onde(o), VOIE - Math.abs(ecart)); // ses côtés remontent
        };
    }
    // la petite île d'un banc, sans ses miettes, puis sa plage, qui s'étend depuis chaque point de son bord, plus ou moins loin selon le côté
    function sortirUneIle({ marge, plage }, ecart) {
        const auBord = (o) => ecart(o) + marge + 5 * Math.sin(longs[o] / 19 + c * TOUR) * Math.sin(vrai[o] / 16 + a * TOUR) + 1.5 * Math.sin(longs[o] / 9 + c * TOUR) + 0.8 * Math.sin(vrai[o] / 4 + longs[o] / 6); // px : à combien de son bord, moins que 0 dessus
        const elle = morceauxDe((o) => auBord(o) < 0, largeur, combien).sort((p, q) => q.length - p.length)[0] ?? [];
        if (elle.length < 500) return; // trop petite pour s'y tenir
        for (const o of elle) surLIle[o] = 1;
        if (!plage) return;
        const [u, v] = [longs, vrai].map((axe) => elle.reduce((somme, o) => somme + axe[o], 0) / elle.length); // son milieu
        for (const o of elle) {
            if ([o - 1, o + 1, o - largeur, o + largeur].every((q) => surLIle[q])) continue;
            const angle = Math.atan2(vrai[o] - v, longs[o] - u);
            const loin = plage[1] * lisse(0.5 + 1.1 * Math.cos(angle - plage[0])) + Math.sin(3 * angle + c * TOUR);
            if (loin < 3) continue;
            const [x, y] = [o % largeur, Math.floor(o / largeur)];
            for (let j = Math.max(0, Math.ceil(y - loin)); j <= Math.min(hauteur - 1, y + loin); j++) for (let i = Math.max(0, Math.ceil(x - loin)); i <= Math.min(largeur - 1, x + loin); i++) if (!surLIle[j * largeur + i] && Math.hypot(i - x, j - y) < loin) plageDIle[j * largeur + i] = 1;
        }
    }
    const milieuAuFil = Float32Array.from(milieux, (milieu, i) => auFil(i, milieu));
    const [glisse, ecarte] = [penteDe((i) => milieuAuFil[i], n), ecarts.map((e) => penteDe((i) => e[i], n))]; // de combien la voie se décale de travers, et de combien l'île écarte l'eau, par px
    return creuser({
        x0: 0, y0: 0, largeur, hauteur,
        dedans: (x, y) => { const o = y * largeur + x; const [loin, k] = [Math.abs(vrai[o]), vrai[o] > 0 ? 1 : 0]; return !surLIle[o] && loin !== Infinity && (loin < 0.8 * demis[k][lequel[o]] || loin < riveA(o, k)); },
        fondsDe: ({ mouille }) => Float32Array.from(mouille, (m, o) => (m ? fondEn(o) : -PRES)),
        sableEn: sable || plageDIle.includes(1) ? (x, y) => {
            const o = y * largeur + x;
            const [k, i] = [vrai[o] > 0 ? 1 : 0, lequel[o]];
            return plageDIle[o] || (sable?.[k][i] > 3 && riveA(o, k) - Math.abs(vrai[o]) < sable[k][i] + 1.5 * Math.sin(longs[o] / 9 + b * TOUR));
        } : undefined,
        // le courant suit la voie : ce qui flotte y reste, et la surface qu'on voit glisse avec lui
        coursEn: (o, temps) => [longs[o] / ETIRE - (temps / COURS) * TUILE, travers[o] - milieuAuFil[Math.max(0, lequel[o])]],
        courantEn: (x, y) => { // px par seconde, à droite et vers le bas ; il ramène un peu vers le milieu de la voie
            const o = borner(Math.round(y), 0, hauteur - 1) * largeur + borner(Math.round(x), 0, largeur - 1);
            const i = lequel[o];
            if (vrai[o] === Infinity) return [0, 0];
            const [sx, sy] = [versOu[2 * i], versOu[2 * i + 1]];
            const detour = Math.max(0.4, 1 - (tourne[i] / 60) * vrai[o]); // du dehors d'un virage au dedans, le même bout de cours est plus long ou plus court : le chenal s'y décale moins vite, ou plus vite
            const deCote = ((glisse[i] + partDEcart(i, vrai[o]) * ecarte[vrai[o] > axes[i] ? 1 : 0][i]) * COURANT) / detour - RAPPEL * borner((travers[o] - milieuAuFil[i]) / Math.max(20, demiVoie[i]), -1, 1);
            return [sx * COURANT - sy * deCote, sy * COURANT + sx * deCote];
        },
    });
}

// Une rivière au hasard, pour creerRiviere, qui traverse le cadre de gauche à droite. Rien n'y est tout ou rien : chaque détail a une force, de 0 à 1, et plusieurs se mêlent.
// Partout, des traces : une largeur qui varie, un peu d'eau claire à l'intérieur des virages, un liseré le long d'une rive, une petite anse, un petit banc. De loin en loin, tous les FOYERS px à peu près, un foyer les renforce autour de lui, plus ou moins, selon son thème, et d'autres thèmes s'y ajoutent, plus faibles.
// Les cinq thèmes passent, dans un ordre tiré au sort, avant qu'un seul ne revienne. Rien ne se pose qui ne laisse LIBRE px à qui nage : la voie n'est jamais coupée. Le même hasard rend la même rivière.
const DEMI = 100; // px : sa demi-largeur, à peu près
export const FOYERS = [1200, 2600]; // px de cours, d'un foyer au suivant
const PORTEE = 620; // px : jusqu'où un foyer se fait sentir
const LIBRE = 70;   // px de large : ce qui reste toujours à qui nage
const ELAN = 95;    // px : la voie contourne ce qui la gêne d'aussi loin
const PENCHE = 1.13; // radians : de combien elle penche, au plus : elle ne revient jamais en arrière
const THEMES = {    // les virages qu'ils veulent : de combien de degrés elle penche à leurs bouts, et leur longueur, px
    ile: { angle: [8, 20], long: [800, 1000] },
    large: { angle: [6, 18], long: [800, 1100] },   // elle s'élargit, ou des bancs, ou les deux
    plage: { angle: [36, 56], long: [430, 560] },   // de l'eau peu profonde à l'intérieur d'un virage
    sable: { angle: [34, 52], long: [440, 580] },   // la même, avec une plage
    chenal: { angle: [46, 60], long: [560, 680] },  // la même, plus large, en face d'un chenal étroit
};
export function riviereAuHasard({ graine, largeur, hauteur }) {
    let tirages = 0;
    const tirer = (de = 0, a = 1) => de + (a - de) * hasard(graine, 200 + tirages++);
    const signe = () => (tirer() < 0.5 ? -1 : 1);
    const melanger = (liste) => liste.map((v) => [tirer(), v]).sort(([p], [q]) => p - q).map(([, v]) => v);

    // ses foyers : le thème de chacun, sa force, et ce qui s'y ajoute
    const [foyers, sac] = [[], []];
    for (let au = tirer(300, FOYERS[1]); au < 1.6 * largeur + 1500; au += tirer(...FOYERS)) {
        if (!sac.length) sac.push(...melanger(Object.keys(THEMES)));
        const theme = sac.shift();
        const sort = hasard(graine, 111 + foyers.length); // une rivière s'élargit avec des bancs, sans eux, ou en a sans s'élargir
        foyers.push({ au: Math.round(au), ouvre: sort < 0.7, seme: sort < 0.35 || sort >= 0.7, theme, force: 0.3 + 0.7 * tirer(), aussi: melanger(Object.keys(THEMES).filter((autre) => autre !== theme)).slice(0, tirer() < 0.4 ? 2 : 1) });
    }
    const foyerA = (i) => foyers.reduce((a, b) => (Math.abs(b.au - i) < Math.abs(a.au - i) ? b : a));
    const pousse = (i, themes) => { const f = foyerA(i); return themes.includes(f.theme) ? f.force * enCloche((i - f.au) / PORTEE) : f.aussi.some((theme) => themes.includes(theme)) ? 0.6 * f.force * enCloche((i - f.au) / PORTEE) : 0; }; // ce qu'un foyer ajoute à ces détails en ce point, de 0 à 1

    // son cours, un virage après l'autre, d'un côté puis de l'autre, quelquefois deux fois du même ; des doux, des vifs, et entre les deux
    const [cours, virages] = [[[-350, hauteur / 2]], []];
    let cote = signe();
    const penche = (veut) => ((veut ? tirer(...veut.angle) : 7 + 44 * tirer() ** 1.3) * Math.PI) / 180;
    let vers = cote * penche();
    while (cours.at(-1)[0] < largeur + 350) {
        const de = cours.length - 1;
        const foyer = foyerA(de + 350);
        const veut = Math.abs(de + 350 - foyer.au) < 420 ? THEMES[foyer.theme] : null;
        // le premier virage tiré qui la garde dans le cadre, ou celui qui en approche le plus
        let mieux = { hors: Infinity };
        for (let essai = 0; essai < 8 && mieux.hors > 0; essai++) {
            const encore = !veut && tirer() < 0.2; // elle se redresse sans tourner de l'autre côté
            const apres = borner((encore ? 0.35 * cote : -cote) * penche(veut), -PENCHE, PENCHE);
            const long = Math.round(Math.max(tirer(...(veut?.long ?? [340, 860])), 2.6 * DEMI * Math.abs(apres - vers))); // jamais plus serrée qu'elle n'est large
            const la = cours.at(-1)[1] + long * Math.sin((vers + apres) / 2) - hauteur / 2; // où il la mène, compté du milieu
            const hors = Math.max(0, Math.abs(la) - 0.2 * hauteur, Math.abs(la + 260 * Math.sin(apres)) - 0.25 * hauteur);
            if (hors < mieux.hors) mieux = { hors, encore, apres, long };
        }
        const { encore, apres, long } = mieux;
        for (let k = 0; k < long; k++) {
            const angle = (vers + apres) / 2 + ((vers - apres) / 2) * Math.cos((Math.PI * (k + 0.5)) / long);
            const [x, y] = cours.at(-1);
            cours.push([x + Math.cos(angle), y + Math.sin(angle)]);
        }
        virages.push({ au: de + Math.round(long / 2), long, tourne: apres - vers });
        if (!encore) cote = -cote;
        vers = apres;
    }
    const n = cours.length;
    const tourne = virageDe(cours).map((v) => v / 60); // radians par px
    const parCote = (f) => [0, 1].map((k) => Float32Array.from({ length: n }, (_, i) => f(i, k)));
    const autour = (au, avant, apres, faire) => { for (let i = Math.max(0, Math.ceil(au - avant)); i < Math.min(n, au + apres); i++) faire(i); };
    const traits = []; // ce qu'on y trouve : { sorte, au, force }

    // sa largeur : elle varie partout, chaque rive à son pas ; à un foyer « large », elle s'ouvre ; une anse ici ou là
    const [ampleur, rives] = [bruit(graine, 31, 620), [32, 33].map((k) => bruit(graine, k, 240))];
    const demi = parCote((i, k) => DEMI * (0.84 + 0.34 * ampleur(i)) * (0.92 + 0.16 * rives[k](i)) + (foyerA(i).ouvre ? 74 * pousse(i, ['large']) : 0));
    const [peu, sable] = [parCote(() => 0), parCote(() => 0)];
    for (const { au, theme, aussi, force, ouvre } of foyers) if (ouvre && au < n && (theme === 'large' || aussi.includes('large'))) traits.push({ sorte: 'large', au, force: force * (theme === 'large' ? 1 : 0.6) });
    const borde = [];  // les bandes d'eau claire, posées plus bas
    for (let au = tirer(200, 1600); au < n; au += tirer(900, 2400)) {
        const [k, creux, long] = [signe() > 0 ? 1 : 0, tirer(12, 38), tirer(85, 170)];
        if ((k ? 1 : -1) * tourne[Math.round(au)] > 0.002) continue; // pas à l'intérieur d'un virage
        autour(au, long, long, (i) => { demi[k][i] += creux * enCloche((i - au) / long); });
        borde.push({ sorte: 'anse', k, au, amont: 1.2 * long, aval: 1.4 * long, large: creux + tirer(4, 16), sec: 0 });
    }

    // ses îles : une longue au foyer dont c'est le thème, une petite là où il s'ajoute ; la rivière s'ouvre dès avant elles, un bras large et profond, l'autre plus étroit et comblé
    const [iles, bancs, langues] = [[], [], []];
    const poserUneIle = (au, f, ilot) => {
        const bras = signe();
        const [grand, petit] = [tirer(116, 134), tirer(56, 74) + 26 * f];
        const ile = { au: Math.round(au), amont: tirer(38, 60) + 100 * f, aval: tirer(56, 90) + 190 * f, large: [0, 1].map(() => tirer(11, 18) + tirer(18, 38) * f), axe: -bras * (0.42 * (grand - petit)) + tirer(-8, 8), biais: tirer(-0.07, 0.07), bras, comble: petit * tirer(0, 0.4), ...ilot };
        if (ile.au - ile.amont < 400 || ile.au + ile.aval > n - 300 || iles.some((autre) => Math.abs(autre.au - ile.au) < autre.aval + ile.amont + (ilot ? -400 : 60))) return null;
        iles.push(ile);
        if (ilot) return ile; // la rivière est déjà ouverte pour l'île d'avant
        const [de, a] = [ile.au - ile.amont, ile.au + ile.aval];
        autour(ile.au, ile.amont + 230, ile.aval + 260, (i) => {
            const part = lisse((i - de + 230) / 260) * lisse((a + 260 - i) / 300);
            const w = enCloche(borner(rangDIle(ile, i), -1.3, 1.3) / 1.3);
            for (const k of [0, 1]) demi[k][i] += part * ((k ? 1 : -1) * axeDIle(ile, borner(i, de, a)) + ile.large[k] * w + (bras > 0 === (k === 1) ? grand : petit) - demi[k][i]);
        });
        return ile;
    };
    for (const { au, theme, aussi, force } of foyers) {
        if (theme !== 'ile' && !aussi.includes('ile')) continue;
        const f = theme === 'ile' ? force : 0.3 * force * tirer();
        const ile = poserUneIle(au + (theme === 'ile' ? 0 : signe() * tirer(200, 420)), f);
        if (!ile) continue;
        if (tirer() < 0.6) ile.plage = { cote: tirer() < 0.75 ? -ile.bras : ile.bras, au: ile.au + tirer(-0.3, 0.7) * ile.aval, long: tirer(0.35, 0.7) * (ile.amont + ile.aval), large: tirer(8, 14) + 14 * f };
        traits.push({ sorte: 'ile', au: ile.au, force: f });
        // dans sa traîne, le courant dépose : une langue d'eau claire, et quelquefois un îlot
        const bout = ile.au + ile.aval;
        const ilot = tirer() < 0.4 * f + 0.1 ? poserUneIle(bout + tirer(55, 85), 0, { bras: ile.bras, amont: tirer(18, 26), aval: tirer(28, 46), large: [tirer(8, 14), tirer(8, 14)], axe: axeDIle(ile, bout) - ile.bras * tirer(4, 22), biais: ile.biais, comble: 0.6 * ile.comble }) : null;
        const longue = tirer(44, 64) + 50 * f;
        langues.push({ forme: tirer() < 0.5 ? 'goutte' : 'ruban', au: Math.round(bout + (ilot ? 70 : 0.4 * longue)), deCote: axeDIle(ile, bout) - ile.bras * 0.25 * longue, long: longue, voie: ile.bras }); // plutôt du côté du petit bras
        if (tirer() < 0.6) langues.push({ forme: 'trefle', au: Math.round(ile.au - ile.amont), deCote: axeDIle(ile, ile.au - ile.amont) - ile.bras * 8, long: tirer(26, 40) + 16 * f, voie: ile.bras });
    }
    for (const k of [0, 1]) for (let i = 0; i < n; i++) demi[k][i] = Math.min(demi[k][i], 0.82 / Math.max(1e-6, (k ? 1 : -1) * tourne[i])); // à l'intérieur d'un virage, la rive ne se replie pas

    // le couloir que tout cela laisse à qui nage : ses deux bords, de travers, en chaque point
    const bordDuProfond = (i, k, clair) => (k ? 1 : -1) * (0.87 * demi[k][i] - Math.max(10, clair + 5)); // là où la rive s'avance le plus, l'eau claire comprise
    const couloir = parCote((i, k) => bordDuProfond(i, k, 0));
    const serrer = (bords, i, voie, bord) => { const k = voie > 0 ? 0 : 1; bords[k][i] = k ? Math.min(bords[k][i], bord) : Math.max(bords[k][i], bord); };
    const sEcarter = (bords, banc) => rondsDuBanc(banc, graine).forEach(([au, deCote, rayon]) => autour(au, rayon, rayon, (i) => serrer(bords, i, banc.voie, deCote + banc.voie * (Math.sqrt(rayon * rayon - (i - au) ** 2) + 8))));
    for (const ile of iles) autour(ile.au, ile.amont, ile.aval, (i) => serrer(couloir, i, ile.bras, axeDIle(ile, i) + ile.bras * (1.2 * ile.large[ile.bras > 0 ? 1 : 0] * profilDIle(rangDIle(ile, i)) + 14)));
    const elargi = (bords, k, i) => { let v = bords[k][i]; for (let j = Math.max(0, i - ELAN); j <= Math.min(n - 1, i + ELAN); j += 5) v = k ? Math.min(v, bords[k][j]) : Math.max(v, bords[k][j]); return v; };
    const largeurs = (de, a) => { const vues = []; for (let i = Math.max(0, Math.ceil(de - ELAN)); i < Math.min(n, a + ELAN); i += 10) vues.push(elargi(couloir, 1, i) - elargi(couloir, 0, i)); return vues; };
    // pose ce que serre(bords, part) ferait au couloir entre de et a, à cette part de sa taille, la plus grande qui y tienne, et la rend ; 0, rien ne tient. Là où il est déjà plus étroit que LIBRE, contre une île, rien ne le serre davantage
    const poser = (de, a, serre, parts = [1, 0.75, 0.5, 0.3]) => {
        const [bas, haut, dAvant] = [Math.max(0, Math.floor(de)), Math.min(n, Math.ceil(a)), largeurs(de, a)];
        for (const part of parts) {
            const avant = couloir.map((bord) => bord.slice(bas, haut));
            serre(couloir, part);
            if (largeurs(de, a).every((large, k) => large >= Math.min(LIBRE, dAvant[k] - 2))) return part;
            avant.forEach((bord, k) => couloir[k].set(bord, bas));
        }
        return 0;
    };

    const poserLeBanc = (banc, parts) => { const part = poser(banc.au - 1.3 * banc.long, banc.au + 1.3 * banc.long, (bords, p) => sEcarter(bords, { ...banc, long: p * banc.long }), parts); if (part) bancs.push({ ...banc, long: part * banc.long }); return part; };
    for (const langue of langues) poserLeBanc(langue);

    // des bancs : quelques-uns à un foyer « large » qui en sème, dont certains portent une petite île, et de petits, de loin en loin, contre une rive ou non
    const poserUnBanc = (banc) => {
        if (banc.au < 300 || banc.au > n - 300 || iles.some(({ au, amont, aval }) => banc.au > au - amont - banc.long && banc.au < au + aval + banc.long) || bancs.some(({ au, long }) => Math.abs(au - banc.au) < 0.8 * (long + banc.long))) return;
        const part = poserLeBanc(banc, banc.ile ? [1] : undefined);
        if (part) traits.push({ sorte: 'banc', au: banc.au, force: borner((part * banc.long) / 130) });
    };
    for (const { au, theme, aussi, force, seme } of foyers) {
        const f = theme === 'large' ? force : aussi.includes('large') ? 0.6 * force : 0;
        if (!f) continue;
        const cote1 = signe();
        melanger(Object.keys(BANCS)).slice(0, f > 0.55 ? 3 : 2).forEach((forme, k) => {
            const gros = { goutte: 0.5, haricot: 0.41, trefle: 0.55 }[forme]; // le rayon de son plus gros rond ; les autres sont trop minces pour porter une île
            const long = gros ? tirer(96, 126) : tirer(56, 80) + 50 * f;
            const ile = gros && f > 0.4 && tirer() < 0.6 ? { marge: gros * long - tirer(17, 31), plage: tirer() < 0.6 ? [tirer(0, TOUR), tirer(9, 17)] : null } : null;
            const la = Math.round(au + (k - 1) * 290 + tirer(-70, 70));
            const cote2 = cote1 * (k % 2 ? -1 : 1);
            const large = demi[cote2 > 0 ? 1 : 0][la] ?? DEMI;
            const banc = { forme, au: la, deCote: cote2 * Math.min(tirer(0.4, 0.62) * large, ile ? 0.87 * large - 52 : Infinity), long: ile ? long : Math.min(long, 56 + 74 * f), voie: -cote2, ile };
            if (seme) poserUnBanc(banc);
        });
    }
    for (let au = tirer(300, 900); au < n; au += tirer(420, 1300)) {
        const [la, cote2] = [Math.round(au), signe()];
        poserUnBanc({ forme: melanger(Object.keys(BANCS))[0], au: la, deCote: cote2 * tirer(0.35, 0.95) * demi[cote2 > 0 ? 1 : 0][la], long: tirer(26, 72), voie: -cote2, ile: null });
    }

    // l'eau claire des rives : à l'intérieur de chaque virage, d'autant plus large qu'il est vif et qu'un foyer le veut, avec du sable ou non ; et un liseré, ici ou là, d'un côté ou de l'autre
    const rive = [0, 1].map((k) => { let long = 0; return tourne.map((v, i) => (long += Math.max(0.1, 1 - (k ? 1 : -1) * v * demi[k][i]))); }); // le chemin le long de chaque rive : à l'intérieur d'un virage, elle est plus courte que le milieu de la rivière
    for (const { au, long, tourne: angle } of virages) {
        const [vif, f] = [lisse(Math.abs(angle) / 1.1), pousse(au, ['plage', 'sable', 'chenal'])];
        const large = vif * tirer(6, 50) + f * (tirer(38, 74) + 44 * pousse(au, ['chenal'])) * (0.4 + 0.6 * vif);
        const part = pousse(au, ['sable']) > 0.1 ? tirer(0.25, 0.42) : tirer() < 0.35 ? tirer(0.1, 0.3) : 0; // celle du sable
        borde.push({ sorte: 'virage', k: angle > 0 ? 1 : 0, au: au + 0.08 * long, amont: Math.max(2.4 * large, tirer(0.3, 0.6) * long), aval: Math.max(2.8 * large, tirer(0.35, 0.75) * long), large, sec: part * large });
    }
    for (let au = tirer(100, 500); au < n; au += tirer(260, 900)) borde.push({ sorte: 'lisere', k: signe() > 0 ? 1 : 0, au, amont: tirer(70, 240), aval: tirer(90, 300), large: tirer(8, 30) + 16 * foyerA(au).force * enCloche((au - foyerA(au).au) / PORTEE), sec: 0 });
    const inegal = bruit(graine, 34, 80);
    for (const { sorte, k, au, amont, aval, large, sec } of borde) {
        const la = Math.round(au);
        if (large < 9 || la < 1 || la > n - 2) continue;
        const enBande = (i, bout) => { const loin = rive[k][i] - rive[k][la]; return lisse((1 - Math.abs(loin) / ((loin < 0 ? amont : aval) * bout)) / 0.8) * (0.8 + 0.4 * inegal(i)); }; // plein au milieu, puis en pente douce jusqu'à la rive
        let [de, a] = [la, la];
        while (de > 0 && rive[k][la] - rive[k][de] < amont) de--;
        while (a < n - 1 && rive[k][a] - rive[k][la] < aval) a++;
        const ajoute = (i, part) => Math.cbrt(peu[k][i] ** 3 + (part * large * enBande(i, 1)) ** 3); // deux bandes qui se touchent se fondent
        const part = poser(de, a, (bords, p) => { for (let i = de; i < a; i++) serrer(bords, i, k ? -1 : 1, bordDuProfond(i, k, ajoute(i, p))); });
        if (!part) continue;
        for (let i = de; i < a; i++) {
            peu[k][i] = ajoute(i, part);
            if (sec) sable[k][i] = Math.max(sable[k][i], Math.min(part * sec * enBande(i, 0.72), peu[k][i] - 22));
        }
        traits.push({ sorte, au: la, force: borner((part * large) / 95), sable: part * sec });
    }

    // la voie : dans le couloir, ses obstacles contournés d'aussi loin qu'ELAN, et le plus droit possible ; lissée sur ELAN, elle reste donc dans le couloir
    const bords = [0, 1].map((k) => couloir[k].map((_, i) => elargi(couloir, k, i) + (k ? -1 : 1) * 0.4 * LIBRE));
    const lisser = (ligne, sur) => { // la moyenne, sur `sur` px de chaque côté
        const somme = new Float64Array(n + 1);
        ligne.forEach((v, i) => { somme[i + 1] = somme[i] + v; });
        return ligne.map((_, i) => { const [de, a] = [Math.max(0, i - sur), Math.min(n, i + sur + 1)]; return (somme[a] - somme[de]) / (a - de); });
    };
    const tenir = (ligne) => ligne.map((v, i) => (bords[0][i] > bords[1][i] ? (bords[0][i] + bords[1][i]) / 2 : borner(v, bords[0][i], bords[1][i])));
    let voie = tenir(bords[0].map((v, i) => 0.35 * (v + bords[1][i]))); // un peu vers le milieu du couloir
    for (let tour = 0; tour < 10; tour++) voie = tenir(lisser(voie, 200));
    voie = lisser(voie, ELAN);
    return { largeur, hauteur, graine, cours, demi, peu, sable, voie, iles, bancs, traits: traits.sort((p, q) => p.au - q.au), foyers: foyers.filter(({ au }) => au < n) };
}

// Les teintes de l'eau profonde, à `fond` px dedans : plus sombre par paliers, ses mailles plus discrètes.
const SOMBRES = [[VISIBLE, { plein: 'fond', bord: 'fond' }], [15, { plein: 'mi', fond: 'mi', bord: 'mi', ligne: 'bord', pale: 'ligne' }], [Infinity, { plein: 'profond', fond: 'gouffre', bord: 'profond', ligne: 'reflet', pale: 'fond' }]];
const PALIERS = [{}, ...SOMBRES.map(([, teintes]) => teintes)].map((teintes) => Uint8Array.from(NOMS, (nom) => RANG[teintes[nom] ?? nom])); // par palier, 0 là où l'on a pied, ce que devient chaque teinte
const COULEURS_AU_FOND = Uint32Array.from(PALIERS.flatMap((rangs) => [...rangs]), (rang) => COULEURS[rang]); // les mêmes, en couleurs, un palier après l'autre
const palierDe = (fond) => (fond <= 0 ? 0 : fond < SOMBRES[0][0] ? 1 : fond < SOMBRES[1][0] ? 2 : 3);
export const auFond = (teinte, fond) => NOMS[PALIERS[palierDe(fond)][RANG[teinte]]];

// Ce qui ne change pas d'une image à l'autre, calculé une fois par étendue d'eau : ce qui est immobile, déjà en couleurs, et la liste des pixels qui bougent, chacun avec sa place dans le motif.
// Au large, loin d'un palier, il n'y a qu'à lire la teinte du motif ; le reste, au bord de l'eau et à la limite des deux eaux, demande un peu plus.
const HOULE_AU_PLUS = 3; // px : de combien la houle déplace la limite d'un palier, au plus
const PRECIS = 16;       // la place d'un pixel le long du courant se garde en seizièmes de px (>> 4)
const pretes = new WeakMap();
function preparerLEau(eau) {
    const { largeur, creux, terre, sable, loinDeLEau, profondeur, fonds, coursEn } = eau;
    const fixe = new Uint32Array(creux.length);
    const [simples, autres, humides] = [[], [], []];
    const [us, vs, paliers] = [new Int32Array(creux.length), new Int32Array(creux.length), new Uint8Array(creux.length)];
    for (let o = 0; o < creux.length; o++) {
        const [x, y] = [o % largeur, Math.floor(o / largeur)];
        if (terre[o]) fixe[o] = COULEURS[RANG[terre[o] === 1 ? 'herbe' : terre[o] === 2 || terre[o] === BERGE || hasard(5, o) < 0.18 ? 'sombre' : 'terre']];
        else if (sable[o]) { // ses grains, et le bord que la vague mouille et laisse sécher
            const grain = hasard(8, o);
            fixe[o] = COULEURS[RANG[grain < 0.05 ? 'grain' : grain > 0.96 || Math.sin(x / 19 + 2 * Math.sin(y / 23)) + Math.sin(y / 9 + x / 31) > 1.4 ? 'sableClair' : 'sable']];
            if (loinDeLEau[o] < 8) humides.push(o);
        } else if (creux[o]) {
            const [u, v] = coursEn ? coursEn(o, 0) : [x, y];
            us[o] = Math.round(u * PRECIS);
            vs[o] = Math.round(v);
            const [bas, haut] = [-1, 1].map((sens) => palierDe(fonds[o] > -4 ? fonds[o] + sens * HOULE_AU_PLUS : 0));
            paliers[o] = bas;
            (profondeur[o] >= PRES && bas === haut ? simples : autres).push(o);
        } else if ((x > 0 && creux[o - 1]) || (x < largeur - 1 && creux[o + 1]) || creux[o - largeur] || creux[o + largeur]) fixe[o] = COULEURS[RANG.herbe]; // l'ombre de l'herbe au bord
    }
    const places = Int32Array.from(simples, (o) => ((vs[o] & TOUR_DU_MOTIF) * TUILE) * PRECIS + reste(us[o], TUILE * PRECIS)); // la ligne du motif, puis la place dessus, en seizièmes
    return { fixe, us, vs, simples: Int32Array.from(simples), places, sombres: Uint8Array.from(simples, (o) => paliers[o]), autres: Int32Array.from(autres), humides: Int32Array.from(humides) };
}

// Les pixels d'un lac ou d'une rivière à un instant : { x, y, largeur, hauteur, pixels }, le coin compté depuis son (0, 0) ; hors de l'eau et de sa rive, rien.
export function eauA(eau, temps, pas = 80) {
    const { x0, y0, largeur, hauteur, loinDeLEau, profondeur, fonds, coursEn } = eau;
    if (!pretes.has(eau)) pretes.set(eau, preparerLEau(eau));
    const { fixe, us, vs, simples, places, sombres, autres, humides } = pretes.get(eau);
    const couleurs = fixe.slice();
    const motif = motifA(temps, pas);
    const m = TOUR_DU_MOTIF;
    const avance = coursEn ? Math.round(reste(temps / COURS, 1) * TUILE * PRECIS) : 0; // ce que le courant a fait descendre au motif
    // au large
    const tour = TUILE * PRECIS - 1;
    for (let k = 0; k < simples.length; k++) {
        const place = places[k];
        couleurs[simples[k]] = COULEURS_AU_FOND[NOMS.length * sombres[k] + motif[((place & ~tour) + ((place - avance) & tour)) >> 4]];
    }
    // au bord : l'écume qui avance et recule, une vague qui s'en détache et s'efface, l'eau claire, puis le large ; et la limite des deux eaux, qui bouge avec la houle
    const t = temps / BOUCLE;
    const [houle, houleDuFond, lentU, lentV] = [houleA(temps), houleA(temps, 0.4), sinus(0.7), sinus(2.1)];
    for (let k = 0; k < autres.length; k++) {
        const o = autres[k];
        const [u, v, p] = [(us[o] - avance) >> 4, vs[o], profondeur[o]];
        let rang = motif[(v & m) * TUILE + (u & m)];
        if (p < PRES) {
            const h = houle(u, v);
            const lent = 0.5 * (lentU[(4 * u) & m] + lentV[(6 * v) & m]);
            const ecume = 2.1 + 1.1 * SINUS[Math.round((2 * t + lent / Math.PI) * TUILE) & m] + 0.5 * h;
            const part = reste(2 * t + 0.25 * lent, 1); // la vague : 0, elle quitte l'écume ; à 0,6, elle a disparu, avant de faire des pointillés
            if (p < ecume) rang = RANG.blanc;
            else if (p < ecume + 1.1 || (part < 0.6 && Math.abs(p - (3 + 9 * part)) < 1.2 - part)) rang = RANG.pale;
            else if (p < 9 + 2.5 * h) rang = rang === RANG.fond || rang === RANG.plein ? RANG.bord : RANG.pale;
        }
        if (fonds[o] > -4) rang = PALIERS[palierDe(fonds[o] + 3 * houleDuFond(o % largeur, Math.floor(o / largeur)))][rang];
        couleurs[o] = COULEURS[rang];
    }
    for (const o of humides) if (loinDeLEau[o] < 5 + 2 * Math.sin(2 * TOUR * t + 1) + Math.sin((o % largeur) / 11 + Math.floor(o / largeur) / 7)) couleurs[o] = COULEURS[RANG.sableMouille];
    return { x: x0, y: y0, largeur, hauteur, pixels: new Uint8ClampedArray(couleurs.buffer) };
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
