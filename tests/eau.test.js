// L'eau, calculée au pixel (T-0131 à T-0133, ADR-0017, ADR-0018, ADR-0022) : sources/apercus/eau/eau.js, pas encore dans le jeu, et les scènes des aperçus que l'humain a validés. Sa surface, ses deux eaux, ce qu'elle cache d'un nageur, et la boule à pics.
// Les lacs, les traversées et les rivières tirées au hasard ont leurs propres vérifications, dans tests/eau-*.test.js.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { poseA } from '../animations.js';
import { ANNEAU, BERGE, BOUCLE, COURANT, COURS, GERBE, SILLAGE, TUILE, anneauA, creerLac, creerLacDe, creerRiviere, eauA, gerbeA, motifA, plonger, proueA, sillageA } from '../sources/apercus/eau/eau.js';
import { BOULE, GRAND_LAC, NAGEURS, RIVIERE, VERS, deroule, enfoncement, sautDeSortie, trajetDe } from '../sources/apercus/eau/scenes.js';
import { LENT, PAS, coupeDe, differents, images, partProfonde, plongee, profondVisible, relever } from './eau.js';
import { RACINE } from './personnage.js';

const instants = Array.from({ length: BOUCLE / PAS }, (_, n) => n * PAS);
const colonne = (motif, x) => Array.from({ length: TUILE }, (_, y) => motif[y * TUILE + x]);
const ligne = (motif, y) => motif.slice(y * TUILE, (y + 1) * TUILE);
const riviere = creerRiviere(RIVIERE);
const grandLac = creerLacDe(...GRAND_LAC);

const suiteDe = (de, a) => Array.from({ length: Math.round((a - de) / 10) + 1 }, (_, n) => de + 10 * n);
function poseDe(qui, morceaux, d, t) { // sa pose à cet instant de son déroulé
    let [reste, k] = [t, 0];
    while (k < morceaux.length - 1 && reste >= morceaux[k][2]) reste -= morceaux[k++][2];
    return poseA(images[qui].table, morceaux[k][0], d, morceaux[k][1] + reste);
}

