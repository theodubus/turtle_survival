// Les 40 animations de Bowser, tirées de la planche 11 (T-0068, ADR-0009) :
// assets/bowser, la recette qui le refait, et animations.js, qui les joue par
// leur nom.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chargerPersonnage, dessinerAnimation, poseA, serieDe } from '../animations.js';
import { casesDuGif, imagesDeLaCase, lireGif } from '../outils/defauts.js';
import { LARGEUR, feuilleDeLaRecette, imagesDeLaRecette, ranger, retourner } from '../outils/feuille.js';
import { creerImage, ecrirePng, lirePng } from '../outils/planches.js';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const PLANCHES = join(RACINE, 'sources', 'planches');
const APERCUS = join(RACINE, 'sources', 'apercus', 'bowser-overworld');
const recette = JSON.parse(readFileSync(join(PLANCHES, 'bowser-overworld.json'), 'utf8'));
const table = JSON.parse(readFileSync(join(RACINE, 'assets', 'bowser', 'animations.json'), 'utf8'));
const lues = new Map();
const lire = (fichier) => {
    if (!lues.has(fichier)) lues.set(fichier, lirePng(readFileSync(join(PLANCHES, fichier))));
    return lues.get(fichier);
};
const feuille = lirePng(readFileSync(join(RACINE, 'assets', 'bowser', 'images.png')));
const series = Object.entries(table.animations).flatMap(([nom, { series: s }]) => Object.keys(s).map((serie) => [nom, serie]));

// Ce que joue une série : à chaque changement, l'instant, et les pixels de l'image posée, en [x, y, couleur], depuis le sol.
function jouer(nom, serie) {
    const { poses } = serieDe(table, nom, serie);
    let temps = 0;
    return poses.map(([, , , ms]) => {
        const p = poseA(table, nom, serie, temps);
        const debut = temps;
        temps += ms;
        const pixels = [];
        for (let y = 0; y < p.hauteur; y++) {
            for (let x = 0; x < p.largeur; x++) {
                const o = ((p.sy + y) * feuille.largeur + p.sx + (p.retourne ? p.largeur - 1 - x : x)) * 4;
                if (feuille.pixels[o + 3]) pixels.push([p.x + x, p.y + y, (feuille.pixels[o] << 16) | (feuille.pixels[o + 1] << 8) | feuille.pixels[o + 2]]);
            }
        }
        return { debut, fin: temps, pixels };
    });
}

