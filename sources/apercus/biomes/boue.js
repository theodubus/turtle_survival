// La vase qui se voit (T-0135) : ce qu'y laisse, instant après instant, qui la traverse. Quatre effets, seuls ou ensemble : un sillon qui se referme, des éclaboussures à chaque pas, des bulles, et la boue qui reste sur les jambes.
// Tout se lit dans le chemin déjà fait, une position toutes les 80 ms, sans rien garder d'une image à l'autre.
import { dessinerAnimation } from '../../../animations.js';
import { hasard } from '../../../flammes.js';
import { TOUR, bruit, pastille, pinceauDe, toile } from './dessin.js';
import { largeurDe } from './regles.js';

const PAS = 80; // ms entre deux positions
const TONS = { encre: '#33260f', creux: '#4f3e1e', sombre: '#5f4b26', vase: '#7a6236', clair: '#9a8252', vif: '#b59d68' };
const SILLON = 3600; // ms : le temps que la vase met à se refermer
const FOULEE = 320;  // ms : un pas ; en boule, elle en jette deux fois plus souvent
const VOL = 620;     // ms : celui d'une motte, en l'air
const TACHE = 900;   // ms : celui de sa tache, une fois tombée
const SALE = 5200;   // ms : la boue sèche et tombe, une fois sorti
const BULLE = 1050;  // ms

// Le masque de la vase, dans une case : ce qui se dessine à plat n'en sort pas.
export function masqueDe(l, h, dans) {
    const canvas = toile(l, h);
    const ctx = pinceauDe(canvas);
    const image = ctx.createImageData(l, h);
    for (let y = 0, o = 3; y < h; y++) for (let x = 0; x < l; x++, o += 4) if (dans(x, y)) image.data[o] = 255;
    ctx.putImageData(image, 0, 0);
    return canvas;
}
const ici = (images, i, k) => { const g = images[i]?.gens[k]; return g && g.vu && g.mort === undefined ? g : undefined; };
const bouge = (g) => g.sol === 'vase' && !g.arrete;

// Le sillon : deux bourrelets clairs, un creux sombre entre eux, qui se referme peu à peu. (n : l'image où l'on est.)
export function sillon(ctx, images, n, masque) {
    const calque = toile(masque.width, masque.height);
    const p = pinceauDe(calque);
    const de = Math.max(0, n - SILLON / PAS);
    const traces = images[n].gens.flatMap((_, k) => Array.from({ length: n - de + 1 }, (_v, j) => ici(images, de + j, k)).map((g, j) => (g?.sol === 'vase' ? { x: g.x, y: g.y, u: ((n - de - j) * PAS) / SILLON, l: 0.78 * largeurDe(g.forme) } : null)).filter(Boolean));
    for (const [plus, teinte, part] of [[4, TONS.clair, 1], [2, TONS.sombre, 0.95], [-1, TONS.creux, 0.7]]) for (const { x, y, u, l } of traces) {
        const large = l * (1 - u ** 1.5);
        if (u >= part || large + plus < 2) continue;
        pastille(p, x, y + (plus > 2 ? 1 : 0), large + plus, 0.42 * large + 0.6 * plus, teinte);
    }
    p.globalCompositeOperation = 'destination-in';
    p.drawImage(masque, 0, 0);
    ctx.drawImage(calque, 0, 0);
}

