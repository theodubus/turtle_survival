// Les sols des biomes : chacun une tuile calculée, qui se répète sans couture et déborde de l'écran du jeu, si bien qu'on n'y voit jamais deux fois le même motif. Tous ont des détails de trois tailles : de grandes taches,
// un dessin moyen (rides du sable, congères, plaques de roche, touffes), et de petites choses éparses (galets, brindilles, éclats). Celui de la prairie est l'image du jeu.
import { TOUR, borner, brin, bruit, enAplats, galet, lisse, pinceauDe, reste, rvb, semis, tirages, toile, touffe, volume } from './dessin.js';

export const COTE = 1024; // px : le côté d'une tuile

// Les teintes de chaque sol, de la plus sombre à la plus claire
export const TEINTES_DU_SOL = {
    plage: { trait: '#cfa65c', ombre: '#e3c27a', moyen: '#efd592', clair: '#f8e7b2', encre: '#8a6432' },
    desert: { trait: '#c8782e', ombre: '#e29a42', moyen: '#f0b355', clair: '#fbcd7c', encre: '#7c4218' },
    neige: { trait: '#93b9e2', ombre: '#bcd9f2', moyen: '#dceefa', clair: '#f8fdff', encre: '#4c6c9c' },
    volcan: { joint: '#2a1c2e', sombre: '#41303f', moyen: '#54404d', clair: '#675059', arete: '#8a6c70', braise: '#a62a1a', feu: '#f0641c', coeur: '#ffc23c' },
    marais: { boue: '#5c4222', vase: '#75572b', seche: '#8f6d38', sombre: '#45611a', moyen: '#5f8420', clair: '#82a828', vif: '#b6d23c', encre: '#33280f' },
    foret: { fond: '#12383a', sombre: '#184a44', moyen: '#20604e', clair: '#2f7c58', vif: '#54a662', encre: '#0b2428', mauve: '#7c4f94', roux: '#c0703a' },
};

// Dessine en (x, y) sur une tuile, et de l'autre côté ce qui en dépasse.
function surLaTuile(ctx, large, haute, x, y, portee, dessiner) {
    for (const dx of [-large, 0, large]) for (const dy of [-haute, 0, haute]) {
        const [px, py] = [x + dx, y + dy];
        if (px + portee < 0 || px - portee > large || py + portee < 0 || py - portee > haute) continue;
        ctx.save();
        ctx.translate(px, py);
        dessiner(ctx);
        ctx.restore();
    }
}
// Sème des formes sur une tuile : dessiner(ctx, de, n) dessine la n-ième autour de (0, 0), la même des deux côtés d'un bord.
function semer(ctx, large, haute, graine, ecart, portee, dessiner, options) {
    semis(graine, large, haute, ecart, options).forEach(([x, y], n) => surLaTuile(ctx, large, haute, x, y, portee, (c) => dessiner(c, tirages(graine * 1000 + n), n)));
}

// Remplit une tuile, pixel par pixel : teinteEn(x, y) rend une teinte, ou rien là où le sol manque.
function remplir(large, haute, teinteEn) {
    const canvas = toile(large, haute);
    const ctx = pinceauDe(canvas);
    const image = ctx.createImageData(large, haute);
    for (let y = 0, o = 0; y < haute; y++) for (let x = 0; x < large; x++, o += 4) { const teinte = teinteEn(x, y); if (!teinte) continue; const [r, v, b] = rvb(teinte); image.data[o] = r; image.data[o + 1] = v; image.data[o + 2] = b; image.data[o + 3] = 255; }
    ctx.putImageData(image, 0, 0);
    return [canvas, ctx];
}

// Un caillou posé, son ombre à droite.
function caillou(ctx, de, taille, tons, ombre) {
    ctx.fillStyle = ombre;
    ctx.fill(galet(de, taille * 0.45, taille * 0.4, taille * 1.05, taille * 0.6));
    volume(ctx, galet(de, 0, 0, taille, taille * 0.72), tons, { ombre: taille * 0.45, eclat: taille * 0.25, trait: 1.4 });
}

