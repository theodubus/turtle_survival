// Ce que les tests de l'eau ont en commun (tests/eau*.test.js) : relever les fautes d'une longue suite de contrôles, mesurer une étendue d'eau, et plonger une image d'une animation.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { poseA } from '../animations.js';
import { lirePng } from '../outils/planches.js';
import { plonger } from '../sources/apercus/eau/eau.js';
import { NAGEURS } from '../sources/apercus/eau/scenes.js';
import { RACINE } from './personnage.js';

export const PAS = 80; // ms : entre deux images de l'eau
export const LENT = { timeout: 60_000 }; // une rivière entière se crée et se juge en deux ou trois secondes, bien plus sur une machine chargée

// dire(vrai, faute) : la faute est relevée si ce n'est pas vrai ; un test les montre toutes d'un coup
export function relever() {
    const fautes = [];
    return { fautes, dire: (vrai, faute) => { if (!vrai) fautes.push(faute); } };
}

export const differents = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);

// une image d'une animation, telle qu'elle est, puis plongée de `ligne` px
export const images = Object.fromEntries(['bowser', 'mario'].map((qui) => {
    const dossier = join(RACINE, 'assets', qui);
    return [qui, { table: JSON.parse(readFileSync(join(dossier, 'animations.json'), 'utf8')), feuille: lirePng(readFileSync(join(dossier, 'images.png'))) }];
}));
export function plongee(qui, animation, d, t, ligne) {
    const { table, feuille } = images[qui];
    const p = poseA(table, animation, d, t);
    const image = { largeur: p.largeur, hauteur: p.hauteur, pixels: new Uint8ClampedArray(p.largeur * p.hauteur * 4) };
    for (let j = 0; j < p.hauteur; j++) for (let i = 0; i < p.largeur; i++) {
        const o = ((p.sy + j) * feuille.largeur + p.sx + (p.retourne ? p.largeur - 1 - i : i)) * 4;
        image.pixels.set(feuille.pixels.subarray(o, o + 4), (j * p.largeur + i) * 4);
    }
    const mouille = plonger(image, { x: p.x, y: p.y, ligne, large: NAGEURS[qui].large, temps: t }).pixels;
    // les pixels que `lesquels(r, v, b, x, y)` retient, (x, y) comptés depuis le point au sol, et combien l'eau en change
    return (lesquels) => {
        const retenus = [];
        for (let j = 0; j < p.hauteur; j++) for (let i = 0; i < p.largeur; i++) {
            const o = (j * p.largeur + i) * 4;
            const [r, v, b, a] = image.pixels.subarray(o, o + 4);
            if (a && lesquels(r, v, b, p.x + i, p.y + j)) retenus.push(o);
        }
        return [retenus.length, retenus.filter((o) => [0, 1, 2, 3].some((k) => mouille[o + k] !== image.pixels[o + k])).length];
    };
}

export const taches = (dedans, largeur, hauteur, petit = 30) => { // combien de morceaux, d'un pixel à ses quatre voisins, de plus de `petit` px
    const vu = new Uint8Array(largeur * hauteur);
    let n = 0;
    for (let o = 0; o < vu.length; o++) {
        if (vu[o] || !dedans(o)) continue;
        const pile = [o];
        let taille = 0;
        vu[o] = 1;
        while (pile.length) {
            const p = pile.pop();
            taille++;
            for (const q of [p % largeur ? p - 1 : -1, (p + 1) % largeur ? p + 1 : -1, p - largeur, p + largeur]) if (q >= 0 && q < vu.length && !vu[q] && dedans(q)) { vu[q] = 1; pile.push(q); }
        }
        if (taille > petit) n++;
    }
    return n;
};

