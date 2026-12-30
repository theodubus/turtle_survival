// Les rivières tirées au hasard (T-0131, ADR-0021), dans sources/apercus/eau/eau.js, une à une et en entier : celles que montrent les aperçus validés, puis d'autres. Le tirage lui-même a ses vérifications dans tests/eau-tirage.test.js.
import { describe, expect, it } from 'vitest';
import { creerRiviere, riviereAuHasard } from '../sources/apercus/eau/eau.js';
import { LONGUE, porterDans, rangee } from '../sources/apercus/eau/scenes.js';
import { LENT, coupeDe, ilesDe, partProfonde, profondVisible, relever, taches } from './eau.js';

// les rivières tirées au hasard : celles que les aperçus montrent, puis d'autres
const TIRAGES = [0, 1, 2, 3].map((n) => [`la longue rivière, rangée ${n + 1}`, () => rangee(riviereAuHasard(LONGUE), n)]).concat([[6, 1], [36, 2], [197, 0], [235, 3]].map(([graine, n]) => [`la rivière ${graine}, rangée ${n + 1}`, () => rangee(riviereAuHasard({ ...LONGUE, graine }), n)]));
// ses îles, longues, ou petites sur un banc, telles que le tirage les dit : où est leur milieu, si elles ont une plage, et de quel point du cours à quel autre elles vont
const ilesTirees = ({ iles, bancs }) => [
    ...iles.map(({ au, axe, plage, amont, aval }) => ({ au, deCote: axe, plage: !!plage, de: au - amont, a: au + aval })),
    ...bancs.filter(({ ile }) => ile).map(({ au, deCote, long, ile }) => ({ au, deCote, plage: !!ile.plage, de: au - long, a: au + long })),
];