// Les éclaboussures : à chaque pas, des mottes partent de côté, retombent, et leur tache s'efface ; en boule, elles partent derrière elle, plus haut. Rend { taches(ctx), mottes }, mottes : ce qui se dresse, { y, dessiner() }.
export function eclaboussures(ctx, images, n) {
    const taches = [];
    const mottes = [];
    images[n].gens.forEach((_, k) => {
        for (let i = Math.max(0, n - Math.ceil((VOL + TACHE) / PAS)); i <= n; i++) {
            const g = ici(images, i, k);
            if (!g || !bouge(g)) continue;
            const boule = g.forme === 'boule';
            const petit = g.forme === 'mario';
            if (i % ((boule ? FOULEE / 4 : FOULEE) / PAS)) continue;
            const age = (n - i) * PAS;
            const combien = boule ? 4 : petit ? 4 : 6;
            const avant = Math.hypot(g.vx, g.vy) || 1;
            for (let m = 0; m < combien; m++) {
                const [a, b, c, d] = [0, 1, 2, 3].map((q) => hasard(700 + 31 * k + i, 4 * m + q));
                const cote = m % 2 ? 1 : -1;
                const large = largeurDe(g.forme);
                // de quel côté : de part et d'autre de lui, ou derrière la boule
                const [vx, vy] = boule ? [-(g.vx / avant) * (50 + 80 * a) + 40 * (b - 0.5), -(g.vy / avant) * 30 + 26 * (b - 0.5)] : [cote * (22 + 44 * a) * (petit ? 0.7 : 1), 24 * (b - 0.35)];
                const monte = (boule ? 150 : petit ? 82 : 118) * (0.7 + 0.5 * c);
                const s = age / 1000;
                const taille = (petit ? 1.7 : 2.6) + (petit ? 1.2 : 2) * d;
                const [x0, y0] = [g.x + cote * 0.7 * large * (boule ? 0.3 : 1), g.y + 2];
                const retombe = (2 * monte) / 430;
                if (s < retombe) {
                    const [x, y, z] = [x0 + vx * s, y0 + vy * s, monte * s - 215 * s * s];
                    mottes.push({ y: y + 1, dessiner: () => { pastille(ctx, x, y - z, taille + 1, taille + 1, TONS.encre); pastille(ctx, x, y - z, taille, taille, TONS.vase); pastille(ctx, x - 0.4 * taille, y - z - 0.4 * taille, 0.4 * taille, 0.4 * taille, TONS.vif); } });
                } else if (s < retombe + TACHE / 1000) {
                    const u = (s - retombe) / (TACHE / 1000);
                    taches.push([x0 + vx * retombe, y0 + vy * retombe, taille * (1.5 + 0.8 * Math.min(1, 4 * u)) * (1 - 0.8 * u * u), taille * 0.75 * (1 - 0.7 * u * u)]);
                }
            }
            // l'anneau épais que le pied soulève
            if (age < 560 && !boule) taches.push([g.x, g.y + 1, largeurDe(g.forme) + 3 + age / 38, 7 + age / 90, true, age / 560]);
        }
    });
    return { mottes, taches: () => { for (const [x, y, rx, ry, anneau, u] of taches) if (anneau) rond(ctx, x, y, rx, ry, u); else { pastille(ctx, x, y + 1, rx, ry, TONS.clair); pastille(ctx, x, y, rx, ry, TONS.sombre); } } };
}
// Un anneau à plat, épais, qui s'amincit : clair au-dessus, sombre au-dessous.
function rond(ctx, x, y, rx, ry, u) {
    const gros = Math.max(1, Math.round(3 * (1 - u)));
    for (let k = 0; k < 64; k++) {
        const a = (k / 64) * TOUR;
        ctx.fillStyle = Math.sin(a) < 0 ? TONS.sombre : TONS.clair;
        ctx.fillRect(Math.round(x + rx * Math.cos(a)) - 1, Math.round(y + ry * Math.sin(a)), 3, gros);
    }
}
// Les bulles : elles montent là où il vient de passer, gonflent et crèvent.
export function bulles(ctx, images, n, masque) {
    const la = pinceauDe(masque);
    images[n].gens.forEach((_, k) => {
        for (let i = Math.max(0, n - Math.ceil((BULLE + 1200) / PAS)); i <= n; i++) {
            const g = ici(images, i, k);
            if (!g || g.sol !== 'vase' || i % (g.forme === 'mario' ? 4 : 2)) continue;
            const [a, b, c, d] = [0, 1, 2, 3].map((q) => hasard(900 + 17 * k, 4 * i + q));
            const age = (n - i) * PAS - 160 - 1000 * a; // elle naît un peu après son passage
            if (age < 0 || age >= BULLE) continue;
            const [x, y] = [Math.round(g.x + 40 * (b - 0.5)), Math.round(g.y + 16 * (c - 0.4))];
            if (!la.getImageData(x, y, 1, 1).data[3]) continue;
            const r = (g.forme === 'mario' ? 2.4 : 3.4) + 3.4 * d;
            const u = age / (BULLE - 200);
            if (u >= 1) { for (let q = 0; q < 6; q++) { const t = (q / 6) * TOUR; pastille(ctx, x + (r + 3) * Math.cos(t), y - 2 + 0.6 * (r + 3) * Math.sin(t) - 2, 1, 1, TONS.vif); } continue; }
            const s = r * Math.min(1, 0.3 + 0.9 * u);
            pastille(ctx, x, y, s + 2, 0.5 * s + 1, TONS.creux);
            pastille(ctx, x, y - 0.5 * s, s + 1, 0.85 * s + 1, TONS.encre);
            pastille(ctx, x, y - 0.5 * s, s, 0.85 * s, TONS.clair);
            pastille(ctx, x - 0.35 * s, y - 0.8 * s, Math.max(0.6, 0.3 * s), Math.max(0.6, 0.3 * s), '#dccb9c');
        }
    });
}

