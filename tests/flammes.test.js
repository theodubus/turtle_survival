// Le souffle de feu des deux Bowser (T-0086, ADR-0010) : assets/flammes, la
// recette qui le refait, et flammes.js, qui le joue par son nom.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { poseA, serieDe } from '../animations.js';
import { dessinerGeyser, dessinerSouffles, dessinerTrou, geyserA, gueuleDe, momentDuSouffle, souffleA } from '../flammes.js';
import { lireGif } from '../outils/defauts.js';
import { feuilleDeLaRecette } from '../outils/feuille.js';
import { ecrirePng, lirePng } from '../outils/planches.js';
import { ouvrir, pixelsA } from './personnage.js';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const PLANCHES = join(RACINE, 'sources', 'planches');
const APERCUS = join(RACINE, 'sources', 'apercus', 'flammes');
const ASSET = join(RACINE, 'assets', 'flammes');
const recette = JSON.parse(readFileSync(join(PLANCHES, 'flammes.json'), 'utf8'));
const table = JSON.parse(readFileSync(join(ASSET, 'animations.json'), 'utf8'));
const feuille = lirePng(readFileSync(join(ASSET, 'images.png')));
const bowser = JSON.parse(readFileSync(join(RACINE, 'assets', 'bowser', 'animations.json'), 'utf8'));
const corps = lirePng(readFileSync(join(RACINE, 'assets', 'bowser', 'images.png')));
const dark = ouvrir('dark_bowser');
const HUIT = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];