describe('Une rivière tirée au hasard', LENT, () => {
    it.each(TIRAGES)('%s : on n’y passe jamais à pied, ce qui flotte la descend, et chaque détail est ce que le tirage dit', (qui, faire) => {
        const { dire, fautes } = relever();
        const forme = faire();
        const { cours, traits, bancs, iles, peu, sable, voie, largeur, hauteur } = forme;
        const eau = creerRiviere(forme);
        const { profondeur, fonds, creux } = eau;
        const coupe = coupeDe(eau, forme);
        profondVisible(dire, qui, eau);
        dire([...Array(largeur).keys()].every((x) => !creux[x] && !creux[(hauteur - 1) * largeur + x]), `${qui} sort de son cadre`);
        dire(taches((o) => profondeur[o], largeur, hauteur, 0) === 1, `${qui} : son eau est en ${taches((o) => profondeur[o], largeur, hauteur, 0)} morceaux`);
        dire([...fonds.keys()].every((o) => fonds[o] <= 0 || profondeur[o] >= 7), `${qui} est profonde contre la rive`);
        const part = partProfonde(eau);
        dire(part > 0.7 && part < 0.93, `${qui} est profonde à ${(100 * part).toFixed(0)} %`);
        // on ne la traverse pas à pied : parti de l'herbe du haut, en ne passant que là où l'on a pied, coins compris, on n'atteint jamais le bas
        {
            const vu = new Uint8Array(fonds.length);
            const pile = [Math.floor(largeur / 2)];
            vu[pile[0]] = 1;
            let plusBas = 0;
            while (pile.length) {
                const o = pile.pop();
                const [x, y] = [o % largeur, Math.floor(o / largeur)];
                if (y === hauteur - 1) plusBas++;
                for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
                    const q = (y + j) * largeur + x + i;
                    if (x + i >= 0 && x + i < largeur && y + j >= 0 && y + j < hauteur && !vu[q] && fonds[q] <= 0) { vu[q] = 1; pile.push(q); }
                }
            }
            dire(plusBas === 0, `${qui} : on la traverse à pied`);
        }
        // ce qui flotte la descend d'un bout à l'autre sans toucher ni rive, ni île, ni eau claire
        {
            const { avancer } = porterDans(eau);
            const debut = cours.findIndex(([x]) => x >= 150);
            const [[ax, ay], [bx, by]] = [cours[debut - 1], cours[debut + 1]];
            let ici = [cours[debut][0] - ((by - ay) * voie[debut]) / 2, cours[debut][1] + ((bx - ax) * voie[debut]) / 2];
            let [ms, claire] = [0, 0];
            for (; ici[0] < largeur - 3 && ms < 120000; ms += 40) { if (!eau.enProfond(...ici)) claire++; ici = avancer(ici, 40); }
            dire(ms < 120000 && claire === 0, `${qui} : ce qui flotte quitte le profond à ${claire} instants sur ${ms / 40}`);
        }
        const enPlace = (i, v) => { const [[ax, ay], [bx, by], [x, y]] = [cours[i - 1], cours[i + 1], cours[i]]; const pas = Math.hypot(bx - ax, by - ay); return [x - (v * (by - ay)) / pas, y + (v * (bx - ax)) / pas]; }; // le point à v px du milieu, à droite du courant en plus
        const dansLeCadre = (de, a) => de > 0 && a < cours.length && cours.slice(Math.max(0, Math.floor(de)), Math.ceil(a)).every(([x]) => x > 130 && x < largeur - 130);
        // tout le long de la voie, un couloir profond ; et le sable, au sec, est loin de l'eau profonde
        for (let i = 5; i < cours.length - 5; i += 5) if (dansLeCadre(i, i + 1)) dire([-18, 0, 18].every((v) => eau.enProfond(...enPlace(i, voie[i] + v))), `${qui} : la voie se coupe au point ${i}`);
        {
            let contre = 0;
            for (let o = 9 * largeur; o < eau.sable.length - 9 * largeur; o++) if (eau.sable[o] && o % largeur >= 9 && o % largeur < largeur - 9) for (const q of [o - 9, o + 9, o - 9 * largeur, o + 9 * largeur]) if (fonds[q] > 0) contre++;
            dire(contre === 0, `${qui} : du sable contre l'eau profonde, en ${contre} points`);
        }
        // l'eau claire et le sable d'une rive sont larges comme le tirage le dit, là où aucun banc ni aucune île ne s'y ajoute
        for (const { sorte, au, force } of traits) {
            if (sorte !== 'virage' || force < 0.35 || !dansLeCadre(au - 40, au + 40) || [...iles.map((ile) => [ile.au, ile.aval + 200]), ...bancs.map((banc) => [banc.au, 2 * banc.long])].some(([la, loin]) => Math.abs(la - au) < loin)) continue;
            const k = peu[1][au] > peu[0][au] ? 1 : 0;
            const { rive, profond } = coupe(au);
            const clair = k ? rive[1] - profond[1] : profond[0] - rive[0];
            const voulu = peu[k][au] - (sable[k][au] > 3 ? sable[k][au] : 0);
            dire(clair > 0.6 * voulu - 4 && clair < 1.4 * voulu + 14, `${qui}, virage au point ${au} : ${clair} px d'eau claire, pour ${voulu.toFixed(0)}`);
            if (sable[k][au] > 6) dire(eau.surLeSable(...enPlace(au, k ? rive[1] + 3 : rive[0] - 3)), `${qui}, virage au point ${au} : pas de sable, pour ${sable[k][au].toFixed(0)} px`);
        }
        // une île est de la terre au milieu de l'eau ; son grand bras est profond, le petit l'est moins ; au milieu d'un banc, on a pied, ou une île
        for (const { au, amont, aval, axe, bras, large } of iles) {
            if (!dansLeCadre(au - amont, au + aval)) continue;
            dire(!eau.dansLeCreux(...enPlace(au, axe)), `${qui} : pas d'île au point ${au}`);
            if (amont < 60) continue;
            const partDuBras = (cote) => { let [profonds, tous] = [0, 0]; for (let i = Math.round(au - 0.6 * amont); i < au + 0.5 * aval; i += 5) for (let v = 0; v < 200; v += 3) { const la = enPlace(i, axe + cote * v); if (eau.dansLEau(...la)) { tous++; if (eau.enProfond(...la)) profonds++; } } return profonds / tous; };
            const [grand, petit] = [partDuBras(bras), partDuBras(-bras)];
            dire(grand > 0.6 && petit < grand, `${qui}, île de ${(large[0] + large[1]).toFixed(0)} px de large au point ${au} : son grand bras est profond à ${(100 * grand).toFixed(0)} %, le petit à ${(100 * petit).toFixed(0)}`);
        }
        // une île a sa plage, ou pas un grain de sable
        {
            const vues = ilesDe(eau);
            for (const { au, deCote, plage, de, a } of ilesTirees(forme)) {
                if (!dansLeCadre(de, a)) continue;
                const [x, y] = enPlace(au, deCote);
                const loin = (ile) => Math.hypot(ile.x - x, ile.y - y);
                const ile = vues.reduce((p, q) => (loin(q) < loin(p) ? q : p), { sable: -1, x: Infinity, y: Infinity });
                dire(plage ? ile.sable > 400 : ile.sable === 0, `${qui}, île au point ${au}, ${plage ? 'avec' : 'sans'} plage : ${ile.sable} px de sable`);
            }
        }
        for (const { au, deCote, long } of bancs) {
            if (!dansLeCadre(au - 50, au + 50)) continue;
            const autour = [-0.35, -0.18, 0, 0.18, 0.35].flatMap((u) => [-0.12, 0, 0.12].map((v) => enPlace(au + Math.round(u * long), deCote + v * long)));
            dire(autour.some((la) => !eau.enProfond(...la)), `${qui} : pas de banc au point ${au}`);
        }
        expect(fautes).toEqual([]);
    });

    it('les rivières jugées ont plusieurs îles à plage, et plusieurs sans', () => {
        const vues = TIRAGES.flatMap(([, faire]) => { const forme = faire(); return ilesTirees(forme).filter(({ de, a }) => de > 0 && a < forme.cours.length && forme.cours[Math.floor(de)][0] > 130 && forme.cours[Math.ceil(a)][0] < forme.largeur - 130); });
        expect(vues.filter(({ plage }) => plage).length).toBeGreaterThanOrEqual(3);
        expect(vues.filter(({ plage }) => !plage).length).toBeGreaterThanOrEqual(3);
    });
});
