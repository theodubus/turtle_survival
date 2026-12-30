// Ce qui pousse, se dresse ou traîne dans chaque biome : des tampons dessinés par le code (dessin.js), à l'échelle de Bowser, une soixantaine de px de large, ombrés et cernés comme les sprites. Chaque fonction rend
// { image, ax, ay, ombre } : ombre, [large, haut, décalage], l'ellipse sombre au sol, px. Le même nombre, `graine`, rend le même élément ; un autre, un autre.
import { TOUR, boucle, brin, galet, meler, pinceauDe, polygone, tampon, tirages, toile, touffe, tube, volume } from './dessin.js';

const tons = (encre, sombre, moyen, clair) => ({ encre, sombre, moyen, clair });
const de4 = (...jeux) => jeux.flatMap((jeu) => Object.values(jeu));
const avec = (vue, ...ombre) => ({ ...vue, ombre });
const rond = (ctx, x, y, rx, ry, teinte) => { ctx.fillStyle = teinte; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TOUR); ctx.fill(); };
const trait = (ctx, points, large, teinte) => { ctx.strokeStyle = teinte; ctx.lineWidth = large; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); points.forEach((p, k) => (k ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); };

export const PIERRE = {
    grise: tons('#2f3326', '#6f7458', '#9da27c', '#c9cda4'), // les dalles du sol du jeu
    ocre: tons('#5c2c14', '#a4552a', '#d07f42', '#f0ad68'),
    froide: tons('#2f4470', '#5f7ba8', '#8ea9cf', '#c3d6ee'),
    brulee: tons('#1a1020', '#33253a', '#4c3a50', '#75596e'),
    moussue: tons('#122626', '#2f4a4a', '#4d6c66', '#7d9a86'),
};

// Un rocher à facettes : un dessus clair, des flancs plus ou moins sombres selon le côté. coiffe : ce qui le couvre, neige ou mousse.
export function rocher(graine, large, haut, pierre, { coiffe } = {}) {
    const de = tirages(graine);
    const n = 9;
    const dehors = Array.from({ length: n }, (_, k) => { // du pied gauche au pied droit, par le haut
        const a = Math.PI + (k / (n - 1)) * Math.PI;
        const r = 1 + de(-0.12, 0.1);
        return [(large / 2) * Math.cos(a) * r, -haut * Math.abs(Math.sin(a)) ** 0.72 * r];
    });
    const pied = [[large * 0.34, haut * 0.1], [0, haut * 0.16], [-large * 0.32, haut * 0.09]];
    const tour = [...dehors, ...pied];
    const sommet = [-large * 0.05, -haut * 0.62];
    const dedans = tour.map(([x, y]) => [sommet[0] + (x - sommet[0]) * (0.56 + de(-0.08, 0.08)), sommet[1] + (y - sommet[1]) * (y > -haut * 0.3 ? 0.42 : 0.6)]);
    const facettes = [pierre.sombre, meler(pierre.sombre, pierre.moyen, 0.5), pierre.moyen, pierre.clair];
    return avec(tampon(large * 1.3 + 12, haut * 1.4 + 14, large * 0.65 + 6, haut * 1.14 + 8, [...facettes, pierre.encre, ...(coiffe ? Object.values(coiffe) : [])], (ctx) => {
        const chemin = polygone(tour);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = pierre.encre; ctx.lineWidth = 5; ctx.stroke(chemin);
        ctx.fillStyle = pierre.moyen; ctx.fill(chemin);
        tour.forEach((p, k) => {
            const q = tour[(k + 1) % tour.length];
            const [nx, ny] = [q[1] - p[1], p[0] - q[0]]; // la normale, vers le dehors
            const jour = (nx * 0.55 + ny * 0.83) / Math.hypot(nx, ny); // -1 : face à la lumière
            ctx.fillStyle = facettes[jour < -0.55 ? 3 : jour < 0.05 ? 2 : jour < 0.6 ? 1 : 0];
            const face = polygone([p, q, dedans[(k + 1) % tour.length], dedans[k]]);
            ctx.fill(face); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.7; ctx.stroke(face);
        });
        ctx.fillStyle = meler(pierre.moyen, pierre.clair, 0.5); ctx.fill(polygone(dedans));
        const fente = dedans[Math.floor(de(1, 4))];
        trait(ctx, [fente, [fente[0] * 0.4 + de(-4, 4), -haut * 0.45], [de(-0.1, 0.12) * large, -haut * 0.16]], 1.6, pierre.sombre);
        if (coiffe) { // elle suit le haut du rocher, et pend en festons
            const bord = Array.from({ length: 9 }, (_, k) => { const u = k / 8; const [x, y] = dehors[Math.min(n - 1, Math.max(0, Math.round(1 + u * (n - 3))))]; return [x * 0.96, y + haut * (0.2 + (k % 2 ? 0.2 : 0.03) + de(0, 0.08))]; });
            const drap = boucle([...dehors.slice(1, n - 1).map(([x, y]) => [x * 1.05, y - 3]), ...bord.toReversed()]);
            volume(ctx, drap, coiffe, { ombre: haut * 0.09, eclat: 2, trait: 1.6 });
        }
    }), large * 0.6, large * 0.2, large * 0.12);
}