// La boue sur lui. De combien il est sale, de 0 à 1, à cette image : tout à fait dans la vase, puis elle sèche et tombe.
export function saleDe(images, n, k) {
    for (let i = n; i >= 0 && (n - i) * PAS < SALE; i--) { const g = ici(images, i, k); if (!g) return 0; if (g.sol === 'vase') return 1 - ((n - i) * PAS) / SALE; }
    return 0;
}
const franges = bruit(37, 7);
const sales = new Map(); // un tampon par pose et par degré de saleté : les mêmes reviennent
// Sa pose, les jambes couvertes de boue sur `part` de la hauteur qu'elle avait prise : { image, ax, ay }.
export function salir(qui, nom, serie, temps, part, forme) {
    const cle = `${forme}|${nom}|${serie}|${Math.floor(((temps % 100000) + 100000) / 40)}|${Math.round(part * 12)}`;
    if (sales.has(cle)) return sales.get(cle);
    const canvas = toile(180, 180);
    const p = pinceauDe(canvas);
    const [ax, ay] = [90, 140];
    dessinerAnimation(p, qui, nom, { serie, temps, x: ax, y: ay });
    const image = p.getImageData(0, 0, 180, 180);
    const { data } = image;
    const haut = (forme === 'mario' ? 15 : forme === 'boule' ? 60 : 27) * (0.25 + 0.75 * part);
    for (let y = 0; y < 180; y++) for (let x = 0; x < 180; x++) {
        const o = 4 * (y * 180 + x);
        if (!data[o + 3]) continue;
        const f = franges(x, y);
        const couvre = forme === 'boule' ? f + 0.9 * part > 0.42 : ay - y < haut + 7 * franges(x, 40) && f < 1.6 * part;
        if (!couvre) continue;
        const jour = 0.3 * data[o] + 0.59 * data[o + 1] + 0.11 * data[o + 2];
        const t = jour < 50 ? TONS.encre : jour < 110 ? TONS.sombre : jour < 185 ? TONS.vase : TONS.clair;
        for (let c = 0; c < 3; c++) data[o + c] = parseInt(t.slice(1 + 2 * c, 3 + 2 * c), 16);
    }
    p.putImageData(image, 0, 0);
    const vue = { image: canvas, ax, ay };
    sales.set(cle, vue);
    return vue;
}
// Les pas boueux qu'il laisse sur l'herbe, une fois sorti, de moins en moins marqués.
export function pasBoueux(ctx, images, n, masque) {
    const la = pinceauDe(masque);
    images[n].gens.forEach((_, k) => {
        for (let i = 0; i <= n; i++) {
            const g = ici(images, i, k);
            if (!g || g.sol === 'vase' || g.arrete || i % (g.forme === 'boule' ? 1 : FOULEE / PAS)) continue;
            const part = saleDe(images, i, k);
            const age = (n - i) * PAS;
            if (!part || age > 4200) continue;
            const petit = g.forme === 'mario';
            const u = Math.min(1, (4200 - age) / 900) * (0.45 + 0.55 * part);
            const avant = Math.hypot(g.vx, g.vy) || 1;
            const cote = g.forme === 'boule' ? 0 : ((i / (FOULEE / PAS)) % 2 ? 1 : -1) * (petit ? 5 : 10);
            const [x, y] = [g.x - (g.vy / avant) * cote, g.y + (g.vx / avant) * cote * 0.6 - 2];
            if (x < 0 || y < 0 || x >= masque.width || y >= masque.height || la.getImageData(Math.round(x), Math.round(y), 1, 1).data[3]) continue;
            pastille(ctx, x, y, (petit ? 3.4 : 6) * u, (petit ? 2 : 3.4) * u, TONS.vase);
            if (part > 0.4) pastille(ctx, x, y, (petit ? 2 : 4) * u, (petit ? 1 : 2) * u, TONS.sombre);
        }
    });
}
