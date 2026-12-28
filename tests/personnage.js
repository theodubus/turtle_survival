// Un personnage en feuille (ADR-0009), rejoué par son nom et comparé à l'aperçu
// que l'humain a validé : ce qu'ont en commun tests/bowser.test.js,
// tests/dark-bowser.test.js et tests/mario.test.js.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { poseA, serieDe } from '../animations.js';
import { lirePng } from '../outils/planches.js';

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');

// La table et la feuille versées dans assets/, et chaque série, [animation, série].
export function ouvrir(nom) {
    const dossier = join(RACINE, 'assets', nom);
    const table = JSON.parse(readFileSync(join(dossier, 'animations.json'), 'utf8'));
    const feuille = lirePng(readFileSync(join(dossier, 'images.png')));
    return { dossier, table, feuille, series: Object.entries(table.animations).flatMap(([a, { series }]) => Object.keys(series).map((serie) => [a, serie])) };
}

// Les pixels que montre une série à un instant, en [x, y, couleur], depuis le sol.
export function pixelsA({ table, feuille }, nom, serie, temps) {
    const p = poseA(table, nom, serie, temps);
    const pixels = [];
    for (let y = 0; y < p.hauteur; y++) {
        for (let x = 0; x < p.largeur; x++) {
            const o = ((p.sy + y) * feuille.largeur + p.sx + (p.retourne ? p.largeur - 1 - x : x)) * 4;
            if (feuille.pixels[o + 3]) pixels.push([p.x + x, p.y + y, (feuille.pixels[o] << 16) | (feuille.pixels[o + 1] << 8) | feuille.pixels[o + 2]]);
        }
    }
    return pixels;
}

// Ce que joue une série : à chaque changement, l'instant, et les pixels de l'image posée.
export function jouer(personnage, nom, serie) {
    let temps = 0;
    return serieDe(personnage.table, nom, serie).poses.map(([, , , ms]) => {
        const debut = temps;
        temps += ms;
        return { debut, fin: temps, pixels: pixelsA(personnage, nom, serie, debut) };
    });
}

// L'écart entre une série jouée et une case d'un aperçu : la part des pixels, au pire sur une image, qui ne sont pas à leur
// place, et l'écart moyen des couleurs. L'aperçu a sa place à lui, la même pour toutes ses images ; sa palette ternit un peu.
export function comparer(jouee, cas, boucle) {
    const duree = jouee.at(-1).fin;
    const pleins = (im) => im.pixels.reduce((t, p) => t + (p >= 0), 0);
    let [t, pire, couleur, n, decalage] = [0, 0, 0, 0, null];
    for (const im of cas) {
        const instant = boucle ? t % duree : Math.min(t, duree - 1);
        t += im.duree;
        const { pixels } = jouee.find((p) => instant < p.fin);
        if (!decalage) {
            const bord = (v) => v.reduce((m, [x, y]) => [Math.min(m[0], x), Math.min(m[1], y)], [Infinity, Infinity]);
            const [a, b] = [bord(pixels), bord([...im.pixels].flatMap((p, i) => (p >= 0 ? [[i % im.l, Math.floor(i / im.l)]] : [])))];
            decalage = [b[0] - a[0], b[1] - a[1]];
        }
        let communs = 0;
        for (const [x, y, c] of pixels) {
            const [u, v] = [x + decalage[0], y + decalage[1]];
            const p = u >= 0 && u < im.l && v >= 0 && v < im.h ? im.pixels[v * im.l + u] : -1;
            if (p < 0) continue;
            communs++;
            couleur += Math.abs((p >> 16) - (c >> 16)) + Math.abs(((p >> 8) & 255) - ((c >> 8) & 255)) + Math.abs((p & 255) - (c & 255));
            n++;
        }
        pire = Math.max(pire, 1 - communs / (pixels.length + pleins(im) - communs));
    }
    return { pire, couleur: couleur / Math.max(1, n) };
}
