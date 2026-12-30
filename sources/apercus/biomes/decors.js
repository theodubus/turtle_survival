// Ce qui pousse, se dresse ou traîne dans chaque biome : des tampons dessinés par le code (dessin.js), à l'échelle de Bowser, une soixantaine de px de large, ombrés et cernés comme les sprites. Chaque fonction rend
// { image, ax, ay, ombre } : ombre, [large, haut, décalage], l'ellipse sombre au sol, px. Le même nombre, `graine`, rend le même élément ; un autre, un autre.
import { TOUR, boucle, brin, galet, meler, polygone, tampon, tirages, touffe, tube, volume } from './dessin.js';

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
const TOILE_ROUGE = tons('#4a1010', '#b32018', '#e8402c', '#ff7a55');
const TOILE_BLANCHE = tons('#4a1010', '#c9bda6', '#f4ead2', '#ffffff');
export function parasol() {
    return avec(tampon(150, 130, 70, 112, de4(TOILE_ROUGE, TOILE_BLANCHE, tons('#4a2a12', '#a07038', '#d0a060', '#f0d090')), (ctx) => {
        tube(ctx, [[0, 0], [3, -45], [8, -84]], 5, tons('#4a2a12', '#a07038', '#d0a060', '#f0d090'), { trait: 1.8 });
        ctx.save();
        ctx.translate(8, -62); ctx.rotate(0.14);
        const dome = new Path2D('M-62 0 Q-52 -42 0 -44 Q52 -42 62 0 Q52 8 41 1 Q31 9 21 2 Q11 10 0 3 Q-11 10 -21 2 Q-31 9 -41 1 Q-52 8 -62 0 Z');
        volume(ctx, dome, TOILE_ROUGE, { ombre: 8, eclat: 4, trait: 2.4 });
        ctx.save(); ctx.clip(dome);
        for (const [a, b] of [[-41, -21], [0, 21], [41, 62]]) {
            const part = new Path2D(`M${a} 12 Q${a * 0.82} -34 0 -44 Q${b * 0.82} -34 ${b} 12 Z`);
            ctx.fillStyle = TOILE_BLANCHE.moyen; ctx.fill(part);
            if (a > 20) { ctx.fillStyle = TOILE_BLANCHE.sombre; ctx.fill(part); }
        }
        for (const a of [-41, -21, 0, 21, 41]) { ctx.strokeStyle = TOILE_ROUGE.encre; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -44); ctx.quadraticCurveTo(a * 0.82, -34, a, 3); ctx.stroke(); }
        ctx.restore();
        volume(ctx, galet(tirages(1), 0, -46, 4, 4), TOILE_ROUGE, { ombre: 2, eclat: 1, trait: 1.6 });
        ctx.restore();
    }), 58, 17, 26);
}
const CORAIL = tons('#6a1f10', '#d8542c', '#f58a4a', '#ffc27a');
export function etoileDeMer(graine, taille = 17) {
    const de = tirages(graine);
    const depart = de(0, TOUR);
    return avec(tampon(taille * 2 + 10, taille * 2 + 6, taille + 5, taille + 3, de4(CORAIL), (ctx) => {
        ctx.scale(1, 0.8);
        volume(ctx, boucle(Array.from({ length: 20 }, (_, k) => { const a = depart + (k / 20) * TOUR; const r = taille * [1.12, 0.72, 0.36, 0.72][k % 4]; return [r * Math.cos(a), r * Math.sin(a)]; })), CORAIL, { ombre: 4, eclat: 2.4, trait: 2 });
        for (let k = 0; k < 5; k++) for (const r of [0.25, 0.5, 0.75]) { const a = depart + (k / 5) * TOUR; rond(ctx, r * taille * Math.cos(a), r * taille * Math.sin(a), 1.2, 1.2, CORAIL.clair); }
    }), taille * 0.8, taille * 0.4, 3);
}
const NACRE = tons('#6b3a40', '#d98a86', '#f7c3b0', '#fff0e2');
export function coquille(graine, taille = 20) {
    const de = tirages(graine);
    const penche = de(-0.5, 0.5);
    return avec(tampon(taille * 2.6, taille * 2.2, taille * 1.3, taille * 1.7, de4(NACRE), (ctx) => {
        ctx.rotate(penche);
        const bord = Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (1.08 + (k / 12) * 0.84); const r = taille * (k % 2 ? 1.12 : 0.98); return [r * Math.cos(a), r * Math.sin(a) * 1.05]; });
        volume(ctx, boucle([[-taille * 0.32, 2], ...bord, [taille * 0.32, 2], [0, 5]]), NACRE, { ombre: 5, eclat: 3, trait: 2 });
        for (let k = 1; k < 6; k++) { const a = Math.PI * (1.08 + (k / 6) * 0.84); trait(ctx, [[0, 0], [taille * 0.92 * Math.cos(a), taille * 0.95 * Math.sin(a)]], 1.6, NACRE.sombre); }
    }), taille, taille * 0.4, 4);
}
const ROUGE = tons('#4a0c0c', '#b0241c', '#e2452e', '#ff8a5c');
export function crabe(pas = 0) { // pas : 0 ou 1, la pose de ses pattes
    return avec(tampon(64, 46, 32, 34, [...de4(ROUGE), '#ffffff', '#1a1010'], (ctx) => {
        for (const c of [-1, 1]) for (let k = 0; k < 3; k++) { const l = 15 + 3 * k + ((k + (c > 0) + pas) % 2 ? 3 : 0); trait(ctx, [[c * 9, -7 + k * 2], [c * l, -11 + k * 4], [c * (l + 4), -2 + k * 3 - ((k + pas) % 2 ? 3 : 0)]], 4.6, ROUGE.encre); trait(ctx, [[c * 9, -7 + k * 2], [c * l, -11 + k * 4], [c * (l + 4), -2 + k * 3 - ((k + pas) % 2 ? 3 : 0)]], 2, ROUGE.moyen); }
        for (const c of [-1, 1]) {
            trait(ctx, [[c * 11, -12], [c * 20, -18]], 7, ROUGE.encre); trait(ctx, [[c * 11, -12], [c * 20, -18]], 3.6, ROUGE.moyen);
            volume(ctx, new Path2D(c > 0 ? 'M16 -17 Q17 -31 28 -30 L24 -23 L30 -24 Q30 -14 21 -14 Z' : 'M-16 -17 Q-17 -31 -28 -30 L-24 -23 L-30 -24 Q-30 -14 -21 -14 Z'), ROUGE, { ombre: 3, eclat: 2, trait: 1.8 });
        }
        volume(ctx, galet(tirages(2), 0, -8, 15, 10, { bosses: 0.05 }), ROUGE, { ombre: 5, eclat: 3, trait: 2 });
        for (const c of [-5, 5]) { trait(ctx, [[c, -15], [c, -21]], 3, ROUGE.encre); rond(ctx, c, -22, 4, 4.4, '#1a1010'); rond(ctx, c, -22, 2.6, 3, '#ffffff'); rond(ctx, c, -21.5, 1.2, 1.6, '#1a1010'); }
    }), 20, 6, 3);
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
export function cactusRond(graine, taille = 27) {
    const de = tirages(graine);
    return avec(tampon(taille * 2.6, taille * 2.5, taille * 1.3, taille * 2.05, [...de4(CACTUS, FLEUR), '#ffd84a', '#f4f0b8'], (ctx) => {
        volume(ctx, galet(de, 0, -taille * 0.72, taille, taille * 0.86, { bosses: 0.03 }), CACTUS, { ombre: 9, eclat: 5, trait: 2.2 });
        for (const e of [-0.72, -0.4, 0, 0.4, 0.72]) {
            ctx.strokeStyle = CACTUS.sombre; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(e * taille * 0.3, -taille * 1.5); ctx.quadraticCurveTo(e * taille * 1.45, -taille * 0.72, e * taille * 0.5, taille * 0.02); ctx.stroke();
            for (const u of [0.25, 0.5, 0.75]) { ctx.fillStyle = '#f4f0b8'; ctx.fillRect(e * taille * (0.3 + 2.1 * u * (1 - u)) - 1, -taille * 1.5 + u * taille * 1.5, 2.6, 2); }
        }
        fleur(ctx, de, 0, -taille * 1.5, 8);
    }), taille, taille * 0.4, 9);
}
const OS = tons('#4a3420', '#c4ab84', '#eadcb8', '#fffaea');
export function cotes(graine) { // une cage thoracique, à demi dans le sable
    const de = tirages(graine);
    return avec(tampon(170, 96, 78, 80, de4(OS), (ctx) => {
        for (let k = 0; k < 5; k++) { const [x, h] = [-52 + k * 26, [44, 58, 62, 54, 38][k]]; tube(ctx, [[x + 13, -h * 0.55], [x + 21, -h * 0.96], [x + 4, -h], [x - 9, -h * 0.5], [x - 7, 4]].toReversed(), (u) => 4 + 6 * (1 - u), OS, { trait: 1.8 }); }
        tube(ctx, [[-68, -26], [-30, -36], [20, -36], [62, -22], [78, -4]], (u) => 12 - 6 * u, OS, { trait: 2 });
        for (let k = 0; k < 7; k++) { const u = k / 6; volume(ctx, galet(de, -64 + 132 * u, -29 - 11 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.1)) + 10 * u, 6.5 - 2 * u, 7.5 - 3 * u, { bosses: 0.1 }), OS, { ombre: 3.4, eclat: 2, trait: 1.6 }); }
    }), 66, 13, 12);
}
export function crane() { // celui d'une grosse bête à cornes
    return avec(tampon(120, 86, 60, 70, [...de4(OS), '#2a1a10'], (ctx) => {
        for (const c of [-1, 1]) tube(ctx, [[c * 17, -40], [c * 34, -45], [c * 48, -56], [c * 46, -73]], (u) => 13 - 10 * u, OS, { trait: 2 });
        volume(ctx, new Path2D('M-24 -34 Q-24 -56 0 -56 Q24 -56 24 -34 Q23 -26 14 -20 L11 0 Q0 7 -11 0 L-14 -20 Q-23 -26 -24 -34 Z'), OS, { ombre: 7, eclat: 4, trait: 2.4 });
        for (const c of [-1, 1]) { ctx.fillStyle = '#2a1a10'; ctx.fill(new Path2D(c > 0 ? 'M6 -36 L18 -40 Q20 -28 10 -26 Z' : 'M-6 -36 L-18 -40 Q-20 -28 -10 -26 Z')); rond(ctx, c * 4, -8, 2, 3.4, '#2a1a10'); }
        trait(ctx, [[3, -55], [0, -47], [5, -42]], 1.6, OS.encre);
        trait(ctx, [[-8, 1], [-8, -4]], 1.6, OS.encre); trait(ctx, [[0, 4], [0, -1]], 1.6, OS.encre); trait(ctx, [[8, 1], [8, -4]], 1.6, OS.encre);
    }), 32, 10, 10);
}
const GRES = tons('#6a3614', '#b8722e', '#e2a350', '#ffd58a');
export function colonne(graine, haut = 96) { // une colonne en ruine
    const de = tirages(graine);
    return avec(tampon(84, haut + 34, 40, haut + 18, de4(GRES), (ctx) => {
        volume(ctx, new Path2D('M-27 -12 L-27 5 Q0 13 27 5 L27 -12 Q0 -5 -27 -12 Z'), GRES, { ombre: 7, eclat: 3, trait: 2.2 });
        const [g, m, d] = [haut * de(0.86, 1), haut * de(0.68, 0.8), haut * de(0.86, 0.98)];
        const fut = polygone([[-20, -10], [-19, -g], [-9, -g - 5], [-4, -m], [5, -m - 7], [9, -d], [19, -d + 6], [20, -10], [0, -5]]);
        volume(ctx, fut, GRES, { ombre: 0, eclat: 3, trait: 2.4 });
        ctx.save(); ctx.clip(fut);
        ctx.fillStyle = GRES.sombre; ctx.fillRect(9, -haut * 1.2, 14, haut * 1.3);
        ctx.fillStyle = GRES.clair; ctx.fillRect(-15, -haut * 1.2, 5, haut * 1.3);
        for (const x of [-7, 2, 10]) trait(ctx, [[x, -6], [x, -haut * 1.2]], 1.5, GRES.sombre);
        for (let y = -30; y > -haut * 1.1; y -= 25) { ctx.strokeStyle = GRES.encre; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-22, y - 3); ctx.quadraticCurveTo(0, y + 5, 22, y - 3); ctx.stroke(); }
        ctx.restore();
    }), 34, 11, 14);
}
export function pierreTaillee(graine) { // un morceau de colonne, tombé
    const de = tirages(graine);
    return avec(tampon(76, 50, 38, 38, de4(GRES), (ctx) => {
        ctx.rotate(de(-0.2, 0.2));
        volume(ctx, new Path2D('M-28 -24 L18 -26 Q30 -13 20 2 L-26 5 Q-34 -9 -28 -24 Z'), GRES, { ombre: 9, eclat: 4, trait: 2.2 });
        volume(ctx, galet(de, 19, -12, 9, 14, { bosses: 0.04 }), GRES, { ombre: 3, eclat: 2, trait: 1.8 });
        for (const y of [-17, -9, -1]) trait(ctx, [[-28, y], [7, y - 1]], 1.4, GRES.sombre);
    }), 34, 10, 6);
}
const BROUSSE = tons('#5c3412', '#93601f', '#b98434', '#e0b25c');
export function buisson(tourne = 0, taille = 21) { // une boule de brindilles, que le vent roule ; tourne : son angle, radians
    const de = tirages(41);
    return avec(tampon(taille * 2.6, taille * 2.5, taille * 1.3, taille * 2.2, de4(BROUSSE), (ctx) => {
        ctx.translate(0, -taille); ctx.rotate(tourne);
        rond(ctx, 0, 0, taille, taille, BROUSSE.encre); rond(ctx, 0, 0, taille - 2.4, taille - 2.4, BROUSSE.moyen);
        for (let k = 0; k < 9; k++) { const [a, r, e] = [(k / 9) * TOUR, taille * de(0.42, 0.62), de(1.5, 2.4)]; const [cx, cy] = [taille * 0.32 * Math.cos(a), taille * 0.32 * Math.sin(a)]; for (const [large, teinte] of [[4.4, BROUSSE.encre], [2.2, k % 2 ? BROUSSE.clair : BROUSSE.sombre]]) { ctx.strokeStyle = teinte; ctx.lineWidth = large; ctx.beginPath(); ctx.arc(cx, cy, r, a - e / 2, a + e / 2); ctx.stroke(); } }
        for (let k = 0; k < 9; k++) { const a = (k / 9) * TOUR + de(0, 0.5); trait(ctx, [[Math.cos(a) * taille * 0.9, Math.sin(a) * taille * 0.9], [Math.cos(a + 0.2) * taille * 1.14, Math.sin(a + 0.2) * taille * 1.14]], 2, BROUSSE.encre); }
    }), taille * 0.8, taille * 0.3, 6);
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
export function cristaux(graine, taille, teintes) { // un bouquet de prismes : la glace, ou l'obsidienne
    const de = tirages(graine);
    const lames = [[-0.62, 0.55, -0.42], [0.62, 0.6, 0.44], [-0.3, 0.86, -0.17], [0.32, 0.78, 0.22], [0, 1.08, 0.03]];
    return avec(tampon(taille * 2.1, taille * 1.5, taille * 1.05, taille * 1.28, de4(teintes), (ctx) => {
        for (const [x, h, penche] of lames) {
            const [px, long, large] = [x * taille * 0.62, h * taille * de(0.92, 1.08), taille * de(0.22, 0.28)];
            const [c, s] = [Math.sin(penche), -Math.cos(penche)];
            const en = (u, v) => [px + c * long * u - s * large * v, (Math.abs(x) < 0.1 ? 5 : 0) + s * long * u + c * large * v];
            const contour = polygone([en(0, -0.42), en(0.74, -0.5), en(1, 0.08), en(0.76, 0.5), en(0, 0.42)]);
            ctx.lineJoin = 'round'; ctx.strokeStyle = teintes.encre; ctx.lineWidth = 4.4; ctx.stroke(contour);
            ctx.fillStyle = teintes.moyen; ctx.fill(contour);
            ctx.fillStyle = teintes.clair; ctx.fill(polygone([en(0, -0.42), en(0.74, -0.5), en(1, 0.08), en(0.7, -0.1), en(0, -0.08)]));
            ctx.fillStyle = teintes.sombre; ctx.fill(polygone([en(0, 0.2), en(0.7, 0.22), en(1, 0.08), en(0.76, 0.5), en(0, 0.42)]));
        }
    }), taille * 0.7, taille * 0.2, taille * 0.14);
}
export const GLACE = tons('#2a5a94', '#6cb2e8', '#a8e0fa', '#f4fdff');
export const OBSIDIENNE = tons('#140a18', '#2c1a38', '#4a2f5e', '#9a7ab4');
export function bonhomme() { // un bonhomme de neige, à peu près de la taille de Bowser
    const charbon = tons('#141420', '#1e1e2c', '#343448', '#5a5a74');
    const carotte = tons('#6a2408', '#d8601c', '#ff9038', '#ffc070');
    return avec(tampon(92, 112, 46, 98, de4(NEIGE, charbon, carotte, ROUGE, ECORCE), (ctx) => {
        for (const c of [-1, 1]) { const os = [[c * 20, -34], [c * 34, -46], [c * 40, -50]]; trait(ctx, os, 5, ECORCE.encre); trait(ctx, [[c * 33, -45], [c * 35, -54]], 4, ECORCE.encre); trait(ctx, os, 2, ECORCE.moyen); }
        volume(ctx, galet(tirages(3), 0, -20, 28, 24, { bosses: 0.03 }), NEIGE, { ombre: 9, eclat: 4, trait: 2.2 });
        volume(ctx, galet(tirages(4), 0, -57, 20, 18, { bosses: 0.03 }), NEIGE, { ombre: 7, eclat: 3, trait: 2.2 });
        volume(ctx, new Path2D('M-19 -46 Q0 -36 19 -46 L20 -39 Q0 -29 -20 -39 Z'), ROUGE, { ombre: 3, eclat: 2, trait: 1.8 });
        volume(ctx, new Path2D('M8 -40 L18 -41 L21 -22 L12 -21 Z'), ROUGE, { ombre: 3, eclat: 2, trait: 1.8 });
        volume(ctx, new Path2D('M-22 -70 Q0 -62 22 -70 L21 -75 L14 -75 L13 -94 Q0 -98 -13 -94 L-14 -75 L-21 -75 Z'), charbon, { ombre: 5, eclat: 3, trait: 2 });
        for (const [x, y] of [[-7, -61], [7, -61], [0, -26], [0, -15]]) rond(ctx, x, y, 2.6, 3, charbon.encre);
        volume(ctx, new Path2D('M-3 -58 L20 -52 L-2 -51 Z'), carotte, { ombre: 2, eclat: 1.4, trait: 1.5 });
    }), 34, 10, 12);
}

// --- la terre volcanique ---
export function cone(graine, large = 170) { // un petit volcan
    const lave = tons('#5a0e10', '#e0481a', '#ff8a1e', '#ffe04a');
    const h = large * 0.62;
    const de = tirages(graine);
    return avec(tampon(large * 1.16, h + 34, large * 0.58, h + 20, de4(PIERRE.brulee, lave), (ctx) => {
        const flanc = polygone([[-large * 0.5, 0], [-large * 0.36, -h * 0.34], [-large * 0.24, -h * 0.62], [-large * 0.17, -h * 0.97], [large * 0.16, -h * 0.97], [large * 0.25, -h * 0.58], [large * 0.38, -h * 0.3], [large * 0.5, 2], [large * 0.2, h * 0.11], [-large * 0.22, h * 0.1]]);
        volume(ctx, flanc, PIERRE.brulee, { ombre: 0, eclat: 5, trait: 2.6 });
        ctx.save(); ctx.clip(flanc);
        ctx.fillStyle = PIERRE.brulee.sombre; ctx.fill(polygone([[large * 0.03, -h], [large * 0.13, -h * 0.5], [large * 0.1, h * 0.2], [large * 0.6, h * 0.2], [large * 0.3, -h]]));
        for (const [x, y, x2, y2] of [[-0.3, -0.25, -0.2, -0.6], [-0.12, 0.02, -0.12, -0.3], [0.28, -0.08, 0.22, -0.42], [0.16, 0, 0.17, -0.2]]) trait(ctx, [[x * large, y * h], [(x + x2) * 0.5 * large + de(-4, 4), (y + y2) * 0.5 * h], [x2 * large, y2 * h]], 2, PIERRE.brulee.encre);
        ctx.restore();
        volume(ctx, galet(de, 0, -h * 0.97, large * 0.18, h * 0.1, { bosses: 0.08 }), PIERRE.brulee, { ombre: 0, eclat: 4, trait: 2 });
        volume(ctx, galet(de, 0, -h * 0.965, large * 0.135, h * 0.062, { bosses: 0.05 }), lave, { ombre: 0, eclat: 3, trait: 1.6 });
        // la lave qui déborde
        volume(ctx, boucle([[-large * 0.1, -h * 0.95], [large * 0.03, -h * 0.92], [large * 0.04, -h * 0.66], [large * 0.075, -h * 0.4], [large * 0.045, -h * 0.17], [large * 0.0, -h * 0.2], [-large * 0.02, -h * 0.5], [-large * 0.05, -h * 0.56], [-large * 0.075, -h * 0.4], [-large * 0.115, -h * 0.44], [-large * 0.105, -h * 0.7]]), lave, { ombre: 5, eclat: 3, trait: 2 });
    }), large * 0.5, large * 0.12, large * 0.07);
}
// Une plaque de croûte noire, qui flotte sur la lave.
export function croute(graine, rayon) {
    const de = tirages(graine + 60);
    return avec(tampon(rayon * 3, rayon * 2.4, rayon * 1.5, rayon * 1.2, [...de4(PIERRE.brulee), '#a3221a'], (ctx) => {
        ctx.scale(1, 0.72);
        const forme = polygone(Array.from({ length: 8 }, (_, k) => { const a = ((k + de(-0.3, 0.3)) / 8) * TOUR; const r = rayon * de(0.8, 1.15); return [r * Math.cos(a), r * Math.sin(a)]; }));
        ctx.lineJoin = 'round'; ctx.strokeStyle = '#a3221a'; ctx.lineWidth = 7; ctx.stroke(forme);
        volume(ctx, forme, PIERRE.brulee, { ombre: rayon * 0.4, eclat: 2.5, trait: 1.6 });
    }), 0, 0, 0);
}
const BRULE = tons('#120a10', '#2a1c22', '#46323a', '#6e5458');
// Un arbre mort : un tronc, et des branches qui se divisent. mousse : ce qui en pend.
export function arbreMort(graine, haut, teintes = BRULE, { mousse, feuilles } = {}) {
    const de = tirages(graine);
    const bouts = [];
    const large = haut * 1.7;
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
        if (mousse) for (const [x, y] of bouts) if (de() < 0.8) { const l = de(16, 34); volume(ctx, polygone([[x - 13, y + l * 0.18], [x - 7, y - 5], [x + 1, y - 7], [x + 9, y - 4], [x + 13, y + l * 0.12], [x + 11, y + l * 0.62], [x + 8, y + l * 0.3], [x + 5, y + l * 0.85], [x + 2, y + l * 0.42], [x - 2, y + l * 1.1], [x - 5, y + l * 0.45], [x - 9, y + l * 0.72], [x - 10, y + l * 0.3]]), mousse, { ombre: 4, eclat: 2.4, trait: 1.8 }); }
        if (feuilles) for (const [x, y] of bouts) volume(ctx, galet(de, x, y - 2, de(12, 17), de(8, 11)), feuilles, { ombre: 5, eclat: 3, trait: 1.8 });
    }), haut * 0.24, haut * 0.07, haut * 0.1);
}