describe('L’eau, sa surface et ses rives', LENT, () => {
    it('sa surface se répète sans couture, dans l’espace et dans le temps, et bouge à chaque image', () => {
        const { dire, fautes } = relever();
        // dans l'espace, le raccord ne se voit pas plus que la rangée de mailles la plus marquée du motif
        for (const [quoi, prendre] of [['colonnes', colonne], ['lignes', ligne]]) {
            const change = Array(TUILE).fill(0); // d'un rang au suivant, en moyenne sur la boucle ; le dernier : le raccord
            for (const t of instants) {
                const rangs = change.map((_, i) => prendre(motifA(t, PAS), i));
                rangs.forEach((rang, i) => { change[i] += differents(rang, rangs[(i + 1) % TUILE]) / instants.length; });
            }
            const raccord = change.pop();
            dire(raccord <= 1.1 * Math.max(...change), `le raccord des ${quoi} se voit : ${raccord.toFixed(1)} pixels changent, ${Math.max(...change).toFixed(1)} au plus dans le motif`);
        }
        // dans le temps : de la dernière image à la première, pas plus de changement qu'entre deux images qui se suivent ; et l'eau bouge à chaque image
        const changements = instants.map((t) => differents(motifA(t, PAS), motifA(t + PAS, PAS)));
        const dernier = changements.pop();
        dire(dernier <= Math.max(...changements) * 1.1, `la boucle saute : ${dernier} pixels, ${Math.max(...changements)} au plus entre deux images`);
        dire(Math.min(...changements) > 0, 'la surface se fige');
        expect(fautes).toEqual([]);
    });

    it('l’écume d’un lac boucle avec la surface, et la rive du haut montre toute sa terre', () => {
        const { dire, fautes } = relever();
        // un lac : l'écume boucle comme la surface, et la rive du haut montre BERGE px de terre
        const lac = creerLac({ rayon: 60, graine: 4 });
        dire(differents(eauA(lac, 400, PAS).pixels, eauA(lac, 400 + BOUCLE, PAS).pixels) === 0, 'la rive ne boucle pas');
        dire(Math.max(...lac.terre) === BERGE, 'la rive du haut ne montre pas toute sa terre');
        dire(lac.dansLEau(0, 0) && !lac.dansLEau(0, lac.y0) && !lac.dansLEau(lac.x0, 0) && !lac.dansLEau(1000, 0), 'dansLEau se trompe');
        expect(fautes).toEqual([]);
    });

    it('une rivière boucle sans saut, coule vers l’aval à la vitesse du courant, ne se déchire pas, et l’eau continue au bord du cadre', () => {
        const { dire, fautes } = relever();
        // de la dernière image de son cours à la première, pas plus de changement qu'entre deux images qui se suivent
        const change = (t) => differents(eauA(riviere, t, PAS).pixels, eauA(riviere, t + PAS, PAS).pixels);
        const suivantes = Array.from({ length: 10 }, (_, n) => change(n * 640));
        dire(change(COURS - PAS) <= 1.1 * Math.max(...suivantes), `la rivière saute quand elle recommence : ${change(COURS - PAS)} valeurs changent, ${Math.max(...suivantes)} au plus entre deux images`);
        // sur un cours droit, le motif arrêté, l'image d'une seconde après est celle d'avant, descendue de COURANT px
        const droite = creerRiviere({ largeur: 500, hauteur: 300, cours: Array.from({ length: 800 }, (_, k) => [k - 150, 150]), demi: 100, graine: 0, peu: [0, 1].map(() => new Float32Array(800)), voie: new Float32Array(800) });
        const [avant, apres] = [0, 1000].map((t) => new Uint32Array(eauA(droite, t, BOUCLE).pixels.buffer));
        const pasLa = (dans, descendue) => { // la part des pixels de cette zone qu'on n'y retrouve pas, descendus d'autant
            const zone = [...avant.keys()].filter((o) => o % 500 >= 60 && o % 500 < 440 && [o - COURANT, o, o + COURANT].every(dans));
            dire(zone.length > 900, `une zone où juger le courant ne fait que ${zone.length} px`);
            return zone.filter((o) => apres[o] !== avant[o - descendue]).length / zone.length;
        };
        const large = (o) => droite.fonds[o] > 19; // l'eau y garde la même teinte d'un bout à l'autre
        dire(pasLa(large, COURANT) < 0.01 && pasLa(large, -COURANT) > 0.3, `au large, l'eau ne descend pas de ${COURANT} px par seconde : ${(100 * pasLa(large, COURANT)).toFixed(0)} % des pixels n'y sont pas, ${(100 * pasLa(large, -COURANT)).toFixed(0)} % vers l'amont`);
        const limites = (o) => droite.profondeur[o] >= 16 && [0, 7, 15].some((palier) => Math.abs(droite.fonds[o] - palier) < 2.5); // la houle y déplace aussi les teintes
        dire(pasLa(limites, COURANT) < pasLa(limites, -COURANT) - 0.08, `à la limite des deux eaux, l'eau ne descend pas : ${(100 * pasLa(limites, COURANT)).toFixed(0)} % des pixels n'y sont pas, ${(100 * pasLa(limites, -COURANT)).toFixed(0)} % vers l'amont`);
        // le long du cours, d'amont en aval, le motif avance, sans se déchirer à l'intérieur d'un virage
        const milieu = RIVIERE.cours.map((point) => point.map(Math.round)).filter(([x, y]) => x >= 0 && y >= 0 && x < riviere.largeur && y < riviere.hauteur);
        const longs = milieu.map(([x, y]) => riviere.coursEn(y * riviere.largeur + x)[0]);
        dire(longs.every((u, i) => i < 10 || u > longs[i - 10]), 'le motif ne suit pas le cours de la rivière');
        for (const x of [0, riviere.largeur - 1]) dire(milieu.some(([mx, my]) => mx === x && riviere.profondeur[my * riviere.largeur + x] > 10), `la rivière a une rive au bord du cadre, à x = ${x}`);
        {
            let saut = 0;
            for (let o = 1; o < riviere.creux.length; o++) if (o % riviere.largeur && riviere.creux[o] && riviere.creux[o - 1]) saut = Math.max(saut, Math.abs(riviere.coursEn(o)[0] - riviere.coursEn(o - 1)[0]));
            dire(saut < 4, `la surface de la rivière se déchire : ${saut.toFixed(1)} px d'un pixel à l'autre`);
        }
        dire(riviere.terre.reduce((a, b) => Math.max(a, b), 0) === BERGE, 'la rive du haut de la rivière ne montre pas toute sa terre');
        expect(fautes).toEqual([]);
    });
});

