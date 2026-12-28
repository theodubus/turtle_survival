// Cherche dans les GIF d'aperçu ce qui se mesure d'une image à l'autre (T-0071) : un personnage décentré de côté, qui
// glisse, une direction plus rapide que les autres. Il lit le GIF lui-même, ce que l'humain regarde, et non le script qui
// l'a fait : il sert donc aussi aux versions passées et aux autres planches.
// Il ne juge pas le dessin : des dents mal faites, un visage qui change, une image qui manque ou un geste peu naturel lui
// échappent, et ce qui monte ou descend aussi (J-2026-12-22-AO, mesuré sur ce que l'humain a refusé de la planche 11).
//   lireGif -> casesDuGif -> mesurer (une case) -> chercherDefauts (un GIF)

const FOND_DE_CASE = [226, 221, 209];
const FOND_DE_PAGE = [236, 232, 222];
const REPERE = [40, 110, 220];
const VIDE = -1;
const K = 2;          // l'agrandissement des aperçus : une mesure se compte en pixels de la planche

const ecart = (a, b) => Math.abs((a >> 16) - (b >> 16)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs((a & 255) - (b & 255));
const rvb = ([r, v, b]) => (r << 16) | (v << 8) | b;

// Les images d'un GIF, chacune entière (les suivantes ne portent que ce qui change), et leur durée en ms.
export function lireGif(octets) {
    const mot = (i) => octets[i] | (octets[i + 1] << 8);
    const largeur = mot(6);
    const hauteur = mot(8);
    const palette = (i, n) => Int32Array.from({ length: n }, (_, k) => rvb(octets.subarray(i + 3 * k, i + 3 * k + 3)));
    let i = 13;
    let commune = null;
    if (octets[10] & 0x80) {
        const n = 2 << (octets[10] & 7);
        commune = palette(i, n);
        i += 3 * n;
    }
    const sousBlocs = () => {
        const morceaux = [];
        while (octets[i]) {
            morceaux.push(octets.subarray(i + 1, i + 1 + octets[i]));
            i += octets[i] + 1;
        }
        i += 1;
        return Buffer.concat(morceaux);
    };
    const images = [];
    let toile = new Int32Array(largeur * hauteur);
    let controle = { duree: 0, transparent: -1, sortie: 0 };
    while (octets[i] !== 0x3b && i < octets.length) {
        if (octets[i] === 0x21) {
            const genre = octets[i + 1];
            i += 2;
            const bloc = sousBlocs();
            if (genre === 0xf9) {
                controle = { duree: 10 * (bloc[1] | (bloc[2] << 8)), transparent: bloc[0] & 1 ? bloc[3] : -1, sortie: (bloc[0] >> 2) & 7 };
            }
            continue;
        }
        const [x0, y0, l, h, drapeaux] = [mot(i + 1), mot(i + 3), mot(i + 5), mot(i + 7), octets[i + 9]];
        i += 10;
        let couleurs = commune;
        if (drapeaux & 0x80) {
            const n = 2 << (drapeaux & 7);
            couleurs = palette(i, n);
            i += 3 * n;
        }
        const minimum = octets[i++];
        const indices = decompresser(sousBlocs(), minimum, l * h);
        const avant = controle.sortie === 3 ? toile.slice() : null;
        for (let k = 0; k < l * h; k++) {
            if (indices[k] === controle.transparent) continue;
            const ligne = drapeaux & 0x40 ? entrelacee(Math.floor(k / l), h) : Math.floor(k / l);
            toile[(y0 + ligne) * largeur + x0 + (k % l)] = couleurs[indices[k]];
        }
        images.push({ pixels: toile.slice(), duree: controle.duree });
        if (avant) toile = avant;
    }
    return { largeur, hauteur, images };
}

function entrelacee(k, h) {
    let reste = k;
    for (const [debut, pas] of [[0, 8], [4, 8], [2, 4], [1, 2]]) {
        const n = Math.ceil((h - debut) / pas);
        if (reste < n) return debut + reste * pas;
        reste -= n;
    }
    return h - 1;
}

// La compression LZW du GIF.
function decompresser(donnees, minimum, taille) {
    const sortie = new Uint8Array(taille);
    const vider = 1 << minimum;
    const prefixe = new Int32Array(4096);
    const suffixe = new Uint8Array(4096);
    const pile = new Uint8Array(4097);
    let [libre, largeur, ancien, premier, tampon, bits, o] = [vider + 2, minimum + 1, -1, 0, 0, 0, 0];
    for (let k = 0; k < vider; k++) suffixe[k] = k;
    for (const octet of donnees) {
        tampon |= octet << bits;
        bits += 8;
        while (bits >= largeur) {
            let code = tampon & ((1 << largeur) - 1);
            tampon >>>= largeur;
            bits -= largeur;
            if (code === vider) {
                [libre, largeur, ancien] = [vider + 2, minimum + 1, -1];
                continue;
            }
            if (code === vider + 1 || o >= taille) return sortie;
            const lu = code;
            let n = 0;
            if (ancien >= 0 && code >= libre) {
                pile[n++] = premier;
                code = ancien;
            }
            while (code >= vider) {
                pile[n++] = suffixe[code];
                code = prefixe[code];
            }
            premier = suffixe[code];
            pile[n++] = premier;
            while (n) sortie[o++] = pile[--n];
            if (ancien >= 0 && libre < 4096) {
                prefixe[libre] = ancien;
                suffixe[libre++] = premier;
                if (libre === 1 << largeur && largeur < 12) largeur += 1;
            }
            ancien = lu;
        }
    }
    return sortie;
}

// Les cases d'un aperçu, en rangées, de gauche à droite : les taches qui ne sont pas de la couleur de la page. Un sprite
// peut couper le fond de sa case en deux, jamais la case ; les lettres font des taches trop petites.
export function casesDuGif({ largeur, hauteur, images }) {
    const page = rvb(FOND_DE_PAGE);
    const reste = Uint8Array.from(images[0].pixels, (p) => (ecart(p, page) > 6 ? 1 : 0));
    const cases = [];
    for (let o = 0; o < reste.length; o++) {
        if (!reste[o]) continue;
        const file = [o];
        reste[o] = 0;
        let [x0, y0, x1, y1] = [largeur, hauteur, 0, 0];
        while (file.length) {
            const p = file.pop();
            const [x, y] = [p % largeur, (p / largeur) | 0];
            [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
            for (const [q, dedans] of [[p - 1, x > 0], [p + 1, x < largeur - 1], [p - largeur, y > 0], [p + largeur, y < hauteur - 1]]) {
                if (dedans && reste[q]) {
                    reste[q] = 0;
                    file.push(q);
                }
            }
        }
        if (x1 - x0 > 30 && y1 - y0 > 30) cases.push({ x: x0, y: y0, largeur: x1 - x0 + 1, hauteur: y1 - y0 + 1 });
    }
    return cases.sort((a, b) => (Math.abs(a.y - b.y) > 10 ? a.y - b.y : a.x - b.x));
}

// Les images d'une case, un pixel sur k, l'agrandissement de l'aperçu, les suites d'images pareilles réunies en une seule : { l, h, duree, pixels }.
export function imagesDeLaCase({ largeur, images }, c, k = K) {
    const fond = rvb(FOND_DE_CASE);
    const repere = rvb(REPERE);
    const [l, h] = [Math.floor(c.largeur / k), Math.floor(c.hauteur / k)];
    const suite = [];
    for (const { pixels, duree } of images) {
        const p = new Int32Array(l * h);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < l; x++) {
                const q = pixels[(c.y + y * k) * largeur + c.x + x * k];
                const bord = x < 4 || y < 4 || x >= l - 4 || y >= h - 4;
                p[y * l + x] = ecart(q, fond) <= 6 || (bord && ecart(q, repere) < 60) ? VIDE : q;
            }
        }
        const derniere = suite[suite.length - 1];
        if (derniere && difference(derniere.pixels, p, l, h, 0, 0).part < 0.004) derniere.duree += duree;
        else suite.push({ l, h, duree, pixels: p });
    }
    return suite;
}

