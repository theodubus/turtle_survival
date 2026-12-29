// Vérifie l'eau des aperçus (T-0131) : la surface se répète sans couture, dans l'espace et dans le temps, la rive et le courant d'une rivière bouclent, les ronds et l'éclaboussure finissent, le corps se bleuit sous l'eau seulement,
// l'on entre dans l'eau, on y nage et on en sort au bon endroit, dans les huit directions, le courant emporte un nageur, chaque famille de lacs a la forme qu'elle dit, et la boule à pics touche l'eau et l'herbe où il faut.
//   node sources/apercus/eau/verifier.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lirePng } from '../../../outils/planches.js';
import { poseA } from '../../../animations.js';
import { ANNEAU, BERGE, BOUCLE, COURANT, COURS, FAMILLES, GERBE, SILLAGE, TUILE, anneauA, creerLac, creerLacDe, creerRiviere, eauA, gerbeA, motifA, plonger, proueA, sillageA, surfaceA } from './eau.js';
import { BOULES, NAGEURS, REMONTE, RIVIERE, VERS, deroule, enfoncement, route, traverserUnLac, traverserUneRiviere } from './scenes.js';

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
dire(differents(eauA(lac, 400, PAS).pixels, eauA(lac, 400 + BOUCLE, PAS).pixels) === 0, 'la rive ne boucle pas');
dire(Math.max(...lac.terre) === BERGE, 'la rive du haut ne montre pas toute sa terre');
dire(lac.dansLEau(0, 0) && !lac.dansLEau(0, -lac.demi) && !lac.dansLEau(1000, 0), 'dansLEau se trompe');

// une rivière : elle boucle au bout de COURS, son courant avance, vers la droite, et l'eau continue au bord du cadre, sans rive
const riviere = creerRiviere(RIVIERE);
const auFil = (t) => eauA(riviere, t, PAS).pixels;
dire(differents(auFil(400), auFil(400 + COURS)) === 0, 'la rivière ne boucle pas');
dire(differents(auFil(400), auFil(400 + BOUCLE)) > 1000, 'la rivière ne coule pas');
const milieu = Array.from({ length: 200 }, (_, i) => riviere.largeur * Math.round(RIVIERE.milieu(400 + i)) + 400 + i);
const [avant, apres] = [milieu.map((o) => riviere.coursEn(o, 0)[0]), milieu.map((o) => riviere.coursEn(o, 100)[0])];
dire(avant.every((u, i) => apres[i] < u && (i === 0 || u > avant[i - 1])), 'le courant ne va pas vers la droite');
for (const x of [0, riviere.largeur - 1]) dire(riviere.profondeur[Math.round(RIVIERE.milieu(x)) * riviere.largeur + x] > 10, `la rivière a une rive au bord du cadre, à x = ${x}`);
dire(riviere.terre.reduce((a, b) => Math.max(a, b), 0) === BERGE, 'la rive du haut de la rivière ne montre pas toute sa terre');

// chacun, dans chaque direction : il quitte l'herbe, tombe dans l'eau assez loin de la rive, s'élance contre elle, le milieu du corps encore sur l'eau, et retombe sur l'herbe
const passages = Object.values(NAGEURS).flatMap((nageur) => Object.keys(VERS).map((d) => ({ nageur, d, tours: 2, ...traverserUnLac(nageur, d, 2, { graine: 4 }) })));
passages.push({ nageur: NAGEURS.bowser, d: 'd', tours: 8, ...traverserUnLac(NAGEURS.bowser, 'd', 8, { plat: 0.62, graine: 4 }) });
passages.push({ nageur: NAGEURS.bowser, d: 'b', tours: 2, ...traverserUneRiviere(NAGEURS.bowser, 'b', 2, riviere, 500) });
for (const { nageur, d, tours, eau, x, y } of passages) {
    const { moments } = deroule(nageur, tours);
    const [dx, dy] = VERS[d].map((v) => v / Math.hypot(...VERS[d]));
    const { ou: au } = route(nageur, d, tours, { x, y, courantEn: eau.courantEn });
    const qui = `${nageur.dossier}, ${d}, ${tours} tours`;
    dire(!eau.dansLeCreux(...au(moments.quitte)) && !eau.dansLeCreux(...au(moments.pose)), `${qui} : il ne part pas de l'herbe, ou n'y retombe pas`);
    for (let t = moments.touche; t <= moments.sort; t += 40) dire(eau.dansLeCreux(...au(t)), `${qui} : à ${t} ms, il nage hors de l'eau`);
    const [ex, ey] = au(moments.sort);
    let reste = 0;
    while (eau.dansLeCreux(ex + dx * reste, ey + dy * reste)) reste += 0.5;
    dire(reste > 1 && reste <= 0.7 * nageur.large + 2, `${qui} : il s'élance à ${reste} px de la rive`);
}

