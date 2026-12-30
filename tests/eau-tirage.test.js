// Le tirage d'une rivière (T-0131, ADR-0021), dans sources/apercus/eau/eau.js, sur cent rivières : des détails de toutes les forces, qui se mêlent, un cours qui ne se replie pas ; et les bancs, forme par forme.
import { describe, expect, it } from 'vitest';
import { BANCS, creerRiviere, riviereAuHasard } from '../sources/apercus/eau/eau.js';
import { DESCENTE, LONGUE, descendre, ouEst, rangee } from '../sources/apercus/eau/scenes.js';
import { LENT, relever, taches } from './eau.js';

const toutes = Array.from({ length: 100 }, (_, graine) => riviereAuHasard({ ...LONGUE, graine }));
const MARGES = { goutte: 35, haricot: 25, trefle: 40 }; // celles qui portent une île
const RIEN = { peu: [0, 1].map(() => new Float32Array(700)), voie: new Float32Array(700).fill(-90) }; // rien d'autre que lui

describe('Le tirage d’une rivière', LENT, () => {
    it('le même hasard rend la même rivière, un autre une autre, et les cinq thèmes passent avant qu’un seul ne revienne', () => {
        const { dire, fautes } = relever();
        const enBref = ({ traits }) => traits.map(({ sorte, au, force }) => `${sorte} ${au} ${force.toFixed(3)}`).join();
        dire(enBref(toutes[4]) === enBref(riviereAuHasard({ ...LONGUE, graine: 4 })) && new Set(toutes.map(enBref)).size === 100, 'deux hasards rendent la même rivière, ou un même hasard deux rivières');
        for (const { foyers, graine } of toutes) dire(foyers.length >= 5 && new Set(foyers.slice(0, 5).map(({ theme }) => theme)).size === 5, `la rivière ${graine} : ${foyers.map(({ theme }) => theme).join(', ')}`);
        expect(fautes).toEqual([]);
    });

    it('rien n’est tout ou rien : chaque sorte de détail a des faibles, des moyens et des forts', () => {
        const { dire, fautes } = relever();
        for (const sorte of ['virage', 'banc', 'large', 'ile']) {
            const forces = toutes.flatMap(({ traits }) => traits.filter((trait) => trait.sorte === sorte).map(({ force }) => force));
            const tiers = [0, 1, 2].map((n) => forces.filter((f) => f >= n / 3 && (n === 2 || f < (n + 1) / 3)).length / forces.length);
            dire(tiers.every((part) => part > 0.05), `${sorte} : ${tiers.map((part) => `${(100 * part).toFixed(0)} %`).join(', ')} de faibles, de moyens et de forts`);
        }
        expect(fautes).toEqual([]);
    });

    it('l’eau claire va de presque rien à une bonne part de la largeur, et l’ordinaire reste le plus courant', () => {
        const { dire, fautes } = relever();
        const parts = toutes.flatMap(({ demi, peu }) => Array.from({ length: Math.floor(demi[0].length / 50) }, (_, n) => 50 * n).map((i) => (peu[0][i] + peu[1][i]) / (demi[0][i] + demi[1][i])));
        const degres = [[0, 0.06], [0.06, 0.14], [0.14, 0.25], [0.25, 1]].map(([de, a]) => parts.filter((part) => part >= de && part < a).length / parts.length);
        dire(degres.every((part) => part > 0.05) && degres[0] + degres[1] > 0.55, `l'eau claire des rives : ${degres.map((part) => `${(100 * part).toFixed(0)} %`).join(', ')} de la longueur, de presque rien à beaucoup`);
        expect(fautes).toEqual([]);
    });

    it('les détails se mêlent autour d’un foyer, et loin d’eux, jamais longtemps sans rien', () => {
        const { dire, fautes } = relever();
        const autour = toutes.flatMap(({ foyers, traits, cours }) => foyers.filter(({ au }) => au > 700 && au < cours.length - 700).map((foyer) => new Set(traits.filter(({ au, force, sorte }) => Math.abs(au - foyer.au) < 620 && force > 0.25 && sorte !== 'anse').map(({ sorte }) => sorte)).size));
        dire(autour.filter((n) => n >= 2).length > 0.85 * autour.length, `${autour.filter((n) => n < 2).length} foyers sur ${autour.length} n'ont qu'une sorte de détail`);
        const vides = toutes.flatMap(({ traits }) => traits.slice(1).map(({ au }, n) => au - traits[n].au));
        dire(Math.max(...vides) < 1300, `${Math.max(...vides)} px sans aucun détail`);
        expect(fautes).toEqual([]);
    });

    it('elle s’élargit avec de grands bancs ou sans, et en a aussi sans s’élargir', () => {
        const { dire, fautes } = relever();
        const lies = [0, 0, 0, 0]; // élargissements avec un grand banc, tous ; grands bancs dans un élargissement, tous
        for (const { demi, iles, bancs } of toutes) {
            const large = Array.from(demi[0], (l, i) => l + demi[1][i]);
            const seuil = 1.2 * [...large].sort((a, b) => a - b)[large.length >> 1];
            const ouverte = large.map((l, i) => l > seuil && !iles.some(({ au, amont, aval }) => i > au - amont - 230 && i < au + aval + 260));
            const grands = bancs.filter(({ long }) => long > 65);
            for (let i = 1; i < large.length; i++) {
                if (!ouverte[i] || ouverte[i - 1]) continue;
                let j = i;
                while (ouverte[j]) j++;
                if (j - i > 150) { lies[1]++; if (grands.some(({ au }) => au > i - 60 && au < j + 60)) lies[0]++; }
            }
            for (const { au } of grands) { lies[3]++; if (ouverte[au]) lies[2]++; }
        }
        const [avec, dedans] = [lies[0] / lies[1], lies[2] / lies[3]];
        dire(avec > 0.35 && avec < 0.7 && dedans > 0.15 && dedans < 0.5, `${(100 * avec).toFixed(0)} % des élargissements ont un grand banc, ${(100 * dedans).toFixed(0)} % des grands bancs sont dans un élargissement`);
        expect(fautes).toEqual([]);
    });

    it('six îles sur dix à peu près ont une plage', () => {
        const { dire, fautes } = relever();
        const ileOuPas = toutes.flatMap(({ iles, bancs }) => [...iles.filter(({ amont }) => amont > 30).map(({ plage }) => !!plage), ...bancs.filter(({ ile }) => ile).map(({ ile }) => !!ile.plage)]);
        const aPlage = ileOuPas.filter((plage) => plage).length / ileOuPas.length;
        dire(aPlage > 0.45 && aPlage < 0.75, `${(100 * aPlage).toFixed(0)} % des îles ont une plage`);
        expect(fautes).toEqual([]);
    });

    it('elle ne se recoupe pas, et ne tourne jamais plus serré qu’elle n’est large', () => {
        const { dire, fautes } = relever();
        for (const { cours, demi, graine } of toutes) {
            const angle = (i) => Math.atan2(cours[i + 1][1] - cours[i][1], cours[i + 1][0] - cours[i][0]);
            let serre = Infinity;
            for (let i = 0; i + 21 < cours.length; i += 10) { const tourne = (angle(i + 20) - angle(i)) / 20; serre = Math.min(serre, 1 / Math.abs(tourne) - demi[tourne > 0 ? 1 : 0][i + 10]); }
            dire(serre > 0 && cours.every(([x], i) => !i || x > cours[i - 1][0]), `la rivière ${graine} : une rive se replie de ${(-serre).toFixed(0)} px, ou elle revient en arrière`);
        }
        expect(fautes).toEqual([]);
    });

    it('Bowser en descend une rangée à la nage, et ressort sur la rive', () => {
        const { dire, fautes } = relever();
        const passage = descendre(creerRiviere(rangee(riviereAuHasard(LONGUE), DESCENTE.n)));
        const vus = [];
        for (let t = 0; t <= passage.duree; t += 20) { const { fait } = ouEst(passage, t); if (vus.at(-1) !== fait) vus.push(fait); }
        dire(/^herbe,peu,profond,(peu,)?herbe$/.test(vus.join()) && passage.apres.ou(passage.apres.duree)[0] - passage.avant.ou(0)[0] > 2000, `Bowser descend la rivière par ${vus.join(', ')}`);
        expect(fautes).toEqual([]);
    });
});

