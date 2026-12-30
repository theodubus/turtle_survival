// Les traversées des aperçus de l'eau (T-0131, T-0132, ADR-0018), dans sources/apercus/eau/scenes.js : Bowser et Mario marchent où ils ont pied, sautent dans la profonde, y nagent et en ressortent ; et ce que le courant fait à qui nage.
import { describe, expect, it } from 'vitest';
import { COURANT, creerLacDe, creerRiviere, riviereAuHasard } from '../sources/apercus/eau/eau.js';
import { DESCENTE, GRAND_LAC, LONGUE, NAGEURS, PAR_LE_MILIEU, RIVIERE, VERS, dansLeCourant, dansLeGrandLac, dansLeVirage, descendre, lUnDerriereLAutre, lesHuit, ouEst, porterDans, rangee } from '../sources/apercus/eau/scenes.js';
import { LENT, relever } from './eau.js';

const riviere = creerRiviere(RIVIERE);
const grandLac = creerLacDe(...GRAND_LAC);
const virage = dansLeVirage(riviere);
const courant = dansLeCourant(riviere);
const lesHuits = Object.entries(PAR_LE_MILIEU).map(([qui, tours]) => [qui, lesHuit(NAGEURS[qui], tours, { graine: 4 })]);
const traversees = [
    ...lesHuits.flatMap(([qui, passages]) => passages.map((passage) => [`${qui}, ${passage.avant.cap(0)}`, passage])),
    ...dansLeGrandLac(grandLac).map((passage, n) => [`le grand lac, ${n ? 'mario' : 'bowser'}`, passage]), ...lUnDerriereLAutre(riviere).map((passage, n) => [`la rivière, ${n ? 'mario' : 'bowser'}`, passage]), ['le virage', virage], ['le courant', courant], ['la descente', descendre(creerRiviere(rangee(riviereAuHasard(LONGUE), DESCENTE.n)))],
];

describe('Les traversées des aperçus', LENT, () => {
    it.each(lesHuits)('%s part, saute, ressort et s’arrête au même instant dans les huit directions', (qui, passages) => {
        const { dire, fautes } = relever();
        for (const [quoi, quand] of Object.entries({ saute: (p) => p.nageDe + p.nage.moments.quitte, ressort: (p) => p.nageDe + p.nage.moments.sort, 'se pose': (p) => p.nageDe + p.nage.moments.pose, "s'arrête": (p) => p.duree })) {
            const instantsDe = passages.map(quand);
            dire(new Set(instantsDe).size === 1 && new Set(passages.map((p) => p.avant.cap(0))).size === 8, `${qui} ne ${quoi} pas au même instant dans les huit directions : ${instantsDe}`);
        }
        expect(fautes).toEqual([]);
    });

    // toutes les traversées des aperçus : il part de l'herbe et y finit, marche sans jamais perdre pied, et le courant ne l'emporte pas alors ; il quitte le sol et le retrouve là où il a pied, ne nage que dans la profonde, y tombe assez loin du bord, et s'élance contre le bord pour
    // sortir ; de la marche à la nage, il ne saute pas d'un endroit à l'autre
    it.each(traversees)('%s : il marche où il a pied, nage dans la profonde, et passe de l’un à l’autre sans à-coup', (qui, { nageur, eau, avant, nage, apres, nageDe, nageA, duree }) => {
        const { dire, fautes } = relever();
        const { moments: { quitte, touche, sort, pose }, ou } = nage;
        dire(!eau.dansLeCreux(...avant.ou(0)) && !eau.dansLeCreux(...apres.ou(apres.duree)), `${qui} : il ne part pas de l'herbe, ou n'y finit pas`);
        dire(eau.dansLEau(...ou(quitte)) && !eau.enProfond(...ou(quitte)) && !eau.enProfond(...ou(pose)), `${qui} : il ne saute pas d'où il a pied, ou n'y retombe pas`);
        for (let t = touche; t <= sort; t += 40) dire(eau.enProfond(...ou(t)), `${qui} : il nage là où il a pied, à ${t} ms`);
        for (const marche of [avant, apres]) for (let t = 40; t <= marche.duree; t += 40) {
            const [[x, y], [px, py]] = [marche.ou(t), marche.ou(t - 40)];
            dire(!eau.enProfond(x, y), `${qui} : il marche là où il n'a pas pied, à ${t} ms`);
            const [dx, dy] = VERS[marche.cap(t)].map((v) => v / Math.hypot(...VERS[marche.cap(t)]));
            const vite = Math.hypot(x - px, y - py) / 0.04;
            if (marche.cap(t) === marche.cap(t - 40)) dire(Math.abs((x - px) * dy - (y - py) * dx) < 0.01 && vite > nageur.aPied.eau - 1 && vite < nageur.aPied.terre + 1, `${qui} : à pied, à ${t} ms, il ne va pas tout droit à son pas`);
        }
        const [dx, dy] = VERS[nage.cap(sort)].map((v) => v / Math.hypot(...VERS[nage.cap(sort)]));
        let reste = 0;
        while (eau.enProfond(ou(sort)[0] + dx * reste, ou(sort)[1] + dy * reste)) reste += 0.5;
        dire(reste > 1 && reste <= 0.7 * nageur.large + 2, `${qui} : il s'élance à ${reste} px du bord`);
        for (const t of [nageDe, nageA]) { const [a, b] = [t - 10, t + 10].map((ms) => ouEst({ avant, nage, apres, eau, nageDe, nageA }, ms).ici); dire(Math.hypot(a[0] - b[0], a[1] - b[1]) < 3, `${qui} : il saute d'un endroit à l'autre, à ${t} ms`); }
        dire(nageA < duree && ['herbe', 'peu', 'profond'].every((fait) => Array.from({ length: Math.ceil(duree / 40) }, (_, n) => ouEst({ avant, nage, apres, eau, nageDe, nageA }, n * 40).fait).includes(fait)), `${qui} : il ne passe pas par l'herbe et les deux eaux`);
        expect(fautes).toEqual([]);
    });
});