// les îles d'une étendue d'eau, sable compris : ce que l'eau entoure, chacune son milieu et ses pixels de sable
export function ilesDe({ profondeur, sable, largeur, hauteur }) {
    const vu = new Uint8Array(profondeur.length);
    const iles = [];
    for (let o = 0; o < vu.length; o++) {
        if (vu[o] || profondeur[o]) continue;
        const points = [o];
        const ile = { sable: 0, x: 0, y: 0 };
        let auBord = false;
        vu[o] = 1;
        for (let k = 0; k < points.length; k++) { // il s'allonge tant qu'il a des voisins
            const p = points[k];
            const [x, y] = [p % largeur, Math.floor(p / largeur)];
            auBord ||= !x || !y || x === largeur - 1 || y === hauteur - 1;
            ile.sable += sable[p];
            ile.x += x;
            ile.y += y;
            for (const q of [x ? p - 1 : -1, x < largeur - 1 ? p + 1 : -1, p - largeur, p + largeur]) if (q >= 0 && q < vu.length && !vu[q] && !profondeur[q]) { vu[q] = 1; points.push(q); }
        }
        if (!auBord) iles.push({ sable: ile.sable, x: ile.x / points.length, y: ile.y / points.length });
    }
    return iles;
}

// l'eau profonde se voit partout où elle est : chacun de ses morceaux atteint le premier palier sombre, et le large est plus sombre que l'eau où l'on a pied
export function profondVisible(dire, qui, { fonds, profondeur, largeur }, vue) {
    const vu = new Uint8Array(fonds.length);
    for (let o = 0; o < fonds.length; o++) {
        if (vu[o] || fonds[o] <= 0) continue;
        const [pile, taille] = [[o], [0, 0]]; // ses points, son plus grand fond
        vu[o] = 1;
        while (pile.length) {
            const p = pile.pop();
            taille[0]++;
            taille[1] = Math.max(taille[1], fonds[p]);
            for (const q of [p % largeur ? p - 1 : -1, (p + 1) % largeur ? p + 1 : -1, p - largeur, p + largeur]) if (q >= 0 && q < fonds.length && !vu[q] && fonds[q] > 0) { vu[q] = 1; pile.push(q); }
        }
        dire(taille[1] >= 7, `${qui} : une poche profonde ne se voit pas, ${taille[0]} points, ${taille[1].toFixed(1)} px de fond`);
    }
    if (!vue) return;
    const clair = (lesquels) => { let [n, s] = [0, 0]; for (let o = 0; o < fonds.length; o++) if (profondeur[o] >= 16 && lesquels(fonds[o])) { n++; s += vue[4 * o] + vue[4 * o + 1] + vue[4 * o + 2]; } return s / n; };
    const ecart = clair((f) => f < -4) - clair((f) => f > 15);
    dire(ecart > 80, `${qui} : l'eau profonde n'est plus sombre que de ${ecart.toFixed(0)}`);
}

// la part d'une étendue d'eau qui est profonde
export const partProfonde = (eau) => eau.fonds.reduce((n, f) => n + (f > 0 ? 1 : 0), 0) / eau.profondeur.reduce((n, p) => n + (p ? 1 : 0), 0);

// une rivière coupée en travers au point i de son cours : [de, à, combien], les bords de l'eau (rive) et du profond, comptés en px depuis le milieu, à droite du courant en plus, et son plus grand fond
export function coupeDe(eau, { cours, demi }) {
    return (i) => {
        const loin = Math.ceil(1.3 * (typeof demi === 'number' ? demi : Math.max(demi[0][i], demi[1][i])));
        const [[ax, ay], [bx, by], [x, y]] = [cours[i - 1], cours[i + 1], cours[i]];
        const [sx, sy] = [(bx - ax) / Math.hypot(bx - ax, by - ay), (by - ay) / Math.hypot(bx - ax, by - ay)];
        const points = Array.from({ length: 2 * loin + 1 }, (_, k) => k - loin).map((k) => [k, x - sy * k, y + sx * k]);
        const bords = (dedans) => { const la = points.filter(([, px, py]) => dedans(px, py)).map(([k]) => k); return la.length ? [la[0], la.at(-1), la.length] : null; };
        const plusFond = Math.max(...points.map(([, px, py]) => (eau.dansLEau(px, py) ? eau.fonds[Math.round(py) * eau.largeur + Math.round(px)] : -99)));
        return { rive: bords(eau.dansLEau), profond: bords(eau.enProfond), plusFond };
    };
}