// L'écart entre une série jouée et une case d'un aperçu : la part des pixels, au pire sur une image, qui ne sont pas à leur
// place, et l'écart moyen des couleurs. L'aperçu a sa place à lui, la même pour toutes ses images ; sa palette ternit un peu.
function comparer(jouee, cas, boucle) {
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

describe('Bowser, la planche 11 en une feuille et une table (ADR-0009)', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('la recette redonne, à l’octet, la feuille et la table versées dans assets', () => {
        const refaite = feuilleDeLaRecette(recette, lire);
        expect(refaite.table).toBe(readFileSync(join(RACINE, 'assets', 'bowser', 'animations.json'), 'utf8'));
        expect(ecrirePng(refaite.feuille).equals(readFileSync(join(RACINE, 'assets', 'bowser', 'images.png')))).toBe(true);
        expect(readdirSync(join(RACINE, 'assets', 'bowser')).sort()).toEqual(['animations.json', 'images.png']);
    }, 30_000);

    it('a les 40 animations que l’humain a validées, une par aperçu, 00 à part (D-0145)', () => {
        const apercus = readdirSync(APERCUS).filter((f) => f.endsWith('.gif') && !f.startsWith('00-')).map((f) => f.slice(0, -4)).sort();
        expect(apercus.length).toBe(40);
        expect(Object.values(table.animations).map((a) => a.apercu).sort()).toEqual(apercus);
        expect(series.length).toBe(169);
        for (const nom of ['marche', 'debout', 'nage', 'souffle_de_feu']) {
            expect(Object.keys(table.animations[nom].series), nom).toEqual(['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg']);
        }
    });

    it('ne stocke aucune image deux fois, son miroir compris (C-0024)', () => {
        const cles = new Set();
        for (const image of imagesDeLaRecette(recette, lire)) {
            for (const im of [image, retourner(image)]) expect(cles.has(`${im.largeur} ${Buffer.from(im.pixels).toString('latin1')}`)).toBe(false);
            cles.add(`${image.largeur} ${Buffer.from(image.pixels).toString('latin1')}`);
        }
        expect(cles.size).toBe(table.images.length);
        // des images servent à plusieurs animations, chacune gardant son nom : 21, le début de 10
        const de = (nom, serie) => new Set(serieDe(table, nom, serie).poses.map(([i]) => i));
        const mange = de('rit', 'mange_puis_rit');
        for (const i of de('avale_un_champignon')) expect(mange.has(i)).toBe(true);
    }, 30_000);

    it('part de la pose debout, ou y revient, sans que Bowser saute : mêmes image et même place (ADR-0004)', () => {
        for (const d of ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg']) {
            const vue = (nom, serie, temps) => {
                const { sx, sy, x, y, retourne } = poseA(table, nom, serie, temps);
                return { sx, sy, x, y, retourne };
            };
            const debout = vue('debout', d, 0);
            for (const [nom, serie] of [['nage_entre_et_sort', d], ['coup_de_poing', `glisse_${d}`], ['coup_de_poing', `sur_place_${d}`], ['souffle_de_feu', d], ['carapace', d]]) {
                const [debut, fin] = [vue(nom, serie, 0), vue(nom, serie, Infinity)];
                expect([debut.sx, debut.sy, debut.retourne], `${nom} ${serie}`).toEqual([debout.sx, debout.sy, debout.retourne]);
                expect([debut.y, Math.abs(debut.x - debout.x) <= 1], `${nom} ${serie}`).toEqual([debout.y, true]);
                expect([fin.sx, fin.sy], `${nom} ${serie}, à la fin`).toEqual([debout.sx, debout.sy]);
            }
        }
    });

    // Les pieds de Bowser au point au sol : ceux de la première image, ou de la dernière quand il commence couché ; pas ce qui
    // commence en l'air ou roulé en boule. La nage est posée comme dans « nage_entre_et_sort », où il y retombe.
    it('pose les pieds au même point dans toutes les animations, et une image partagée au même endroit au départ (ADR-0004)', () => {
        const enLAir = ['carapace_culbute', 'culbute', 'boule_a_pics', 'tombe_du_ciel'];
        const couche = ['se_releve version_1', 'se_releve version_2', 'blesse se_redresse'];
        const places = new Map();
        for (const [nom, serie] of series.filter(([n]) => !enLAir.includes(n))) {
            const { poses, duree } = serieDe(table, nom, serie);
            const p = poseA(table, nom, serie, couche.includes(`${nom} ${serie}`) ? duree - 1 : 0);
            expect(Math.abs(p.y + p.hauteur), `${nom} ${serie} : les pieds`).toBeLessThanOrEqual(nom === 'nage' || nom.startsWith('etale') ? 2 : 1);
            // le milieu du corps est au-dessus de ce point : à 12 px au plus, un bras tendu ou un objet compris
            expect(Math.abs(p.x + p.largeur / 2), `${nom} ${serie} : le milieu`).toBeLessThanOrEqual(12);
            const debut = poseA(table, nom, serie, 0);
            const cle = `${poses[0][0]} ${debut.retourne}`;
            const [x, y, autre] = places.get(cle) ?? [debut.x, debut.y];
            expect([Math.abs(debut.x - x) <= 1, Math.abs(debut.y - y) <= 1], `${nom} ${serie}, comme ${autre}`).toEqual([true, true]);
            places.set(cle, [debut.x, debut.y, `${nom} ${serie}`]);
        }
    });

    // Le coup de poing, hors la pose debout qui l'encadre : par image, son rectangle sur la planche, sa place, et ses pixels sur la feuille.
    const coup = (serie) => serieDe(table, 'coup_de_poing', serie).poses.filter(([i]) => recette.images[i][1] >= 699 && recette.images[i][1] < 699 + 48 * 81)
        .map(([i, x, y]) => ({ planche: recette.images[i], feuille: table.images[i], x, y }));

    it('place chaque image du coup de poing où la planche la met, sur sa grille de 115 × 81 px (D-0155)', () => {
        for (const facon of ['glisse', 'sur_place']) {
            for (const d of ['h', 'hd', 'd', 'bg', 'g', 'hg']) {
                const ecarts = coup(`${facon}_${d}`).map(({ planche: [x, y, l], x: ou, y: haut }) => [ou - (x - 115 * Math.floor((x + l / 2) / 115)), haut - ((y - 699) % 81)]);
                expect(ecarts.length, `${facon} ${d}`).toBeGreaterThan(10);
                for (const [dx, dy] of ecarts) expect([Math.abs(dx - ecarts[0][0]) <= 1, dy], `${facon} ${d}`).toEqual([true, ecarts[0][1]]);
            }
        }
    });

    it('en b et bd, le pied qui porte Bowser ne bouge pas de tout le coup de poing (D-0155)', () => {
        // ses griffes, grises, dans les cinq rangées au-dessus du sol : en b, le même dessin au même pixel ; en bd, où il tourne sur elles, à 2 px près
        for (const [d, sens, ecart] of [['b', 1, 0.6], ['bd', -1, 2]]) {
            for (const facon of ['glisse', 'sur_place']) {
                const vues = coup(`${facon}_${d}`).map(({ feuille: [sx, sy, l, h], x, y }) => {
                    const griffes = [];
                    for (let v = Math.max(0, -6 - y); v < Math.min(h, -y); v++) {
                        for (let u = 0; u < l; u++) {
                            const [r, w, b, a] = feuille.pixels.subarray(4 * ((sy + v) * feuille.largeur + sx + u));
                            if (a && sens * (x + u) > 3 && sens * (x + u) < 25 && Math.max(r, w, b) >= 100 && Math.max(r, w, b) - Math.min(r, w, b) <= 40) griffes.push([x + u, y + v]);
                        }
                    }
                    return [griffes.reduce((t, [u]) => t + u, 0) / griffes.length, Math.max(...griffes.map(([, v]) => v)), griffes.length];
                }).filter(([, , n]) => n > 15);   // en glissé, son poing en cache la moitié une image sur deux
                expect(vues.length, `${facon} ${d}`).toBeGreaterThan(10);
                expect(new Set(vues.map(([, v]) => v)).size, `${facon} ${d}, en hauteur`).toBe(1);
                for (const [u] of vues) expect(Math.abs(u - vues[0][0]), `${facon} ${d}`).toBeLessThanOrEqual(ecart);
            }
        }
    });

    it.each(Object.keys(table.animations))('%s, jouée par son nom, redonne image par image l’aperçu validé', (nom) => {
        const { apercu, series: s } = table.animations[nom];
        const gif = lireGif(readFileSync(join(APERCUS, `${apercu}.gif`)));
        const cases = casesDuGif(gif).map((c) => imagesDeLaCase(gif, c));
        // la case de chaque série : en rose des vents pour des directions, sinon dans l'ordre
        const noms = Object.keys(s);
        const rose = ['hg', 'h', 'hd', 'g', 'd', 'bg', 'b', 'bd'];
        const rang = (serie) => {
            const [, facon, d] = serie.match(/^(?:(.+)_)?([a-z]+)$/);
            const facons = [...new Set(noms.map((n) => n.replace(/_?[a-z]+$/, '')))];
            return facons.indexOf(facon ?? '') * 8 + rose.indexOf(d);
        };
        const enRose = apercu !== '14-boule-a-pics' && !['18', '19', '23', '30', '36'].includes(apercu.slice(0, 2)) && noms.every((n) => rose.includes(n.split('_').at(-1)));
        const ordre = enRose ? [...noms].sort((a, b) => rang(a) - rang(b)) : noms;
        expect(cases.length).toBe(ordre.length);
        ordre.forEach((serie, i) => {
            const { pire, couleur } = comparer(jouer(nom, serie), cases[i], serieDe(table, nom, serie).boucle);
            expect([pire < 0.002, couleur < 20], `${nom} ${serie}, contre la case ${i + 1} de l'aperçu`).toEqual([true, true]);
        });
    }, 60_000);
});