// un fleuve droit, un banc au milieu et son île, chaque forme au hasard : l'eau claire et l'île sont chacune d'un seul tenant, sans miettes
describe('Un banc', LENT, () => {
    it.each(Object.keys(BANCS))('« %s » est d’un seul tenant, comme son île', (forme) => {
        const { dire, fautes } = relever();
        for (let graine = 0; graine < 5; graine++) {
            const { profondeur, fonds, creux, largeur, hauteur } = creerRiviere({ largeur: 420, hauteur: 480, cours: Array.from({ length: 700 }, (_, k) => [k - 140, 240]), demi: 178, graine, ...RIEN, bancs: [{ forme, au: 350, deCote: 70, long: 115, ile: MARGES[forme] && { marge: MARGES[forme] } }] });
            const [clairs, terres] = [taches((o) => profondeur[o] && fonds[o] <= 0, largeur, hauteur, 0), taches((o) => !creux[o], largeur, hauteur, 0)];
            dire((clairs === 3 || clairs === 2) && terres === (MARGES[forme] ? 3 : 2), `un banc « ${forme} », graine ${graine} : ${clairs} morceaux d'eau claire, ${terres} de terre, pour deux rives`); // un banc peut toucher l'eau claire de sa rive
        }
        expect(fautes).toEqual([]);
    });
});