// Le hasard de Python (random.Random d'un texte, le Mersenne Twister), pour rejouer les tirages de l'aperçu : trois par boule, de 0 à 1.
function tiragesDePython(texte) {
    const octets = Buffer.from(texte);
    const graine = Buffer.concat([octets, createHash('sha512').update(octets).digest()]);
    const cle = [];
    for (let fin = graine.length; fin > 0; fin -= 4) cle.push(graine.subarray(Math.max(0, fin - 4), fin).reduce((v, o) => v * 256 + o, 0));
    const mt = [19650218];
    for (let i = 1; i < 624; i++) mt.push((Math.imul(1812433253, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i) >>> 0);
    let [i, j] = [1, 0];
    const suivant = () => { if (++i >= 624) [mt[0], i] = [mt[623], 1]; };
    for (let k = Math.max(624, cle.length); k > 0; k--, suivant()) {
        mt[i] = ((mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + cle[j] + j) >>> 0;
        j = (j + 1) % cle.length;
    }
    for (let k = 623; k > 0; k--, suivant()) mt[i] = ((mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i) >>> 0;
    mt[0] = 0x80000000;
    let rang = 624;
    const entier = () => {
        if (rang === 624) {
            for (let k = 0; k < 624; k++) {
                const y = ((mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff)) >>> 0;
                mt[k] = (mt[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0)) >>> 0;
            }
            rang = 0;
        }
        let y = mt[rang++];
        y ^= y >>> 11;
        y ^= (y << 7) & 0x9d2c5680;
        y ^= (y << 15) & 0xefc60000;
        return (y ^ (y >>> 18)) >>> 0;
    };
    const reel = () => ((entier() >>> 5) * 67108864 + (entier() >>> 6)) / 2 ** 53;
    const tour = () => {
        let v = entier() >>> 27;
        while (v >= 24) v = entier() >>> 27;
        return (v + 0.5) / 24;
    };
    const tires = [];
    return (_, n) => {
        while (tires.length <= n) tires.push(reel(), tour(), reel());
        return tires[n];
    };
}

// Les pixels d'un souffle, posés au plus proche comme dans l'aperçu : Map de « x,y », depuis le point au sol, à [r, v, b, opacité].
function peindre(boules) {
    const pixels = new Map();
    for (const b of boules) {
        const [sx, sy, l, h] = table.images[b.image];
        const demi = Math.ceil(Math.hypot(l, h) * b.echelle * 0.75);
        const [cos, sin] = [Math.cos(b.angle) / b.echelle, Math.sin(b.angle) / b.echelle];
        for (let y = Math.round(b.y) - demi; y <= b.y + demi; y++) {
            for (let x = Math.round(b.x) - demi; x <= b.x + demi; x++) {
                const [u, v] = [x + 0.5 - b.x, y + 0.5 - b.y];
                const [i, j] = [Math.floor(u * cos + v * sin - b.dx), Math.floor(v * cos - u * sin - b.dy)];
                if (i < 0 || j < 0 || i >= l || j >= h) continue;
                const o = ((sy + j) * feuille.largeur + sx + i) * 4;
                if (!feuille.pixels[o + 3]) continue;
                const [r, w, c, a] = pixels.get(`${x},${y}`) ?? [0, 0, 0, 0];
                const [p, q] = [b.opacite, 1 - b.opacite];
                pixels.set(`${x},${y}`, [feuille.pixels[o] * p + r * q, feuille.pixels[o + 1] * p + w * q, feuille.pixels[o + 2] * p + c * q, p + a * q]);
            }
        }
    }
    return pixels;
}

// L'écart d'un pixel d'aperçu, 0xrrvvbb, à une couleur [r, v, b, opacité] posée sur le fond d'une case.
const CASE = [226, 221, 209];
const ecartDe = (p, c) => [p >> 16, (p >> 8) & 255, p & 255].reduce((t, v, k) => t + Math.abs(v - c[k] - (1 - c[3]) * CASE[k]), 0);

describe('assets/flammes, le souffle de feu en boules et en réglages (ADR-0010)', () => {
    it('la recette redonne, à l’octet, la feuille et la table versées dans assets', () => {
        const refaite = feuilleDeLaRecette(recette, (fichier) => lirePng(readFileSync(join(PLANCHES, fichier))));
        expect(refaite.table).toBe(readFileSync(join(ASSET, 'animations.json'), 'utf8'));
        expect(ecrirePng(refaite.feuille).equals(readFileSync(join(ASSET, 'images.png')))).toBe(true);
        expect(readdirSync(ASSET).sort()).toEqual(['animations.json', 'images.png']);
    });

    it('a le lance-flammes sans fumée des deux Bowser, que l’humain a choisi (D-0182), et leur lance-flammes, gardé à côté (D-0177), dans les huit directions', () => {
        expect(Object.keys(table.souffles)).toEqual(['bowser_feu', 'dark_bowser_feu', 'bowser_lance_flammes', 'dark_bowser_lance_flammes']);
        for (const nom of Object.keys(table.souffles)) {
            for (const serie of HUIT) expect(souffleA(table, nom, { serie, temps: 500 }).boules.length, `${nom} ${serie}`).toBeGreaterThan(5);
        }
    });

    // Chaque souffle, rejoué avec les tirages de l'aperçu que l'humain a vu, contre son GIF, à l'échelle 1 : les huit Bowser y sont en rose des
    // vents, et soufflent de 1 280 à 3 200 ms. On regarde devant sa gueule, à 20 px d'elle au moins, où son corps n'est plus.
    it.each(Object.keys(table.souffles))('%s : ses boules ont les places, les tailles et les couleurs de l’aperçu choisi', (nom) => {
        const { apercu, gueule } = table.souffles[nom];
        const { images, largeur, hauteur } = lireGif(readFileSync(join(APERCUS, `${apercu}.gif`)));
        const vues = [];
        for (const { pixels, duree } of images) for (let k = 0; k < duree; k += 30) vues.push(pixels);
        const tirages = Object.fromEntries(HUIT.map((d) => [d, tiragesDePython(`${gueule.split('_')[0]} ${d}`)]));
        const feu = (serie, i) => [...peindre(souffleA(table, nom, { serie, temps: i * 30 - 1280, duree: 1920, tirage: tirages[serie] }).boules)]
            .map(([ou, couleur]) => [...ou.split(',').map(Number), couleur]);
        // la place de chaque Bowser dans la rose, depuis celui de droite
        const ou = (d) => [d.endsWith('d') ? 0 : d.endsWith('g') ? -200 : -100, d.startsWith('h') ? -95 : d.startsWith('b') ? 115 : 0];
        // où l'aperçu a posé Bowser vers la droite : là où ses flammes tombent le mieux
        const temoin = feu('d', 80).filter(([, , c], k) => c[3] > 0.95 && k % 7 === 0);
        let [mieux, sol] = [0, null];
        for (let y = 60; y < hauteur - 60; y++) {
            for (let x = 160; x < largeur - 160; x++) {
                const n = temoin.reduce((t, [u, v, c]) => t + (ecartDe(vues[80][(y + v) * largeur + x + u], c) < 60), 0);
                if (n > mieux) [mieux, sol] = [n, [x, y]];
            }
        }
        // là, Bowser est bien debout, à la place que dit assets/bowser : le feu ne tombe pas juste à côté de lui
        if (gueule === 'bowser') {
            for (const d of HUIT) {
                const p = poseA(bowser, 'debout', d, 0);
                let [pleins, justes] = [0, 0];
                for (let k = 0; k < p.largeur * p.hauteur; k++) {
                    const [u, v] = [k % p.largeur, Math.floor(k / p.largeur)];
                    const o = ((p.sy + v) * corps.largeur + p.sx + (p.retourne ? p.largeur - 1 - u : u)) * 4;
                    if (!corps.pixels[o + 3]) continue;
                    pleins++;
                    justes += ecartDe(vues[0][(sol[1] + ou(d)[1] + p.y + v) * largeur + sol[0] + ou(d)[0] + p.x + u], [...corps.pixels.subarray(o, o + 3), 1]) < 60;
                }
                expect(justes / pleins, `Bowser, vers ${d}`).toBeGreaterThan(0.95);
            }
        }
        for (const d of HUIT) {
            const [cx, cy] = [sol[0] + ou(d)[0], sol[1] + ou(d)[1]];
            const { x: gx, y: gy } = gueuleDe(table, nom, d);
            const axe = [d.endsWith('d') - d.endsWith('g'), d.startsWith('b') - d.startsWith('h')];
            const devant = (x, y) => ((x - gx) * axe[0] + (y - gy) * axe[1]) / Math.hypot(...axe) >= 20;
            let [vus, justes, oublies] = [0, 0, 0];
            for (let i = 50; i < 110; i += 12) {
                const joues = feu(d, i).filter(([x, y]) => devant(x, y));
                justes += joues.reduce((t, [x, y, c]) => t + (ecartDe(vues[i][(cy + y) * largeur + cx + x], c) < 90), 0);
                vus += joues.length;
                // et l'aperçu n'a pas de feu là où il n'en joue pas, à un pixel du bord près
                const pleins = new Set(joues.flatMap(([x, y]) => [-1, 0, 1].flatMap((u) => [-1, 0, 1].map((v) => `${x + u},${y + v}`))));
                for (let y = gy - 45; y <= gy + 45; y++) {
                    for (let x = gx - 45; x <= gx + 45; x++) {
                        if (devant(x, y) && !pleins.has(`${x},${y}`) && ecartDe(vues[i][(cy + y) * largeur + cx + x], [0, 0, 0, 0]) > 60) oublies++;
                    }
                }
            }
            expect(vus, d).toBeGreaterThan(5000);
            expect([justes / vus > 0.9, oublies / vus < 0.01], `${nom} ${d} : ${justes} justes et ${oublies} oubliés sur ${vus}`).toEqual([true, true]);
        }
    }, 30_000);
});

// Dark Bowser crache depuis assets/ (T-0105, ADR-0013) : son corps, `souffle_de_feu` sur ses jambes, `souffle_de_feu_en_flottant` sinon, et le feu.
describe('Dark Bowser souffle depuis assets/dark_bowser, au rythme des aperçus validés (D-0187)', () => {
    const ROSE = ['hg', 'h', 'hd', 'g', 'd', 'bg', 'b', 'bd'];
    // Ce que montre son corps quand il a soufflé 1 920 ms ; en flottant, il flotte ensuite, dès la deuxième image, la première étant celle où il finit
    const corpsA = (nom, serie, temps, suite) => {
        const { corps: t } = momentDuSouffle(table, 'dark_bowser_feu', { serie, temps, duree: 1920 });
        const apres = t - serieDe(dark.table, nom, serie).duree;
        if (!suite || apres < 0) return pixelsA(dark, nom, serie, t);
        return pixelsA(dark, suite, serie, apres + serieDe(dark.table, suite, serie).poses[0][3]);
    };

    // Chaque image du GIF, une par 30 ms, dans les huit directions : le corps y est, à sa place, à ses couleurs, et autour, rien d'autre que le feu, là où ses boules sont. avance :
    // de combien assets/ part avant l'aperçu. Sur ses jambes, il y reste debout 80 ms de plus, pour cracher en même temps que Bowser.
    it.each([
        ['souffle_de_feu_en_flottant', '14-extrait-dark-bowser', { avance: 0, suite: 'flotte', ecarts: [125, 115, 130], hasard: (d) => ({ graine: ROSE.indexOf(d) + 1 }) }],
        ['souffle_de_feu', '17-dark-bowser-sur-ses-jambes-huit-directions', { avance: 80, ecarts: [100, 95, 115], hasard: (d) => ({ tirage: tiragesDePython(`dark_debout ${d}`) }) }],
    ])('%s redonne, image par image, l’aperçu %s', (nom, apercu, { avance, suite, ecarts: [cote, dessus, dessous], hasard }) => {
        const { images, largeur, hauteur } = lireGif(readFileSync(join(APERCUS, `${apercu}.gif`)));
        const vues = images.flatMap(({ pixels, duree }) => Array(duree / 30).fill(pixels));
        const hasards = Object.fromEntries(HUIT.map((d) => [d, hasard(d)]));
        // où est chacun dans la rose, depuis celui du milieu, qui n'y est pas ; et ce milieu, cherché une fois pour les huit
        const ou = (d) => [d.endsWith('d') ? cote : d.endsWith('g') ? -cote : 0, d.startsWith('h') ? -dessus : d.startsWith('b') ? dessous : 0];
        const temoin = corpsA(nom, 'b', avance, suite).filter((_, k) => k % 23 === 0);
        const pareil = (pixels, x, y, c) => ecartDe(pixels[y * largeur + x], [c >> 16, (c >> 8) & 255, c & 255, 1]) < 60;
        let [mieux, milieu] = [0, null];
        for (let y = 100; y < hauteur - dessous - 30; y++) {
            for (let x = 100; x < largeur - 100; x++) {
                const n = temoin.reduce((t, [u, v, c]) => t + pareil(vues[0], x + u, y + dessous + v, c), 0);
                if (n > mieux) [mieux, milieu] = [n, [x, y]];
            }
        }
        const place = (d) => [0, 1].map((k) => milieu[k] + ou(d)[k]);
        const poser = (d, temps) => new Map(corpsA(nom, d, temps, suite).map(([x, y, c]) => [(place(d)[1] + y) * largeur + place(d)[0] + x, c]));
        // le nom de chaque direction est écrit près de lui : ce que la première image a hors des corps
        const debout = HUIT.map((d) => poser(d, avance));
        const legende = vues[0].map((p, o) => ecartDe(p, [0, 0, 0, 0]) > 0 && !debout.some((pleins) => pleins.has(o)));
        const faux = [];
        vues.forEach((vue, i) => {
            const temps = i * 30 + avance;
            const feu = Uint8Array.from(legende);
            for (const d of HUIT) {
                const { feu: depuis } = momentDuSouffle(table, 'dark_bowser_feu', { serie: d, temps, duree: 1920 });
                const [cx, cy] = place(d);
                for (const b of souffleA(table, 'dark_bowser_feu', { serie: d, temps: depuis, duree: 1920, ...hasards[d] }).boules) {
                    const [, , l, h] = table.images[b.image];
                    const rayon = (Math.hypot(l, h) / 2) * b.echelle + 2;
                    for (let y = Math.floor(cy + b.y - rayon); y <= cy + b.y + rayon; y++) {
                        for (let x = Math.floor(cx + b.x - rayon); x <= cx + b.x + rayon; x++) if (Math.hypot(x + 0.5 - cx - b.x, y + 0.5 - cy - b.y) <= rayon) feu[y * largeur + x] = 1;
                    }
                }
            }
            for (const d of HUIT) {
                const [cx, cy] = place(d);
                const cache = gueuleDe(table, 'dark_bowser_feu', d).derriere;   // il passe devant son feu
                const pleins = poser(d, temps);
                let n = 0;
                for (const [o, c] of pleins) if (cache ? !legende[o] : !feu[o]) n += !pareil(vue, o % largeur, Math.floor(o / largeur), c);
                for (let y = cy - 84; y < cy + 5; y++) {
                    for (let x = cx - 44; x < cx + 44; x++) n += !feu[y * largeur + x] && !pleins.has(y * largeur + x) && ecartDe(vue[y * largeur + x], [0, 0, 0, 0]) > 60;
                }
                if (n) faux.push(`${d}, à ${temps} ms : ${n} px`);
            }
        });
        expect(vues.length * 30).toBeGreaterThan(3700);
        expect(faux).toEqual([]);
    }, 60_000);

    // « Sur la 17 dark bowser commence a cracher avant » (D-0180)
    it('les deux Bowser ouvrent la gueule et la referment aux mêmes instants, debout ou en flottant, dans les huit directions, quelle que soit la durée du feu', () => {
        for (const serie of HUIT) {
            const [lui, classique] = ['dark_bowser', 'bowser'].map((qui) => table.gueules[qui].ouverte[serie]);
            expect(lui[0], serie).toBe(classique[0]);
            for (const duree of [300, 640, 1000, 1920, 5000]) {
                for (let temps = 0; temps <= 1360 + duree + 700; temps += 20) {
                    const [a, b] = ['dark_bowser_feu', 'bowser_feu'].map((nom) => momentDuSouffle(table, nom, { serie, temps, duree }));
                    expect(a.feu).toBe(b.feu);
                    // ouverte tant que le feu sort, et jamais autrement
                    const tenue = ({ corps: t }, [debut, fin]) => t >= debut && t < fin;
                    expect([tenue(a, lui), tenue(b, classique)], `${serie}, ${duree} ms de feu, à ${temps} ms`).toEqual([a.feu >= 0 && a.feu < duree, a.feu >= 0 && a.feu < duree]);
                }
            }
            // et leur geste finit ensemble
            const reste = (qui, nom, [, fin]) => serieDe(qui, nom, serie).duree - fin;
            const fini = reste(bowser, 'souffle_de_feu', classique);
            for (const nom of ['souffle_de_feu', 'souffle_de_feu_en_flottant']) expect(reste(dark.table, nom, lui), `${nom} ${serie}`).toBe(fini);
        }
    });

    it('sa gueule tenue, ses poses reviennent toutes les 320 ms, crête et brume comprises, sans saut d’un tour à l’autre', () => {
        for (const nom of ['souffle_de_feu', 'souffle_de_feu_en_flottant']) {
            for (const serie of HUIT) {
                const [, fin, tour] = table.gueules.dark_bowser.ouverte[serie];
                const image = (t) => {
                    const { sx, sy } = poseA(dark.table, nom, serie, momentDuSouffle(table, 'dark_bowser_feu', { serie, temps: t, duree: 5000 }).corps);
                    return `${sx} ${sy}`;
                };
                expect(tour, serie).toBe(320);
                // celle qui suit le tour est celle qui suivait déjà la même image, un tour plus tôt
                const suivantes = Array.from({ length: 24 }, (_, k) => image(fin - tour + k * 80));
                for (let k = 4; k < 24; k++) expect(suivantes[k], `${nom} ${serie}, ${k}`).toBe(suivantes[k - 4]);
                expect(image(fin - tour - 80), `${nom} ${serie}`).toBe(suivantes[3]);
            }
        }
    });
});

// Un feu d'une boule toutes les 100 ms, qui vole 500 ms, sans hasard : au milieu de tout ce qui se tire.
const petit = {
    images: [[0, 0, 4, 6], [5, 0, 8, 8]],
    gueules: { lui: { departs: { d: [10, -20], h: [0, -50], g: [-10, -20], aspire_g: [-12, -25] }, derriere: ['h'], ouverte: { d: [1000, 1500, 200] } } },
    souffles: {
        feu: {
            gueule: 'lui', vitesse: 200, cadence: 10, portee: 100, ecart: 0.5, frein: 0, monte: 0, tailles: [0.5, 1.5], etendue: 50,
            echelles: [[0, 1], [50, 2]], opacites: [[0, 1], [25, 1], [50, 0]], etapes: [[0, 0, -2, -3], [25, 1, -4, -4]],
        },
    },
};
const milieu = () => 0.5;
const boulesA = (temps, reste = {}) => souffleA(petit, 'feu', { serie: 'd', temps, tirage: milieu, ...reste }).boules;

describe('flammes.js : jouer un souffle par son nom', () => {
    it('une boule part de la gueule, avance, grossit, change d’image et s’efface ; la plus vieille vient d’abord', () => {
        expect(boulesA(-1)).toEqual([]);
        expect(boulesA(0)).toEqual([{ image: 0, dx: -2, dy: -3, age: 0, x: 10, y: -20, echelle: 1, angle: -Math.PI, opacite: 1 }]);
        const boules = boulesA(450);
        expect(boules.map((b) => Math.round(b.age * 10))).toEqual([9, 7, 5, 3, 1]);
        expect(boules.map((b) => Math.round(b.x))).toEqual([100, 80, 60, 40, 20]);
        expect(boules.map((b) => b.image)).toEqual([1, 1, 1, 0, 0]);
        expect([boules[0].echelle, boules[0].opacite].map((v) => Number(v.toFixed(3)))).toEqual([1.9, 0.2]);
        // au bout de sa vie, elle n'est plus là
        expect(boulesA(500)).toHaveLength(5);
        expect(boulesA(500)[0].age).toBeCloseTo(0.8);
    });

    it('part dans sa direction, et de sa propre gueule quand il a aspiré', () => {
        const [vers, aspire] = ['h', 'aspire_g'].map((serie) => boulesA(250, { serie })[0]);
        expect([vers.x, vers.y].map((v) => Math.round(v) + 0)).toEqual([0, -100]);
        expect([aspire.x, aspire.y].map(Math.round)).toEqual([-62, -25]);
        expect(gueuleDe(petit, 'feu', 'h')).toEqual({ x: 0, y: -50, derriere: true });
        expect(gueuleDe(petit, 'feu', 'd')).toEqual({ x: 10, y: -20, derriere: false });
        for (const { departs } of Object.values(table.gueules)) {
            for (const d of Object.keys(departs).filter((n) => n.endsWith('d'))) expect(departs[d.replace(/d$/, 'g')], d).toEqual([-departs[d][0], departs[d][1]]);
        }
        // Dark Bowser flotte à la même place que Bowser debout, dont un autre test vérifie la gueule
        const { aspire_g: aspireG, aspire_d: aspireD, ...debout } = table.gueules.dark_bowser.departs;
        expect(debout).toEqual(table.gueules.bowser.departs);
        expect([aspireG, aspireD]).toEqual([[-42, -25], [42, -25]]);
    });

    it('freine et monte quand le réglage le dit, et s’arrête où on l’arrête', () => {
        const change = (r) => ({ ...petit, souffles: { feu: { ...petit.souffles.feu, ...r } } });
        const a = (quoi, reste) => souffleA(quoi, 'feu', { serie: 'd', temps: 250, tirage: milieu, ...reste }).boules[0];
        expect(a(change({ frein: 1.6 })).x).toBeCloseTo(10 + (100 * (1 - Math.exp(-0.8))) / (1 - Math.exp(-1.6)));
        expect(a(change({ monte: 12 })).y).toBeCloseTo(-23);
        // arrêté à 40 px : il va aussi vite, et tout ce qu'il devient y tient
        const arrete = a(petit, { portee: 40, temps: 150 });
        expect([arrete.age, arrete.x, arrete.image]).toEqual([0.75, 40, 1]);
    });

    it('aucune boule ne naît quand la gueule se referme, et le souffle finit avec la dernière', () => {
        const vu = (temps, duree) => souffleA(petit, 'feu', { serie: 'd', temps, duree, tirage: milieu });
        expect(vu(320, 310).boules).toHaveLength(3);   // née à 300, elle ne se verrait qu'à la fin
        expect(vu(320, 330).boules).toHaveLength(4);
        expect([699, 700].map((t) => vu(t, 310).fini)).toEqual([false, true]);
        expect(vu(700, 310).boules).toEqual([]);
        expect(vu(1e6).fini).toBe(false);
    });

    it('tire au hasard, le même pour une même graine, un autre pour une autre, dans les bornes du réglage', () => {
        const de = (graine) => souffleA(petit, 'feu', { serie: 'd', temps: 60_000, duree: 60_000, graine }).boules;
        expect(de(1)).toEqual(de(1));
        expect(de(1)).not.toEqual(de(2));
        const toutes = Array.from({ length: 200 }, (_, n) => souffleA(petit, 'feu', { serie: 'd', temps: n * 100, graine: 5 }).boules.at(-1));
        const tailles = toutes.map((b) => b.echelle);
        expect([Math.min(...tailles) >= 0.5, Math.min(...tailles) < 0.55, Math.max(...tailles) > 1.45, Math.max(...tailles) <= 1.5]).toEqual([true, true, true, true]);
        expect(new Set(toutes.map((b) => Math.round((b.angle * 180) / Math.PI))).size).toBeGreaterThan(20);
        const vers = Array.from({ length: 200 }, (_, n) => souffleA(petit, 'feu', { serie: 'd', temps: n * 100 + 99, graine: 5 }).boules.at(-1)).map((b) => Math.atan2(b.y + 20, b.x - 10));
        expect([Math.min(...vers) >= -0.5, Math.min(...vers) < -0.4, Math.max(...vers) > 0.4, Math.max(...vers) <= 0.5]).toEqual([true, true, true, true]);
    });

    // « la premiere boule de feu part toute seule en bas ça fait bizarre » (D-0185) : tirée d'un côté, quand les suivantes l'étaient toutes de l'autre
    it('s’ouvre en éventail : la première boule part tout droit, et l’écart est entier au bout de `ouvre` boules', () => {
        const ouvert = { ...petit, souffles: { feu: { ...petit.souffles.feu, ouvre: 4 } } };
        // au bout de l'écart, du même côté : l'angle de chaque boule, de la première à la dernière
        const vers = (quoi) => souffleA(quoi, 'feu', { serie: 'd', temps: 499, tirage: () => 1, duree: 499 }).boules.map((b) => Math.atan2(b.y + 20, b.x - 10));
        expect(vers(ouvert).map((v) => Number(v.toFixed(3)))).toEqual([0, 0.125, 0.25, 0.375, 0.5]);
        expect(vers(petit).map((v) => Number(v.toFixed(3)))).toEqual([0.5, 0.5, 0.5, 0.5, 0.5]);
    });

    it('dans assets/, la première boule de chaque souffle ne s’éloigne jamais des autres, quel que soit le hasard (D-0185)', () => {
        for (const nom of Object.keys(table.souffles)) {
            let pire = 0;
            for (let graine = 0; graine < 500; graine++) {
                for (const temps of [150, 200, 250, 300]) {
                    const [premiere, ...autres] = souffleA(table, nom, { serie: 'd', temps, graine }).boules;
                    // en rayons de la boule, jusqu'à la plus proche ; sans l'éventail, plus de deux
                    const rayon = (table.images[premiere.image][2] / 2) * premiere.echelle;
                    pire = Math.max(pire, Math.min(...autres.map((b) => Math.hypot(b.x - premiere.x, b.y - premiere.y))) / rayon);
                }
            }
            expect(pire, nom).toBeLessThan(1);
        }
    });

    it('la gueule de Bowser reste grande ouverte tant que le feu sort, puis se referme une fois', () => {
        const a = (temps, duree) => momentDuSouffle(petit, 'feu', { serie: 'd', temps, duree });
        expect(a(400, 900)).toEqual({ corps: 400, feu: -600 });
        expect(a(1450, 900)).toEqual({ corps: 1450, feu: 450 });
        expect([1500, 1699, 1700, 1899].map((t) => a(t, 900).corps)).toEqual([1300, 1499, 1300, 1499]);
        expect(a(1900, 900)).toEqual({ corps: 1500, feu: 900 });
        expect(a(1200, 200)).toEqual({ corps: 1500, feu: 200 });
        expect(() => momentDuSouffle(petit, 'feu', { serie: 'h', temps: 0, duree: 1 })).toThrow("l'animation de lui n'est pas dans assets/");
        // dans assets/ : ses deux poses qui alternent, et pas une autre, d'un bout à l'autre de la fenêtre
        for (const serie of HUIT) {
            const { poses } = serieDe(bowser, 'souffle_de_feu', serie);
            const [debut, fin, tour] = table.gueules.bowser.ouverte[serie];
            const tenues = poses.map(([image, , , ms], k) => ({ image, ms, t: poses.slice(0, k).reduce((s, p) => s + p[3], 0) })).filter(({ t }) => t >= debut && t < fin);
            expect(tenues.reduce((s, { ms }) => s + ms, 0), serie).toBe(fin - debut);
            expect(new Set(tenues.map(({ image }) => image)).size, serie).toBe(2);
            expect(tenues.slice(-2).reduce((s, { ms }) => s + ms, 0), serie).toBe(tour);
            tenues.forEach(({ image }, k) => expect(image, `${serie}, pose ${k}`).toBe(tenues[k % 2].image));
        }
    });

    // « le crachat flamme "bas" part avant les autres » (D-0186) : elle s'ouvrait de 1 240 ms, vers le bas, à 1 420, de profil
    it('la gueule de Bowser s’ouvre, se referme, et il revient debout au même instant dans les huit directions (D-0186, D-0119)', () => {
        const instants = HUIT.map((serie) => {
            const { poses, duree } = serieDe(bowser, 'souffle_de_feu', serie);
            for (const [, , , ms] of poses) expect([ms >= 60, ms <= 120], `${serie} : une pose de ${ms} ms`).toEqual([true, true]);
            return [...table.gueules.bowser.ouverte[serie].slice(0, 2), duree - poses.at(-1)[3], duree];
        });
        for (const [k, serie] of HUIT.entries()) expect(instants[k], serie).toEqual(instants[0]);
    });

    it('dessine chaque boule à sa place, tournée, agrandie, effacée ; au duel, les plus vieilles des deux derrière', () => {
        const appels = [];
        const ctx = new Proxy({ globalAlpha: 0.5 }, {
            get: (cible, nom) => (nom === 'globalAlpha' ? cible.globalAlpha : (...args) => appels.push([nom, ...args])),
            set: (cible, nom, v) => { appels.push([nom, v]); return true; },
        });
        const feux = { ...petit, feuille: 'feuille' };
        const un = { nom: 'feu', serie: 'd', temps: 0, x: 100, y: 200, echelle: 2, tirage: milieu };
        expect(dessinerSouffles(ctx, feux, [un])).toBe(false);
        expect(appels).toEqual([['save'], ['globalAlpha', 0.5], ['translate', 120, 160], ['rotate', -Math.PI], ['scale', 2, 2], ['drawImage', 'feuille', 0, 0, 4, 6, -2, -3, 4, 6], ['restore']]);
        appels.length = 0;
        dessinerSouffles(ctx, feux, [{ ...un, temps: 150 }, { ...un, temps: 200, x: 0, y: 0 }]);
        const ages = appels.filter(([nom]) => nom === 'translate').map(([, x, y]) => (y === 160 ? (x - 120) / 200 : (x - 20) / 200));
        expect(ages.map((a) => Number(a.toFixed(2)))).toEqual([0.4, 0.3, 0.2, 0.1, 0]);
        expect(dessinerSouffles(ctx, feux, [{ ...un, temps: 5000, duree: 300 }])).toBe(true);
    });

    it('refuse un souffle ou une série inconnus, en disant ceux qu’il a', () => {
        expect(() => souffleA(petit, 'glace', { serie: 'd', temps: 0 })).toThrow('pas de souffle glace : feu');
        expect(() => souffleA(petit, 'feu', { serie: 'bd', temps: 0 })).toThrow('feu n\'a pas de série bd : d, h, g, aspire_g');
    });

    it('l’outil refuse une recette dont un souffle n’a pas de gueule, ou dont une étape n’a pas d’image', () => {
        const refaire = (change) => () => feuilleDeLaRecette({ ...recette, souffles: { feu: { ...recette.souffles.bowser_feu, ...change } } }, () => lirePng(readFileSync(join(PLANCHES, 'flammes-atelier.png'))));
        expect(refaire({ gueule: 'peach' })).toThrow('la gueule peach n\'est pas dans la recette');
        expect(refaire({ etapes: [[0, 40, 0, 0]] })).toThrow('l\'image 40 n\'est pas dans la recette');
        expect(refaire({})).toThrow('aucune animation ne joue l\'image 5');
    });

    // « on passe vite du jaune clair au rouge » (D-0182), puis « Geyser on garde l'adouci » (D-0184)
    it('le feu du geyser va du blanc au jaune, à l’orange, puis au rouge, sans saut de couleur jusqu’à la fumée (D-0184)', () => {
        const { etapes } = table.souffles[table.geysers.geyser_de_feu.souffle];
        // la couleur moyenne de chaque boule, dans l'ordre de son vol ; la dernière est la fumée
        const teintes = etapes.slice(0, -1).map(([, image]) => {
            const [sx, sy, l, h] = table.images[image];
            const pleins = Array.from({ length: l * h }, (_, k) => ((sy + Math.floor(k / l)) * feuille.largeur + sx + (k % l)) * 4).filter((o) => feuille.pixels[o + 3]);
            return [0, 1, 2].map((c) => pleins.reduce((t, o) => t + feuille.pixels[o + c], 0) / pleins.length);
        });
        const quoi = teintes.map((t) => t.map(Math.round).join('/')).join(' ');
        expect(teintes.length, quoi).toBe(9);
        const pas = teintes.slice(1).map((t, i) => Math.hypot(...t.map((v, c) => v - teintes[i][c])));
        expect(Math.max(...pas), `${quoi} : ${pas.map(Math.round)}`).toBeLessThan(100);   // il sautait de 111, puis de 148
        // de moins en moins de vert, du blanc au rouge
        expect(teintes.slice(1).every((t, i) => t[1] < teintes[i][1]), quoi).toBe(true);
    });

    // « 20 geyser : j'aime beaucoup, on garde ça » (D-0180)
    it('un geyser crache vers le haut depuis son trou, puis se tait le temps qu’on passe, et recommence, d’un autre hasard', () => {
        const { geyser_de_feu: geyser } = table.geysers;
        expect([geyser.souffle, geyser.feu, geyser.repos]).toEqual(['bowser_lance_flammes', 750, 1500]);
        const a = (temps, graine) => geyserA(table, 'geyser_de_feu', { temps, graine });
        expect([0, 400, 749, 750, 1500, 2249, 2250, 2999, 3000].map((t) => a(t).crache)).toEqual([true, true, true, false, false, false, true, true, false]);
        // le feu sort du milieu du trou, et monte tout droit ; sa fumée finit bien avant qu'il recommence
        expect(a(0).boules.map(({ x, y }) => [Math.round(x), Math.round(y)])).toEqual([[0, 0]]);
        const boules = a(700).boules;
        expect(boules.length).toBeGreaterThan(10);
        expect(Math.min(...boules.map((b) => b.y))).toBeLessThan(-90);
        expect(boules.every((b) => b.y <= 0 && Math.abs(b.x) <= 0.25 * -b.y + 1)).toBe(true);
        expect([1300, 1800, 2249].map((t) => a(t).boules)).toEqual([[], [], []]);
        // d'une fois à l'autre, les mêmes instants, un autre feu ; et il crachait déjà avant
        expect(a(2950).boules.map((b) => b.age)).toEqual(boules.map((b) => expect.closeTo(b.age, 9)));
        expect(a(2950).boules).not.toEqual(boules);
        expect(a(2950, 3).boules).toEqual(a(700, 4).boules);
        expect([-100, -1600].map((t) => a(t).crache)).toEqual([false, true]);
        expect(() => geyserA(table, 'glacier', { temps: 0 })).toThrow('pas de geyser glacier : geyser_de_feu');
    });

    it('dessine le trou d’un geyser sous lui, son milieu où on le pose, puis son feu, et dit s’il crache', () => {
        const appels = [];
        const ctx = new Proxy({ globalAlpha: 1 }, {
            get: (cible, nom) => (nom === 'globalAlpha' ? cible.globalAlpha : (...args) => appels.push([nom, ...args])),
            set: () => true,
        });
        const flammes = { ...table, feuille: 'feuille' };
        dessinerTrou(ctx, flammes, 'geyser_de_feu', { x: 100, y: 200, echelle: 2 });
        const [sx, sy, l, h] = table.images[table.geysers.geyser_de_feu.trou[0]];
        const [[quoi, image, ...reste]] = appels;
        expect([quoi, image, ...reste.slice(0, 4)]).toEqual(['drawImage', 'feuille', sx, sy, l, h]);
        // le milieu de l'ouverture, là où la braise est la plus claire, tombe en (100, 200)
        const [dx, dy, dl, dh] = reste.slice(4);
        expect([dl, dh]).toEqual([2 * l, 2 * h]);
        const clairs = [];
        for (let i = 0; i < l * h; i++) {
            const o = ((sy + Math.floor(i / l)) * feuille.largeur + sx + (i % l)) * 4;
            if (feuille.pixels[o] > 230 && feuille.pixels[o + 2] < 60) clairs.push([i % l, Math.floor(i / l)]);
        }
        const [mx, my] = [0, 1].map((c) => clairs.reduce((t, q) => t + q[c] + 0.5, 0) / clairs.length);
        expect(Math.hypot(dx + 2 * mx - 100, dy + 2 * my - 200)).toBeLessThan(6);
        appels.length = 0;
        expect(dessinerGeyser(ctx, flammes, 'geyser_de_feu', { temps: 0, x: 100, y: 200, echelle: 2 })).toBe(true);
        expect(appels.find(([nom]) => nom === 'translate').slice(1).map(Math.round)).toEqual([100, 200]);
        expect(appels.filter(([nom]) => nom === 'drawImage')).toHaveLength(1);
        expect(dessinerGeyser(ctx, flammes, 'geyser_de_feu', { temps: 1400, x: 0, y: 0 })).toBe(false);
    });

    it('l’outil refuse un geyser sans son trou, sans son souffle ou sans repos', () => {
        const refaire = (change) => () => feuilleDeLaRecette({ ...recette, geysers: { g: { ...recette.geysers.geyser_de_feu, ...change } } }, () => lirePng(readFileSync(join(PLANCHES, 'flammes-atelier.png'))));
        expect(refaire({ trou: [40, 0, 0] })).toThrow('g : l\'image 40 n\'est pas dans la recette');
        expect(refaire({ souffle: 'glace' })).toThrow('g : pas de souffle glace vers h');
        expect(refaire({ serie: 'haut' })).toThrow('g : pas de souffle bowser_lance_flammes vers haut');
        expect(refaire({ repos: 0 })).toThrow('g : 750 ms de feu et 0 ms de repos');
        expect(refaire({})).not.toThrow();
    });
});