describe('animations.js : jouer une animation par son nom', () => {
    afterEach(() => vi.unstubAllGlobals());

    // deux images, 4 × 6 et 5 × 7 ; une boucle et son miroir ; une action d'une seule série
    const petit = {
        images: [[0, 0, 4, 6], [5, 0, 5, 7]],
        animations: {
            tourne: { apercu: '', titre: '', series: { d: { boucle: true, poses: [[0, -2, -6, 80], [1, -3, -7, 40, 1]] }, g: { miroir: 'd' } } },
            tombe: { apercu: '', titre: '', series: { seule: { boucle: false, poses: [[1, 0, -7, 100], [0, 1, -6, 50]] } } },
        },
    };

    it('une boucle recommence, une action tient sa dernière image, et le dit', () => {
        expect([0, 79, 80, 119, 120, 1000].map((t) => poseA(petit, 'tourne', 'd', t).sx)).toEqual([0, 0, 5, 5, 0, 0]);
        expect([0, 99, 100, 149, 150, 9000].map((t) => { const p = poseA(petit, 'tombe', undefined, t); return [p.sx, p.fini]; }))
            .toEqual([[5, false], [5, false], [0, false], [0, false], [0, true], [0, true]]);
        expect(serieDe(petit, 'tourne', 'd').duree).toBe(120);
    });

    it('une série miroir se retourne autour du point au sol, une image déjà retournée revient à l’endroit', () => {
        expect(poseA(petit, 'tourne', 'd', 0)).toEqual({ sx: 0, sy: 0, largeur: 4, hauteur: 6, x: -2, y: -6, retourne: false, fini: false });
        expect(poseA(petit, 'tourne', 'g', 0)).toEqual({ sx: 0, sy: 0, largeur: 4, hauteur: 6, x: -2, y: -6, retourne: true, fini: false });
        expect(poseA(petit, 'tourne', 'd', 80)).toMatchObject({ x: -3, retourne: true });
        expect(poseA(petit, 'tourne', 'g', 80)).toMatchObject({ x: -2, retourne: false });
    });

    it('refuse un nom inconnu, une série inconnue, ou une série tue quand il y en a plusieurs', () => {
        expect(() => serieDe(petit, 'vole')).toThrow('pas d\'animation vole');
        expect(() => serieDe(petit, 'tourne')).toThrow('plusieurs séries : d, g');
        expect(() => serieDe(petit, 'tourne', 'h')).toThrow('pas de série h : d, g');
    });

    it('dessine l’image à sa place, agrandie, retournée s’il le faut, et rend si elle est finie', () => {
        const appels = [];
        const ctx = new Proxy({}, { get: (_, nom) => (...args) => appels.push([nom, ...args]) });
        const personnage = { ...petit, feuille: 'feuille' };
        expect(dessinerAnimation(ctx, personnage, 'tombe', { temps: 0, x: 100, y: 50 })).toBe(false);
        expect(appels).toEqual([['save'], ['translate', 100, 43], ['drawImage', 'feuille', 5, 0, 5, 7, 0, 0, 5, 7], ['restore']]);
        appels.length = 0;
        dessinerAnimation(ctx, personnage, 'tourne', { serie: 'g', temps: 0, x: 100, y: 50, echelle: 2 });
        expect(appels).toEqual([['save'], ['translate', 96, 38], ['translate', 8, 0], ['scale', -1, 1], ['drawImage', 'feuille', 0, 0, 4, 6, 0, 0, 8, 12], ['restore']]);
        expect(dessinerAnimation(ctx, personnage, 'tombe', { temps: 150, x: 0, y: 0 })).toBe(true);
    });

    it('charge la feuille et la table d’un dossier, ou dit laquelle manque', async () => {
        const images = [];
        vi.stubGlobal('Image', class {
            set src(v) {
                images.push(v);
                queueMicrotask(() => (v.startsWith('vide') ? this.onerror() : this.onload()));
            }
        });
        vi.stubGlobal('fetch', async (url) => ({ ok: !url.startsWith('sans'), json: async () => petit }));
        const personnage = await chargerPersonnage('assets/bowser');
        expect(images).toEqual(['assets/bowser/images.png']);
        expect(personnage.animations).toBe(petit.animations);
        await expect(chargerPersonnage('vide')).rejects.toThrow('vide/images.png ne se charge pas');
        await expect(chargerPersonnage('sans')).rejects.toThrow('sans/animations.json ne se charge pas');
    });
});

