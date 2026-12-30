// L'eau de chaque biome. Sa surface, son écume et ses rives viennent d'eau.js, qui les calcule toujours dans les mêmes teintes : ici, on lui donne d'autres étendues que les siennes (une source, un lac où une rivière se jette,
// un marécage), puis on change ses teintes, une à une, pour la vase, l'oasis, la forêt ou la lave. La mer et ses vagues, et la glace, se calculent à part.
import { BOUCLE, NOMS, TEINTES, TUILE, eauA, motifA, plonger } from '../eau/eau.js';
import { borner, bruit, enAplats, enMemoire, hexa, lisse, pinceauDe, reste, rvb, toile } from './dessin.js';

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
    lave: { fond: '#f07a22', plein: '#f58428', bord: '#f99632', ligne: '#f99632', pale: '#fdb346', blanc: '#b23a1e', mi: '#f78e2c', profond: '#fa9a34', gouffre: '#f99430', reflet: '#fcaa40', herbe: '#34273a', terre: '#4a2a36', sombre: '#3a2230' },
    // des variantes, pour le même biome sous un autre jour
    brume: { fond: '#3a5668', plein: '#3f5c6e', bord: '#4d6c7c', ligne: '#4d6c7c', pale: '#64828e', blanc: '#a9bfc2', mi: '#344e60', profond: '#2e4657', gouffre: '#2a4051', reflet: '#385465', herbe: '#26343a', terre: '#4a463e', sombre: '#3c3a36' },
    mangrove: { fond: '#6fb59a', plein: '#78bda2', bord: '#86c7ab', ligne: '#82c4a8', pale: '#94d0b6', blanc: '#d6f0dc', mi: '#62a78e', profond: '#579a84', gouffre: '#50917c', reflet: '#68ac93', herbe: '#4a5e1c', terre: '#7a5c34', sombre: '#634a2a' },
    tourbe: { fond: '#4a382e', plein: '#523f33', bord: '#64503f', ligne: '#64503f', pale: '#80694f', blanc: '#d8b878', mi: '#413128', profond: '#382a23', gouffre: '#32251f', reflet: '#46352b', herbe: '#5a3c14', terre: '#5a3c22', sombre: '#46301c' },
    cristal: { fond: '#2fc3c9', plein: '#38cbd0', bord: '#66dcdc', ligne: '#66dcdc', pale: '#9aeae6', blanc: '#ffffff', mi: '#26b4be', profond: '#1fa4b2', gouffre: '#1b9aaa', reflet: '#2ab6c0', herbe: '#c9bca4', terre: '#e6dcc8', sombre: '#cfc2aa' },
    minuit: { fond: '#3a7cc0', plein: '#4286ca', bord: '#6ea8e0', ligne: '#6ea8e0', pale: '#a2cdf2', blanc: '#eef6ff', mi: '#336fb0', profond: '#2c62a0', gouffre: '#285a94', reflet: '#3674b6', herbe: '#1e3a40', terre: '#38406c', sombre: '#2c345c' },
    croute: { fond: '#5a1a14', plein: '#4a1613', bord: '#c8361a', ligne: '#f07a22', pale: '#ffb648', blanc: '#8a2416', mi: '#521814', profond: '#5e1c14', gouffre: '#641e14', reflet: '#74241a', herbe: '#16121c', terre: '#241a22', sombre: '#1c141c' },
    claire: { fond: '#ffb02e', plein: '#ffba3a', bord: '#ffca52', ligne: '#ffca52', pale: '#ffe07a', blanc: '#e2661e', mi: '#ffa826', profond: '#ff9e20', gouffre: '#fc961c', reflet: '#ffb436', herbe: '#5c5a62', terre: '#6e5a58', sombre: '#5a4a4c' },
    acide: { fond: '#8fc832', plein: '#99d03a', bord: '#b2de52', ligne: '#b2de52', pale: '#cfee7a', blanc: '#f0fbb8', mi: '#84bc2c', profond: '#78b028', gouffre: '#70a626', reflet: '#8ac230', herbe: '#6a5a18', terre: '#8a6a24', sombre: '#6e541e' },
    rousse: { fond: '#4a7f98', plein: '#5088a0', bord: '#66a0b2', ligne: '#66a0b2', pale: '#8abcc4', blanc: '#dceee6', mi: '#42748e', profond: '#3a6982', gouffre: '#356178', reflet: '#467a94', herbe: '#6a4218', terre: '#6e4c30', sombre: '#583c28' },
    fee: { fond: '#3f86a8', plein: '#478fb0', bord: '#62a8c2', ligne: '#62a8c2', pale: '#8cc8d6', blanc: '#dff6f2', mi: '#397b9e', profond: '#326f92', gouffre: '#2d678a', reflet: '#3c82a4', herbe: '#2c5a48', terre: '#4c4a4c', sombre: '#3c3a40' },
};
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