// il s'enfonce en entrant, reste enfoncé tant qu'il nage, et ressort sec
for (const nageur of Object.values(NAGEURS)) {
    const { moments } = deroule(nageur, 2);
    const a = (t) => enfoncement(nageur, moments, t);
    dire(a(moments.touche - 1) === 0 && a(moments.sort + REMONTE) === 0, `${nageur.dossier} : mouillé hors de l'eau`);
    for (let t = moments.touche + 400; t < moments.sort; t += 20) dire(Math.abs(a(t) - nageur.enfonce) <= 0.12 * nageur.enfonce, `${nageur.dossier} : enfoncé de ${a(t)} px à ${t} ms`);
}

// les mains de Mario entrent dans l'eau à chaque brasse, dans les huit directions : ses gants, clairs et gris, sous son visage, coupés par l'eau ou dessous
{
    const { mario } = NAGEURS;
    const dossier = join(import.meta.dirname, '..', '..', '..', 'assets', 'mario');
    const table = JSON.parse(readFileSync(join(dossier, 'animations.json'), 'utf8'));
    const feuille = lirePng(readFileSync(join(dossier, 'images.png')));
    for (const d of Object.keys(VERS)) {
        for (let t = 0; t < 840; t += 70) {
            const p = poseA(table, 'nage', d, t);
            const image = { largeur: p.largeur, hauteur: p.hauteur, pixels: new Uint8ClampedArray(p.largeur * p.hauteur * 4) };
            const gants = [];
            for (let j = 0; j < p.hauteur; j++) for (let i = 0; i < p.largeur; i++) {
                const o = ((p.sy + j) * feuille.largeur + p.sx + (p.retourne ? p.largeur - 1 - i : i)) * 4;
                const [r, v, b, a] = feuille.pixels.subarray(o, o + 4);
                image.pixels.set([r, v, b, a], (j * p.largeur + i) * 4);
                if (a && Math.max(r, v, b) - Math.min(r, v, b) < 24 && r > 110 && p.y + j > -22) gants.push((j * p.largeur + i) * 4);
            }
            const mouille = plonger(image, { x: p.x, y: p.y, ligne: mario.enfonce - 1, large: mario.large, temps: t }).pixels;
            const changes = gants.filter((o) => [0, 1, 2, 3].some((k) => mouille[o + k] !== image.pixels[o + k])).length;
            dire(gants.length > 5 && changes >= gants.length / 2, `Mario, ${d}, à ${t} ms : l'eau ne touche que ${changes} px de ses gants sur ${gants.length}`);
        }
    }
}

// le courant : il emporte Bowser vers l'aval, et ce qui flotte à la vitesse de l'eau qu'on voit
{
    const passage = passages.at(-1);
    const { moments } = deroule(passage.nageur, passage.tours);
    const { ou, derive } = route(passage.nageur, passage.d, passage.tours, { ...passage, courantEn: riviere.courantEn });
    const emporte = ou(moments.sort)[0] - ou(moments.touche)[0];
    dire(emporte > 100, `le courant n'emporte Bowser que de ${emporte.toFixed(0)} px`);
    const [x, y] = ou(2500);
    const [ax, ay] = derive([x, y], 2500, 3000);
    dire(Math.abs(Math.hypot(ax - x, ay - y) - COURANT / 2) < 1, 'un rond ne dérive pas à la vitesse du courant');
}