describe('outils/feuille.js : la feuille d’un personnage', () => {
    // une planche de 12 × 4 au fond noir : un sprite, son miroir, un autre
    const planche = creerImage(12, 4);
    const peindre = (x, y, c) => planche.pixels.set([...c, 255], (y * 12 + x) * 4);
    for (let i = 0; i < 48; i++) peindre(i % 12, Math.floor(i / 12), [0, 0, 0]);
    [[1, 1, [255, 0, 0]], [2, 1, [0, 255, 0]], [4, 1, [0, 255, 0]], [5, 1, [255, 0, 0]], [7, 1, [0, 0, 255]], [7, 2, [0, 0, 255]]].forEach(([x, y, c]) => peindre(x, y, c));
    const uneRecette = (images, poses = images.map((_, i) => [i, 0, 0, 80])) => ({ planches: ['p'], images, animations: { a: { apercu: '1', titre: 'A', series: { s: { boucle: true, poses } } } } });
    const faire = (r) => feuilleDeLaRecette(r, () => planche);

    it('range les images dans leur ordre, et en écrit la table', () => {
        const { feuille: f, table: t } = faire(uneRecette([[1, 1, 2, 1], [7, 1, 1, 2]]));
        expect([f.largeur, f.hauteur, JSON.parse(t).images]).toEqual([4, 2, [[0, 0, 2, 1], [3, 0, 1, 2]]]);
        expect([...f.pixels.subarray(0, 12)]).toEqual([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 0, 0]);
        // une ligne pleine passe à la suivante
        expect(ranger([creerImage(LARGEUR - 10, 5), creerImage(20, 3)]).places).toEqual([[0, 0, LARGEUR - 10, 5], [0, 6, 20, 3]]);
    });

    it('refuse une image redite, même en miroir, un rectangle trop grand, une image que rien ne joue, une pose sans image ou sans durée', () => {
        expect(() => faire(uneRecette([[1, 1, 2, 1], [4, 1, 2, 1]]))).toThrow('l\'image 1 redit l\'image 0');
        expect(() => faire(uneRecette([[0, 1, 3, 1]]))).toThrow('n\'est pas serrée');
        expect(() => faire(uneRecette([[1, 1, 2, 1], [7, 1, 1, 2]], [[0, 0, 0, 80]]))).toThrow('aucune animation ne joue l\'image 1');
        expect(() => faire(uneRecette([[1, 1, 2, 1]], [[1, 0, 0, 80]]))).toThrow('l\'image 1 n\'est pas dans la recette');
        expect(() => faire(uneRecette([[1, 1, 2, 1]], [[0, 0, 0, 0]]))).toThrow('dure 0 ms');
        const miroir = uneRecette([[1, 1, 2, 1]]);
        miroir.animations.a.series.t = { miroir: 'u' };
        expect(() => faire(miroir)).toThrow('le miroir de u');
    });
});
