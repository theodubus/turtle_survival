// L'eau de chaque biome. Sa surface, son écume et ses rives viennent d'eau.js, qui les calcule toujours dans les mêmes teintes : ici, on lui donne d'autres étendues que les siennes (une source, un lac où une rivière se jette,
// un marécage), puis on change ses teintes, une à une, pour la vase, l'oasis, la forêt ou la lave. La mer et ses vagues, et la glace, se calculent à part.
import { BOUCLE, NOMS, TEINTES, TUILE, auFond, eauA, motifA, plonger } from '../eau/eau.js';
import { TOUR, borner, bruit, enAplats, hexa, lisse, pinceauDe, reste, rvb, toile } from './dessin.js';

export const TOUR_COMPLET = 6400; // ms : tout ce qui bouge dans une scène recommence au bout de ce temps, deux boucles de la surface de l'eau, un motif du courant
const PRES = 16; // px : comme dans eau.js, au-delà de cette distance la rive ne change plus rien à la surface
const BERGE = 6; // px : comme dans eau.js, la hauteur de terre que montre la rive du haut

// La distance de chaque pixel au plus proche de ceux que `plein` retient, en px (Felzenszwalb : les lignes, puis les colonnes, une parabole par point).
export function distanceA(plein, largeur, hauteur) {
    const carres = Float64Array.from(plein, (p) => (p ? 0 : 1e9));
    const passer = (n, debut, pas) => {
        const f = Float64Array.from({ length: n }, (_, k) => carres[debut + k * pas]);
        const [sommets, bornes] = [new Int32Array(n), new Float64Array(n + 1)];
        let k = 0;
        bornes[0] = -Infinity; bornes[1] = Infinity;
        for (let q = 1; q < n; q++) {
            let s;
            do { const p = sommets[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= bornes[k] && --k >= 0);
            sommets[++k] = q; bornes[k] = s; bornes[k + 1] = Infinity;
        }
        k = 0;
        for (let q = 0; q < n; q++) { while (bornes[k + 1] < q) k++; carres[debut + q * pas] = (q - sommets[k]) ** 2 + f[sommets[k]]; }
    };
    for (let y = 0; y < hauteur; y++) passer(largeur, y * largeur, 1);
    for (let x = 0; x < largeur; x++) passer(hauteur, x, largeur);
    return Float32Array.from(carres, (c) => Math.min(1e4, Math.sqrt(c)));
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
const enMemoire = ([r, v, b]) => (0xff000000 | (b << 16) | (v << 8) | r) >>> 0;
const table = (changees) => new Map(NOMS.map((nom) => [enMemoire(TEINTES[nom]), enMemoire(changees[nom] ? rvb(changees[nom]) : TEINTES[nom])]));
export const COULEURS = {
    marais: { fond: '#367858', plein: '#408664', bord: '#58a26c', ligne: '#7cc070', pale: '#a6d874', blanc: '#d4ee8a', mi: '#2d6852', profond: '#245849', gouffre: '#1d4a40', reflet: '#377862', herbe: '#2a3410', terre: '#75572b', sombre: '#46361c' },
    oasis: { fond: '#22b4cc', plein: '#36c8da', bord: '#74e0e6', ligne: '#a0f0ee', pale: '#d0fff6', blanc: '#ffffff', mi: '#1a98bc', profond: '#147fa8', gouffre: '#106f98', reflet: '#30a8c4', herbe: '#3c6410', terre: '#c07a3a', sombre: '#8a4e22' },
    foret: { fond: '#235f86', plein: '#2a6f96', bord: '#3b8fb0', ligne: '#58b8c8', pale: '#8ee6de', blanc: '#d0fff0', mi: '#1e5078', profond: '#1a4268', gouffre: '#16385a', reflet: '#2b6688', herbe: '#0b2428', terre: '#4a3640', sombre: '#2c2030' },
    lave: { fond: '#f2661a', plein: '#ff7e1e', bord: '#ffa22a', ligne: '#ffcf3c', pale: '#fff07c', blanc: '#a3221a', mi: '#ff9424', profond: '#ffae30', gouffre: '#ff9e28', reflet: '#ffdc54', herbe: '#1a1020', terre: '#4a2030', sombre: '#2c1424' },
    gelee: { fond: '#2f7fc0', plein: '#3a90d0', bord: '#66b4e6', ligne: '#96d4f4', pale: '#c8f0ff', blanc: '#ffffff', mi: '#286cae', profond: '#215a98', gouffre: '#1c4c86', reflet: '#3a7cba', herbe: '#5f8fc4', terre: '#b8dcf4', sombre: '#7fb2e0' },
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
// d(x, y) : à combien du trait de côte on est, px, plus que 0 au large ; long(x, y) : où, le long de la côte. Deux vagues par tour : chacune se lève au large, blanchit, se brise, monte sur le sable en festons, et se retire en laissant le sable mouillé.
const MER = { mince: rvb('#cdeedd'), rase: rvb('#86dfe6'), basse: rvb('#5cccec'), mouille: rvb('#c79a5e'), luisant: rvb('#b58a5a'), frange: rvb('#d8b478') };
const VAGUES = [{ depart: 0, loin: 62, graine: 5 }, { depart: 0.5, loin: 40, graine: 9 }];
const BRISE = 0.42; // la part de sa vie où elle touche le sable, puis celles où elle est au plus haut, et où elle s'est retirée
const HAUTE = 0.6;
const PARTIE = 0.86;
export function creerMer({ largeur, hauteur, d, long, graine = 3, ailleurs = () => false }) {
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
                    if (dist > m) poser(o, dist > bord - 7 - 3 * g ? MER.luisant : dist < m + 3 ? MER.frange : MER.mouille);
                    continue;
                }
                const [x, y] = [o % largeur, Math.floor(o / largeur)];
                if (plus[o] && dist < 80 + 62 * g) continue; // la rivière avance en langues dans la mer
                const teinte = NOMS[motif[(y & (TUILE - 1)) * TUILE + (x & (TUILE - 1))]];
                const maille = teinte === 'ligne' || teinte === 'pale';
                const dans = dist - bord;
                let couleur = null;
                // l'écume du bord, puis sa dentelle, faite des mailles de la surface
                if (!plus[o] && dans < 4.5 + 3 * g) couleur = TEINTES.blanc;
                else if (!plus[o] && bord < 13 && maille && dans < 46 + 18 * g) couleur = TEINTES.blanc;
                // les vagues qui arrivent : une ombre devant, une crête blanche, un dos clair, puis une traîne d'écume
                for (let v = 0; v < 2 && !couleur; v++) {
                    const p = phases[v];
                    if (p >= BRISE + 0.03 || p < 0.02) continue;
                    const u = p / BRISE;
                    const force = borner(2.4 * u + (festons[v][k] / VAGUES[v].loin - 1) * 1.5 - 0.15); // elle se lève par endroits d'abord
                    if (force <= 0.05) continue;
                    const derriere = dist - devant(p, 0) - (festons[v][k] - VAGUES[v].loin) * 0.35;
                    const blanche = (11 * force * epaisseurs[v][k] + 5 * g) * lisse(u * 1.5 - 0.2);
                    if (derriere < -9 * force || derriere > 60 * force) continue;
                    if (derriere < 0) couleur = dist > 130 ? TEINTES.profond : TEINTES.fond;
                    else if (derriere < blanche) couleur = TEINTES.blanc;
                    else if (derriere < blanche + 4) couleur = TEINTES.pale;
                    else if (derriere < blanche + 11 * force) couleur = maille ? TEINTES.pale : TEINTES.bord;
                    else if (maille && u > 0.45 && derriere < 60 * force * lisse(u * 1.4 - 0.4)) couleur = TEINTES.pale;
                }
                if (!couleur) {
                    const large = dist + 16 * g;
                    if (dans < 13 + 5 * g && bord < 10) couleur = MER.mince;
                    else if (large < 34) couleur = maille ? TEINTES.pale : MER.rase;
                    else if (large < 84) couleur = maille ? TEINTES.pale : teinte === 'fond' ? MER.rase : MER.basse;
                    else couleur = TEINTES[large > 150 ? auFond(teinte, (large - 150) / 6) : teinte];
                }
                poser(o, couleur);
            }
            return { largeur, hauteur, pixels };
        },
    };
}

