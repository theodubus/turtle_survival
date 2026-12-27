// Les animations de Dark Bowser, tirées de la planche 9 (T-0103, ADR-0009,
// ADR-0012) : assets/dark_bowser, la recette qui le refait, et sa place au sol,
// celle du Bowser classique. Son souffle de feu (T-0105, ADR-0013) se compare à
// ses aperçus dans tests/flammes.test.js.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { poseA, serieDe } from '../animations.js';
import { casesDuGif, imagesDeLaCase, lireGif } from '../outils/defauts.js';
import { feuilleDeLaRecette, imagesDeLaRecette, retourner } from '../outils/feuille.js';
import { ecrirePng, lirePng } from '../outils/planches.js';
import { RACINE, comparer, jouer, ouvrir, pixelsA } from './personnage.js';

const PLANCHES = join(RACINE, 'sources', 'planches');
const APERCUS = join(RACINE, 'sources', 'apercus', 'dark-bowser');
const HUIT = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];
const recette = JSON.parse(readFileSync(join(PLANCHES, 'dark-bowser-animations.json'), 'utf8'));
const lues = new Map();
const lire = (fichier) => {
    if (!lues.has(fichier)) lues.set(fichier, lirePng(readFileSync(join(PLANCHES, fichier))));
    return lues.get(fichier);
};
const dark = ouvrir('dark_bowser');
const bowser = ouvrir('bowser');
const { table, series } = dark;
// ses deux souffles de feu, dont les aperçus sont sur la page des flammes
const SOUFFLES = Object.keys(table.animations).filter((nom) => table.animations[nom].apercu.startsWith('../flammes/'));

// De combien de pixels, jusqu'à PORTEE de chaque côté, le dessin a doit bouger pour recouvrir le plus du dessin b : [0, 0] quand il y est déjà.
const PORTEE = 4;
function ecart(a, b) {
    const pleins = new Set(b.map(([x, y]) => x * 1000 + y));
    let meilleur = [-1, 0, 0];
    const decalages = Array.from({ length: (2 * PORTEE + 1) ** 2 }, (_, k) => [(k % (2 * PORTEE + 1)) - PORTEE, Math.floor(k / (2 * PORTEE + 1)) - PORTEE]);
    for (const [dx, dy] of decalages.sort((p, q) => Math.hypot(...p) - Math.hypot(...q))) {
        const communs = a.reduce((t, [x, y]) => t + pleins.has((x + dx) * 1000 + y + dy), 0);
        if (communs > meilleur[0]) meilleur = [communs, dx, dy];
    }
    return meilleur.slice(1);
}

