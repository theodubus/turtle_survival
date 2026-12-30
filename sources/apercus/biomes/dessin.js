// De quoi dessiner un biome par le code, sans image : le hasard, un bruit qui se répète, des formes ombrées et cernées comme les sprites du jeu, et des tampons, ces petites images qu'on pose ensuite partout.
// Tout finit en aplats : une forme se dessine lisse, puis chaque pixel prend la plus proche de ses quelques teintes, comme les sprites et l'eau d'eau.js.
import { hasard } from '../../../flammes.js';

export const TOUR = 2 * Math.PI;
export const borner = (v, bas = 0, haut = 1) => Math.min(haut, Math.max(bas, v));
export const lisse = (u) => { const v = borner(u); return v * v * (3 - 2 * v); };
export const reste = (v, n) => ((v % n) + n) % n;
export const toile = (l, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(l), height: Math.ceil(h) });
export const pinceauDe = (canvas) => canvas.getContext('2d', { willReadFrequently: true });

// Des nombres tirés l'un après l'autre, toujours les mêmes pour une même graine : de(bas, haut).
export function tirages(graine) {
    let n = 0;
    return (bas = 0, haut = 1) => bas + (haut - bas) * hasard(graine, n++);
}

// Un bruit lisse, de -1 à 1 à peu près, dont les bosses font `maille` px, et qui se répète tous les `large` et `haute` px.
export function bruit(graine, maille, large = 4096, haute = 4096, plat = 1) {
    const [colonnes, lignes] = [Math.max(1, Math.round(large / maille)), Math.max(1, Math.round((haute * plat) / maille))];
    const [cx, cy] = [colonnes / large, lignes / haute];
    const pentes = Float32Array.from({ length: 2 * colonnes * lignes }, (_, k) => { const a = hasard(graine, k >> 1) * TOUR; return k & 1 ? Math.sin(a) : Math.cos(a); });
    const coin = (i, j, dx, dy) => { const k = 2 * ((j >= lignes ? j - lignes : j) * colonnes + (i >= colonnes ? i - colonnes : i)); return pentes[k] * dx + pentes[k + 1] * dy; };
    return (x, y) => {
        const [u, v] = [reste(x, large) * cx, reste(y, haute) * cy];
        const [i, j] = [Math.floor(u) % colonnes, Math.floor(v) % lignes];
        const [dx, dy] = [u - Math.floor(u), v - Math.floor(v)];
        const [a, b] = [dx * dx * dx * (dx * (dx * 6 - 15) + 10), dy * dy * dy * (dy * (dy * 6 - 15) + 10)];
        const haut = coin(i, j, dx, dy) * (1 - a) + coin(i + 1, j, dx - 1, dy) * a;
        const bas = coin(i, j + 1, dx, dy - 1) * (1 - a) + coin(i + 1, j + 1, dx - 1, dy - 1) * a;
        return 1.5 * (haut * (1 - b) + bas * b);
    };
}

// Le même bruit pour remplir tout un sol, ligne par ligne : calculé un point tous les 4 px, puis tiré en droite entre deux, dix fois plus vite. Rend ligne(y) : la valeur en chaque x. Ses bosses font au moins 30 px, sinon les droites se verraient.
export function champ(graine, maille, large, haute, plat = 1) {
    const enVrai = bruit(graine, maille, large, haute, plat);
    const [colonnes, lignes] = [Math.round(large / 4), Math.round(haute / 4)];
    const [cx, cy] = [colonnes / large, lignes / haute];
    const rangees = []; // chaque ligne de la grille, déjà étirée en largeur, quand on en a besoin
    const rangee = (j) => (rangees[j] ??= (() => {
        const points = Float32Array.from({ length: colonnes + 1 }, (_, i) => enVrai(i / cx, j / cy));
        return Float32Array.from({ length: large }, (_, x) => { const u = x * cx; const i = Math.floor(u); return points[i] + (points[i + 1] - points[i]) * (u - i); });
    })());
    const ici = new Float32Array(large);
    return (y) => {
        const v = y * cy;
        const j = Math.floor(v);
        const [haut, bas, part] = [rangee(j), rangee((j + 1) % lignes), v - j];
        for (let x = 0; x < large; x++) ici[x] = haut[x] + (bas[x] - haut[x]) * part;
        if (j > 1) rangees[j - 1] = undefined; // passée, et la première garde sa place pour la fin
        return ici;
    };
}