// Le sable : de grandes nappes claires et sombres, des rides que le vent y fait par endroits, puis de petites choses.
function sable(large, haute, graine, tons, { pas, force, choses }) {
    const [nappe, grain, penche, tremble, ou] = [[330, 1.6], [95, 1.6], [170, 1], [48, 1], [210, 1.5]].map(([maille, plat], n) => bruit(graine + n, maille, large, haute, plat));
    const [canvas, ctx] = remplir(large, haute, (x, y) => {
        const rang = reste((y + 30 * penche(x, y) + 7 * tremble(x, y)) / pas, 1);
        const w = 0.2 * force * lisse((ou(x, y) + 0.02) / 0.38);
        if (w > 0.03 && rang < w) return tons.trait;
        if (w > 0.03 && rang < 2.4 * w) return tons.clair;
        const v = nappe(x, y) + 0.3 * grain(x, y);
        return v > 0.24 ? tons.clair : v < -0.26 ? tons.ombre : tons.moyen;
    });
    choses(ctx);
    return enAplats(canvas, Object.values(tons).concat(tons.plus ?? []));
}

const SOLS = {
    plage: (large, haute, graine) => sable(large, haute, graine, { ...TEINTES_DU_SOL.plage, plus: ['#ffffff', '#f3a48c', '#d9705c', '#b9b0a0', '#ded7c8', '#8f8678'] }, { pas: haute / Math.round(haute / 17), force: 0.62, choses: (ctx) => {
        const t = TEINTES_DU_SOL.plage;
        semer(ctx, large, haute, graine + 10, 46, 4, (c, de) => { c.fillStyle = de() < 0.5 ? t.trait : t.clair; for (let k = 0; k < 3; k++) c.fillRect(de(-9, 9), de(-6, 6), 2, 2); });
        semer(ctx, large, haute, graine + 11, 150, 14, (c, de) => caillou(c, de, de(3.5, 6.5), { encre: t.encre, sombre: '#8f8678', moyen: '#b9b0a0', clair: '#ded7c8' }, t.trait));
        semer(ctx, large, haute, graine + 12, 260, 14, (c, de) => { // un petit coquillage
            c.rotate(de(-0.9, 0.9));
            const chemin = new Path2D('M0 6 L-8 -2 Q-6 -9 0 -9 Q6 -9 8 -2 Z');
            volume(c, chemin, { encre: t.encre, sombre: '#d9705c', moyen: '#f3a48c', clair: '#ffffff' }, { ombre: 3, eclat: 2, trait: 1.5 });
            c.strokeStyle = '#d9705c'; c.lineWidth = 1;
            for (const a of [-4, 0, 4]) { c.beginPath(); c.moveTo(0, 5); c.lineTo(a, -7); c.stroke(); }
        });
    } }),

    desert: (large, haute, graine) => sable(large, haute, graine, { ...TEINTES_DU_SOL.desert, plus: ['#b8683a', '#d8905a', '#8e4a26', '#a88a3a', '#cdb04c'] }, { pas: haute / Math.round(haute / 21), force: 1, choses: (ctx) => {
        const t = TEINTES_DU_SOL.desert;
        semer(ctx, large, haute, graine + 10, 54, 5, (c, de) => { c.fillStyle = de() < 0.6 ? t.trait : t.clair; for (let k = 0; k < 3; k++) c.fillRect(de(-9, 9), de(-6, 6), 2, 2); });
        semer(ctx, large, haute, graine + 11, 140, 18, (c, de) => caillou(c, de, de(4, 8), { encre: t.encre, sombre: '#8e4a26', moyen: '#b8683a', clair: '#d8905a' }, t.trait));
        semer(ctx, large, haute, graine + 12, 230, 20, (c, de) => { const s = de(11, 17); touffe(c, de, 0, 0, s, t.encre, { brins: 7, ouvre: 1.1 }); touffe(c, de, 0, -1, s * 0.9, '#a88a3a', { brins: 7, ouvre: 1 }); touffe(c, de, 0, -1, s * 0.6, '#cdb04c', { brins: 4, ouvre: 0.8 }); });
    } }),

    neige: (large, haute, graine) => {
        const t = TEINTES_DU_SOL.neige;
        const [nappe, grain, crete, ou] = [[300, 1.7], [80, 1.7], [190, 1.4], [240, 1.3]].map(([maille, plat], n) => bruit(graine + n, maille, large, haute, plat));
        const pas = haute / Math.round(haute / 78);
        const [canvas, ctx] = remplir(large, haute, (x, y) => {
            // les congères : une crête claire, son ombre bleue dessous, qui s'efface vers le bas
            const rang = reste((y + 62 * crete(x, y) + 9 * grain(x, y)) / pas, 1);
            const w = lisse((ou(x, y) - 0.02) / 0.35);
            if (w > 0.05) {
                if (rang < 0.045 * w) return t.trait;
                if (rang < 0.2 * w) return t.ombre;
                if (rang > 1 - 0.13 * w) return t.clair;
            }
            const v = nappe(x, y) + 0.32 * grain(x, y);
            return v > 0.12 ? t.clair : v < -0.38 ? t.ombre : t.moyen;
        });
        semer(ctx, large, haute, graine + 10, 58, 8, (c, de) => { // des éclats
            const s = de(2.5, 5);
            c.fillStyle = de() < 0.55 ? '#ffffff' : t.trait;
            c.fill(new Path2D(`M0 ${-s} L1 -1 L${s} 0 L1 1 L0 ${s} L-1 1 L${-s} 0 L-1 -1 Z`));
        });
        semer(ctx, large, haute, graine + 11, 210, 20, (c, de) => { const s = de(9, 14); touffe(c, de, 0, 0, s + 2, t.encre, { brins: 6, ouvre: 1 }); touffe(c, de, 0, 0, s, '#7fa8a0', { brins: 6, ouvre: 0.9 }); c.fillStyle = t.clair; c.fill(galet(de, 0, 3, s * 0.9, 3.5)); });
        semer(ctx, large, haute, graine + 12, 240, 18, (c, de) => { const s = de(6, 10); caillou(c, de, s, { encre: t.encre, sombre: '#6d83a8', moyen: '#8fa5c4', clair: '#b3c4dc' }, t.ombre); c.fillStyle = '#f8fdff'; c.fill(galet(de, -1, -s * 0.45, s * 0.8, s * 0.34)); });
        return enAplats(canvas, [...Object.values(t), '#ffffff', '#7fa8a0', '#6d83a8', '#8fa5c4', '#b3c4dc']);
    },

    volcan: (large, haute, graine, garder) => {
        const t = TEINTES_DU_SOL.volcan;
        const germes = semis(graine, large, haute, 62, { plat: 0.72, essais: 20 });
        const maille = 64;
        const [colonnes, lignes] = [large / maille, haute / maille];
        const cases = Array.from({ length: Math.ceil(colonnes) * Math.ceil(lignes) }, () => []);
        germes.forEach(([x, y], n) => cases[Math.floor(y / maille) * Math.ceil(colonnes) + Math.floor(x / maille)].push([x, y, n]));
        const [tordX, tordY, chaud, tache, fissure] = [[70, 1], [70, 1], [260, 1.2], [36, 1.3], [130, 1]].map(([m, plat], n) => bruit(graine + 1 + n, m, large, haute, plat));
        const [cs, ls] = [Math.ceil(colonnes), Math.ceil(lignes)];
        const gardees = garder && germes.map(([x, y]) => garder(x, y)); // sans les autres plaques, on voit ce qui est dessous
        const teinteDe = germes.map((_, n) => { const u = tirages(graine * 77 + n)(); return u < 0.3 ? t.sombre : u < 0.75 ? t.moyen : t.clair; });
        const [canvas, ctx] = remplir(large, haute, (x, y) => {
            const [px, py] = [x + 13 * tordX(x, y), y + 10 * tordY(x, y)];
            const [i, j] = [Math.floor(px / maille), Math.floor(py / maille)];
            let [d1, d2, vx, vy, qui, wx, wy] = [1e9, 1e9, 0, 0, 0, 0, 0];
            for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
                const [ci, cj] = [reste(i + di, cs), reste(j + dj, ls)];
                const [ox, oy] = [Math.floor((i + di) / cs) * large, Math.floor((j + dj) / ls) * haute];
                for (const [gx, gy, n] of cases[cj * cs + ci]) {
                    const [dx, dy] = [px - gx - ox, (py - gy - oy) / 0.72];
                    const d = dx * dx + dy * dy;
                    if (d < d1) { d2 = d1; wx = vx; wy = vy; d1 = d; vx = dx; vy = dy; qui = n; } else if (d < d2) { d2 = d; wx = dx; wy = dy; }
                }
            }
            if (gardees && !gardees[qui]) return null;
            const bord = (d2 - d1) / (2 * Math.hypot(vx - wx, vy - wy)); // px, jusqu'au joint
            const c = chaud(x, y) - 0.16;
            const ouvre = c > 0 ? 1.6 + 7 * lisse(c / 0.6) * (0.75 + 0.5 * fissure(x, y)) : 0; // là où la roche est chaude, le joint s'ouvre sur la braise
            if (ouvre && bord < ouvre) return bord < ouvre * 0.34 && ouvre > 3 ? t.coeur : bord < ouvre * 0.72 ? t.feu : t.braise;
            if (bord < ouvre + 1.9) return t.joint;
            const tourne = (wx - vx) + (wy - vy); // de quel côté est ce bord de la plaque : la lumière vient d'en haut à gauche
            if (bord < ouvre + 4.2) return tourne > 0 ? t.arete : t.joint;
            const u = tache(x, y);
            return u > 0.42 ? (teinteDe[qui] === t.clair ? t.moyen : t.clair) : u < -0.5 ? t.sombre : teinteDe[qui];
        });
        ctx.globalCompositeOperation = 'source-atop';
        semer(ctx, large, haute, graine + 10, 120, 16, (c, de) => caillou(c, de, de(3.5, 7.5), { encre: t.joint, sombre: t.sombre, moyen: t.clair, clair: t.arete }, t.joint));
        semer(ctx, large, haute, graine + 11, 60, 10, (c, de) => { c.strokeStyle = t.joint; c.lineWidth = 1.6; c.beginPath(); c.moveTo(de(-9, -4), de(-5, 5)); c.lineTo(de(-2, 2), de(-3, 3)); c.lineTo(de(4, 9), de(-5, 5)); c.stroke(); });
        return enAplats(canvas, Object.values(t));
    },

    marais: (large, haute, graine) => {
        const t = TEINTES_DU_SOL.marais;
        const [nappe, detail, humide] = [[230, 1.4], [60, 1.4], [120, 1.5]].map(([maille, plat], n) => bruit(graine + n, maille, large, haute, plat));
        const nu = (x, y) => nappe(x, y) + 0.35 * detail(x, y); // au-dessus de 0,1 : de la boue nue
        const [canvas, ctx] = remplir(large, haute, (x, y) => {
            const v = nu(x, y);
            if (v < 0.02) return t.sombre;
            if (v < 0.07) return t.encre;
            const h = humide(x, y) + 0.25 * detail(x, y);
            return h > 0.3 ? t.boue : h < -0.32 ? t.seche : t.vase;
        });
        semer(ctx, large, haute, graine + 9, 44, 14, (c, de) => { // les craquelures et les bulles de la boue
            if (de() < 0.5) { c.strokeStyle = t.boue; c.lineWidth = 2; c.beginPath(); c.moveTo(de(-11, -6), de(-3, 3)); c.quadraticCurveTo(0, de(-7, 7), de(6, 11), de(-3, 3)); c.stroke(); } else { c.fillStyle = t.boue; c.beginPath(); c.ellipse(0, 0, 5, 3.4, 0, 0, TOUR); c.fill(); c.fillStyle = t.seche; c.beginPath(); c.ellipse(-0.6, -0.9, 3.4, 2, 0, 0, TOUR); c.fill(); }
        }, { ou: (x, y) => (nu(x, y) > 0.14 ? 0.8 : 0) });
        const couche = (n, ecart, taille, teinte, seuil, options) => semer(ctx, large, haute, graine + n, ecart, taille * 1.8, (c, de) => touffe(c, de, 0, 0, taille * de(0.75, 1.25), teinte, options), { ou: (x, y) => (nu(x, y + 6) < seuil ? 0.92 : 0) });
        couche(10, 17, 17, t.moyen, 0.03, { brins: 9, ouvre: 1.45 });
        couche(11, 30, 19, t.sombre, -0.02, { brins: 9, ouvre: 1.4 });
        couche(12, 27, 18, t.clair, -0.02, { brins: 8, ouvre: 1.4 });
        couche(13, 74, 14, t.vif, -0.12, { brins: 6, ouvre: 1.2 });
        return enAplats(canvas, Object.values(t));
    },

    foret: (large, haute, graine) => {
        const t = TEINTES_DU_SOL.foret;
        const [nappe, detail] = [[260, 1.4], [70, 1.4]].map(([maille, plat], n) => bruit(graine + n, maille, large, haute, plat));
        const v = (x, y) => nappe(x, y) + 0.4 * detail(x, y);
        const [canvas, ctx] = remplir(large, haute, (x, y) => { const u = v(x, y); return u > 0.12 ? t.moyen : u < -0.22 ? t.fond : t.sombre; });
        const couche = (n, ecart, taille, teinte, ou, options) => semer(ctx, large, haute, graine + n, ecart, taille * 1.8, (c, de) => touffe(c, de, 0, 0, taille * de(0.75, 1.25), teinte, options), { ou });
        couche(10, 21, 17, t.sombre, (x, y) => (v(x, y) < 0 ? 0.9 : 0.2), { brins: 8, ouvre: 1.45 });
        couche(11, 24, 18, t.moyen, (x, y) => (v(x, y) > -0.15 ? 0.9 : 0.15), { brins: 9, ouvre: 1.45 });
        couche(12, 34, 17, t.clair, (x, y) => borner(0.15 + 2.6 * v(x, y)), { brins: 8, ouvre: 1.35 });
        couche(13, 90, 13, t.vif, (x, y) => (v(x, y) > 0.1 ? 0.8 : 0.1), { brins: 6, ouvre: 1.2 });
        semer(ctx, large, haute, graine + 14, 78, 14, (c, de) => { // des feuilles mortes
            c.rotate(de(0, TOUR));
            const l = de(7, 11);
            c.fillStyle = t.encre; c.fill(brin(-l / 2 - 1, 1, 0, l + 2, l * 0.85, 0.12));
            c.fillStyle = de() < 0.5 ? t.mauve : t.roux; c.fill(brin(-l / 2, 0, 0, l, l * 0.6, 0.12));
        }, { ou: () => 0.7 });
        return enAplats(canvas, Object.values(t));
    },
};
export const NOMS_DES_SOLS = Object.keys(SOLS);

// La tuile d'un sol, de large sur haute px, qui se répète dans les deux sens.
// garder(x, y), pour la roche seulement : les plaques qui restent, chacune entière, selon son milieu.
export const creerSol = (nom, { large = COTE, haute = COTE, graine = 1, garder } = {}) => SOLS[nom](large, haute, graine, garder);
