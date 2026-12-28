// La lance d'eau de Mario (T-0125, ADR-0014) : jets.js, qui la calcule, comparé
// à l'aperçu que l'humain a validé, fait par sources/apercus/mario/jets.py.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hasard } from '../flammes.js';
import { JETS, boucheDe, dessinerJet, jetA } from '../jets.js';
import { lireGif } from '../outils/defauts.js';
import { RACINE, ouvrir, pixelsA } from './personnage.js';

const HUIT = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];
const AXES = { d: 0, bd: 45, b: 90, bg: 135, g: 180, hg: 225, h: 270, hd: 315 };
const EAU = new Set([0xffffff, 0xb4ffff, 0x62f6ff, 0x52c5ff]);

// Le hasard de numpy, `default_rng([a, b]).random(4)`, pour rejouer les tirages
// de l'aperçu : SeedSequence mêle les deux graines, PCG64 en tire des nombres.
function tiragesDeNumpy(a, b) {
    const u32 = (v) => v >>> 0;
    const brouiller = (depart, facteur) => {
        let h = depart;
        return (v) => {
            const x = u32(v ^ h);
            h = u32(Math.imul(h, facteur));
            const y = u32(Math.imul(x, h));
            return u32(y ^ (y >>> 16));
        };
    };
    const entrer = brouiller(0x43b0d7e5, 0x931e8875);
    const reserve = [a, b, 0, 0].map(entrer);
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (i === j) continue;
            const m = u32(Math.imul(0xca01f9dd, reserve[j]) - Math.imul(0x4973f715, entrer(reserve[i])));
            reserve[j] = u32(m ^ (m >>> 16));
        }
    }
    const sortir = brouiller(0x8b51f9dd, 0x58f38ded);
    const mots = Array.from({ length: 8 }, (_, i) => BigInt(sortir(reserve[i % 4])));
    const [haut, bas, suiteHaut, suiteBas] = [0, 2, 4, 6].map((i) => mots[i] | (mots[i + 1] << 32n));
    const [M64, M128] = [(1n << 64n) - 1n, (1n << 128n) - 1n];
    const pas = (((suiteHaut << 64n) | suiteBas) << 1n | 1n) & M128;
    const avancer = (etat) => (etat * 0x2360ed051fc65da44385df649fccf645n + pas) & M128;
    let etat = avancer((pas + ((haut << 64n) | bas)) & M128);
    return Array.from({ length: 4 }, () => {
        etat = avancer(etat);
        const [x, tour] = [(etat >> 64n) ^ (etat & M64), etat >> 122n];
        return Number((((x >> tour) | (x << (64n - tour))) & M64) >> 11n) / 2 ** 53;
    });
}
const tires = new Map();
function numpy(graine, n, k) {
    const cle = `${graine} ${n}`;
    if (!tires.has(cle)) tires.set(cle, tiragesDeNumpy(graine, n));
    return tires.get(cle)[k];
}

// Les pixels pleins d'un jet, en [x, y, couleur], depuis le point au sol.
function pleins({ x, y, largeur, pixels }) {
    const sortie = [];
    for (let o = 0; o < pixels.length; o += 4) {
        if (pixels[o + 3]) sortie.push([x + ((o / 4) % largeur), y + Math.floor(o / 4 / largeur), (pixels[o] << 16) | (pixels[o + 1] << 8) | pixels[o + 2]]);
    }
    return sortie;
}