describe('Les deux eaux, peu profonde et profonde', LENT, () => {
    it('la profonde n’est jamais contre la rive, se voit partout où elle est, et boucle avec le reste', () => {
        const { dire, fautes } = relever();
        for (const [qui, eau, boucle, [peu, trop]] of [['le grand lac', grandLac, BOUCLE, [0.25, 0.6]], ['la rivière', riviere, COURS, [0.6, 0.76]]]) {
            const fautif = [...eau.fonds.keys()].filter((o) => eau.fonds[o] > 0 && eau.profondeur[o] < 7);
            dire(fautif.length === 0, `${qui} est profond contre la rive en ${fautif.length} points`);
            dire(partProfonde(eau) > peu && partProfonde(eau) < trop, `${qui} est profond à ${(100 * partProfonde(eau)).toFixed(0)} %`);
            const vue = eauA(eau, 400, PAS).pixels;
            dire(differents(vue, eauA(eau, 400 + boucle, PAS).pixels) === 0, `${qui} aux deux eaux ne boucle pas`);
            profondVisible(dire, qui, eau, vue);
        }
        expect(fautes).toEqual([]);
    });

    it('dans un virage, le chenal serre la rive extérieure, une plage en face ; entre deux, il se resserre sans se couper', () => {
        const { dire, fautes } = relever();
        // la rivière, coupée en travers tous les 10 px : [de, à], les bords du profond, comptés depuis le milieu, à droite du courant en plus ; rive : ceux de l'eau. Dans le creux d'un virage, le profond serre la rive extérieure, et une plage lui fait face ; entre deux virages, il est
        // d'un seul tenant, plus étroit et moins profond
        const { demi } = RIVIERE;
        const coupe = coupeDe(riviere, RIVIERE);
        // le départ du méandre est au point 700 du cours ; un virage à droite ou à gauche tous les 600, 300 après chaque passage
        const [passe, aGauche] = [coupe(700), coupe(1000)];
        const retard = coupe(1000 + Math.round(0.4 * demi)); // le creux du virage du bas ; il tourne à gauche : sa rive extérieure est à droite du courant
        const [dehors, plage] = [retard.rive[1] - retard.profond[1], retard.profond[0] - retard.rive[0]];
        dire(dehors < 0.2 * demi && plage > 0.35 * demi && plage > 2 * dehors, `dans le virage, l'eau peu profonde fait ${dehors} px contre la rive extérieure, et ${plage} en face`);
        dire(passe.profond && passe.profond[2] === passe.profond[1] - passe.profond[0] + 1 && passe.profond[2] < aGauche.profond[2] && passe.plusFond < 0.7 * aGauche.plusFond, `entre deux virages, le chenal ne se resserre pas : ${passe.profond} contre ${aGauche.profond}, ${passe.plusFond.toFixed(0)} px de fond contre ${aGauche.plusFond.toFixed(0)}`);
        for (let i = 640; i <= 1500; i += 10) { const { profond } = coupe(i); dire(profond && profond[2] >= demi, `le chenal se coupe au point ${i} : ${profond}`); }
        expect(fautes).toEqual([]);
    });
});