const TOLERANCE = 48;   // l'écart de couleur que la palette d'un GIF peut faire à elle seule

// La part des pixels pleins, sur l'union des deux dessins, qui diffèrent quand b est décalée de (dx, dy).
function difference(a, b, l, h, dx, dy) {
    let [union, autres] = [0, 0];
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < l; x++) {
            const p = a[y * l + x];
            const [u, v] = [x - dx, y - dy];
            const q = u >= 0 && v >= 0 && u < l && v < h ? b[v * l + u] : VIDE;
            if (p === VIDE && q === VIDE) continue;
            union += 1;
            if (p === VIDE || q === VIDE || (p !== q && ecart(p, q) > TOLERANCE)) autres += 1;
        }
    }
    return { part: union ? autres / union : 0, union };
}

const BASE = 8;     // px : la hauteur des pieds
const PORTEE = 5;   // px : le plus grand déplacement cherché d'une image à la suivante

// Le déplacement (dx, dy) de b qui la pose le mieux sur a, et la part des pixels qui diffèrent encore ; à égalité, le plus
// petit. Cherché sur un pixel sur trois, puis mesuré sur tous. Avec bas, seules comptent les BASE lignes du bas de chaque
// dessin, ses pieds, posées l'une sur l'autre.
function recaler(a, b, l, h, bas) {
    const lignes = (im, y1) => {
        const pleins = [];
        for (let o = bas ? Math.max(0, y1 - BASE + 1) * l : 0; o < (bas ? (y1 + 1) * l : l * h); o++) if (im[o] !== VIDE) pleins.push(o);
        return pleins;
    };
    const [pa, pb] = [lignes(a, bas?.[0]), lignes(b, bas?.[1])];
    const haut = bas ? bas[0] - BASE + 1 : 0;
    const juger = (dx, dy, pas) => {
        let [vus, communs, pareils] = [0, 0, 0];
        for (let k = 0; k < pb.length; k += pas) {
            const [x, y] = [(pb[k] % l) + dx, ((pb[k] / l) | 0) + dy];
            vus += 1;
            if (x < 0 || y < haut || x >= l || y >= h) continue;
            const p = a[y * l + x];
            if (p === VIDE) continue;
            communs += 1;
            if (p === b[pb[k]] || ecart(p, b[pb[k]]) <= TOLERANCE) pareils += 1;
        }
        const entiere = pb.length / Math.max(1, vus);
        const part = 1 - (pareils * entiere) / Math.max(1, pa.length + pb.length - communs * entiere);
        return { part, cout: part + 0.002 * (Math.abs(dx) + Math.abs(dy)), dx, dy };
    };
    const essais = [];
    const dys = bas ? [bas[0] - bas[1]] : Array.from({ length: 2 * PORTEE + 1 }, (_, k) => k - PORTEE);
    for (const dy of dys) for (let dx = -PORTEE; dx <= PORTEE; dx++) essais.push(juger(dx, dy, bas ? 1 : 3));
    if (bas) return essais.reduce((m, e) => (e.cout < m.cout ? e : m));
    const meilleurs = essais.sort((p, q) => p.cout - q.cout).slice(0, 3).map((e) => juger(e.dx, e.dy, 1));
    return meilleurs.reduce((m, e) => (e.cout < m.cout ? e : m));
}