// --- la plage, et l'oasis ---
export const PALME = { dos: tons('#1d4210', '#2f6f1c', '#3f8c22', '#5aa82c'), face: tons('#1d4210', '#3f8c22', '#6cbc2e', '#a4de44') };
const TRONC = tons('#4a2a12', '#8a5626', '#b87c3a', '#dba75a');
// Une palme : une nervure qui retombe, et des folioles en dents tout le long.
function palme(ctx, x, y, angle, long, chute, teintes) {
    const os = (u) => [x + Math.cos(angle) * long * u, y + Math.sin(angle) * long * u + chute * u * u];
    const n = 9;
    const [haut, bas] = [[], []];
    for (let k = 0; k <= n; k++) {
        const u = k / n;
        const [[px, py], [qx, qy]] = [os(u), os(u + 0.02)];
        const l = Math.hypot(qx - px, qy - py);
        const [nx, ny] = [-(qy - py) / l, (qx - px) / l];
        const large = long * 0.21 * Math.sin(Math.PI * (0.12 + 0.86 * u)) ** 0.8;
        const recul = ((qx - px) / l) * large * 0.55;
        const reculY = ((qy - py) / l) * large * 0.55;
        haut.push([px - nx * large + recul, py - ny * large + reculY]);
        bas.push([px + nx * large + recul, py + ny * large + reculY]);
        if (k < n) { const [mx, my] = os(u + 0.075); haut.push([mx - nx * large * 0.45, my - ny * large * 0.45]); bas.push([mx + nx * large * 0.45, my + ny * large * 0.45]); }
    }
    const chemin = polygone([[x, y], ...haut, os(1.04), ...bas.reverse()]);
    volume(ctx, chemin, teintes, { ombre: 4, eclat: 2.4, trait: 2 });
    trait(ctx, [0.04, 0.25, 0.5, 0.75, 0.95].map(os), 1.6, teintes.sombre);
}
export function palmier(graine, haut = 150) {
    const de = tirages(graine);
    const penche = de(0.12, 0.3) * (de() < 0.5 ? -1 : 1) * haut;
    const [dessus, cote] = [haut * 0.52, haut * 0.68];
    return avec(tampon(2 * cote + Math.abs(penche) + 20, haut + dessus + 26, cote + 10 + Math.max(0, -penche), haut + dessus + 12, de4(PALME.dos, PALME.face, TRONC, tons('#3a1e0c', '#6b3c18', '#8e5524', '#b67a3c')), (ctx) => {
        const os = [[0, 0], [penche * 0.12, -haut * 0.35], [penche * 0.45, -haut * 0.7], [penche, -haut]];
        tube(ctx, os, (u) => 19 - 8 * u + 5 * Math.max(0, 0.12 - u) * 8, TRONC, { bouts: false });
        for (let k = 1; k < 9; k++) { // les anneaux du tronc
            const u = k / 9;
            const [x, y] = [penche * (0.06 * u + 0.94 * u ** 2.1), -haut * u];
            const l = (19 - 8 * u) / 2;
            ctx.strokeStyle = TRONC.encre; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - l, y - 2); ctx.quadraticCurveTo(x, y + 5, x + l, y - 2); ctx.stroke();
        }
        const [x, y] = [penche, -haut];
        const long = haut * 0.62;
        for (const a of [-2.55, -2.05, -1.5, -1.0, -0.5]) palme(ctx, x, y - 2, a + de(-0.12, 0.12), long * de(0.8, 0.95), haut * 0.12, PALME.dos);
        for (const a of [Math.PI + 0.28, -0.24, Math.PI - 0.1, 0.12, -2.35, -0.85]) palme(ctx, x, y, a + de(-0.1, 0.1), long * de(0.88, 1.05), haut * 0.34, PALME.face);
        for (const [dx, dy] of [[-7, 5], [7, 6], [0, 10]]) volume(ctx, galet(de, x + dx, y + dy, 6.5, 6.5, { bosses: 0.04 }), tons('#3a1e0c', '#6b3c18', '#8e5524', '#b67a3c'), { ombre: 4, eclat: 2, trait: 1.6 });
    }), 46, 14, 16);
}
// --- le désert ---
const CACTUS = tons('#123c1c', '#2a7a34', '#48a545', '#8fd05a');
const FLEUR = tons('#6a1238', '#d63a78', '#ff70a4', '#ffc0d4');
const fleur = (ctx, de, x, y, taille, teintes = FLEUR, coeur = '#ffd84a') => { for (let k = 0; k < 5; k++) { const a = (k / 5) * TOUR + 0.3; volume(ctx, galet(de, x + taille * 0.62 * Math.cos(a), y + taille * 0.5 * Math.sin(a), taille * 0.52, taille * 0.44, { bosses: 0.05 }), teintes, { ombre: 1.6, eclat: 1.4, trait: 1.3 }); } rond(ctx, x, y, taille * 0.32, taille * 0.28, coeur); };
export function cactus(graine, haut = 118) {
    const de = tirages(graine);
    const bras = [[-1, de(0.3, 0.42), de(0.26, 0.36)], [1, de(0.46, 0.58), de(0.2, 0.32)]].slice(0, de() < 0.25 ? 1 : 2);
    return avec(tampon(haut * 1.05, haut + 26, haut * 0.52, haut + 14, [...de4(CACTUS, FLEUR), '#ffd84a', '#f4f0b8'], (ctx) => {
        const cotes = (points, l) => { // ses côtes et ses épines
            for (const e of [-0.22, 0.12]) trait(ctx, points.map(([x, y]) => [x + e * l, y]), 1.4, CACTUS.sombre);
            points.slice(0, -1).forEach(([x, y], k) => { const [qx, qy] = points[k + 1]; for (let u = 0.15; u < 1; u += 0.34) for (const e of [-0.44, 0.44]) { ctx.fillStyle = '#f4f0b8'; ctx.fillRect(x + (qx - x) * u + e * l - 1, y + (qy - y) * u, 2.4, 1.6); } });
        };
        for (const [c, ou, long] of bras) {
            const [x1, y1] = [c * haut * 0.27, -haut * ou];
            const os = [[c * 6, y1 + 3], [c * haut * 0.17, y1 + 4], [x1, y1 - 7], [x1 + c, y1 - haut * long]];
            tube(ctx, os, 17, CACTUS); cotes([os[2], os[3]], 17);
        }
        const os = [[0, 2], [-1, -haut * 0.4], [1, -haut * 0.8], [0, -haut + 11]];
        tube(ctx, os, 27, CACTUS); cotes([os[0], os[1], os[2], os[3]], 27);
        for (const [c, ou] of bras) trait(ctx, [[c * 8, -haut * ou], [c * 12, -haut * ou + 4]], 12, CACTUS.moyen);
        fleur(ctx, de, de(-4, 5), -haut + 1, 9);
    }), 30, 10, 14);
}
// --- la neige ---
const SAPIN = tons('#0c2c30', '#175048', '#23705a', '#3a946a');
const NEIGE = tons('#4c6c9c', '#a9c9ea', '#dfeefa', '#ffffff');
const ECORCE = tons('#2a1610', '#5a3420', '#7e4e2e', '#a87446');
export function sapin(graine, haut = 150) {
    const de = tirages(graine);
    const etages = 4;
    return avec(tampon(haut * 0.95, haut + 26, haut * 0.47, haut + 14, de4(SAPIN, NEIGE, ECORCE), (ctx) => {
        tube(ctx, [[0, 3], [0, -haut * 0.2]], 15, ECORCE);
        for (let e = 0; e < etages; e++) { // de bas en haut
            const [bas, demi] = [-haut * (0.12 + 0.2 * e), haut * (0.42 - 0.085 * e)];
            const pointe = bas - haut * (0.36 - 0.02 * e);
            const n = 7;
            const frange = Array.from({ length: 2 * n + 1 }, (_, k) => { const u = (k / n) - 1; return [demi * u * (k % 2 ? 0.93 : 1), bas + (k % 2 ? -7 : 5) + 9 * (1 - u * u) + de(-2, 2)]; });
            const flanc = (c) => [[c * demi * 0.55, bas - haut * 0.13], [c * demi * 0.2, pointe + haut * 0.09]];
            volume(ctx, polygone([[0, pointe], ...flanc(-1).reverse(), ...frange, ...flanc(1)]), SAPIN, { ombre: 9, eclat: 4, trait: 2.3 });
            // la neige : posée sur l'étage, plus épaisse du côté du vent, en festons
            const m = 6;
            const feston = Array.from({ length: m + 1 }, (_, k) => { const u = (k / m) * 2 - 1; return [demi * 0.74 * u, bas - haut * 0.075 + 8 * (1 - u * u) + (k % 2 ? 9 : -5) + de(-2, 2)]; });
            volume(ctx, boucle([[0, pointe - 3], [-demi * 0.26, pointe + haut * 0.1], [-demi * 0.66, bas - haut * 0.13], ...feston, [demi * 0.6, bas - haut * 0.14], [demi * 0.2, pointe + haut * 0.1]]), NEIGE, { ombre: 7, eclat: 3, trait: 1.8 });
        }
    }), haut * 0.36, haut * 0.1, haut * 0.13);
}
// --- le marécage ---
export const BRULE = tons('#120a10', '#2a1c22', '#46323a', '#6e5458');
// Un arbre mort : un tronc, et des branches qui se divisent. mousse : ce qui en pend.
export function arbreMort(graine, haut, teintes = BRULE, { mousse, feuilles } = {}) {
    const de = tirages(graine);
    const bouts = [];
    const large = haut * (feuilles ? 2.1 : 1.7);
    return avec(tampon(large, haut * 1.35 + 20, large / 2, haut * 1.35 + 6, [...de4(teintes), ...(mousse ? Object.values(mousse) : []), ...(feuilles ? Object.values(feuilles) : [])], (ctx) => {
        const branches = [];
        const pousser = (x, y, angle, long, gros, reste) => {
            const [mx, my] = [x + Math.cos(angle) * long * 0.5 + de(-0.09, 0.09) * long, y + Math.sin(angle) * long * 0.5];
            const [bx, by] = [x + Math.cos(angle + de(-0.15, 0.15)) * long, y + Math.sin(angle) * long];
            branches.push([[x, y], [mx, my], [bx, by], gros]);
            if (!reste) { bouts.push([bx, by]); return; }
            const ecart = de(0.38, 0.6);
            pousser(bx, by, angle - ecart, long * de(0.62, 0.78), gros * 0.62, reste - 1);
            pousser(bx, by, angle + ecart * de(0.8, 1.3), long * de(0.58, 0.76), gros * 0.58, reste - 1);
            if (reste === 2) pousser(mx, my, angle + (de() < 0.5 ? 1 : -1) * 1.1, long * 0.5, gros * 0.42, 0);
        };
        pousser(0, -haut * 0.02, -Math.PI / 2 + de(-0.12, 0.12), haut * 0.5, haut * 0.135, 3);
        const trace = (f) => branches.toReversed().forEach(([a, b, c, gros], k) => f(a, b, c, gros, k));
        trace((a, b, c, gros) => trait(ctx, [a, b, c], gros + 4.6, teintes.encre));
        // le pied s'évase en racines
        volume(ctx, boucle([[-haut * 0.2, 4], [-haut * 0.09, -haut * 0.05], [-haut * 0.066, -haut * 0.2], [haut * 0.066, -haut * 0.2], [haut * 0.09, -haut * 0.05], [haut * 0.21, 5], [haut * 0.08, 1], [0, 8], [-haut * 0.09, 1]]), teintes, { ombre: 4, eclat: 2, trait: 2.3 });
        trace((a, b, c, gros) => trait(ctx, [a, b, c], gros, teintes.moyen));
        trace((a, b, c, gros) => { const e = gros * 0.26; const dec = ([x, y]) => [x + e, y + e * 0.4]; if (gros > 4) trait(ctx, [a, b, c].map(dec), gros * 0.4, teintes.sombre); });
        trace((a, b, c, gros) => { const e = gros * 0.26; const dec = ([x, y]) => [x - e, y - e * 0.5]; if (gros > 3) trait(ctx, [a, b, c].map(dec), Math.max(1.2, gros * 0.22), teintes.clair); });
        if (haut > 90) { rond(ctx, 0, -haut * 0.3, haut * 0.03, haut * 0.045, teintes.encre); }
        if (mousse) for (const [x, y] of bouts) if (de() < 0.45) { const l = de(16, 34); volume(ctx, polygone([[x - 13, y + l * 0.18], [x - 7, y - 5], [x + 1, y - 7], [x + 9, y - 4], [x + 13, y + l * 0.12], [x + 11, y + l * 0.62], [x + 8, y + l * 0.3], [x + 5, y + l * 0.85], [x + 2, y + l * 0.42], [x - 2, y + l * 1.1], [x - 5, y + l * 0.45], [x - 9, y + l * 0.72], [x - 10, y + l * 0.3]]), mousse, { ombre: 4, eclat: 2.4, trait: 1.8 }); }
        if (feuilles) for (const [x, y] of bouts) volume(ctx, galet(de, x, y - 2, de(12, 17), de(8, 11)), feuilles, { ombre: 5, eclat: 3, trait: 1.8 });
    }), haut * 0.24, haut * 0.07, haut * 0.1);
}

