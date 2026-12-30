// Les lacs de l'eau (T-0131, ADR-0018), dans sources/apercus/eau/eau.js : leurs formes, tirées au hasard dans des familles, et où chacun est profond.
import { describe, expect, it } from 'vitest';
import { FAMILLES, creerLac, creerLacDe } from '../sources/apercus/eau/eau.js';
import { FORMES, GRAND_LAC } from '../sources/apercus/eau/scenes.js';
import { LENT, partProfonde, profondVisible, relever, taches } from './eau.js';

const DIX = Array.from({ length: 10 }, (_, graine) => graine);

// le contour de l'île d'un lac : les points de terre que l'eau sépare du bord du cadre, et que l'eau touche
function terresDe({ creux, largeur, hauteur }) {
    const vu = new Uint8Array(creux.length);
    const pile = [0]; // le coin du cadre est de l'herbe
    vu[0] = 1;
    while (pile.length) {
        const p = pile.pop();
        for (const q of [p % largeur ? p - 1 : -1, (p + 1) % largeur ? p + 1 : -1, p - largeur, p + largeur]) if (q >= 0 && q < vu.length && !vu[q] && !creux[q]) { vu[q] = 1; pile.push(q); }
    }
    return [...creux.keys()].filter((o) => !creux[o] && !vu[o] && [o - 1, o + 1, o - largeur, o + largeur].some((q) => creux[q])).map((o) => [o % largeur, Math.floor(o / largeur)]);
}

describe('Le fond d’un lac', LENT, () => {
    it('il descend doucement dans l’anse du grand lac, et vite contre sa rive raide', () => {
        const { dire, fautes } = relever();
        const grandLac = creerLacDe(...GRAND_LAC);
        const loin = (eau, x, y, dx, dy) => { let s = 0; while (s < 600 && !eau.enProfond(x + dx * s, y + dy * s)) s++; let rive = s; while (eau.dansLEau(x + dx * rive, y + dy * rive)) rive--; return s - rive; }; // du profond à la rive, en venant de loin
        const [anse, raide] = [loin(grandLac, -500, 60, 1, 0), loin(grandLac, 500, 0, -1, 0)];
        dire(anse > 250 && raide < 60, `le grand lac : ${anse} px d'eau peu profonde dans l'anse, ${raide} contre la rive raide`);
        expect(fautes).toEqual([]);
    });

    it.each(DIX)('graine %i : une île est entourée d’eau peu profonde, et le passage étroit entre deux bassins aussi', (graine) => {
        const { dire, fautes } = relever();
        const ile = creerLacDe('ile', { rayon: 148, graine });
        const ellesMemes = terresDe(ile); // les points de l'île : la terre que l'eau sépare du bord du cadre
        let contre = 0;
        for (let o = 0; o < ile.fonds.length; o++) if (ile.fonds[o] > 0 && ellesMemes.some(([x, y]) => Math.hypot(o % ile.largeur - x, Math.floor(o / ile.largeur) - y) < 14)) contre++;
        dire(ellesMemes.length > 50 && contre === 0, `l'île, graine ${graine} : ${contre} points profonds contre elle`);
        const huit = creerLacDe('huit', { rayon: 148, graine });
        // sa colonne la plus étroite, entre les deux bassins
        const hautes = Array.from({ length: 81 }, (_, k) => k - 40).map((x) => { let [n, fond] = [0, 0]; for (let y = 0; y < huit.hauteur; y++) { const o = y * huit.largeur + x - huit.x0; if (huit.profondeur[o]) n++; if (huit.fonds[o] > 0) fond++; } return [n, fond]; }).sort((p, q) => p[0] - q[0]);
        dire(hautes[0][1] === 0, `les deux bassins, graine ${graine} : le passage étroit est profond sur ${hautes[0][1]} px de ${hautes[0][0]}`);
        expect(fautes).toEqual([]);
    });

    it('un petit lac peut n’être profond nulle part, et les lacs montrés le sont comme il faut', () => {
        const { dire, fautes } = relever();
        const parts = Array.from({ length: 16 }, (_, graine) => partProfonde(creerLac({ rayon: 90, graine })));
        dire(parts.filter((p) => p === 0).length >= 4 && parts.filter((p) => p > 0.15).length >= 4, `les petits lacs : ${parts.filter((p) => p === 0).length} sans eau profonde sur ${parts.length}`);
        const montres = FORMES.map(([famille, forme]) => partProfonde(famille === 'rond' ? creerLac(forme) : creerLacDe(famille, forme)));
        dire(montres[0] === 0 && montres.slice(1).every((p) => p > 0.2 && p < 0.6), `les lacs montrés côte à côte sont profonds à ${montres.map((p) => (100 * p).toFixed(0)).join(', ')} %`);
        expect(fautes).toEqual([]);
    });
});

describe('Les familles de lacs', LENT, () => {
    it.each(Object.keys(FAMILLES))('un lac « %s » est d’un seul tenant, tient dans son cadre, et n’a d’île que s’il le dit', (famille) => {
        const { dire, fautes } = relever();
        for (const graine of DIX) {
            const lac = creerLacDe(famille, { rayon: 148, graine });
            const { creux, largeur, hauteur } = lac;
            profondVisible(dire, `un lac « ${famille} », graine ${graine}`, lac);
            const [eaux, terres] = [taches((o) => creux[o], largeur, hauteur), taches((o) => !creux[o], largeur, hauteur)];
            dire(eaux === 1 && terres === (famille === 'ile' ? 2 : 1), `un lac « ${famille} », graine ${graine} : ${eaux} morceaux d'eau, ${terres} de terre`);
            dire(![...creux.keys()].some((o) => creux[o] && (o < largeur || o >= largeur * (hauteur - 1) || o % largeur === 0 || o % largeur === largeur - 1)), `un lac « ${famille} », graine ${graine}, déborde de son cadre`);
        }
        expect(fautes).toEqual([]);
    });
});