// --- la mer ---
// teintes : { mer, mailles, ecume }, celles d'une autre mer que celle du jour. d(x, y) : à combien du trait de côte on est, px, plus que 0 au large ; long(x, y) : où, le long de la côte. Deux vagues par tour : chacune se lève au large, blanchit, se brise, monte sur le sable en festons, et se retire en laissant le sable mouillé.
// Trois fonds, du bord au large, chacun avec ses mailles d'un ton plus clair.
const DU_JOUR = { mer: { mince: rvb('#c4ecdf'), rase: rvb('#8fdde6'), basse: rvb('#66c8ec'), large: rvb('#46b0ee'), mouille: rvb('#d8b878'), frange: rvb('#e4c888') }, mailles: { rase: rvb('#a6e6ec'), basse: rvb('#7fd3f0'), large: rvb('#5cbcf2') } };
const VAGUES = [{ depart: 0, loin: 62, graine: 5 }, { depart: 0.5, loin: 40, graine: 9 }];
const BRISE = 0.42; // la part de sa vie où elle touche le sable, puis celles où elle est au plus haut, et où elle s'est retirée
const HAUTE = 0.6;
const PARTIE = 0.86;
export function creerMer({ largeur, hauteur, d, long, graine = 3, ailleurs = () => false, teintes = {} }) {
    const [MER, MAILLES, ECUME] = [{ ...DU_JOUR.mer, ...teintes.mer }, { ...DU_JOUR.mailles, ...teintes.mailles }, teintes.ecume ?? TEINTES.blanc];
    const combien = largeur * hauteur;
    const [ds, us, grain] = [new Float32Array(combien), new Float32Array(combien), new Float32Array(combien)];
    const [flou, fin] = [bruit(graine, 60), bruit(graine + 1, 15)];
    const plus = new Uint8Array(combien); // 1 : une rivière y coule, qu'on voit là où la mer n'est pas
    for (let o = 0; o < combien; o++) { const [x, y] = [o % largeur, Math.floor(o / largeur)]; ds[o] = d(x, y); us[o] = long(x, y); grain[o] = flou(x, y) + 0.4 * fin(x, y); plus[o] = ailleurs(x, y) ? 1 : 0; }
    // le long de la côte : de combien chaque vague monte ici, et de combien elle est en avance
    const [debut, fin2] = [Math.floor(us.reduce((a, b) => Math.min(a, b))) - 1, Math.ceil(us.reduce((a, b) => Math.max(a, b))) + 2];
    const festons = VAGUES.map(({ loin, graine: g }) => {
        const [large, moyen, petit] = [bruit(graine * 10 + g, 190), bruit(graine * 10 + g + 1, 62), bruit(graine * 10 + g + 2, 19)];
        return Float32Array.from({ length: fin2 - debut }, (_, k) => { const u = k + debut; return loin * (1 + 0.4 * large(u, 7) + 0.3 * moyen(u, 3) + 0.05 * petit(u, 1)); });
    });
    const crete = [bruit(graine * 10 + 71, 88), bruit(graine * 10 + 72, 27)]; // l'écume d'une crête, plus épaisse par endroits
    const epaisseurs = VAGUES.map((_, n) => Float32Array.from({ length: fin2 - debut }, (_v, k) => borner(1 + 0.75 * crete[0](k, 40 * n + 9) + 0.45 * crete[1](k, 40 * n + 3), 0.35, 2)));
    const rang = Int32Array.from(us, (u) => Math.round(u) - debut);
    const instantDe = (temps) => VAGUES.map(({ depart }) => reste(temps / TOUR_COMPLET - depart, 1));
    // où est le devant d'une vague, selon sa phase et la hauteur qu'elle atteindra ici
    const devant = (p, monte) => (p < BRISE ? 14 + 236 * (1 - p / BRISE) : p < HAUTE ? 14 - (14 + monte) * (1 - (1 - (p - BRISE) / (HAUTE - BRISE)) ** 1.8) : p < PARTIE ? -monte + (monte + 18) * lisse((p - HAUTE) / (PARTIE - HAUTE)) : 18);
    const bordEn = (k, phases) => { let bord = 18; phases.forEach((p, n) => { if (p >= BRISE - 0.02) bord = Math.min(bord, devant(p, festons[n][k])); }); return bord; };
    return {
        // de combien l'eau y monte sur les pieds, px : 0 au sec
        eauEn: (x, y, temps) => { const o = Math.round(y) * largeur + Math.round(x); const dedans = ds[o] - bordEn(rang[o], instantDe(temps)); return dedans > 0 ? Math.min(14, 3 + dedans * 0.13) : 0; },
        dessiner(temps) {
            const phases = instantDe(temps);
            const motif = motifA(reste(temps, BOUCLE));
            const pixels = new Uint8ClampedArray(combien * 4);
            const n = fin2 - debut;
            const bords = Float32Array.from({ length: n }, (_, k) => bordEn(k, phases));
            // jusqu'où le sable est mouillé : là où la dernière vague est montée ; il sèche peu à peu
            const mouilles = Float32Array.from({ length: n }, (_, k) => VAGUES.reduce((m, _, v) => { const depuis = reste(phases[v] - HAUTE, 1); return Math.min(m, phases[v] >= BRISE && phases[v] < HAUTE ? devant(phases[v], festons[v][k]) : -festons[v][k] * (1 - 0.75 * lisse(depuis / 0.95))); }, 18));
            const poser = (o, c) => { pixels[4 * o] = c[0]; pixels[4 * o + 1] = c[1]; pixels[4 * o + 2] = c[2]; pixels[4 * o + 3] = 255; };
            for (let o = 0; o < combien; o++) {
                const dist = ds[o];
                if (dist < -110) continue;
                const k = rang[o];
                const g = grain[o];
                const bord = bords[k];
                if (dist < bord) { // le sable
                    if (plus[o]) continue;
                    const m = mouilles[k] + 3 * g;
                    if (dist > m) poser(o, dist < m + 3 ? MER.frange : MER.mouille);
                    continue;
                }
                const [x, y] = [o % largeur, Math.floor(o / largeur)];
                if (plus[o] && dist < 80 + 62 * g) continue; // la rivière avance en langues dans la mer
                const teinte = NOMS[motif[(y & (TUILE - 1)) * TUILE + (x & (TUILE - 1))]];
                const maille = teinte === 'ligne' || teinte === 'pale';
                const dans = dist - bord;
                let couleur = null;
                if (!plus[o] && dans < 4 + 2.5 * g) couleur = ECUME; // l'écume du bord
                // les vagues qui arrivent : une crête blanche, puis un dos clair
                for (let v = 0; v < 2 && !couleur; v++) {
                    const p = phases[v];
                    if (p >= BRISE + 0.03 || p < 0.02) continue;
                    const u = p / BRISE;
                    const force = borner(2.4 * u + (festons[v][k] / VAGUES[v].loin - 1) * 1.5 - 0.15); // elle se lève par endroits d'abord
                    if (force <= 0.05) continue;
                    const derriere = dist - devant(p, 0) - (festons[v][k] - VAGUES[v].loin) * 0.35;
                    const blanche = (6 * force * epaisseurs[v][k] + 3 * g) * lisse(u * 1.5 - 0.2);
                    if (derriere < 0 || derriere > 16 * force) continue;
                    if (derriere < blanche) couleur = ECUME;
                    else if (derriere < blanche + 8 * force) couleur = MAILLES.rase;
                }
                if (!couleur) {
                    const large = dist + 20 * g;
                    const ou = large < 46 ? 'rase' : large < 150 ? 'basse' : 'large';
                    couleur = dans < 12 + 5 * g && bord < 10 ? MER.mince : maille ? MAILLES[ou] : MER[ou];
                }
                poser(o, couleur);
            }
            return { largeur, hauteur, pixels };
        },
    };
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