describe('Dark Bowser, la planche 9 en une feuille et une table (ADR-0009)', () => {
    it('la recette redonne, à l’octet, la feuille et la table versées dans assets', () => {
        const refaite = feuilleDeLaRecette(recette, lire);
        expect(refaite.table).toBe(readFileSync(join(dark.dossier, 'animations.json'), 'utf8'));
        expect(ecrirePng(refaite.feuille).equals(readFileSync(join(dark.dossier, 'images.png')))).toBe(true);
        expect(readdirSync(dark.dossier).sort()).toEqual(['animations.json', 'images.png']);
    }, 30_000);

    it('a les seize animations que l’humain a validées, une par aperçu, et la marche recolorée (D-0187, D-0155)', () => {
        const apercus = readdirSync(APERCUS).filter((f) => /^\d.*\.gif$/.test(f)).map((f) => f.slice(0, -4)).sort();
        expect(apercus.length).toBe(16);
        expect(Object.values(table.animations).map((a) => a.apercu).sort()).toEqual([
            '../flammes/14-extrait-dark-bowser', '../flammes/17-dark-bowser-sur-ses-jambes-huit-directions', ...apercus, 'essai-marche-recoloree',
        ]);
        const attendues = {
            flotte_visage_blanc: HUIT, se_forme_en_s_assemblant: ['d', 'g'], flotte: HUIT, marche_de_dos: ['seule'], debout: HUIT, coup_de_poing_en_flottant: HUIT,
            coup_de_poing: HUIT.map((d) => `sur_place_${d}`), aspire_et_souffle: ['d', 'g'], rugit_en_flottant: HUIT, rugit_debout: ['seule'], se_pose_sur_ses_jambes: ['seule'],
            boule_a_pics: HUIT, culbute: HUIT, petite_boule_a_pics: HUIT, se_pose_puis_rugit: ['seule'], rugit_sur_ses_jambes: HUIT, marche: HUIT,
            souffle_de_feu: HUIT, souffle_de_feu_en_flottant: HUIT,
        };
        expect(Object.fromEntries(Object.entries(table.animations).map(([nom, a]) => [nom, Object.keys(a.series)]))).toEqual(attendues);
        // le jeu passe d'un Bowser à l'autre : ce que les deux font porte le même nom, et ses séries aussi
        for (const nom of ['marche', 'debout', 'coup_de_poing', 'culbute', 'souffle_de_feu']) {
            for (const serie of attendues[nom]) expect(Object.keys(bowser.table.animations[nom].series), nom).toContain(serie);
        }
    });

    it('ne stocke aucune image deux fois, son miroir compris (C-0024)', () => {
        const cles = new Set();
        for (const image of imagesDeLaRecette(recette, lire)) {
            for (const im of [image, retourner(image)]) expect(cles.has(`${im.largeur} ${Buffer.from(im.pixels).toString('latin1')}`)).toBe(false);
            cles.add(`${image.largeur} ${Buffer.from(image.pixels).toString('latin1')}`);
        }
        expect(cles.size).toBe(table.images.length);
        // deux animations se partagent des images, chacune gardant son nom : 15 joue 11, puis 10
        const de = (nom) => new Set(serieDe(table, nom, 'seule').poses.map(([i]) => i));
        const tout = de('se_pose_puis_rugit');
        for (const i of [...de('se_pose_sur_ses_jambes'), ...de('rugit_debout')]) expect(tout.has(i)).toBe(true);
    }, 30_000);

    it('ses deux souffles de feu rejouent une fois les images de ses deux cris, sans en ajouter une à la feuille', () => {
        const images = (nom, d) => new Set(serieDe(table, nom, d).poses.map(([image]) => image));
        expect(SOUFFLES).toEqual(['souffle_de_feu', 'souffle_de_feu_en_flottant']);
        for (const d of HUIT) {
            expect([...images('souffle_de_feu', d)].sort(), d).toEqual([...images('rugit_sur_ses_jambes', d)].sort());
            const connues = new Set([...images('rugit_en_flottant', d), ...images('flotte', d)]);
            expect([...images('souffle_de_feu_en_flottant', d)].filter((i) => !connues.has(i)), d).toEqual([]);
            // un souffle finit : il ne recommence pas tout seul
            expect(SOUFFLES.map((nom) => serieDe(table, nom, d).boucle), d).toEqual([false, false]);
        }
    });

    it.each(Object.keys(table.animations).filter((nom) => !SOUFFLES.includes(nom)))('%s, jouée par son nom, redonne image par image l’aperçu validé', (nom) => {
        const { apercu, series: s } = table.animations[nom];
        const gif = lireGif(readFileSync(join(APERCUS, `${apercu}.gif`)));
        let cases = casesDuGif(gif);
        // au centre de l'essai, la vraie marche de dos, pour comparer
        if (nom === 'marche') cases = cases.filter((_, i) => i !== 4);
        const rose = ['hg', 'h', 'hd', 'g', 'd', 'bg', 'b', 'bd'];
        const ordre = Object.keys(s).sort((a, b) => rose.indexOf(a.split('_').at(-1)) - rose.indexOf(b.split('_').at(-1)));
        expect(cases.length).toBe(ordre.length);
        ordre.forEach((serie, i) => {
            const vues = imagesDeLaCase(gif, cases[i]);
            const { boucle, duree, poses } = serieDe(table, nom, serie);
            const { pire, couleur } = comparer(jouer(dark, nom, serie), vues, boucle);
            expect([pire, couleur], `${nom} ${serie}, contre la case ${i + 1} de l'aperçu`).toEqual([0, 0]);
            // chaque image dure ce qu'elle dure dans l'aperçu ; la dernière d'une action s'y tient plus longtemps, celle d'une boucle non
            const [durees, reelles] = [poses.map(([, , , ms]) => ms), vues.map((v) => v.duree)];
            const tenue = boucle ? 0 : 1;
            expect(reelles.slice(0, reelles.length - tenue), `${nom} ${serie}`).toEqual(durees.slice(0, durees.length - tenue));
            if (tenue) expect(reelles.at(-1), `${nom} ${serie}, tenue à la fin`).toBeGreaterThan(durees.at(-1));
            expect(duree, `${nom} ${serie}`).toBe(durees.reduce((t, ms) => t + ms, 0));
        });
    }, 60_000);
});