// les familles de lacs, dix graines chacune : l'eau est d'un seul tenant, l'île est entourée d'eau et les autres n'en ont pas
const taches = (dedans, largeur, hauteur) => { // combien de morceaux, d'un pixel à ses quatre voisins, de plus de 30 px
    const vu = new Uint8Array(largeur * hauteur);
    let n = 0;
    for (let o = 0; o < vu.length; o++) {
        if (vu[o] || !dedans(o)) continue;
        const pile = [o];
        let taille = 0;
        vu[o] = 1;
        while (pile.length) {
            const p = pile.pop();
            taille++;
            for (const q of [p % largeur ? p - 1 : -1, (p + 1) % largeur ? p + 1 : -1, p - largeur, p + largeur]) if (q >= 0 && q < vu.length && !vu[q] && dedans(q)) { vu[q] = 1; pile.push(q); }
        }
        if (taille > 30) n++;
    }
    return n;
};
for (const famille of Object.keys(FAMILLES)) {
    for (let graine = 0; graine < 10; graine++) {
        const { creux, largeur, hauteur } = creerLacDe(famille, { rayon: 148, graine });
        const [eaux, terres] = [taches((o) => creux[o], largeur, hauteur), taches((o) => !creux[o], largeur, hauteur)];
        dire(eaux === 1 && terres === (famille === 'ile' ? 2 : 1), `un lac « ${famille} », graine ${graine} : ${eaux} morceaux d'eau, ${terres} de terre`);
        dire(![...creux.keys()].some((o) => creux[o] && (o < largeur || o >= largeur * (hauteur - 1) || o % largeur === 0 || o % largeur === largeur - 1)), `un lac « ${famille} », graine ${graine}, déborde de son cadre`);
    }
}

// la boule à pics : sèche et au sol sur l'herbe, d'une rive à l'autre, avant la fin de la boucle ; elle ne ricoche que sur l'eau
for (const [nom, faire] of Object.entries(BOULES)) {
    const { x, h, e, touches = [] } = faire();
    dire(x(0) < -200 && x(BOUCLE) > 230, `la boule « ${nom} » ne traverse pas : de ${x(0)} à ${x(BOUCLE)}`);
    for (let t = 0; t <= BOUCLE; t += 20) if (Math.abs(x(t)) > 185) dire(h(t) === 0 && e(t) === 0, `la boule « ${nom} » n'est pas au sol sur l'herbe, à ${t} ms`);
    dire(touches.every((px) => Math.abs(px) < 130), `la boule « ${nom} » ricoche hors de l'eau`);
}
dire(sillageA({ age: 0, large: 20, angle: 0, n: 1 }).length > 2 && sillageA({ age: SILLAGE, large: 20, angle: 0, n: 1 }).length === 0, 'le sillage ne naît pas, ou ne finit pas');
dire(proueA({ large: 26, haut: 13, angle: 0, temps: 0 }).every(([px]) => px >= 0), 'la vague de la proue passe derrière');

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
const contreLaRive = plonger(corps, { x: -10, y: -30, ligne: 12, large: 13, temps: 130, dansLEau: (px) => px < 0 }).pixels;
const bord = (y) => Array.from({ length: large }, (_, x) => contreLaRive[(y * large + x) * 4 + 3]);
dire(bord(28).every((a, x) => x < 10 || a === 0) && bord(17).every((a) => a === 255), 'la rive ne cache pas ce qui est sous la ligne, ou cache ce qui est dessus');
dire(gerbeA({ age: 120, force: 30 }).some(([, y, , , , pied]) => pied !== undefined && y < pied - 5), "la couronne ne dit pas d'où elle sort de l'eau");
dire(plonge.some((_, i) => i % 4 === 0 && plonge[i] === 255 && plonge[i + 1] === 255 && plonge[i + 2] === 255), "la ligne d'eau n'a pas d'écume");

console.log(fautes.join('\n') || `surface, rive, rivière et courant, passages, formes des lacs, mains de Mario, boule, ronds et éclaboussure : tout est bon (raccord dans le temps : ${dernier} pixels, ${Math.max(...changements)} au plus ailleurs)`);
process.exit(fautes.length ? 1 : 0);
