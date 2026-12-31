// La vase, et ce qui s'en voit (T-0135) : des empreintes, qui ne bougent pas et se referment peu à peu ; la boue sur les jambes, là où il s'est enfoncé et pas plus haut ; et quelques pas boueux sur l'herbe, une fois sorti. Elle est épaisse : rien n'y éclabousse, rien n'y bout (D-0230).
// Tout se lit dans le chemin déjà fait, une position toutes les 80 ms, sans rien garder d'une image à l'autre.
import { dessinerAnimation } from '../../../animations.js';
import { bruit, lisse, pastille, pinceauDe, toile } from './dessin.js';
import { distanceA } from './eaux.js';
import { enfonceDe } from './regles.js';

const PAS = 80; // ms entre deux positions
const TONS = { encre: '#33260f', creux: '#574422', sombre: '#66502a', pale: '#715a31', vase: '#7a6236', clair: '#94794a' };
const FOULEE = 320;  // ms : un pas
const SALE = 5200;   // ms : la boue sèche et tombe, une fois sorti
const PIED = { bowser: [7, 4.2, 9], mario: [3.6, 2.2, 4] }; // px : la demi-largeur et la demi-hauteur d'une empreinte, et de combien elle est à côté de lui

// Le masque de la vase, dans une case : ce qui se dessine à plat n'en sort pas.
export function masqueDe(l, h, dans) {
    const canvas = toile(l, h);
    const ctx = pinceauDe(canvas);
    const image = ctx.createImageData(l, h);
    for (let y = 0, o = 3; y < h; y++) for (let x = 0; x < l; x++, o += 4) if (dans(x, y)) image.data[o] = 255;
    ctx.putImageData(image, 0, 0);
    return canvas;
}
// De combien on s'y enfonce, de 0, à son bord, à 1 : on y entre peu à peu, sans tomber d'un coup.
export function profondeurDe(l, h, dans) {
    const loin = distanceA(Uint8Array.from({ length: l * h }, (_, o) => (dans(o % l, Math.floor(o / l)) ? 0 : 1)), l, h);
    return (x, y) => { const [i, j] = [Math.round(x), Math.round(y)]; return i < 0 || j < 0 || i >= l || j >= h ? 1 : lisse(loin[j * l + i] / 26); };
}
const ici = (images, i, k) => { const g = images[i]?.gens[k]; return g && g.vu && g.mort === undefined ? g : undefined; };
// Où se pose son pied à cette image, le gauche puis le droit, ou rien s'il ne s'y pose pas.
function piedDe(g, i) {
    if (g.arrete || i % (FOULEE / PAS)) return undefined;
    const avant = Math.hypot(g.vx, g.vy) || 1;
    const cote = ((i / (FOULEE / PAS)) % 2 ? 1 : -1) * PIED[g.forme][2];
    return [g.x - (g.vy / avant) * cote, g.y + (g.vx / avant) * cote * 0.6 - 1];
}