describe('la place de Dark Bowser au sol, celle du classique (ADR-0012)', () => {
    const sur = (nom, serie, temps, autre, laSienne = serie, qui = bowser) => ecart(pixelsA(dark, nom, serie, temps), pixelsA(qui, autre, laSienne, temps));

    it('debout, en marche, en boule, culbutant ou armant son coup, il est exactement où le classique est, dans chaque direction', () => {
        for (const d of HUIT) {
            expect(sur('debout', d, 0, 'debout'), `debout ${d}`).toEqual([0, 0]);
            expect(sur('coup_de_poing', `sur_place_${d}`, 0, 'coup_de_poing'), `coup de poing ${d}`).toEqual([0, 0]);
            for (const [nom, instants] of [['marche', [0, 320, 640, 960]], ['culbute', [0, 80, 160, 240]]]) {
                // vers la gauche, le classique n'est pas tout à fait le miroir de sa droite ; Dark Bowser, si
                if (d === 'g') expect(table.animations[nom].series.g, nom).toEqual({ miroir: 'd' });
                else for (const t of instants) expect(sur(nom, d, t, nom), `${nom} ${d}, à ${t} ms`).toEqual([0, 0]);
            }
        }
        for (const t of [0, 640]) expect(sur('marche_de_dos', 'seule', t, 'marche', 'h'), `marche de dos, à ${t} ms`).toEqual([0, 0]);
        for (const d of ['h', 'hd', 'd', 'bd']) expect(sur('boule_a_pics', d, 0, 'boule_a_pics'), `boule ${d}`).toEqual([0, 0]);
    });

    it('en flottant, il est où il est debout ; et quand il crache, sa gueule est où est celle du classique, d’où sort le feu (ADR-0010)', () => {
        const pres = ([dx, dy], quoi) => expect([dx, Math.abs(dy) <= 1], quoi).toEqual([0, true]);
        for (const d of HUIT) {
            pres(sur('flotte', d, 0, 'debout', d, dark), `flotte ${d}`);
            expect(sur('flotte_visage_blanc', d, 0, 'flotte', d, dark), `visage blanc ${d}`).toEqual([0, 0]);
            for (const nom of ['rugit_en_flottant', 'rugit_sur_ses_jambes']) {
                for (const t of [1400, 1600]) pres(sur(nom, d, t, 'souffle_de_feu'), `${nom} ${d}, à ${t} ms`);
            }
        }
    });

    it('a les pieds au point au sol quand il se tient debout, et le bas de la boule qui roule', () => {
        const bas = (nom, serie, temps) => {
            const p = poseA(table, nom, serie, temps);
            return p.y + p.hauteur;
        };
        for (const d of HUIT) {
            for (const [nom, serie] of [['debout', d], ['marche', d], ['coup_de_poing', `sur_place_${d}`], ['rugit_sur_ses_jambes', d]]) expect(bas(nom, serie, 0), `${nom} ${serie}`).toBe(0);
            const { poses } = serieDe(table, 'petite_boule_a_pics', d);
            expect(Math.max(...poses.map(([i, , y]) => y + table.images[i][3])), `petite boule ${d}`).toBe(0);
            for (const [i, x] of poses) expect(Math.abs(x + table.images[i][2] / 2), `petite boule ${d}, le milieu`).toBeLessThanOrEqual(2);
        }
        expect([bas('marche_de_dos', 'seule', 0), bas('rugit_debout', 'seule', 0), bas('se_pose_sur_ses_jambes', 'seule', Infinity), bas('se_pose_puis_rugit', 'seule', Infinity)]).toEqual([0, 0, 0, 0]);
    });

    it('commence chaque animation là où une autre met la même image, à un pixel près (ADR-0004)', () => {
        const vues = series.map(([nom, serie]) => {
            const { poses, retournee } = serieDe(table, nom, serie);
            return { nom, serie, poses: poses.map(([image, x, y, , miroir]) => ({ cle: `${image} ${Boolean(miroir) !== retournee}`, x: retournee ? -x - table.images[image][2] : x, y })) };
        });
        // 15 part en flottant et finit debout, les pieds au point au sol : quand il flotte, il y est 3 px plus haut qu'ailleurs
        const flotte = (nom) => nom === 'flotte' || nom.endsWith('en_flottant');
        const plusBas = (nom, autre) => (nom === 'se_pose_puis_rugit' && flotte(autre) ? -3 : autre === 'se_pose_puis_rugit' && flotte(nom) ? 3 : 0);
        let compares = 0;
        for (const { nom, serie, poses: [debut] } of vues) {
            for (const autre of vues.filter((v) => v.nom !== nom)) {
                const memes = autre.poses.filter(({ cle }) => cle === debut.cle);
                if (!memes.length) continue;
                compares++;
                expect(memes.some(({ x, y }) => Math.abs(x - debut.x) <= 1 && debut.y - y === plusBas(nom, autre.nom)), `${nom} ${serie}, comme ${autre.nom} ${autre.serie}`).toBe(true);
            }
        }
        expect(compares).toBeGreaterThan(40);
    });
});