// Ce qui se mesure d'une case : pour chaque image, le centre de ses pixels pleins en largeur, et son bas ;
// pour chaque passage à l'image suivante, le déplacement qui l'explique le mieux, celui des pieds, et la part qui change encore.
export function mesurer(suite, boucle) {
    const images = suite.map(({ l, h, pixels, duree }) => {
        let [n, sx, bas] = [0, 0, 0];
        for (let o = 0; o < l * h; o++) {
            if (pixels[o] === VIDE) continue;
            const [x, y] = [o % l, (o / l) | 0];
            n += 1;
            sx += x;
            bas = Math.max(bas, y);
        }
        return { x: sx / n + 0.5 - l / 2, bas, duree };
    });
    const passages = [];
    for (let i = 0; i < suite.length - (boucle && suite.length > 1 ? 0 : 1); i++) {
        const [a, b] = [suite[i], suite[(i + 1) % suite.length]];
        const surPlace = difference(a.pixels, b.pixels, a.l, a.h, 0, 0).part;
        const pieds = recaler(a.pixels, b.pixels, a.l, a.h, [images[i].bas, images[(i + 1) % suite.length].bas]);
        passages.push({
            ...(surPlace > 0.05 ? recaler(a.pixels, b.pixels, a.l, a.h) : { part: surPlace, dx: 0, dy: 0 }),
            pieds,
        });
    }
    return { images, passages };
}

// Les seuils, en pixels de la planche. Réglés sur les aperçus de la planche 11 : au plus bas de ce que l'humain a refusé,
// au-dessus de presque tout ce qu'il a validé (J-2026-12-22-AO).
export const SEUILS = {
    centre: 2,          // de combien la masse du personnage s'écarte du milieu de sa case
    pieds: 4,           // de combien ses pieds se déplacent de côté, leur dessin inchangé
    boule: 2,           // de combien une forme qui tourne sur elle-même se déplace
    rythme: 1.1,        // le rapport entre le tour le plus long et le plus court des cases d'une boucle
    memesPieds: 0.25,   // la part des pixels des pieds qui changent, au plus, pour dire leur dessin inchangé
    tourne: 0.55,       // la part du dessin qui change à chaque image, au moins, d'une forme qui tourne sur elle-même
};