// Des points semés sans grille, jamais à moins de `ecart` px l'un de l'autre, d'un bord à l'autre de la tuile compris ; ou(x, y), de 0 à 1 : la chance qu'un point y reste ; plat : de combien les écarts sont moins grands de haut en bas.
export function semis(graine, large, haute, ecart, { ou = () => 1, plat = 0.75, essais = 12 } = {}) {
    const de = tirages(graine);
    const maille = ecart;
    const [colonnes, lignes] = [Math.max(1, Math.floor(large / maille)), Math.max(1, Math.floor(haute / plat / maille))];
    const cases = new Map();
    const points = [];
    const combien = Math.ceil(((large * haute) / plat / ecart ** 2) * essais);
    for (let n = 0; n < combien; n++) {
        const [x, y, chance] = [de(0, large), de(0, haute), de()];
        const [i, j] = [Math.floor((x / large) * colonnes), Math.floor((y / haute) * lignes)];
        let libre = true;
        for (let dj = -2; dj <= 2 && libre; dj++) for (let di = -2; di <= 2 && libre; di++) for (const [px, py] of cases.get(reste(j + dj, lignes) * colonnes + reste(i + di, colonnes)) ?? []) {
            const [ex, ey] = [Math.abs(px - x), Math.abs(py - y)];
            if (Math.hypot(Math.min(ex, large - ex), Math.min(ey, haute - ey) / plat) < ecart) { libre = false; break; }
        }
        if (!libre) continue;
        const cle = j * colonnes + i;
        cases.set(cle, [...(cases.get(cle) ?? []), [x, y]]); // un point écarté garde sa place : elle reste vide
        if (chance < ou(x, y)) points.push([x, y]);
    }
    return points.sort((a, b) => a[1] - b[1]);
}