// --- le marécage ---
export const JONC = tons('#1c2e0c', '#466a1c', '#6d9428', '#a6c444');
export const GRIS = tons('#231c18', '#4c4238', '#736654', '#a89a7c');
export const LICHEN = tons('#1c2e0c', '#4d6b2a', '#7a9638', '#a9bf58');
// Des joncs et des massettes ; penche : de combien le vent les courbe, px.
export function joncs(graine, haut = 78, penche = 0) {
    const de = tirages(graine);
    const massette = tons('#2a1408', '#5a2e14', '#86481f', '#b87038');
    return avec(tampon(haut * 1.3, haut * 1.25 + 14, haut * 0.65, haut * 1.25, de4(JONC, massette), (ctx) => {
        const lames = Array.from({ length: 13 }, (_, k) => { const u = (k / 12) * 2 - 1; return { x: u * haut * 0.2 + de(-3, 3), angle: -Math.PI / 2 + u * 0.42 + de(-0.12, 0.12), long: haut * de(0.55, 0.98) * (1 - 0.2 * Math.abs(u)), rang: de() }; }).sort((a, b) => a.rang - b.rang);
        lames.forEach(({ x, angle, long }, k) => {
            const forme = brin(x, de(-3, 3), angle + (penche * long) / haut / 60, long, 8.5, (angle + Math.PI / 2) * 0.32 + penche / 90);
            ctx.lineJoin = 'round'; ctx.strokeStyle = JONC.encre; ctx.lineWidth = 3.4; ctx.stroke(forme);
            ctx.fillStyle = [JONC.sombre, JONC.moyen, JONC.clair][k < 5 ? 0 : k < 10 ? 1 : 2]; ctx.fill(forme);
        });
        for (const [x, a, h] of [[-0.09, -0.1, 1.06], [0.1, 0.09, 1.16], [0.02, -0.01, 0.9]]) {
            const [bx, by] = [x * haut + Math.sin(a) * haut * h + penche * h, -haut * h];
            trait(ctx, [[x * haut, 0], [x * haut + Math.sin(a) * haut * h * 0.5 + penche * 0.35, -haut * h * 0.5], [bx, by]], 4.6, JONC.encre);
            trait(ctx, [[x * haut, 0], [x * haut + Math.sin(a) * haut * h * 0.5 + penche * 0.35, -haut * h * 0.5], [bx, by]], 1.8, JONC.moyen);
            tube(ctx, [[bx - Math.sin(a) * 3, by + 21], [bx, by + 3]], 8, massette, { trait: 1.8 });
            trait(ctx, [[bx, by], [bx + Math.sin(a) * 8, by - 7]], 2, massette.encre);
        }
    }), haut * 0.3, haut * 0.1, 6);
}
const NENUPHAR = tons('#14300f', '#2f7030', '#4b9a3a', '#86c84e');
const LOTUS = tons('#5a1450', '#d05aa8', '#f59ad0', '#ffe4f4');
export function nenuphar(graine, taille = 26, fleuri = false) {
    const de = tirages(graine);
    const fente = de(0, TOUR);
    return avec(tampon(taille * 2.5, taille * 2.1, taille * 1.25, taille * 1.35, [...de4(NENUPHAR, LOTUS), '#ffd84a'], (ctx) => {
        const bord = Array.from({ length: 23 }, (_, k) => { const a = fente + 0.2 + (k / 22) * (TOUR - 0.4); return [taille * Math.cos(a), taille * 0.62 * Math.sin(a)]; });
        volume(ctx, polygone([[taille * 0.12 * Math.cos(fente), taille * 0.08 * Math.sin(fente)], ...bord]), NENUPHAR, { ombre: 4, eclat: 3, trait: 2 });
        for (let k = 1; k < 8; k++) { const a = fente + (k / 8) * TOUR; trait(ctx, [[0, 0], [taille * 0.74 * Math.cos(a), taille * 0.46 * Math.sin(a)]], 1.4, NENUPHAR.sombre); }
        if (!fleuri) return;
        const s = taille * 0.62;
        for (const [a, l] of [[-2.7, 1], [-0.44, 1], [-2.15, 1.1], [-1, 1.1], [-1.57, 1.2]]) { const p = brin(taille * 0.12, -1, a, s * l, s * 0.62, 0); ctx.strokeStyle = LOTUS.encre; ctx.lineWidth = 3.4; ctx.stroke(p); ctx.fillStyle = LOTUS.moyen; ctx.fill(p); ctx.fillStyle = LOTUS.clair; ctx.fill(brin(taille * 0.12, -1, a, s * l * 0.6, s * 0.3, 0)); }
        for (const a of [-2.4, -0.75, -1.57]) { const p = brin(taille * 0.12, 1, a, s * 0.72, s * 0.5, 0); ctx.strokeStyle = LOTUS.encre; ctx.lineWidth = 2.6; ctx.stroke(p); ctx.fillStyle = LOTUS.sombre; ctx.fill(p); }
        rond(ctx, taille * 0.12, -1, 3, 2.4, '#ffd84a');
    }), 0, 0, 0);
}
export function souche(graine, teintes = ECORCE, large = 50) {
    const de = tirages(graine);
    const coupe = tons(teintes.encre, '#b98a50', '#dcb478', '#f4d8a4');
    return avec(tampon(large * 1.7, large * 1.25, large * 0.85, large * 0.92, de4(teintes, coupe), (ctx) => {
        const h = large * 0.52;
        volume(ctx, boucle([[-large * 0.72, 6], [-large * 0.45, -h * 0.35], [-large * 0.42, -h], [large * 0.42, -h], [large * 0.45, -h * 0.35], [large * 0.74, 7], [large * 0.3, 2], [large * 0.08, 10], [-large * 0.2, 3]]), teintes, { ombre: 8, eclat: 4, trait: 2.3 });
        for (const x of [-0.24, -0.04, 0.2]) trait(ctx, [[x * large, -h * 0.72], [x * large * 1.15, -h * 0.05]], 2, teintes.encre);
        volume(ctx, galet(de, 0, -h, large * 0.43, large * 0.21, { bosses: 0.05 }), coupe, { ombre: 0, eclat: 3, trait: 2.2 });
        for (const r of [0.28, 0.16]) { ctx.strokeStyle = coupe.sombre; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, -h, large * r, large * r * 0.47, 0, 0, TOUR); ctx.stroke(); }
    }), large * 0.6, large * 0.17, 7);
}
export const CHAPEAU = {
    rouge: tons('#4a0c0c', '#b0241c', '#e2452e', '#ff8a5c'), violet: tons('#2a1040', '#6a2f96', '#9a52c8', '#d294f0'),
    lueur: tons('#0a3a50', '#1c93a8', '#3fd4d0', '#c4fff0'), or: tons('#4c2c08', '#c07a14', '#f0b02c', '#ffe27a'),
};
const PIED = tons('#4a3a2c', '#c0a888', '#eadcc0', '#fffaf0');
const PIED_BLEU = tons('#0a3a50', '#5aa8b4', '#a4dcd8', '#e8fff8');
function unChampignon(ctx, x, y, taille, chapeau, pied) {
    const l = taille * 0.34;
    volume(ctx, boucle([[x - l * 0.7, y - taille * 0.55], [x + l * 0.7, y - taille * 0.55], [x + l * 0.75, y - taille * 0.2], [x + l * 1.1, y + 1], [x, y + 3], [x - l * 1.1, y + 1], [x - l * 0.75, y - taille * 0.2]]), pied, { ombre: 4, eclat: 2, trait: 1.9 });
    const dome = boucle([[x - taille * 0.62, y - taille * 0.42], [x - taille * 0.6, y - taille * 0.84], [x - taille * 0.24, y - taille * 1.18], [x + taille * 0.24, y - taille * 1.18], [x + taille * 0.6, y - taille * 0.84], [x + taille * 0.62, y - taille * 0.42], [x, y - taille * 0.3]]);
    volume(ctx, dome, chapeau, { ombre: taille * 0.2, eclat: taille * 0.1, trait: 2.1 });
    ctx.save(); ctx.clip(dome);
    for (const [dx, dy, r] of [[-0.32, -0.72, 0.13], [0.06, -0.92, 0.16], [0.4, -0.66, 0.12], [0.02, -0.55, 0.1]]) rond(ctx, x + dx * taille, y + dy * taille, r * taille, r * taille * 0.82, chapeau.clair);
    ctx.restore();
}
export function champignons(graine, taille = 34, teinte = 'rouge') {
    const de = tirages(graine);
    const [chapeau, pied] = [CHAPEAU[teinte], teinte === 'lueur' ? PIED_BLEU : PIED];
    return avec(tampon(taille * 3.2, taille * 1.9, taille * 1.5, taille * 1.6, de4(chapeau, pied), (ctx) => {
        if (graine % 2) unChampignon(ctx, -taille * 0.78, -2, taille * 0.55, chapeau, pied);
        unChampignon(ctx, 0, 0, taille, chapeau, pied);
        unChampignon(ctx, taille * 0.74, 3, taille * 0.62, chapeau, pied);
    }), taille * 0.9, taille * 0.25, 6);
}