describe('Un nageur dans l’eau', LENT, () => {
    it.each(Object.entries(NAGEURS))('%s s’enfonce en entrant, le reste tant qu’il nage, et ressort sec d’un saut bas, sans rester figé', (qui, nageur) => {
        const { dire, fautes } = relever();
        const { moments, duree, morceaux } = deroule(nageur, 2);
        // ses pieds quittent le sol et le retrouvent dans l'animation à l'instant où sa route le dit
        const enLAir = (t) => { const { y, hauteur } = poseDe(qui, morceaux, 'd', t); return y + hauteur < -4; };
        for (const [quand, avant, apres] of [['quitte', false, true], ['pose', true, false]]) dire(enLAir(moments[quand] - 10) === avant && enLAir(moments[quand] + 10) === apres, `${qui} : son saut et sa route ne s'accordent pas à « ${quand} », ${moments[quand]} ms`);
        dire(moments.quitte <= 240 && moments.quitte >= 80 && duree - moments.pose <= 240, `${nageur.dossier} : figé ${moments.quitte} ms avant de sauter dans l'eau, ${duree - moments.pose} ms une fois ressorti`);
        dire(nageur.aPied.pied < Math.min(...Object.keys(VERS).map(nageur.enfonce)) - 5, `${nageur.dossier} : aussi enfoncé là où il a pied que là où il nage`);
        // pour sortir, ses pieds partent d'où il nage, passent juste au-dessus de l'eau et y redescendent jusqu'au fond, deux fois moins haut au moins que dans son animation, et sans à-coup
        const dansLAnimation = Math.max(...suiteDe(moments.sort, moments.pose).map((t) => { const { y, hauteur } = poseDe(qui, morceaux, 'd', t); return -y - hauteur; }));
        for (const d of Object.keys(VERS)) for (const fond of [nageur.aPied.pied, 0]) {
            const { hauteur, retombe } = sautDeSortie(nageur, d, fond, moments);
            const hauteurs = suiteDe(moments.sort, moments.pose).map(hauteur);
            dire(Math.abs(hauteurs[0] + nageur.enfonce(d)) < 1 && Math.abs(hauteurs.at(-1) + fond) < 1, `${qui}, ${d} : il sort de ${hauteurs[0].toFixed(0)} px et se pose à ${hauteurs.at(-1).toFixed(0)}`);
            dire(Math.max(...hauteurs) > 2 && Math.max(...hauteurs) <= dansLAnimation / 2, `${qui}, ${d} : ses pieds montent à ${Math.max(...hauteurs).toFixed(0)} px en sortant, ${dansLAnimation} dans son animation`);
            dire(Math.max(...hauteurs.slice(1).map((h, k) => Math.abs(h - hauteurs[k]))) < 5, `${qui}, ${d} : son saut de sortie fait un à-coup`);
            dire(Math.abs(hauteur(retombe)) < 0.01 && retombe > moments.sort && retombe <= moments.pose, `${qui}, ${d} : il éclabousse à ${retombe.toFixed(0)} ms, ses pieds à ${hauteur(retombe).toFixed(1)} px de l'eau`);
        }
        for (const d of Object.keys(VERS)) {
            const [a, voulu] = [(t) => enfoncement(nageur, d, moments, t), nageur.enfonce(d)];
            dire(a(moments.touche - 1) === 0 && a(moments.sort) === 0, `${nageur.dossier}, ${d} : enfoncé avant d'entrer dans l'eau, ou une fois son saut parti`);
            for (let t = moments.touche + 400; t < moments.sort; t += 20) dire(Math.abs(a(t) - voulu) <= 0.12 * voulu + 1, `${nageur.dossier}, ${d} : enfoncé de ${a(t)} px à ${t} ms`);
        }
        expect(fautes).toEqual([]);
    });

    // dans les huit directions : les mains de Mario restent dans l'eau à chaque instant, un tiers de ses gants au moins, clairs et gris, sous son visage, coupés par l'eau ou dessous, et les deux tiers au plus fort de sa brasse ; ses yeux restent dehors.
    // Bowser a la tête au sec et les pieds sous l'eau ; de face, de trois quarts et de côté, sa langue reste hors de l'eau : ses trois rouges, que rien d'autre n'a si bas ; la base de ses piques est plus orange.
    it.each(Object.keys(VERS))('vers %s, Mario garde les mains dans l’eau et les yeux dehors, Bowser la tête au sec et les pieds dessous, et à pied l’eau ne couvre que leurs pieds', (d) => {
        const { dire, fautes } = relever();
        const parts = [];
        for (let t = 0; t < 840; t += 70) {
            const { enfonce } = NAGEURS.mario;
            const [gants, mouilles] = plongee('mario', 'nage', d, t, enfonce(d) - 1)((r, v, b, x, y) => Math.max(r, v, b) - Math.min(r, v, b) < 24 && r > 110 && y > -22);
            dire(gants > 5 && mouilles >= gants / 3, `Mario, ${d}, à ${t} ms : l'eau ne touche que ${mouilles} px de ses gants sur ${gants}`);
            parts.push(mouilles / gants);
            const [tete, noyes] = plongee('mario', 'nage', d, t, enfonce(d) + 1)((r, v, b, x, y) => y < -27);
            dire(tete > 50 && noyes === 0, `Mario, ${d}, à ${t} ms : l'eau lui monte aux yeux`);
        }
        dire(Math.max(...parts) >= 0.66, `Mario, ${d} : au plus fort de sa brasse, l'eau ne touche que ${(100 * Math.max(...parts)).toFixed(0)} % de ses gants`);
        // à pied, l'eau leur couvre les pieds, qu'ils lèvent parfois plus haut qu'elle, et rien au-dessus des genoux
        for (const [qui, genoux] of [['mario', 16], ['bowser', 24]]) {
            let poses = 0;
            for (let t = 0; t < 1280; t += 80) {
                const voir = plongee(qui, 'marche', d, t, NAGEURS[qui].aPied.pied);
                const [pieds, sous] = voir((r, v, b, x, y) => y > -7);
                const [corps, mouille] = voir((r, v, b, x, y) => y < -genoux);
                poses += pieds > 10 ? 1 : 0;
                dire(sous === pieds && corps > 100 && mouille === 0, `${qui} à pied, ${d}, à ${t} ms : ${pieds - sous} px de ses pieds hors de l'eau, ${mouille} px de son corps dedans`);
            }
            dire(poses >= 12, `${qui} à pied, ${d} : ses pieds ne sont dans l'eau que dans ${poses} poses sur 16`);
        }
        const enfonce = NAGEURS.bowser.enfonce(d);
        for (let t = 1280; t < 2880; t += 100) {
            const [haut, noye] = plongee('bowser', 'nage_entre_et_sort', d, t, enfonce + 1)((r, v, b, x, y) => y < -40);
            dire(haut > 200 && noye === 0, `Bowser, ${d}, à ${t} ms : l'eau lui couvre ${noye} px de la tête`);
            const [pieds, sous] = plongee('bowser', 'nage_entre_et_sort', d, t, enfonce - 1)((r, v, b, x, y) => y > -12);
            dire(pieds > 100 && sous === pieds, `Bowser, ${d}, à ${t} ms : ${pieds - sous} px de ses pieds sont hors de l'eau`);
            if ('hd hg h'.split(' ').includes(d)) continue;
            const [langue, noyee] = plongee('bowser', 'nage_entre_et_sort', d, t, enfonce + 1)((r, v, b, x, y) => r > 120 && v < 50 && b < 40 && y > -40);
            dire(langue > 1 && noyee === 0, `Bowser, ${d}, à ${t} ms : l'eau lui couvre ${noyee} px de la langue sur ${langue}`);
        }
        expect(fautes).toEqual([]);
    });

    it('au-dessus de sa ligne d’eau, rien ne change ; dessous, tout bleuit ; un trait d’écume entre les deux, et la rive cache ce qui est dessous', () => {
        const { dire, fautes } = relever();
        const [large, haut] = [20, 30];
        const corps = { largeur: large, hauteur: haut, pixels: Uint8ClampedArray.from({ length: large * haut * 4 }, (_, i) => [200, 80, 40, 255][i % 4]) };
        const plonge = plonger(corps, { x: -10, y: -30, ligne: 12, large: 13, temps: 130 }).pixels;
        const rang = (y) => Array.from({ length: large }, (_, x) => plonge.subarray((y * large + x) * 4, (y * large + x) * 4 + 4));
        dire(rang(17).every((c) => c.join() === '200,80,40,255'), "l'eau touche le corps au-dessus de sa ligne");
        dire(rang(28).every((c) => c[3] === 0 || c[2] > c[0]) && rang(28).filter((c) => c[3]).length >= large - 3, "sous la ligne, le corps n'est pas bleui, ou se perd");
        const contreLaRive = plonger(corps, { x: -10, y: -30, ligne: 12, large: 13, temps: 130, dansLEau: (px) => px < 0 }).pixels;
        const bord = (y) => Array.from({ length: large }, (_, x) => contreLaRive[(y * large + x) * 4 + 3]);
        dire(bord(28).every((a, x) => x < 10 || a === 0) && bord(17).every((a) => a === 255), 'la rive ne cache pas ce qui est sous la ligne, ou cache ce qui est dessus');
        dire(gerbeA({ age: 120, force: 30 }).some(([, y, , , , pied]) => pied !== undefined && y < pied - 5), "la couronne ne dit pas d'où elle sort de l'eau");
        dire(plonge.some((_, i) => i % 4 === 0 && plonge[i] === 255 && plonge[i + 1] === 255 && plonge[i + 2] === 255), "la ligne d'eau n'a pas d'écume");
        expect(fautes).toEqual([]);
    });
});

