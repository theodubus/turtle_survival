// Vérifie l'eau des aperçus (T-0131) : la surface se répète sans couture, dans l'espace et dans le temps, la rive boucle, les ronds et l'éclaboussure finissent, le corps se bleuit sous l'eau seulement.
//   node sources/apercus/eau/verifier.mjs
import { ANNEAU, BERGE, BOUCLE, GERBE, TUILE, anneauA, creerLac, gerbeA, lacA, motifA, plonger, surfaceA } from './eau.js';

const fautes = [];
const dire = (vrai, faute) => { if (!vrai) fautes.push(faute); };
const PAS = 80;
const instants = Array.from({ length: BOUCLE / PAS }, (_, n) => n * PAS);
const differents = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);
const colonne = (motif, x) => Array.from({ length: TUILE }, (_, y) => motif[y * TUILE + x]);
const ligne = (motif, y) => motif.slice(y * TUILE, (y + 1) * TUILE);

// dans l'espace : la formule rend la même teinte un motif plus loin, et sur toute la boucle, le raccord ne se voit pas plus que la rangée de mailles la plus marquée du motif
for (const t of [0, 720, 2000]) {
    for (let k = 0; k < 400; k++) {
        const [x, y] = [(k * 37) % TUILE, (k * 53) % TUILE];
        const ici = surfaceA(x, y, t);
        dire(ici === surfaceA(x + TUILE, y, t) && ici === surfaceA(x, y - TUILE, t) && ici === surfaceA(x, y, t + BOUCLE), `à ${t} ms, (${x}, ${y}) change un motif ou une boucle plus loin`);
    }
}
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

// un lac : l'écume boucle comme la surface, et la rive du haut montre BERGE px de terre
const lac = creerLac({ rayon: 60, graine: 4 });
dire(differents(lacA(lac, 400, PAS).pixels, lacA(lac, 400 + BOUCLE, PAS).pixels) === 0, 'la rive ne boucle pas');
dire(Math.max(...lac.terre) === BERGE, 'la rive du haut ne montre pas toute sa terre');
dire(lac.dansLEau(0, 0) && !lac.dansLEau(0, -lac.demi) && !lac.dansLEau(1000, 0), 'dansLEau se trompe');

// un rond et une éclaboussure finissent, et une éclaboussure ne laisse rien en l'air
dire(anneauA({ age: ANNEAU, taille: 20 }).length === 0 && anneauA({ age: 0, taille: 20 }).length > 40, 'un rond ne naît pas entier, ou ne finit pas');
dire(gerbeA({ age: GERBE - 1, force: 30 }).length === 0, `une éclaboussure s'arrête en l'air : ${gerbeA({ age: GERBE - 1, force: 30 }).length} gouttes`);

// un nageur : au-dessus de sa ligne d'eau, rien ne change ; dessous, tout ce qui se voit est plus bleu ; un trait d'écume entre les deux
const [large, haut] = [20, 30];
const corps = { largeur: large, hauteur: haut, pixels: Uint8ClampedArray.from({ length: large * haut * 4 }, (_, i) => [200, 80, 40, 255][i % 4]) };
const plonge = plonger(corps, { x: -10, y: -30, ligne: 12, large: 13, temps: 130 }).pixels;
const rang = (y) => Array.from({ length: large }, (_, x) => plonge.subarray((y * large + x) * 4, (y * large + x) * 4 + 4));
dire(rang(17).every((c) => c.join() === '200,80,40,255'), "l'eau touche le corps au-dessus de sa ligne");
dire(rang(28).every((c) => c[3] === 0 || c[2] > c[0]) && rang(28).filter((c) => c[3]).length >= large - 3, "sous la ligne, le corps n'est pas bleui, ou se perd");
dire(plonge.some((_, i) => i % 4 === 0 && plonge[i] === 255 && plonge[i + 1] === 255 && plonge[i + 2] === 255), "la ligne d'eau n'a pas d'écume");

console.log(fautes.join('\n') || `surface, rive, ronds et éclaboussure : tout est bon (raccord dans le temps : ${dernier} pixels, ${Math.max(...changements)} au plus ailleurs)`);
process.exit(fautes.length ? 1 : 0);
