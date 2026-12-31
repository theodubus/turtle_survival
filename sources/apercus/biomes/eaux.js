// L'eau de chaque biome. Sa surface, son écume et ses rives viennent d'eau.js, qui les calcule toujours dans les mêmes teintes : ici, on lui donne d'autres étendues que les siennes (une source, un lac où une rivière se jette,
// un marécage), puis on change ses teintes, une à une, pour la vase, l'oasis ou la forêt. La glace se calcule à part.
import { NOMS, TEINTES, eauA, plonger } from '../eau/eau.js';
import { borner, bruit, enAplats, enMemoire, hexa, pinceauDe, reste, rvb, toile } from './dessin.js';

export const TOUR_COMPLET = 6400; // ms : tout ce qui bouge dans une scène recommence au bout de ce temps, deux boucles de la surface de l'eau, un motif du courant
const PRES = 16; // px : comme dans eau.js, au-delà de cette distance la rive ne change plus rien à la surface
const BERGE = 6; // px : comme dans eau.js, la hauteur de terre que montre la rive du haut

// La distance de chaque pixel au plus proche de ceux que `plein` retient, en px (Felzenszwalb : les lignes, puis les colonnes, une parabole par point).
export function distanceA(plein, largeur, hauteur) {
    const carres = new Float64Array(plein.length);
    for (let o = 0; o < plein.length; o++) carres[o] = plein[o] ? 0 : 1e9;
    const plus = Math.max(largeur, hauteur);
    const [f, sommets, bornes] = [new Float64Array(plus), new Int32Array(plus), new Float64Array(plus + 1)];
    const passer = (n, debut, pas) => {
        for (let k = 0, o = debut; k < n; k++, o += pas) f[k] = carres[o];
        let k = 0;
        bornes[0] = -Infinity; bornes[1] = Infinity;
        for (let q = 1; q < n; q++) {
            let s;
            do { const p = sommets[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= bornes[k] && --k >= 0);
            sommets[++k] = q; bornes[k] = s; bornes[k + 1] = Infinity;
        }
        k = 0;
        for (let q = 0; q < n; q++) { while (bornes[k + 1] < q) k++; const e = q - sommets[k]; carres[debut + q * pas] = e * e + f[sommets[k]]; }
    };
    for (let y = 0; y < hauteur; y++) passer(largeur, y * largeur, 1);
    for (let x = 0; x < largeur; x++) passer(hauteur, x, largeur);
    const loin = new Float32Array(carres.length);
    for (let o = 0; o < loin.length; o++) loin[o] = Math.min(1e4, Math.sqrt(carres[o]));
    return loin;
}

// Une étendue d'eau de n'importe quelle forme, telle qu'eauA la dessine : creux(x, y) dit ce qui est plus bas que l'herbe ; sable(x, y), ce qui en est une plage ; fondEn(o, loin), de combien l'eau est profonde, px, moins que 0 là où l'on a pied ;
// coursEn, le courant, comme dans creerRiviere.
export function etendue({ largeur, hauteur, creux: dedans, sable: auSec = () => false, fondEn = () => -PRES, coursEn }) {
    const creux = Uint8Array.from({ length: largeur * hauteur }, (_, o) => (dedans(o % largeur, Math.floor(o / largeur)) ? 1 : 0));
    const terre = creux.map((plein, o) => { if (plein) for (let k = 1; k <= BERGE && o - k * largeur >= 0; k++) if (!creux[o - k * largeur]) return k; return 0; });
    const sable = creux.map((plein, o) => (plein && auSec(o % largeur, Math.floor(o / largeur)) ? 1 : 0));
    const mouille = creux.map((plein, o) => (plein && !terre[o] && !sable[o] ? 1 : 0));
    const loin = distanceA(mouille.map((m) => 1 - m), largeur, hauteur);
    const en = (tableau) => (x, y) => { const [i, j] = [Math.round(x), Math.round(y)]; return i >= 0 && j >= 0 && i < largeur && j < hauteur && tableau[j * largeur + i] > 0; };
    return {
        x0: 0, y0: 0, largeur, hauteur, creux, terre, sable, coursEn, loin, profondeur: loin.map((d) => Math.min(PRES, d)), loinDeLEau: distanceA(mouille, largeur, hauteur),
        fonds: loin.map((d, o) => (mouille[o] ? Math.min(fondEn(o, d), d - 8) : -PRES)), dansLEau: en(mouille), dansLeCreux: en(creux.map((plein, o) => plein && !sable[o])),
    };
}

// --- les teintes ---
const table = (changees) => new Map(NOMS.map((nom) => [enMemoire(TEINTES[nom]), enMemoire(changees[nom] ? rvb(changees[nom]) : TEINTES[nom])]));
// Dans un biome, l'eau reste calme : ses mailles à peine plus claires qu'elle, et le blanc pour le bord seulement.
export const COULEURS = {
    marais: { fond: '#43826a', plein: '#478870', bord: '#549678', ligne: '#56977a', pale: '#6aa884', blanc: '#a4cf9a', mi: '#3c7864', profond: '#366f5e', gouffre: '#326858', reflet: '#407c68', herbe: '#3d4a18', terre: '#6b5630', sombre: '#594626' },
    oasis: { fond: '#3bbdd0', plein: '#43c4d6', bord: '#62d0de', ligne: '#62d0de', pale: '#8ce0e8', blanc: '#eafcfa', mi: '#30afc6', profond: '#28a2bc', gouffre: '#249ab4', reflet: '#34b0c6', herbe: '#4d7414', terre: '#c08a4a', sombre: '#9a6a34' },
    foret: { fond: '#2a6688', plein: '#2f6e90', bord: '#3b7f9e', ligne: '#3b7f9e', pale: '#5497b0', blanc: '#9cd4d8', mi: '#265d7e', profond: '#225474', gouffre: '#1f4d6c', reflet: '#2b6484', herbe: '#123632', terre: '#43383e', sombre: '#332a32' },
    // des variantes, pour le même biome sous un autre jour
    mangrove: { fond: '#6fb59a', plein: '#78bda2', bord: '#86c7ab', ligne: '#82c4a8', pale: '#94d0b6', blanc: '#d6f0dc', mi: '#62a78e', profond: '#579a84', gouffre: '#50917c', reflet: '#68ac93', herbe: '#4a5e1c', terre: '#7a5c34', sombre: '#634a2a' },
    rousse: { fond: '#4a7f98', plein: '#5088a0', bord: '#66a0b2', ligne: '#66a0b2', pale: '#8abcc4', blanc: '#dceee6', mi: '#42748e', profond: '#3a6982', gouffre: '#356178', reflet: '#467a94', herbe: '#6a4218', terre: '#6e4c30', sombre: '#583c28' },
    fee: { fond: '#3f86a8', plein: '#478fb0', bord: '#62a8c2', ligne: '#62a8c2', pale: '#8cc8d6', blanc: '#dff6f2', mi: '#397b9e', profond: '#326f92', gouffre: '#2d678a', reflet: '#3c82a4', herbe: '#2c5a48', terre: '#4c4a4c', sombre: '#3c3a40' },
};
COULEURS.entre = Object.fromEntries(Object.keys(COULEURS.marais).map((nom) => [nom, hexa(rvb(COULEURS.marais[nom]).map((v, k) => (v + rvb(COULEURS.mangrove[nom])[k]) / 2))])); // entre les deux marécages
COULEURS.trouble = Object.fromEntries(NOMS.map((nom) => [nom, hexa(TEINTES[nom].map((v, k) => (v + rvb(COULEURS.marais[nom] ?? hexa(TEINTES[nom]))[k]) / 2))])); // là où une rivière entre dans un marécage
const TABLES = new Map(Object.entries(COULEURS).map(([nom, changees]) => [nom, table(changees)]));

export function enImage({ largeur, hauteur, pixels }) {
    const calque = toile(largeur, hauteur);
    calque.getContext('2d').putImageData(new ImageData(pixels, largeur, hauteur), 0, 0);
    return calque;
}
// Une étendue à un instant, dans les teintes d'un biome ; repeindre(o, couleur, temps), s'il est dit, a le dernier mot sur un pixel, en mémoire (0 : rien).
export function eauDe(eau, temps, couleurs, repeindre) {
    const vue = eauA(eau, reste(temps, TOUR_COMPLET));
    const memoire = new Uint32Array(vue.pixels.buffer);
    const teintes = TABLES.get(couleurs);
    if (teintes) for (let o = 0; o < memoire.length; o++) if (memoire[o]) memoire[o] = teintes.get(memoire[o]);
    if (repeindre) for (let o = 0; o < memoire.length; o++) if (memoire[o]) memoire[o] = repeindre(o, memoire[o], temps);
    return vue;
}

// La même étendue, en plusieurs teintes à la fois : tons[o], le rang de la teinte de ce pixel dans `noms`.
export function eauEnTons(eau, temps, noms, tons) {
    const vue = eauA(eau, reste(temps, TOUR_COMPLET));
    const memoire = new Uint32Array(vue.pixels.buffer);
    const tables = noms.map((nom) => TABLES.get(nom));
    for (let o = 0; o < memoire.length; o++) if (memoire[o]) memoire[o] = tables[tons[o]].get(memoire[o]);
    return vue;
}
// Deux eaux de même forme, l'une qui coule et l'autre immobile, ou de deux couleurs : la seconde où part(o) dépasse le grain de hasard de l'endroit, si bien que l'une finit en langues dans l'autre.
export function eauMelee(premiere, seconde, choix) {
    const [a, b] = [premiere, seconde].map(({ pixels }) => new Uint32Array(pixels.buffer));
    for (let o = 0; o < a.length; o++) if (choix[o]) a[o] = b[o];
    return premiere;
}
export const choisir = (largeur, hauteur, graine, part, grains = [70, 22]) => {
    const [gros, moyen, fin] = [...grains, 9].map((maille, n) => bruit(graine + n, maille));
    return Uint8Array.from({ length: largeur * hauteur }, (_, o) => { const [x, y] = [o % largeur, Math.floor(o / largeur)]; return part(x, y) + 0.34 * gros(x, y) + 0.2 * moyen(x, y) + 0.09 * fin(x, y) > 0.5 ? 1 : 0; });
};

// Une image plongée dans l'eau (plonger, d'eau.js), qu'on voit à travers une autre couleur que le bleu.
export function tremper(vue, ou, couleurs) {
    const plongee = plonger(vue, ou);
    if (!couleurs) return plongee;
    const ecart = rvb(COULEURS[couleurs].mi).map((v, k) => 0.62 * (v - TEINTES.sous[k]));
    const blanc = rvb(COULEURS[couleurs].blanc);
    const { pixels } = plongee;
    for (let o = 0; o < pixels.length; o += 4) {
        const y = Math.floor(o / 4 / vue.largeur) + ou.y;
        const x = ((o / 4) % vue.largeur) + ou.x;
        const sous = y + ou.ligne - 0.26 * ou.large * Math.sqrt(Math.max(0, 1 - (x / ou.large) ** 2));
        if (sous < 0 || !pixels[o + 3]) continue;
        const ligne = sous < 1;
        for (let k = 0; k < 3; k++) pixels[o + k] = ligne ? blanc[k] : borner(pixels[o + k] + ecart[k], 0, 255);
    }
    return plongee;
}

// --- la glace ---
const GLACE = { creuse: rvb('#9fcdee'), sombre: rvb('#aed7f3'), moyen: rvb('#b9def6'), clair: rvb('#c6e6f9'), reflet: rvb('#dbf2fd'), bord: rvb('#8dbbe2') };
// Un lac gelé : dedans(o) ; de grands reflets de biais, un liseré plus sombre sous la neige du bord.
export function creerGlace({ largeur, hauteur, dedans, loin, graine = 4 }) {
    const canvas = toile(largeur, hauteur);
    const ctx = pinceauDe(canvas);
    const image = ctx.createImageData(largeur, hauteur);
    const [nappe, tremble, barre] = [bruit(graine, 170, 4096, 4096, 1.5), bruit(graine + 1, 40), bruit(graine + 2, 230)];
    for (let o = 0; o < dedans.length; o++) {
        if (!dedans[o]) continue;
        const [x, y] = [o % largeur, Math.floor(o / largeur)];
        const v = nappe(x, y) + 0.2 * tremble(x, y);
        let c = v > 0.3 ? GLACE.clair : v < -0.28 ? GLACE.sombre : GLACE.moyen;
        const biais = reste(x + 1.5 * y + 5 * tremble(x, y), 330); // les reflets : des bandes de biais, une large et une fine
        if (barre(x, y) > 0.12 && loin[o] > 18 && (biais < 26 || (biais > 36 && biais < 42))) c = GLACE.reflet;
        if (loin[o] < 9 + 3 * tremble(x, y)) c = GLACE.creuse;
        if (loin[o] < 3.4) c = GLACE.bord;
        image.data.set([...c, 255], 4 * o);
    }
    ctx.putImageData(image, 0, 0);
    return enAplats(canvas, Object.values(GLACE).map(hexa));
}
export const TEINTES_DE_GLACE = GLACE;