// --- les teintes ---
const lues = new Map();
export function rvb(teinte) {
    if (!lues.has(teinte)) lues.set(teinte, [1, 3, 5].map((k) => parseInt(teinte.slice(k, k + 2), 16)));
    return lues.get(teinte);
}
export const enMemoire = ([r, v, b]) => (0xff000000 | (b << 16) | (v << 8) | r) >>> 0; // tel qu'un canvas range un pixel plein
export const hexa = (couleur) => `#${couleur.map((v) => Math.round(borner(v, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
export const meler = (a, b, u) => hexa(rvb(a).map((v, k) => v + (rvb(b)[k] - v) * u));

// Ramène chaque pixel à la plus proche des teintes, plein ou vide : plus aucun bord flou.
export function enAplats(canvas, teintes) {
    const pinceau = pinceauDe(canvas);
    const image = pinceau.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = image.data;
    const liste = [...new Set(teintes)].map(rvb);
    const memoire = new Uint32Array(pixels.buffer);
    const proches = new Map();
    let [avant, dernier] = [0, 0]; // un pixel ressemble presque toujours à celui d'avant
    for (let o = 0, k = 0; k < memoire.length; o += 4, k++) {
        const ici = memoire[k];
        if (ici === avant) { memoire[k] = dernier; continue; }
        avant = ici;
        if (pixels[o + 3] < 128) dernier = 0;
        else if (proches.has(ici)) dernier = proches.get(ici);
        else {
            dernier = enMemoire(liste.reduce((a, b) => (ecartDe(b, pixels, o) < ecartDe(a, pixels, o) ? b : a)));
            proches.set(ici, dernier);
        }
        memoire[k] = dernier;
    }
    pinceau.putImageData(image, 0, 0);
    return canvas;
}
const ecartDe = ([r, v, b], pixels, o) => (r - pixels[o]) ** 2 + (v - pixels[o + 1]) ** 2 + (b - pixels[o + 2]) ** 2;

// --- les formes ---
// Une courbe fermée et ronde qui passe près de tous ces points.
export function boucle(points) {
    const chemin = new Path2D();
    const milieu = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    chemin.moveTo(...milieu(points.at(-1), points[0]));
    points.forEach((p, k) => chemin.quadraticCurveTo(...p, ...milieu(p, points[(k + 1) % points.length])));
    chemin.closePath();
    return chemin;
}
export function polygone(points) {
    const chemin = new Path2D();
    points.forEach((p, k) => (k ? chemin.lineTo(...p) : chemin.moveTo(...p)));
    chemin.closePath();
    return chemin;
}
// Un galet : une ellipse cabossée.
export const galet = (de, x, y, rx, ry, { coins = 9, bosses = 0.18 } = {}) => boucle(Array.from({ length: coins }, (_, k) => {
    const [a, r] = [((k + de(-0.25, 0.25)) / coins) * TOUR, 1.06 + de(-bosses, bosses)];
    return [x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)];
}));

// Remplit une forme en trois tons, la lumière venant d'en haut à gauche, comme sur les dalles du sol, et la cerne. ombre et clair : la largeur de ses deux bandes, px.
export function volume(ctx, chemin, { encre, sombre, moyen, clair }, { ombre = 5, eclat = 3, trait = 2 } = {}) {
    ctx.save();
    ctx.lineJoin = 'round';
    if (trait) { ctx.strokeStyle = encre; ctx.lineWidth = 2 * trait; ctx.stroke(chemin); }
    ctx.clip(chemin);
    const [l, h] = [ctx.canvas.width * 2, ctx.canvas.height * 2];
    ctx.fillStyle = clair;
    ctx.fillRect(-l, -h, 2 * l, 2 * h);
    const pose = (dx, dy, teinte) => { ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = teinte; ctx.fill(chemin); ctx.restore(); };
    pose(0.6 * eclat, eclat, moyen);
    if (ombre) {
        const dehors = new Path2D();
        dehors.rect(-l, -h, 2 * l, 2 * h);
        dehors.addPath(chemin, new DOMMatrix([1, 0, 0, 1, -0.6 * ombre, -ombre]));
        ctx.fillStyle = sombre;
        ctx.fill(dehors, 'evenodd');
    }
    ctx.restore();
}

// Un tube le long de ces points, plus large ou plus fin en chacun : un tronc, une branche, un bras de cactus.
export function tube(ctx, points, larges, { encre, sombre, moyen, clair }, { trait = 2, bouts = true } = {}) {
    const large = typeof larges === 'function' ? larges : () => larges;
    const n = 14;
    const fins = []; // la même courbe, en petits pas : [x, y, demi-largeur, normale]
    for (let k = 0; k < points.length - 1; k++) for (let i = 0; i < n + (k === points.length - 2 ? 1 : 0); i++) {
        const u = i / n;
        const [p0, p1, p2, p3] = [points[Math.max(0, k - 1)], points[k], points[k + 1], points[Math.min(points.length - 1, k + 2)]];
        fins.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u * u + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * u ** 3)));
    }
    const cotes = fins.map(([x, y], k) => {
        const [a, b] = [fins[Math.max(0, k - 1)], fins[Math.min(fins.length - 1, k + 1)]];
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return { x, y, r: large(k / (fins.length - 1)) / 2, nx: -(b[1] - a[1]) / long, ny: (b[0] - a[0]) / long };
    });
    const bande = (de, a, plus = 0) => polygone([...cotes.map(({ x, y, r, nx, ny }) => [x + nx * (r * de - plus), y + ny * (r * de - plus)]), ...cotes.toReversed().map(({ x, y, r, nx, ny }) => [x + nx * (r * a + plus), y + ny * (r * a + plus)])]);
    const [premier, dernier] = [cotes[0], cotes.at(-1)];
    const rond = (plus) => { for (const { x, y, r } of bouts ? [premier, dernier] : []) { ctx.beginPath(); ctx.arc(x, y, r + plus, 0, TOUR); ctx.fill(); } };
    ctx.fillStyle = encre;
    ctx.fill(bande(-1, 1, trait));
    rond(trait);
    ctx.fillStyle = moyen;
    ctx.fill(bande(-1, 1));
    rond(0);
    // la lumière vient d'en haut à gauche : le côté clair est celui que sa normale regarde
    const versLaLumiere = cotes.reduce((s, { nx, ny }) => s - nx - ny, 0) > 0 ? 1 : -1;
    ctx.fillStyle = clair;
    ctx.fill(bande(0.35 * versLaLumiere, 0.8 * versLaLumiere));
    ctx.fillStyle = sombre;
    ctx.fill(bande(-1 * versLaLumiere, -0.3 * versLaLumiere));
    return cotes;
}

// Un brin pointu, courbé, de (x, y) vers `angle`, long de `long` px.
export function brin(x, y, angle, long, large, courbe = 0) {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const en = (u, v) => [x + c * u * long - s * v, y + s * u * long + c * v];
    const chemin = new Path2D();
    chemin.moveTo(...en(0, -large * 0.35));
    chemin.quadraticCurveTo(...en(0.45, -large * 0.75 + courbe * long * 0.5), ...en(1, courbe * long));
    chemin.quadraticCurveTo(...en(0.5, large * 0.75 + courbe * long * 0.5), ...en(0, large * 0.35));
    chemin.closePath();
    return chemin;
}
// Une touffe, comme celles du sol du jeu : des brins en éventail, les plus longs au milieu.
export function touffe(ctx, de, x, y, taille, teinte, { brins = 9, ouvre = 1.25, plat = 0.75 } = {}) {
    ctx.fillStyle = teinte;
    for (let k = 0; k < brins; k++) {
        const u = (k / (brins - 1)) * 2 - 1;
        const angle = -Math.PI / 2 + u * ouvre + de(-0.12, 0.12);
        const long = taille * (1 - 0.35 * u * u) * de(0.75, 1.1) * (1 - (1 - plat) * Math.abs(Math.sin(angle)));
        ctx.fill(brin(x + u * taille * 0.45, y + de(-1, 1), angle, long, taille * 0.24, u * 0.22));
    }
}

// Un tampon : { image, ax, ay }, une image et son point au sol dedans ; dessiner(ctx) dessine autour de ce point, en (0, 0).
export function tampon(large, haut, versX, versY, teintes, dessiner) {
    const image = toile(large, haut);
    const [ax, ay] = [Math.round(versX), Math.round(versY)]; // en pixels entiers : posé entre deux pixels, il redeviendrait flou
    const ctx = pinceauDe(image);
    ctx.translate(ax, ay);
    dessiner(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return { image: enAplats(image, teintes), ax, ay };
}
export const poserTampon = (ctx, { image, ax, ay }, x, y) => ctx.drawImage(image, Math.round(x) - ax, Math.round(y) - ay);

// --- ce qui bouge ---
// Une pastille pleine, sans bord flou, ligne par ligne.
export function pastille(ctx, x, y, rx, ry, teinte) {
    ctx.fillStyle = teinte;
    const [cx, cy] = [Math.round(x), Math.round(y)];
    for (let j = -Math.floor(ry); j <= ry; j++) { const l = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.3)) ** 2)) + 0.3); ctx.fillRect(cx - l, cy + j, 2 * l + 1, 1); }
}
// Un tampon que le vent balance : `combien` images, de gauche à droite, chaque ligne décalée d'autant plus qu'elle est haute ; force : px, au sommet.
export function balancements({ image, ax, ay, ombre }, force, combien = 5) {
    return Array.from({ length: combien }, (_, k) => {
        const penche = ((k / (combien - 1)) * 2 - 1) * force;
        const vue = toile(image.width + 2 * Math.ceil(force), image.height);
        const ctx = pinceauDe(vue);
        for (let y = 0; y < image.height; y++) ctx.drawImage(image, 0, y, image.width, 1, Math.ceil(force) + Math.round(penche * Math.max(0, (ay - y) / ay) ** 1.6), y, image.width, 1);
        return { image: vue, ax: ax + Math.ceil(force), ay, ombre };
    });
}
// Assombrit ou teinte ce qui est sous un masque : changer([r, v, b]) rend la nouvelle couleur ; chacune ne se calcule qu'une fois.
export function changerSous(canvas, masque, changer) {
    const ctx = pinceauDe(canvas);
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = image;
    const faites = new Map();
    for (let o = 0, k = 0; o < masque.length; o++, k += 4) {
        const n = masque[o];
        if (!n || !data[k + 3]) continue;
        const cle = (n << 24) + (data[k] << 16) + (data[k + 1] << 8) + data[k + 2];
        if (!faites.has(cle)) faites.set(cle, changer([data[k], data[k + 1], data[k + 2]], n).map((v) => Math.round(borner(v, 0, 255))));
        [data[k], data[k + 1], data[k + 2]] = faites.get(cle);
    }
    ctx.putImageData(image, 0, 0);
}
export const OMBRE = ([r, v, b]) => [r * 0.68, v * 0.68, b * 0.76];