describe('Le courant', LENT, () => {
    it('sans nager, Bowser descend puis remonte avec la rivière, dans le sens du chenal, à la vitesse de l’eau', () => {
        const { dire, fautes } = relever();
        const { ou, moments: { lache, reprend } } = virage.nage;
        const hauteurs = [];
        for (let t = lache + 400; t < reprend - 200; t += 100) { // il le prend peu à peu
            const [ici, plusLoin] = [ou(t), ou(t + 200)];
            hauteurs.push(ici[1]);
            const [cx, cy] = riviere.courantEn(...ici);
            const [px, py] = [plusLoin[0] - ici[0], plusLoin[1] - ici[1]];
            dire((px * cx + py * cy) / Math.hypot(px, py) / Math.hypot(cx, cy) > 0.98, `à ${t} ms, le courant n'emporte pas Bowser dans le sens de la rivière`);
            const long = riviere.coursEn(Math.round(ici[1]) * riviere.largeur + Math.round(ici[0]), 0)[0];
            const apres = riviere.coursEn(Math.round(plusLoin[1]) * riviere.largeur + Math.round(plusLoin[0]), 0)[0];
            dire(apres > long, `à ${t} ms, Bowser remonte la rivière sans nager`);
        }
        const bas = Math.max(...hauteurs);
        dire(bas - hauteurs[0] > 100 && bas - hauteurs.at(-1) > 40, `le courant ne fait descendre Bowser que de ${(bas - hauteurs[0]).toFixed(0)} px, et remonter de ${(bas - hauteurs.at(-1)).toFixed(0)}`);
        const depart = ou(lache + 2000);
        const [bx, by] = porterDans(riviere).derive(depart, 0, 200);
        dire(Math.abs(Math.hypot(bx - depart[0], by - depart[1]) - COURANT / 5) < 0.6, 'un rond ne dérive pas à la vitesse du courant');
        expect(fautes).toEqual([]);
    });

    it('sa nage et le courant s’ajoutent : contre lui, du sur-place ; avec lui, il file ; en travers, il est déporté', () => {
        const { dire, fautes } = relever();
        const { nageur, nage: { ou, cap, moments: { sort } }, dits } = courant;
        const [contre, avec, travers] = dits.map(([de]) => de);
        const entre = (de, a) => [0, 1].map((axe) => ou(a)[axe] - ou(de)[axe]);
        dire(Math.hypot(...entre(contre, avec)) < 0.2 * nageur.nage * (avec - contre) / 1000, `contre le courant, il fait ${Math.hypot(...entre(contre, avec)).toFixed(0)} px`);
        let somme = 0;
        for (let t = avec; t + 200 < travers; t += 200) {
            const [vite, eau] = [Math.hypot(...entre(t, t + 200)) * 5, riviere.courantEn(...ou(t))];
            const [vx, vy] = VERS[cap(t)].map((v, axe) => (v / Math.hypot(...VERS[cap(t)])) * nageur.nage + eau[axe]);
            somme += vite * 0.2;
            if (cap(t) === cap(t + 200)) dire(Math.abs(vite - Math.hypot(vx, vy)) < 4 && vite > 1.5 * nageur.nage, `avec le courant, à ${t} ms, il va à ${vite.toFixed(0)} px par seconde`);
        }
        dire(somme / ((travers - avec) / 1000) > 1.6 * nageur.nage, `avec le courant, il ne va qu'à ${(somme / ((travers - avec) / 1000)).toFixed(0)} px par seconde`);
        let vire = sort; // son dernier virage : il traverse alors le chenal jusqu'à la plage
        while (cap(vire - 10) === cap(sort)) vire -= 10;
        const [cx, cy] = riviere.courantEn(...ou(vire)).map((v) => v / COURANT);
        const [px, py] = entre(vire, sort);
        dire(sort - vire > 800 && px * cx + py * cy > 0.3 * COURANT * (sort - vire) / 1000 && Math.abs(px * cy - py * cx) > 0.6 * nageur.nage * (sort - vire) / 1000, `en travers du courant, il avance de ${Math.abs(px * cy - py * cx).toFixed(0)} px, et le courant le déporte de ${(px * cx + py * cy).toFixed(0)}`);
        expect(fautes).toEqual([]);
    });
});