// --- la forêt sombre ---
const FEUILLAGE = { nuit: tons('#071c24', '#12403c', '#1c5c4a', '#2f8058'), violet: tons('#170c2c', '#38245a', '#543a7e', '#7e5caa') };
const VIEUX = tons('#140e18', '#33262e', '#523e42', '#7c6058');
// Un grand arbre : des racines, un tronc noueux, avec ou sans visage, et un feuillage en boules serrées, chacune finie en pointes.
export function grandArbre(graine, haut = 250, { teinte = 'nuit', visage = false } = {}) {
    const de = tirages(graine);
    const feuilles = FEUILLAGE[teinte];
    const [demi, l] = [haut * 0.44, haut * 0.115];
    return avec(tampon(demi * 2 + 24, haut + 34, demi + 12, haut + 18, [...de4(feuilles, VIEUX), '#ffc83c', '#ffef9a'], (ctx) => {
        volume(ctx, boucle([[-l * 2.3, 7], [-l * 1.25, -haut * 0.045], [-l * 0.86, -haut * 0.2], [-l * 1.0, -haut * 0.42], [-l * 1.4, -haut * 0.56], [l * 1.4, -haut * 0.56], [l * 0.95, -haut * 0.42], [l * 0.9, -haut * 0.2], [l * 1.35, -haut * 0.045], [l * 2.4, 8], [l * 1.1, 2], [l * 0.35, 12], [-l * 0.4, 3], [-l * 1.0, 11]]), VIEUX, { ombre: 10, eclat: 5, trait: 2.6 });
        for (const x of [-0.5, -0.12, 0.34, 0.62]) trait(ctx, [[x * l * 1.3, -2], [x * l + de(-3, 3), -haut * 0.13], [x * l * 0.9 + de(-3, 3), -haut * 0.38]], 2, VIEUX.encre);
        if (visage) { // des yeux et une bouche dans l'écorce
            const y = -haut * 0.27;
            for (const c of [-1, 1]) { ctx.fillStyle = VIEUX.encre; ctx.fill(new Path2D(`M${c * l * 0.16} ${y + 3} L${c * l * 0.66} ${y - 9} Q${c * l * 0.78} ${y + 7} ${c * l * 0.4} ${y + 9} Z`)); rond(ctx, c * l * 0.44, y + 2, 3.2, 3.6, '#ffc83c'); rond(ctx, c * l * 0.44, y + 2, 1.4, 1.8, '#ffef9a'); }
            const b = -haut * 0.15;
            ctx.fillStyle = VIEUX.encre; ctx.fill(polygone([[-l * 0.62, b - 6], [-l * 0.3, b - 1], [-l * 0.14, b - 5], [l * 0.08, b], [l * 0.26, b - 5], [l * 0.62, b - 7], [l * 0.42, b + 8], [l * 0.16, b + 5], [0, b + 12], [-l * 0.2, b + 6], [-l * 0.44, b + 9]]));
        }
        const boules = [[-0.66, 0.52, 0.32], [0.66, 0.54, 0.31], [0, 0.5, 0.36], [-0.42, 0.7, 0.36], [0.44, 0.71, 0.35], [0, 0.82, 0.4], [-0.2, 0.62, 0.3], [0.24, 0.6, 0.28]];
        for (const [x, y, r] of boules) {
            const [cx, cy, R] = [x * demi, -haut * y, r * demi * 1.25];
            const n = 15;
            const pointes = Array.from({ length: 2 * n }, (_, k) => { const a = (k / (2 * n)) * TOUR + de(-0.05, 0.05); const rr = R * (k % 2 ? 0.88 : 1.06 + de(-0.04, 0.05)); return [cx + rr * Math.cos(a), cy + rr * 0.8 * Math.sin(a)]; });
            const forme = polygone(pointes);
            volume(ctx, forme, feuilles, { ombre: R * 0.42, eclat: 4, trait: 2.3 });
            ctx.save(); ctx.clip(forme);
            for (let k = 0; k < 9; k++) { const [a, d] = [de(0, TOUR), de(0.1, 0.75)]; touffe(ctx, de, cx + R * d * Math.cos(a) - R * 0.12, cy + R * 0.7 * d * Math.sin(a), R * 0.2, d * Math.sin(a) + 0.6 * Math.cos(a) > 0.1 ? feuilles.sombre : feuilles.clair, { brins: 5, ouvre: 1.2 }); }
            ctx.restore();
        }
    }), haut * 0.33, haut * 0.085, haut * 0.09);
}
const FOUGERE = tons('#071c24', '#1f6a4c', '#349a5c', '#74cc6a');
export function fougere(graine, taille = 46) {
    const de = tirages(graine);
    return avec(tampon(taille * 2.5, taille * 1.7, taille * 1.25, taille * 1.35, de4(FOUGERE), (ctx) => {
        for (const [a, l] of [[-2.05, 0.85], [-1.1, 0.85], [-1.57, 0.95], [-2.7, 1], [-0.44, 1], [-2.35, 0.78], [-0.8, 0.78]]) palme(ctx, 0, 0, a + de(-0.1, 0.1), taille * l, taille * 0.34, l > 0.8 ? FOUGERE : { ...FOUGERE, moyen: FOUGERE.clair, sombre: FOUGERE.moyen });
    }), taille * 0.6, taille * 0.18, 5);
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
export function fleurs(graine, taille = 7) { // trois fleurs des prés
    const de = tirages(graine);
    const teintes = [tons('#5c4a08', '#d8a81c', '#ffdc3c', '#fff4a4'), tons('#5a5060', '#c8c4dc', '#f4f2ff', '#ffffff'), FLEUR][graine % 3];
    return avec(tampon(taille * 8, taille * 6, taille * 4, taille * 4.8, [...de4(teintes), ...Object.values(MOUSSE), '#ff9c1c'], (ctx) => {
        for (const [x, y] of [[-1.7, -1.7], [0.2, -2.9], [1.9, -1.4]]) { trait(ctx, [[x * taille * 0.5, 0], [x * taille, y * taille]], 2.4, MOUSSE.encre); fleur(ctx, de, x * taille, y * taille, taille, teintes, '#ff9c1c'); }
    }), 0, 0, 0);
}

// --- les touffes des lisières ---
export function herbes(graine, taille, teintes) { // une touffe du sol, qui déborde sur ce qui la touche
    const de = tirages(graine);
    return avec(tampon(taille * 3, taille * 2.1, taille * 1.5, taille * 1.7, teintes, (ctx) => {
        teintes.forEach((teinte, n) => touffe(ctx, de, de(-3, 3), -n, taille * (1.15 - 0.22 * n), teinte, { brins: 10 - 2 * n, ouvre: 1.4 - 0.12 * n }));
    }), 0, 0, 0);
}