export const JONC = tons('#1c2e0c', '#466a1c', '#6d9428', '#a6c444');
export const GRIS = tons('#231c18', '#4c4238', '#736654', '#a89a7c');
export const LICHEN = tons('#1c2e0c', '#4d6b2a', '#7a9638', '#a9bf58');
// Des joncs et des massettes ; penche : de combien le vent les courbe, px.
export function joncs(graine, haut = 78, penche = 0) {
    const de = tirages(graine);
    const massette = tons('#2a1408', '#5a2e14', '#86481f', '#b87038');
    return avec(tampon(haut * 1.3, haut * 1.25 + 14, haut * 0.65, haut * 1.25, de4(JONC, massette), (ctx) => {
        const lames = Array.from({ length: 8 }, (_, k) => { const u = (k / 7) * 2 - 1; return { x: u * haut * 0.2 + de(-3, 3), angle: -Math.PI / 2 + u * 0.42 + de(-0.12, 0.12), long: haut * de(0.55, 0.98) * (1 - 0.2 * Math.abs(u)), rang: de() }; }).sort((a, b) => a.rang - b.rang);
        lames.forEach(({ x, angle, long }, k) => {
            const forme = brin(x, de(-3, 3), angle + (penche * long) / haut / 60, long, 8.5, (angle + Math.PI / 2) * 0.32 + penche / 90);
            ctx.lineJoin = 'round'; ctx.strokeStyle = JONC.encre; ctx.lineWidth = 3.4; ctx.stroke(forme);
            ctx.fillStyle = [JONC.sombre, JONC.moyen, JONC.clair][k < 3 ? 0 : k < 6 ? 1 : 2]; ctx.fill(forme);
        });
        for (const [x, a, h] of [[-0.09, -0.1, 0.98], [0.1, 0.09, 1.16]]) {
            const [bx, by] = [x * haut + Math.sin(a) * haut * h + penche * h, -haut * h];
            trait(ctx, [[x * haut, 0], [x * haut + Math.sin(a) * haut * h * 0.5 + penche * 0.35, -haut * h * 0.5], [bx, by]], 4.6, JONC.encre);
            trait(ctx, [[x * haut, 0], [x * haut + Math.sin(a) * haut * h * 0.5 + penche * 0.35, -haut * h * 0.5], [bx, by]], 1.8, JONC.moyen);
            tube(ctx, [[bx - Math.sin(a) * 3, by + 21], [bx, by + 3]], 8, massette, { trait: 1.8 });
            trait(ctx, [[bx, by], [bx + Math.sin(a) * 8, by - 7]], 2, massette.encre);
        }
    }), haut * 0.3, haut * 0.1, 6);
}
// --- la forêt sombre ---
const FEUILLAGE = tons('#071c24', '#12403c', '#1c5c4a', '#2f8058');
const VIEUX = tons('#140e18', '#33262e', '#523e42', '#7c6058');
// Un grand arbre : des racines, un tronc noueux, et un feuillage en boules serrées, chacune finie en pointes.
export function grandArbre(graine, haut = 250, feuilles = FEUILLAGE) {
    const de = tirages(graine);
    const [demi, l] = [haut * 0.44, haut * 0.115];
    return avec(tampon(demi * 2 + 24, haut + 34, demi + 12, haut + 18, de4(feuilles, VIEUX), (ctx) => {
        volume(ctx, boucle([[-l * 2.3, 7], [-l * 1.25, -haut * 0.045], [-l * 0.86, -haut * 0.2], [-l * 1.0, -haut * 0.42], [-l * 1.4, -haut * 0.56], [l * 1.4, -haut * 0.56], [l * 0.95, -haut * 0.42], [l * 0.9, -haut * 0.2], [l * 1.35, -haut * 0.045], [l * 2.4, 8], [l * 1.1, 2], [l * 0.35, 12], [-l * 0.4, 3], [-l * 1.0, 11]]), VIEUX, { ombre: 10, eclat: 5, trait: 2.6 });
        for (const x of [-0.5, -0.12, 0.34, 0.62]) trait(ctx, [[x * l * 1.3, -2], [x * l + de(-3, 3), -haut * 0.13], [x * l * 0.9 + de(-3, 3), -haut * 0.38]], 2, VIEUX.encre);
        const boules = [[-0.6, 0.53, 0.36], [0.6, 0.55, 0.35], [0, 0.5, 0.36], [0, 0.82, 0.42], [-0.34, 0.68, 0.4], [0.38, 0.69, 0.38]];
        for (const [x, y, r] of boules) {
            const [cx, cy, R] = [x * demi, -haut * y, r * demi * 1.25];
            const n = 15;
            const pointes = Array.from({ length: 2 * n }, (_, k) => { const a = (k / (2 * n)) * TOUR + de(-0.05, 0.05); const rr = R * (k % 2 ? 0.88 : 1.06 + de(-0.04, 0.05)); return [cx + rr * Math.cos(a), cy + rr * 0.8 * Math.sin(a)]; });
            const forme = polygone(pointes);
            volume(ctx, forme, feuilles, { ombre: R * 0.42, eclat: 4, trait: 2.3 });
            ctx.save(); ctx.clip(forme);
            for (let k = 0; k < 3; k++) { const [a, d] = [de(0, TOUR), de(0.1, 0.6)]; touffe(ctx, de, cx + R * d * Math.cos(a) - R * 0.12, cy + R * 0.7 * d * Math.sin(a), R * 0.2, d * Math.sin(a) + 0.6 * Math.cos(a) > 0.1 ? feuilles.sombre : feuilles.clair, { brins: 5, ouvre: 1.2 }); }
            ctx.restore();
        }
    }), haut * 0.33, haut * 0.085, haut * 0.09);
}
export const ROUX = tons('#4a1c0c', '#a8431a', '#d8691f', '#f29a35');
export const DORE = tons('#54380c', '#b07a1c', '#dba52c', '#f3cb58');

