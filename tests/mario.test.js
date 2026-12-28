// Les animations de Mario, tirées de la planche 10 (T-0109, ADR-0009) :
// assets/mario, et la recette qui le refait.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { poseA, serieDe } from '../animations.js';
import { casesDuGif, imagesDeLaCase, lireGif } from '../outils/defauts.js';
import { feuilleDeLaRecette, imagesDeLaRecette, retourner } from '../outils/feuille.js';
import { ecrirePng, lirePng } from '../outils/planches.js';
import { RACINE, comparer, jouer, ouvrir } from './personnage.js';

const PLANCHES = join(RACINE, 'sources', 'planches');
const APERCUS = join(RACINE, 'sources', 'apercus', 'mario');
const HUIT = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];
const QUATRE = ['h', 'd', 'b', 'g'];
const recette = JSON.parse(readFileSync(join(PLANCHES, 'mario-overworld.json'), 'utf8'));
const lues = Object.fromEntries(recette.planches.map((f) => [f, lirePng(readFileSync(join(PLANCHES, f)))]));
const mario = ouvrir('mario');
const { table, series } = mario;

describe('Mario, la planche 10 en une feuille et une table (ADR-0009)', () => {
    it('la recette redonne, à l’octet, la feuille et la table versées dans assets', () => {
        const refaite = feuilleDeLaRecette(recette, (fichier) => lues[fichier]);
        expect(refaite.table).toBe(readFileSync(join(mario.dossier, 'animations.json'), 'utf8'));
        expect(ecrirePng(refaite.feuille).equals(readFileSync(join(mario.dossier, 'images.png')))).toBe(true);
        expect(readdirSync(mario.dossier).sort()).toEqual(['animations.json', 'images.png']);
    });

    it('a les trente-six animations que l’humain a validées, une par aperçu ; le crachat attend (D-0199)', () => {
        const apercus = readdirSync(APERCUS).filter((f) => f.endsWith('.gif')).map((f) => f.slice(0, -4)).sort();
        expect(Object.values(table.animations).map((a) => a.apercu)).toEqual(apercus.filter((f) => f !== '31-gros-crache'));
        expect(Object.fromEntries(Object.entries(table.animations).map(([nom, a]) => [nom, Object.keys(a.series)]))).toEqual({
            debout: HUIT, marche: HUIT, court: HUIT, saute: HUIT, marteau_au_sol: HUIT, marteau_en_hauteur: HUIT, se_met_en_garde: QUATRE, parle: QUATRE, dit_oui: QUATRE,
            dit_non: QUATRE, parle_en_l_air: ['g', 'd'], se_renverse: ['g', 'd'], tombe_a_plat_ventre: ['g', 'd'], panique: QUATRE, saute_de_joie: QUATRE, victoire: ['seule'],
            sursaute: HUIT, tombe: QUATRE, fulmine: ['g', 'd'], essouffle: ['g', 'd'], se_cambre: ['g', 'd'], reflechit: ['seule'], tend_l_oreille: ['seule'], pousse: ['seule'],
            marche_courbe: ['seule'], ramasse: ['seule'], boit: ['cafe', 'verre'], electrocute: ['seule'], gonfle: ['seule'], gros_marche: HUIT, goutte_d_eau: [...HUIT, 'eclate'],
            carapace_marche: HUIT, carapace_saute: HUIT, carapace_rentre: HUIT, carapace_parle: ['g', 'd'], carapace_poing_leve: ['seule'],
        });
    });

    it('ne stocke aucune image deux fois, son miroir compris (C-0024)', () => {
        const cle = (im) => `${im.largeur} ${Buffer.from(im.pixels).toString('latin1')}`;
        const cles = new Set();
        for (const image of imagesDeLaRecette(recette, (fichier) => lues[fichier])) {
            for (const im of [image, retourner(image)]) expect(cles.has(cle(im))).toBe(false);
            cles.add(cle(image));
        }
        expect(cles.size).toBe(table.images.length);
    });

    it.each(Object.keys(table.animations))('%s, jouée par son nom, redonne image par image l’aperçu validé', (nom) => {
        const { apercu, series: s } = table.animations[nom];
        const gif = lireGif(readFileSync(join(APERCUS, `${apercu}.gif`)));
        const cases = casesDuGif(gif);
        // les cases d'un aperçu de directions sont en rose des vents, la goutte qui éclate au centre
        const rose = ['hg', 'h', 'hd', 'g', 'eclate', 'd', 'bg', 'b', 'bd'];
        const noms = Object.keys(s).sort((a, b) => rose.indexOf(a) - rose.indexOf(b));
        expect(cases.length).toBe(noms.length);
        noms.forEach((serie, i) => {
            const { boucle, poses } = serieDe(table, nom, serie);
            // un aperçu est agrandi trois fois, ou deux s'il ne tenait pas dans la page
            const essais = [3, 2].map((k) => ({ vues: imagesDeLaCase(gif, cases[i], k), k })).map(({ vues, k }) => ({ vues, k, ...comparer(jouer(mario, nom, serie), vues, boucle) }));
            const { pire, couleur, vues } = essais.reduce((a, b) => (b.pire < a.pire ? b : a));
            expect([pire, couleur], `${nom} ${serie}, contre la case ${i + 1} de l'aperçu`).toEqual([0, 0]);
            // chaque image dure ce qu'elle dure dans l'aperçu, où une boucle peut faire plusieurs tours ; la dernière d'une action s'y tient plus longtemps
            const reelles = vues.map((v) => v.duree);
            const total = reelles.reduce((t, ms) => t + ms, 0);
            const attendues = [];
            for (let [t, k] = [0, 0]; t < total && (boucle || k < poses.length); k++) {
                const ms = poses[k % poses.length][3];
                attendues.push(ms);
                t += ms;
            }
            const tenue = boucle ? 0 : 1;
            expect(reelles.slice(0, reelles.length - tenue), `${nom} ${serie}`).toEqual(attendues.slice(0, attendues.length - tenue));
            if (tenue) expect(reelles.at(-1), `${nom} ${serie}, tenue à la fin`).toBeGreaterThanOrEqual(attendues.at(-1));
        });
    }, 60_000);
});