describe('La boule à pics et ce qui trouble l’eau', LENT, () => {
    // tout droit malgré le courant au fond, emportée par lui quand elle flotte ; d'une hauteur à l'autre sans à-coup
    it('la boule part de l’herbe et y finit, roule au fond de la peu profonde et flotte dans la profonde', () => {
        const { dire, fautes } = relever();
        dire(BOULE.profond.enfonce > BOULE.peu.enfonce + 8 && BOULE.profond.vite < BOULE.peu.vite && BOULE.peu.vite < BOULE.herbe.vite, 'la boule ne va pas moins vite, ou ne plonge pas plus, quand l’eau est plus profonde');
        for (const [ou, eau] of [['lac', grandLac], ['riviere', riviere]]) {
            const trajet = trajetDe(ou, eau);
            const vus = new Set();
            for (const t of [0, trajet.duree]) dire(trajet.fond(t) === 'herbe' && trajet.e(t) === 0, `la boule, ${ou} : à ${t} ms, elle n'est pas au sec sur l'herbe`);
            let depuis = 0; // le début du passage dans la même eau
            for (let t = 20; t <= trajet.duree; t += 20) {
                const [ici, la, fond] = [trajet.ou(t - 20), trajet.ou(t), trajet.fond(t)];
                vus.add(fond);
                if (fond !== trajet.fond(t - 20)) depuis = t;
                dire(Math.abs(trajet.e(t) - trajet.e(t - 20)) <= 5, `la boule, ${ou} : elle saute de ${trajet.e(t) - trajet.e(t - 20)} px, à ${t} ms`);
                if (t - depuis < 500 || trajet.cap(t) !== trajet.cap(t - 20)) continue;
                dire(Math.abs(trajet.e(t) - BOULE[fond].enfonce) <= 2, `la boule, ${ou} : enfoncée de ${trajet.e(t)} px, à ${t} ms`);
                const [dx, dy] = VERS[trajet.cap(t)].map((v) => (v / Math.hypot(...VERS[trajet.cap(t)])) * BOULE[fond].vite * 0.02);
                const [cx, cy] = fond === 'profond' && eau.courantEn ? eau.courantEn(...ici).map((v) => v * 0.02) : [0, 0];
                dire(Math.hypot(la[0] - ici[0] - dx - cx, la[1] - ici[1] - dy - cy) < 0.2, `la boule, ${ou} : à ${t} ms, sa vitesse n'est pas la bonne`);
            }
            // chaque fois qu'elle flotte, c'est dans une eau qui se voit profonde
            for (let t = 0; t <= trajet.duree;) {
                let plusFond = -99;
                const debut = t;
                for (; t <= trajet.duree && trajet.fond(t) === 'profond'; t += 10) { const [x, y] = trajet.ou(t).map(Math.round); plusFond = Math.max(plusFond, eau.fonds[(y - eau.y0) * eau.largeur + x - eau.x0]); }
                if (t > debut) dire(plusFond >= 7, `la boule, ${ou} : à ${debut} ms, elle flotte en eau claire`);
                else t += 10;
            }
            dire(vus.size === 3 && trajet.eclats.length >= 4, `la boule, ${ou} : elle ne passe que par ${[...vus].join(', ')}`);
        }
        expect(fautes).toEqual([]);
    });

    it('un rond, une éclaboussure et un sillage naissent, puis finissent sans rien laisser en l’air', () => {
        const { dire, fautes } = relever();
        dire(sillageA({ age: 0, large: 20, angle: 0, n: 1 }).length > 2 && sillageA({ age: SILLAGE, large: 20, angle: 0, n: 1 }).length === 0, 'le sillage ne naît pas, ou ne finit pas');
        dire(proueA({ large: 26, haut: 13, angle: 0, temps: 0 }).every(([px]) => px >= 0), 'la vague de la proue passe derrière');
        dire(anneauA({ age: ANNEAU, taille: 20 }).length === 0 && anneauA({ age: 0, taille: 20 }).length > 40, 'un rond ne naît pas entier, ou ne finit pas');
        dire(gerbeA({ age: GERBE - 1, force: 30 }).length === 0, `une éclaboussure s'arrête en l'air : ${gerbeA({ age: GERBE - 1, force: 30 }).length} gouttes`);
        expect(fautes).toEqual([]);
    });
});

describe('Les aperçus de l’eau', () => {
    const DOSSIER = join(RACINE, 'sources', 'apercus', 'eau');
    it('la page n’en montre plus aucun, tous validés, et les explications les montrent tous, dans l’ordre, après une introduction courte (C-0022, F-0009)', () => {
        const page = readFileSync(join(DOSSIER, 'README.md'), 'utf8');
        expect(page).not.toContain('![');
        expect(page).toContain('](explications.md)');
        const explications = readFileSync(join(DOSSIER, 'explications.md'), 'utf8');
        const montres = [...explications.matchAll(/!\[[^\]]*\]\(([^)]+\.gif)\)/g)].map((m) => m[1]);
        expect(montres).toEqual(readdirSync(DOSSIER).filter((f) => f.endsWith('.gif')).sort());
        expect(montres).toHaveLength(13);
        expect(explications.split('![')[0].length).toBeLessThanOrEqual(450);
    });
});