describe('jets.js : la lance d’eau de Mario, par son nom', () => {
    it('le hasard de numpy, refait ici, est bien celui de numpy', () => {
        expect(tiragesDeNumpy(1, 0)).toEqual([0.5118216247002567, 0.9504636963259353, 0.14415961271963373, 0.9486494471372439]);
        expect(tiragesDeNumpy(1003, 12)).toEqual([0.42058079058089226, 0.7428317476144248, 0.4982971257749116, 0.3602608916991764]);
        expect(tiragesDeNumpy(0, 0)).toEqual([0.6369616873214543, 0.2697867137638703, 0.04097352393619469, 0.016527635528529094]);
    });

    it('avec le Mario de crache_lance, redonne pixel par pixel l’aperçu validé, dans les huit directions', () => {
        // les huit Mario dos à dos d'imposants.py, dans cet ordre, qui est aussi celui de leurs graines : de combien de px chacun est du milieu
        const mario = ouvrir('mario');
        const places = [['hg', -27, -24], ['h', 0, -24], ['hd', 27, -24], ['g', -27, 18], ['d', 27, 18], ['bg', -27, 60], ['b', 0, 60], ['bd', 27, 60]];
        const [LARGE, HAUT, K, MARGE, CASE] = [348, 372, 2, 12, 0xe2ddd1];
        const gif = lireGif(readFileSync(join(RACINE, 'sources', 'apercus', 'mario', '38-crache-lance.gif')));
        const entete = gif.hauteur - HAUT * K - MARGE;
        expect([gif.largeur, entete >= 34]).toEqual([LARGE * K + 2 * MARGE, true]);
        const fond = new Int32Array(LARGE * HAUT).fill(-1); // ce que la scène ne couvre pas : la case, et les lettres des directions
        let [t, faux, mouilles] = [0, 0, 0];
        for (const { pixels, duree } of gif.images) {
            const scene = new Int32Array(LARGE * HAUT).fill(-1);
            const poser = (d, dx, dy, points) => {
                for (const [x, y, c] of points) scene[(188 + dy + y) * LARGE + 174 + dx + x] = c;
            };
            const eau = (derriere) => places.forEach(([d, dx, dy], n) => {
                if (boucheDe(d).derriere !== derriere) return;
                const jet = pleins(jetA('lance', { serie: d, temps: t - JETS.lance.debut, duree: JETS.lance.duree, graine: n + 1, tirage: numpy }));
                mouilles += jet.length;
                poser(d, dx, dy, jet);
            });
            eau(true);
            for (const [d, dx, dy] of places) poser(d, dx, dy, pixelsA(mario, 'crache_lance', d, t));
            eau(false);
            for (let o = 0; o < scene.length; o++) {
                const [x, y] = [MARGE + K * (o % LARGE), entete + K * Math.floor(o / LARGE)];
                const vu = pixels[y * gif.largeur + x];
                if (scene[o] >= 0) faux += vu !== scene[o];
                else if (fond[o] < 0) fond[o] = vu;
                else faux += vu !== fond[o];
            }
            t += duree;
        }
        expect(mouilles).toBeGreaterThan(500_000);
        expect(fond.filter((p) => p >= 0 && p !== CASE).length, 'les lettres des directions').toBeLessThan(400);
        expect(faux).toBe(0);
    }, 60_000);

    it('ne sort pas avant l’heure, file jusqu’à sa portée, puis sa queue quitte la bouche et il finit', () => {
        const loins = (temps, duree) => {
            const s = pleins(jetA('lance', { serie: 'd', temps, duree })).map(([x]) => x - boucheDe('d').x);
            return s.length ? [Math.min(...s), Math.max(...s)] : null;
        };
        expect(loins(-1, 1000)).toBe(null);
        expect(jetA('lance', { serie: 'd', temps: -1, duree: 1000 }).fini).toBe(false);
        expect(loins(100, 1000)[1]).toBeLessThan(60); // 28 px de file, et son étoile
        for (const temps of [400, 700, 1000]) {
            const [pres, loin] = loins(temps, 1000);
            expect(pres, `${temps}`).toBeLessThanOrEqual(0);
            expect([loin >= JETS.lance.portee, loin <= JETS.lance.portee + 25], `${temps} : ${loin}`).toEqual([true, true]);
        }
        expect(loins(1200, 1000)[0]).toBeGreaterThan(40); // 56 px plus loin, moins l'arrondi de sa queue
        expect(jetA('lance', { serie: 'd', temps: 1349, duree: 1000 }).fini).toBe(false);
        expect(jetA('lance', { serie: 'd', temps: 1350, duree: 1000 })).toMatchObject({ largeur: 0, fini: true });
    });

    it.each(HUIT)('%s : arrive à la portée et à l’angle demandés, sans dépasser', (serie) => {
        const bouche = boucheDe(serie);
        for (const portee of [40, 98, 170]) {
            for (const ecart of [-16, 0, 16]) {
                const a = ((AXES[serie] + ecart) * Math.PI) / 180;
                const eau = pleins(jetA('lance', { serie, temps: 1200, portee, angle: AXES[serie] + ecart }));
                const vers = eau.map(([x, y]) => [x - bouche.x, y - bouche.y]).map(([x, y]) => [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a)]);
                const quoi = `${portee} px, ${ecart}°`;
                expect(vers.some(([s, p]) => Math.hypot(s - portee, p) < 1), quoi).toBe(true);
                expect(Math.max(...vers.map(([s]) => s)), quoi).toBeLessThanOrEqual(portee + 25);
                expect(Math.max(...vers.map(([, p]) => Math.abs(p))), quoi).toBeLessThanOrEqual(25);
            }
        }
        const droit = { serie, temps: 700, graine: 3 };
        expect(jetA('lance', droit)).toEqual(jetA('lance', { ...droit, angle: AXES[serie], portee: JETS.lance.portee }));
    });

    it('n’a que les quatre teintes de l’eau de la planche ; une graine redonne le même jet, une autre un autre', () => {
        const quand = { serie: 'bd', temps: 640, graine: 5 };
        const jet = jetA('lance', quand);
        expect(new Set(pleins(jet).map(([, , c]) => c))).toEqual(EAU);
        expect(jetA('lance', quand)).toEqual(jet);
        expect(jetA('lance', { ...quand, graine: 6 }).pixels).not.toEqual(jet.pixels);
        // sans tirage donné, le hasard est celui des flammes, quatre nombres par boule
        expect(jetA('lance', { ...quand, tirage: (g, n, k) => hasard(g, 4 * n + k) })).toEqual(jet);
    });

    it('dessinerJet pose le jet depuis le point au sol, agrandi, sans lissage, et rend l’état du canvas comme il était', () => {
        const appels = [];
        const ctx = new Proxy({}, {
            get: (_, nom) => (...args) => appels.push([nom, ...args]),
            set: (_, nom, v) => appels.push([nom, v]) > 0,
        });
        const quand = { serie: 'd', temps: 400, duree: 1000, graine: 2 };
        const jet = jetA('lance', quand);
        expect(dessinerJet(ctx, 'lance', { ...quand, x: 100, y: 200, echelle: 2 })).toBe(false);
        const calque = appels[2][1];
        expect(appels).toEqual([['save'], ['imageSmoothingEnabled', false], ['drawImage', calque, 100 + 2 * jet.x, 200 + 2 * jet.y, 2 * jet.largeur, 2 * jet.hauteur], ['restore']]);
        expect([calque.width, calque.height, calque.getContext('2d').compte.putImageData]).toEqual([jet.largeur, jet.hauteur, 1]);
        appels.length = 0;
        expect(dessinerJet(ctx, 'lance', { ...quand, temps: -10, x: 0, y: 0 })).toBe(false);
        expect(dessinerJet(ctx, 'lance', { ...quand, temps: 5000, x: 0, y: 0 })).toBe(true);
        expect(appels).toEqual([]);
    });

    it('refuse un jet ou une série inconnus, en disant ceux qu’il a', () => {
        expect(() => jetA('goutte', { serie: 'd', temps: 0 })).toThrow('pas de jet goutte : lance');
        expect(() => boucheDe('x')).toThrow('un jet n\'a pas de série x : d, bd, b, bg, g, hg, h, hd');
        expect(() => jetA('lance', { serie: 'x', temps: 0 })).toThrow('pas de série x');
    });
});