describe('la place de Mario au sol', () => {
    it('a les pieds au point au sol au début de chaque animation, le milieu du corps au-dessus ; il quitte le sol en courant et en tombant', () => {
        for (const [nom, serie] of series.filter(([n]) => n !== 'goutte_d_eau')) {
            const quoi = `${nom} ${serie}`;
            const p = poseA(table, nom, serie, 0);
            expect(p.y + p.hauteur, quoi).toBeGreaterThanOrEqual(['court', 'tombe'].includes(nom) ? -2 : 0);
            expect(p.y + p.hauteur, quoi).toBeLessThanOrEqual(0);
            expect(Math.abs(p.x + p.largeur / 2), quoi).toBeLessThanOrEqual(5);
            // seul le marteau, qui frappe devant lui, descend plus bas que ses pieds
            const bas = Math.max(...serieDe(table, nom, serie).poses.map(([i, , y]) => y + table.images[i][3]));
            expect(bas, quoi).toBeLessThanOrEqual(nom.startsWith('marteau') ? 10 : 0);
        }
    });

    it('met une image partagée au même endroit au départ d’une animation que dans les autres, à un pixel près (ADR-0004)', () => {
        const vues = series.map(([nom, serie]) => {
            const { poses, retournee } = serieDe(table, nom, serie);
            return { nom, serie, poses: poses.map(([image, x, y, , miroir]) => ({ cle: `${image} ${Boolean(miroir) !== retournee}`, x: retournee ? -x - table.images[image][2] : x, y })) };
        });
        let compares = 0;
        for (const { nom, serie, poses: [debut] } of vues) {
            for (const autre of vues.filter((v) => v.nom !== nom)) {
                const memes = autre.poses.filter(({ cle }) => cle === debut.cle);
                if (!memes.length) continue;
                compares++;
                expect(memes.some(({ x, y }) => Math.abs(x - debut.x) <= 1 && y === debut.y), `${nom} ${serie}, comme ${autre.nom} ${autre.serie}`).toBe(true);
            }
        }
        expect(compares).toBeGreaterThan(100);
    });
});