// --- les champignons géants ---
export const CHAPEAUX = { rouge: tons('#4a0c14', '#b01c24', '#dc3434', '#f4685c'), bleu: tons('#14204a', '#2c4c9c', '#4270c8', '#74a0ea'), violet: tons('#2c1448', '#6a3a9c', '#8c56c4', '#b686e6') };
const PIED = tons('#4a3a34', '#cbb494', '#ecdcc0', '#fbf4e2');
// Un champignon plus haut que Bowser : un pied trapu, un chapeau bombé, ses pois clairs. ecrase : de 0 à 1, le chapeau tassé par un choc.
export function champignon(graine, haut = 120, chapeau = CHAPEAUX.rouge, ecrase = 0) {
    const de = tirages(graine);
    const l = haut * 0.62 * (1 + 0.14 * ecrase);
    const [bas, sommet] = [-haut * (0.4 - 0.06 * ecrase), -haut * (1 - 0.2 * ecrase)];
    return avec(tampon(haut * 1.6, haut + 26, haut * 0.8, haut + 12, de4(chapeau, PIED), (ctx) => {
        const p = haut * 0.15;
        volume(ctx, boucle([[-p * 1.7, 4], [-p * 1.15, -haut * 0.2], [-p, bas + 2], [p, bas + 2], [p * 1.15, -haut * 0.2], [p * 1.7, 4], [p * 0.8, 9], [-p * 0.8, 9]]), PIED, { ombre: 7, eclat: 3, trait: 2.3 });
        const dome = polygone(Array.from({ length: 33 }, (_, k) => { const a = Math.PI + (k / 32) * Math.PI; return [l * Math.cos(a), bas + (sommet - bas) * Math.abs(Math.sin(a)) ** 0.8]; }).concat(Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * Math.PI; return [l * Math.cos(a), bas + haut * 0.12 * Math.sin(a)]; })));
        volume(ctx, dome, chapeau, { ombre: haut * 0.12, eclat: 5, trait: 2.6 });
        ctx.save(); ctx.clip(dome);
        for (const [x, y, r] of [[-0.02, 0.74, 0.17], [-0.62, 0.36, 0.13], [0.6, 0.4, 0.14], [0.36, 0.86, 0.08], [-0.42, 0.8, 0.07]]) { const [cx, cy, R] = [x * l + de(-3, 3), bas + (sommet - bas) * y, r * haut]; rond(ctx, cx, cy, R * 1.12, R * 0.92, PIED.sombre); rond(ctx, cx - 1, cy - 1.5, R, R * 0.8, PIED.clair); }
        ctx.restore();
    }), haut * 0.4, haut * 0.12, haut * 0.1);
}
// --- le château ---
export const MARBRE = tons('#1c1626', '#4e465e', '#756c88', '#a49bb6');
const OR = tons('#5a3208', '#c07f14', '#f0b428', '#ffe27a');
export function colonne(haut = 130) {
    const l = haut * 0.17;
    return avec(tampon(haut * 0.7, haut + 24, haut * 0.35, haut + 12, de4(MARBRE, OR), (ctx) => {
        const bloc = (x, y, large, h, teintes, options) => volume(ctx, polygone([[x - large, y], [x - large, y - h], [x + large, y - h], [x + large, y]]), teintes, { ombre: 4, eclat: 3, trait: 2.2, ...options });
        bloc(0, 8, l * 1.65, haut * 0.13, MARBRE);
        volume(ctx, polygone([[-l, 0], [-l, -haut * 0.86], [l, -haut * 0.86], [l, 0]]), MARBRE, { ombre: 12, eclat: 5, trait: 2.3 });
        for (const x of [-0.42, 0.05, 0.5]) trait(ctx, [[x * l, -haut * 0.08], [x * l, -haut * 0.8]], 2.2, MARBRE.sombre);
        bloc(0, -haut * 0.06, l * 1.3, haut * 0.06, OR, { ombre: 2, eclat: 2, trait: 1.8 });
        bloc(0, -haut * 0.8, l * 1.3, haut * 0.06, OR, { ombre: 2, eclat: 2, trait: 1.8 });
        bloc(0, -haut * 0.86, l * 1.7, haut * 0.12, MARBRE);
    }), haut * 0.28, haut * 0.09, haut * 0.09);
}
// --- la lande hantée ---
export const TOMBE = tons('#1e2030', '#565a72', '#7f849e', '#aeb3c8');
const MOUSSE_FROIDE = tons('#1c2838', '#34485a', '#466072', '#5e7c8c');
export function tombe(graine, haut = 74, forme = 0) {
    const de = tirages(graine);
    const l = haut * 0.36;
    return avec(tampon(haut * 1.4, haut + 26, haut * 0.7, haut + 12, de4(TOMBE, MOUSSE_FROIDE), (ctx) => {
        ctx.rotate(de(-0.07, 0.07));
        const dos = forme ? [[-l * 0.36, 0], [-l * 0.36, -haut * 0.5], [-l, -haut * 0.5], [-l, -haut * 0.76], [-l * 0.36, -haut * 0.76], [-l * 0.36, -haut], [l * 0.36, -haut], [l * 0.36, -haut * 0.76], [l, -haut * 0.76], [l, -haut * 0.5], [l * 0.36, -haut * 0.5], [l * 0.36, 0]] : [[-l, 0], [-l, -haut * 0.62], ...Array.from({ length: 13 }, (_, k) => { const a = Math.PI + (k / 12) * Math.PI; return [l * Math.cos(a), -haut * 0.62 + haut * 0.38 * Math.sin(a)]; }), [l, 0]];
        volume(ctx, polygone(dos), TOMBE, { ombre: 7, eclat: 4, trait: 2.3 });
        if (!forme) { trait(ctx, [[-l * 0.5, -haut * 0.62], [l * 0.45, -haut * 0.62]], 3, TOMBE.sombre); trait(ctx, [[-l * 0.5, -haut * 0.46], [l * 0.2, -haut * 0.46]], 3, TOMBE.sombre); }
        volume(ctx, boucle([[-l * 1.5, 5], [-l * 1.1, -7], [0, -4], [l * 1.1, -8], [l * 1.5, 5], [0, 9]]), MOUSSE_FROIDE, { ombre: 3, eclat: 2, trait: 1.8 });
    }), haut * 0.5, haut * 0.13, haut * 0.12);
}