// Les empreintes : un creux par pas, un bord clair dessous ; la boule laisse une ornière. Elles se referment en neuf secondes. (n : l'image où l'on est.)
const GARDE = 9000; // ms
export function empreintes(ctx, images, n, masque) {
    const calque = toile(masque.width, masque.height);
    const p = pinceauDe(calque);
    const ornieres = [];
    images[n].gens.forEach((_, k) => {
        for (let i = Math.max(0, Math.ceil(n - GARDE / PAS)); i <= n; i++) {
            const g = ici(images, i, k);
            if (g?.sol !== 'vase') continue;
            const u = ((n - i) * PAS) / GARDE; // de 0, fraîche, à 1, refermée
            if (g.forme === 'boule') { const avant = ici(images, i - 1, k); const pas = avant ? Math.max(1, Math.round(Math.hypot(g.x - avant.x, g.y - avant.y) / 2)) : 1; for (let n1 = 0; n1 < pas; n1++) ornieres.push([g.x + ((avant?.x ?? g.x) - g.x) * (n1 / pas), g.y + ((avant?.y ?? g.y) - g.y) * (n1 / pas), u]); continue; } // un point tous les 2 px : un sillon sans dents, quelle que soit sa direction
            const pied = piedDe(g, i);
            if (!pied) continue;
            const [rx, ry] = PIED[g.forme].map((v) => v * (1 - 0.45 * u * u));
            if (u < 0.75) pastille(p, pied[0], pied[1] + 1, rx + 1, ry, TONS.clair);
            pastille(p, ...pied, rx, ry, u > 0.7 ? TONS.pale : TONS.sombre);
            if (u < 0.45) pastille(p, pied[0], pied[1] - 1, rx - 2, ry - 1.4, TONS.creux);
        }
    });
    for (const [plus, teinte, jusqua] of [[1.4, TONS.clair, 0.6], [0, TONS.pale, 1], [0, TONS.sombre, 0.6]]) for (const [x, y, u] of ornieres) if (u < jusqua) pastille(p, x, y + (plus ? 1 : 0), 11 * (1 - 0.6 * u) + plus, 5 * (1 - 0.6 * u) + plus / 2, teinte);
    p.globalCompositeOperation = 'destination-in';
    p.drawImage(masque, 0, 0);
    ctx.drawImage(calque, 0, 0);
}

// La boue sur lui. De combien il est sale, de 0 à 1, à cette image : tout à fait dans la vase, puis elle sèche et tombe.
export function saleDe(images, n, k) {
    for (let i = n; i >= 0 && (n - i) * PAS < SALE; i--) { const g = ici(images, i, k); if (!g) return 0; if (g.sol === 'vase') return 1 - ((n - i) * PAS) / SALE; }
    return 0;
}
const franges = bruit(37, 7);
const sales = new Map(); // un tampon par pose et par degré de saleté : les mêmes reviennent
// Sa pose, couverte de boue jusqu'où il s'était enfoncé, et de moins en moins à mesure qu'elle tombe (`part`) : { image, ax, ay }. La boule, elle, reste propre : elle roule trop vite.
export function salir(qui, nom, serie, temps, part, forme) {
    const cle = `${forme}|${nom}|${serie}|${Math.floor(((temps % 100000) + 100000) / 40)}|${Math.round(part * 12)}`;
    if (sales.has(cle)) return sales.get(cle);
    const canvas = toile(180, 180);
    const p = pinceauDe(canvas);
    const [ax, ay] = [90, 140];
    dessinerAnimation(p, qui, nom, { serie, temps, x: ax, y: ay });
    const image = p.getImageData(0, 0, 180, 180);
    const { data } = image;
    const haut = enfonceDe(forme) * (0.45 + 0.55 * part);
    for (let y = ay - 20; y < 180; y++) for (let x = 0; x < 180; x++) {
        const o = 4 * (y * 180 + x);
        if (!data[o + 3] || ay - y > haut + 1.5 * franges(3 * x, 40) || franges(x, y) > 1.7 * part) continue;
        const jour = 0.3 * data[o] + 0.59 * data[o + 1] + 0.11 * data[o + 2];
        if (jour < 30) continue; // son trait noir reste
        const t = jour < 110 ? TONS.sombre : jour < 185 ? TONS.vase : TONS.clair;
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
            const age = (n - i) * PAS;
            if (!g || g.forme === 'boule' || g.sol === 'vase' || age > 4200) continue;
            const pied = piedDe(g, i);
            const part = pied && saleDe(images, i, k);
            if (!part) continue;
            const [x, y] = pied;
            const u = Math.min(1, (4200 - age) / 900) * (0.4 + 0.5 * part);
            if (x < 0 || y < 0 || x >= masque.width || y >= masque.height || la.getImageData(Math.round(x), Math.round(y), 1, 1).data[3]) continue;
            pastille(ctx, x, y, PIED[g.forme][0] * u, PIED[g.forme][1] * u, TONS.vase);
        }
    });
}