const TENUE = 500;   // ms : une dernière image tenue au moins autant finit une action ; plus courte, c'est une boucle

const mediane = (v) => (v.length ? [...v].sort((a, b) => a - b)[v.length >> 1] : 0);

// Le tour d'une case en boucle, en ms : le plus petit nombre d'images qui se répète jusqu'au bout.
export function tour(suite) {
    const n = suite.length;
    const total = suite.reduce((t, s) => t + s.duree, 0);
    for (let p = 1; p <= n / 2; p++) {
        if (n % p) continue;
        if (suite.every((s, i) => i + p >= n || difference(s.pixels, suite[i + p].pixels, s.l, s.h, 0, 0).part < 0.004)) return (total * p) / n;
    }
    return total;
}

// Les défauts d'une case, d'après ses mesures : { genre, mesure, image, texte }, l'image comptée depuis 1.
export function defautsDeLaCase({ images, passages }, boucle) {
    const defauts = [];
    const xs = images.map((i) => i.x);
    const temps = images.reduce((t, i) => t + i.duree, 0);
    const x = boucle ? images.reduce((t, i) => t + i.x * i.duree, 0) / temps : xs[0];
    if (Math.abs(x) > SEUILS.centre) {
        defauts.push({ genre: 'décentré', mesure: Math.abs(x), image: 1, texte: `${Math.abs(x).toFixed(1)} px à ${x < 0 ? 'gauche' : 'droite'} du repère` });
    }
    if (mediane(passages.map((p) => p.part)) > SEUILS.tourne) {
        const [min, max] = [Math.min(...xs), Math.max(...xs)];
        if (boucle && max - min > SEUILS.boule) {
            defauts.push({ genre: 'glisse', mesure: max - min, image: xs.indexOf(max) + 1, texte: `se déplace de ${(max - min).toFixed(1)} px en tournant sur lui-même` });
        }
        return defauts;
    }
    // le chemin des pieds, image après image ; un pas dont le dessin change ne compte pas, sauf si tout le corps se décale
    let [ou, min, max, pire] = [0, 0, 0, 0];
    passages.forEach((p, i) => {
        const pas = p.pieds.part < SEUILS.memesPieds ? p.pieds.dx : p.part < 0.3 ? p.dx : 0;
        ou += pas;
        if (ou < min || ou > max) pire = i + 1;
        [min, max] = [Math.min(min, ou), Math.max(max, ou)];
    });
    if (max - min >= SEUILS.pieds) {
        defauts.push({ genre: 'glisse', mesure: max - min, image: (pire % images.length) + 1, texte: `ses pieds se déplacent de ${max - min} px de côté, le même dessin` });
    }
    return defauts;
}

// Les défauts d'un aperçu : { case, genre, mesure, image, texte }, les cases comptées depuis 1, en rangées, de gauche à droite.
// Une action tient sa dernière image, une boucle non : c'est ce qui les distingue dans le GIF.
export function chercherDefauts(octets) {
    const gif = lireGif(octets);
    const boucle = !(gif.images.length > 1 && gif.images[gif.images.length - 1].duree >= TENUE);
    const defauts = [];
    const tours = [];
    casesDuGif(gif).forEach((c, k) => {
        const suite = imagesDeLaCase(gif, c);
        if (!suite.every((s) => s.pixels.some((p) => p !== VIDE))) return;
        for (const d of defautsDeLaCase(mesurer(suite, boucle), boucle)) defauts.push({ case: k + 1, ...d });
        // une action finit quand sa dernière image arrive, une boucle quand elle se répète
        const fin = suite.reduce((t, i) => t + i.duree, 0) - suite[suite.length - 1].duree;
        tours.push({ case: k + 1, duree: boucle ? tour(suite) : fin });
    });
    const [court, long] = [Math.min(...tours.map((t) => t.duree)), Math.max(...tours.map((t) => t.duree))];
    // des tours se comparent entre les huit directions d'une même action, pas entre des actions différentes
    if (tours.length === 8 && long / court > SEUILS.rythme) {
        const lents = tours.filter((t) => t.duree === long).map((t) => t.case);
        defauts.push({ case: tours.find((t) => t.duree === court).case, genre: 'rythme', mesure: long / court, image: 1, texte: `${boucle ? 'un tour' : 'finie'} en ${Math.round(court)} ms, ${Math.round(long)} en case ${lents.join(', ')}` });
    }
    return defauts;
}