// --- la glace ---
const GLACE = { creuse: rvb('#7dbbe8'), sombre: rvb('#93caf0'), moyen: rvb('#abdaf6'), clair: rvb('#c6e9fb'), reflet: rvb('#e6f8ff'), fente: rvb('#5a9ad2'), bord: rvb('#6ea6da'), blanc: rvb('#ffffff') };
// Un lac gelé : dedans(o) ; de grands reflets de biais, des fentes qui se divisent, un liseré plus sombre sous la neige du bord.
export function creerGlace({ largeur, hauteur, dedans, loin, graine = 4, fentes = [] }) {
    const canvas = toile(largeur, hauteur);
    const ctx = pinceauDe(canvas);
    const image = ctx.createImageData(largeur, hauteur);
    const [nappe, tremble, barre] = [bruit(graine, 170, 4096, 4096, 1.5), bruit(graine + 1, 40), bruit(graine + 2, 230)];
    for (let o = 0; o < dedans.length; o++) {
        if (!dedans[o]) continue;
        const [x, y] = [o % largeur, Math.floor(o / largeur)];
        const v = nappe(x, y) + 0.2 * tremble(x, y);
        let c = v > 0.3 ? GLACE.clair : v < -0.28 ? GLACE.sombre : GLACE.moyen;
        const biais = reste(x + 1.5 * y + 5 * tremble(x, y), 210); // les reflets : des bandes de biais, une large et une fine
        if (barre(x, y) > 0.02 && ((biais < 30 && loin[o] > 14) || (biais > 40 && biais < 47 && loin[o] > 18))) c = GLACE.reflet;
        if (loin[o] < 9 + 3 * tremble(x, y)) c = GLACE.creuse;
        if (loin[o] < 3.4) c = GLACE.bord;
        image.data.set([...c, 255], 4 * o);
    }
    ctx.putImageData(image, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    const tracer = (points, large, teinte, dy = 0) => { ctx.strokeStyle = `rgb(${teinte})`; ctx.lineWidth = large; ctx.lineJoin = 'bevel'; ctx.beginPath(); points.forEach(([x, y], k) => (k ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy))); ctx.stroke(); };
    for (const { points, large } of fentes) { tracer(points, large, GLACE.blanc, large * 0.7); tracer(points, large, GLACE.fente); }
    ctx.globalCompositeOperation = 'source-over';
    return enAplats(canvas, Object.values(GLACE).map(hexa));
}
export const TEINTES_DE_GLACE = GLACE;
// Des fentes qui partent de (x, y) et se divisent.
export function fendre(de, x, y, combien, long) {
    const fentes = [];
    const suivre = (px, py, angle, reste, large) => {
        const points = [[px, py]];
        for (let k = 0; k < reste; k++) { angle += de(-0.55, 0.55); const pas = de(14, 26); px += pas * Math.cos(angle); py += pas * 0.7 * Math.sin(angle); points.push([px, py]); if (de() < 0.34 && large > 1.4) suivre(px, py, angle + (de() < 0.5 ? 1 : -1) * de(0.6, 1.1), Math.floor(reste * 0.45), large * 0.65); }
        fentes.push({ points, large });
    };
    for (let k = 0; k < combien; k++) suivre(x, y, (k / combien) * TOUR + de(-0.3, 0.3), long, 2.6);
    return fentes;
}