// --- changer un tampon ---
// Le même, chaque teinte échangée : f('#rrggbb') rend la nouvelle.
export function recolorer(vue, f) {
    const { width: l, height: h } = vue.image;
    const image = pinceauDe(vue.image).getImageData(0, 0, l, h);
    const faites = new Map();
    for (let o = 0; o < image.data.length; o += 4) {
        if (!image.data[o + 3]) continue;
        const cle = `#${[0, 1, 2].map((k) => image.data[o + k].toString(16).padStart(2, '0')).join('')}`;
        if (!faites.has(cle)) { const n = f(cle); faites.set(cle, [1, 3, 5].map((k) => parseInt(n.slice(k, k + 2), 16))); }
        image.data.set(faites.get(cle), o);
    }
    const canvas = toile(l, h);
    pinceauDe(canvas).putImageData(image, 0, 0);
    return { ...vue, image: canvas };
}
// Ce qui reste d'un arbre abattu : le bas de son tronc.
export function souche(vue, reste = 26) {
    const image = toile(vue.image.width, vue.image.height);
    const y = vue.ay - reste;
    pinceauDe(image).drawImage(vue.image, 0, y, vue.image.width, vue.image.height - y, 0, y, vue.image.width, vue.image.height - y);
    return { ...vue, image };
}
// --- les bouts d'une rivière ---
export const MOUSSE = tons('#26400c', '#4c7400', '#7dac00', '#a6cf18');
// Un gros rocher creusé d'une bouche noire, d'où l'eau sort : le pied de la bouche est au point au sol.
export function grotte(graine, large = 250, haut = 165) {
    const p = PIERRE.grise;
    const de = tirages(graine);
    const bloc = (ctx, g, x, y, l, h, coiffe) => { const r = rocher(g, l, h, p, coiffe ? { coiffe: MOUSSE } : {}); ctx.drawImage(r.image, Math.round(x) - r.ax, Math.round(y) - r.ay); };
    return avec(tampon(large * 1.5, haut * 1.5, large * 0.75, haut * 1.25, [...de4(p, MOUSSE), meler(p.sombre, p.moyen, 0.5), meler(p.moyen, p.clair, 0.5), '#10181c', '#1c2c34'], (ctx) => {
        bloc(ctx, graine + 1, -large * 0.36, -haut * 0.1, large * 0.5, haut * 0.72, true);
        bloc(ctx, graine + 2, large * 0.36, -haut * 0.12, large * 0.52, haut * 0.8, true);
        bloc(ctx, graine + 3, 0, -haut * 0.02, large * 0.74, haut, true);
        const bouche = polygone([[-large * 0.2, 14], [-large * 0.21, -haut * 0.16], [-large * 0.15, -haut * 0.33], [-large * 0.03, -haut * 0.41], [large * 0.1, -haut * 0.37], [large * 0.19, -haut * 0.22], [large * 0.2, 14]]);
        ctx.lineJoin = 'round'; ctx.strokeStyle = p.encre; ctx.lineWidth = 7; ctx.stroke(bouche);
        ctx.fillStyle = '#10181c'; ctx.fill(bouche);
        ctx.save(); ctx.clip(bouche); rond(ctx, 0, -4, large * 0.17, haut * 0.16, '#1c2c34'); ctx.restore();
        ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(-large * 0.2, -5, large * 0.4, 40); ctx.globalCompositeOperation = 'source-over';
        for (const [x, h] of [[-0.13, 0.1], [0.02, 0.13], [0.12, 0.08]]) { const forme = polygone([[x * large - 7, -haut * 0.38], [x * large + 7, -haut * 0.38], [x * large + de(-1, 1), -haut * (0.36 - h) + 4]]); volume(ctx, forme, MOUSSE, { ombre: 3, eclat: 2, trait: 1.6 }); }
        bloc(ctx, graine + 5, -large * 0.27, 12, large * 0.2, haut * 0.24); bloc(ctx, graine + 6, large * 0.28, 14, large * 0.24, haut * 0.28);
    }), large * 0.56, haut * 0.16, large * 0.05);
}
// --- les touffes des lisières ---
export function herbes(graine, taille, teintes) { // une touffe du sol, qui déborde sur ce qui la touche
    const de = tirages(graine);
    return avec(tampon(taille * 3, taille * 2.1, taille * 1.5, taille * 1.7, teintes, (ctx) => {
        teintes.forEach((teinte, n) => touffe(ctx, de, de(-3, 3), -n, taille * (1.15 - 0.22 * n), teinte, { brins: 10 - 2 * n, ouvre: 1.4 - 0.12 * n }));
    }), 0, 0, 0);
}
