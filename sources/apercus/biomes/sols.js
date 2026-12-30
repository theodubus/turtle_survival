// Les sols des biomes : chacun une tuile calculée, qui se répète sans couture et déborde de l'écran du jeu, si bien qu'on n'y voit jamais deux fois le même motif. Celui de la prairie est l'image du jeu.
// Ils restent calmes, pour que l'on voie d'abord ce qui bouge dessus : de grandes taches de deux ou trois tons voisins, et, de loin en loin, un petit signe du biome (une ride du sable, une touffe, un galet).
import { TOUR, brin, champ, enAplats, enMemoire, galet, lisse, pinceauDe, reste, rvb, semis, tirages, toile, touffe, volume } from './dessin.js';

export const COTE = 1024; // px : le côté d'une tuile

// Les teintes de chaque sol, de la plus sombre à la plus claire ; encre : le contour des petites choses
export const TEINTES_DU_SOL = {
    prairie: { encre: '#7f9a1a', ombre: '#84a90c', moyen: '#8db30f', clair: '#97bc18', vif: '#a8c92e', joint: '#93a648', dalle: '#a9b765', jour: '#b6c276' },
    plage: { trait: '#dfc07e', ombre: '#ead092', moyen: '#f1da9e', clair: '#f6e4b0', encre: '#a8864e' },
    desert: { trait: '#d9953f', ombre: '#e6a64f', moyen: '#eeb45e', clair: '#f3c072', encre: '#9a5a26' },
    neige: { trait: '#b9d4ec', ombre: '#d5e7f6', moyen: '#e6f2fb', clair: '#f4faff', encre: '#7f9cc2' },
    volcan: { joint: '#34273a', sombre: '#46384a', moyen: '#4d3e50', clair: '#554557', braise: '#8c2c20', feu: '#d9581e' },
    marais: { encre: '#4d5a22', vase: '#7a6236', seche: '#846c3e', sombre: '#5c7a28', moyen: '#66862c', clair: '#729235' },
    foret: { fond: '#1b4a45', sombre: '#205349', moyen: '#255d50', clair: '#2d6a58', roux: '#8a5f42' },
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

// Remplit une tuile, pixel par pixel : teinteEn(x, y, champs) rend une teinte, telle qu'un canvas la range, ou 0 là où le sol manque ; champs : la ligne y de chaque bruit.
function remplir(large, haute, bruits, teinteEn) {
    const canvas = toile(large, haute);
    const ctx = pinceauDe(canvas);
    const image = ctx.createImageData(large, haute);
    const memoire = new Uint32Array(image.data.buffer);
    for (let y = 0, o = 0; y < haute; y++) { const champs = bruits.map((ligne) => ligne(y)); for (let x = 0; x < large; x++) memoire[o++] = teinteEn(x, y, champs); }
    ctx.putImageData(image, 0, 0);
    return [canvas, ctx];
}
// Les champs d'un sol, un par [taille des bosses, aplatissement] ; et ses teintes, telles qu'un canvas les range.
const champsDe = (graine, large, haute, ...tailles) => tailles.map(([maille, plat], n) => champ(graine + n, maille, large, haute, plat));
const enCouleurs = (teintes) => Object.fromEntries(Object.entries(teintes).map(([nom, teinte]) => [nom, enMemoire(rvb(teinte))]));

// Un caillou posé, son ombre à droite.
function caillou(ctx, de, taille, tons, ombre) {
    ctx.fillStyle = ombre;
    ctx.fill(galet(de, taille * 0.45, taille * 0.4, taille * 1.05, taille * 0.6));
    volume(ctx, galet(de, 0, 0, taille, taille * 0.72), tons, { ombre: taille * 0.45, eclat: taille * 0.25, trait: 1.2 });
}
// Quelques rides, l'une sous l'autre : ce que le vent laisse dans le sable ou la neige. combien, ecart et long, px.
function rides(ctx, de, { combien, ecart, long, gros, teinte }) {
    ctx.strokeStyle = teinte; ctx.lineCap = 'round'; ctx.lineWidth = gros;
    for (let k = 0; k < combien; k++) {
        const [x, l] = [de(-0.3, 0.3) * long, long * de(0.55, 1) * (k % 2 ? 0.7 : 1)];
        const y = (k - (combien - 1) / 2) * ecart;
        ctx.beginPath();
        ctx.moveTo(x - l / 2, y + 2);
        ctx.bezierCurveTo(x - l / 5, y - ecart * 0.6, x + l / 5, y + ecart * 0.5, x + l / 2, y - 1);
        ctx.stroke();
    }
}

// Le sable : de grandes nappes à peine plus claires ou plus sombres, quelques rides, puis de petites choses.
function sable(large, haute, graine, t, lesRides, choses, plus = []) {
    const c = enCouleurs(t);
    const [canvas, ctx] = remplir(large, haute, champsDe(graine, large, haute, [330, 1.6], [95, 1.6]), (x, _y, [nappe, grain]) => { const v = nappe[x] + 0.18 * grain[x]; return v > 0.26 ? c.clair : v < -0.32 ? c.ombre : c.moyen; });
    semer(ctx, large, haute, graine + 10, lesRides.tousLes, lesRides.long, (p, de) => rides(p, de, { ...lesRides, combien: 2 + Math.floor(de(0, 2)), teinte: t.trait }));
    choses(ctx);
    return enAplats(canvas, [...Object.values(t), ...plus]);
}

const SOLS = {
    // La prairie du jeu, en plus calme : la même herbe et les mêmes dalles, les unes à peine plus claires que l'autre.
    prairie: (large, haute, graine) => {
        const t = TEINTES_DU_SOL.prairie;
        const c = enCouleurs(t);
        const [canvas, ctx] = remplir(large, haute, champsDe(graine, large, haute, [280, 1.4], [80, 1.4]), (x, _y, [nappe, detail]) => { const u = nappe[x] + 0.24 * detail[x]; return u > 0.24 ? c.clair : u < -0.28 ? c.ombre : c.moyen; });
        semer(ctx, large, haute, graine + 9, 330, 120, (p, de) => { // un bout de l'ancien pavage : deux à quatre dalles, sur une ou deux rangées
            for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]].slice(0, 2 + Math.floor(de(0, 3)))) {
                const [x, y] = [i * 60 - 30 + de(-2, 2), j * 56 - 28 + de(-2, 2)];
                const [l, h, r] = [de(23, 26), de(21, 24), 7];
                const dalle = (grandir) => { p.beginPath(); p.roundRect(x - l - grandir, y - h - grandir, 2 * (l + grandir), 2 * (h + grandir), r); p.fill(); };
                p.fillStyle = t.joint; dalle(2);
                p.fillStyle = de() < 0.5 ? t.dalle : t.jour; dalle(0);
            }
            for (let k = 0; k < 5; k++) touffe(p, de, de(-62, 62), de(-40, 62), de(12, 16), t.moyen, { brins: 7, ouvre: 1.3 }); // l'herbe les reprend
        });
        semer(ctx, large, haute, graine + 10, 92, 26, (p, de) => touffe(p, de, 0, 0, de(13, 17), de() < 0.4 ? t.encre : t.vif, { brins: 7, ouvre: 1.3 }));
        return enAplats(canvas, Object.values(t));
    },

    plage: (large, haute, graine) => sable(large, haute, graine, TEINTES_DU_SOL.plage, { tousLes: 250, long: 92, ecart: 13, gros: 2.4 }, (ctx) => {
        semer(ctx, large, haute, graine + 11, 380, 14, (c, de) => caillou(c, de, de(4, 6), { encre: '#a8864e', sombre: '#b8ab92', moyen: '#cfc4ac', clair: '#e4dcc8' }, TEINTES_DU_SOL.plage.trait));
    }, ['#b8ab92', '#cfc4ac', '#e4dcc8']),

    desert: (large, haute, graine) => sable(large, haute, graine, TEINTES_DU_SOL.desert, { tousLes: 215, long: 130, ecart: 15, gros: 2.8 }, (ctx) => {
        semer(ctx, large, haute, graine + 11, 360, 18, (c, de) => caillou(c, de, de(4.5, 7), { encre: '#9a5a26', sombre: '#b8703a', moyen: '#cc8448', clair: '#dd9a5e' }, TEINTES_DU_SOL.desert.trait));
    }, ['#b8703a', '#cc8448', '#dd9a5e']),

    neige: (large, haute, graine) => {
        const t = TEINTES_DU_SOL.neige;
        const c = enCouleurs(t);
        const [canvas, ctx] = remplir(large, haute, champsDe(graine, large, haute, [300, 1.7], [80, 1.7]), (x, _y, [nappe, grain]) => { const v = nappe[x] + 0.2 * grain[x]; return v > 0.02 ? c.clair : v < -0.42 ? c.ombre : c.moyen; });
        semer(ctx, large, haute, graine + 10, 270, 100, (p, de) => rides(p, de, { combien: 2, ecart: 16, long: 120, gros: 3, teinte: t.ombre }));
        semer(ctx, large, haute, graine + 11, 170, 8, (p, de) => { const s = de(3, 5); p.fillStyle = t.trait; p.fill(new Path2D(`M0 ${-s} L1 -1 L${s} 0 L1 1 L0 ${s} L-1 1 L${-s} 0 L-1 -1 Z`)); }); // un éclat
        return enAplats(canvas, Object.values(t));
    },

    // De grandes plaques de roche ; là où elle est chaude, un filet de braise entre elles. garder(x, y), par le milieu d'une plaque : les autres manquent, et l'on voit ce qui est dessous.
    volcan: (large, haute, graine, garder) => {
        const t = TEINTES_DU_SOL.volcan;
        const c = enCouleurs(t);
        const PLAT = 0.72; // vues de biais, les plaques sont plus larges que hautes
        const germes = semis(graine, large, haute, 122, { plat: PLAT, essais: 20 });
        const gardees = germes.map(([x, y]) => !garder || garder(x, y));
        const teintes = germes.map((_, n) => { const u = tirages(graine * 77 + n)(); return u < 0.3 ? c.sombre : u < 0.75 ? c.moyen : c.clair; });
        const tous = germes.flatMap(([x, y], n) => [-large, 0, large].flatMap((dx) => [-haute, 0, haute].map((dy) => [x + dx, y + dy, n])));
        // les germes qui comptent dans chaque carré de 32 px : les autres sont trop loin de tous ses pixels
        const CARRE = 32;
        const autour = Array.from({ length: Math.ceil(large / CARRE) }, () => []);
        const proches = (i, j) => (autour[i][j] ??= (() => {
            let [premier, second] = [Infinity, Infinity];
            const loin = tous.map(([x, y]) => { const d = Math.hypot(x - (i + 0.5) * CARRE, (y - (j + 0.5) * CARRE) / PLAT); if (d < premier) { second = premier; premier = d; } else if (d < second) second = d; return d; });
            return tous.filter((_, k) => loin[k] < second + 2 * 50); // 50 px : du milieu au coin du carré, et ce dont le bruit déplace un pixel
        })());
        const [canvas] = remplir(large, haute, champsDe(graine + 1, large, haute, [90, 1], [90, 1], [260, 1.2]), (x, y, [tordX, tordY, chaud]) => {
            const [px, py] = [x + 15 * tordX[x], y + 11 * tordY[x]];
            const liste = proches(Math.floor(x / CARRE), Math.floor(y / CARRE));
            let [d1, d2, vx, vy, qui, wx, wy] = [1e9, 1e9, 0, 0, 0, 0, 0];
            for (let k = 0; k < liste.length; k++) {
                const g = liste[k];
                const dx = px - g[0];
                const dy = (py - g[1]) / PLAT;
                const d = dx * dx + dy * dy;
                if (d < d1) { d2 = d1; wx = vx; wy = vy; d1 = d; vx = dx; vy = dy; qui = g[2]; } else if (d < d2) { d2 = d; wx = dx; wy = dy; }
            }
            if (!gardees[qui]) return 0;
            const bord = (d2 - d1) / (2 * Math.sqrt((vx - wx) ** 2 + (vy - wy) ** 2)); // px, jusqu'au joint
            const chaleur = chaud[x] - 0.3;
            const ouvre = chaleur > 0 ? 1.2 + 3.4 * lisse(chaleur / 0.4) : 0; // le joint s'ouvre sur la braise
            if (bord < ouvre) return bord < ouvre * 0.55 && ouvre > 2 ? c.feu : c.braise;
            return bord < ouvre + 2 ? c.joint : teintes[qui];
        });
        return canvas;
    },

    // De la mousse, et des plaques de vase nue.
    marais: (large, haute, graine) => {
        const t = TEINTES_DU_SOL.marais;
        const c = enCouleurs(t);
        const bruits = () => champsDe(graine, large, haute, [260, 1.4], [70, 1.4], [170, 1.5]);
        const nu = new Uint8Array(large * haute); // là où la vase est nue
        const [canvas, ctx] = remplir(large, haute, bruits(), (x, y, [nappe, detail, humide]) => {
            const v = nappe[x] + 0.24 * detail[x];
            if (v > 0.3) nu[y * large + x] = 1;
            const h = humide[x] + 0.2 * detail[x];
            return v < 0.27 ? (h > 0.22 ? c.clair : h < -0.3 ? c.sombre : c.moyen) : v < 0.3 ? c.encre : h < -0.1 ? c.seche : c.vase;
        });
        const surLaMousse = (x, y) => (nu[Math.floor(y) * large + Math.floor(x)] || nu[reste(Math.floor(y) - 18, haute) * large + Math.floor(x)] ? 0 : 1);
        semer(ctx, large, haute, graine + 10, 96, 26, (p, de) => touffe(p, de, 0, 0, de(13, 17), de() < 0.5 ? t.sombre : t.clair, { brins: 7, ouvre: 1.3 }), { ou: surLaMousse });
        return enAplats(canvas, Object.values(t));
    },

    foret: (large, haute, graine) => {
        const t = TEINTES_DU_SOL.foret;
        const c = enCouleurs(t);
        const [canvas, ctx] = remplir(large, haute, champsDe(graine, large, haute, [280, 1.4], [80, 1.4]), (x, _y, [nappe, detail]) => { const u = nappe[x] + 0.24 * detail[x]; return u > 0.2 ? c.moyen : u < -0.3 ? c.fond : c.sombre; });
        semer(ctx, large, haute, graine + 10, 92, 26, (p, de) => touffe(p, de, 0, 0, de(13, 17), t.clair, { brins: 7, ouvre: 1.3 }));
        semer(ctx, large, haute, graine + 14, 250, 14, (p, de) => { p.rotate(de(0, TOUR)); const l = de(8, 11); p.fillStyle = t.roux; p.fill(brin(-l / 2, 0, 0, l, l * 0.6, 0.12)); }); // une feuille morte
        return enAplats(canvas, Object.values(t));
    },
};
export const NOMS_DES_SOLS = Object.keys(SOLS);

// La tuile d'un sol, de large sur haute px, qui se répète dans les deux sens.
// garder(x, y), pour la roche seulement : les plaques qui restent, chacune entière, selon son milieu.
export const creerSol = (nom, { large = COTE, haute = COTE, graine = 1, garder } = {}) => SOLS[nom](large, haute, graine, garder);
