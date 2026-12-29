// Vérifie l'eau des aperçus (T-0131) : la surface se répète sans couture, dans l'espace et dans le temps, la rive et le courant d'une rivière bouclent, les ronds et l'éclaboussure finissent, le corps se bleuit sous l'eau seulement,
// l'on entre dans l'eau, on y nage et on en sort au bon endroit, dans les huit directions, le visage hors de l'eau et les membres dedans, le courant fait suivre à un nageur les virages de la rivière et se combine avec sa nage, chaque famille de lacs a la forme qu'elle dit, l'eau profonde est au large, entourée de peu profonde, et une rivière se passe à gué ; Bowser y a pied, puis nage, et la boule à pics roule au fond, puis flotte.
//   node sources/apercus/eau/verifier.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lirePng } from '../../../outils/planches.js';
import { poseA } from '../../../animations.js';
import { ANNEAU, BERGE, BOUCLE, COURANT, COURS, FAMILLES, GERBE, SILLAGE, TUILE, anneauA, creerLac, creerLacDe, creerRiviere, eauA, gerbeA, motifA, plonger, proueA, sillageA, surfaceA } from './eau.js';
import { A_PIED, BOULE, GRAND_LAC, NAGEURS, REMONTE, RIVIERE, RIVIERE_A_GUE, VERS, capA, dansLaRiviere, deroule, enfoncement, nagerDansLeCourant, route, trajetDe, traverserLesDeuxEaux, traverserUnLac } from './scenes.js';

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
dire(lac.dansLEau(0, 0) && !lac.dansLEau(0, lac.y0) && !lac.dansLEau(lac.x0, 0) && !lac.dansLEau(1000, 0), 'dansLEau se trompe');

// une rivière : elle boucle au bout de COURS, son courant descend son cours, et l'eau continue au bord du cadre, sans rive ; à l'intérieur d'un virage, sa surface ne se déchire pas
const riviere = creerRiviere(RIVIERE);
const auFil = (t) => eauA(riviere, t, PAS).pixels;
dire(differents(auFil(400), auFil(400 + COURS)) === 0, 'la rivière ne boucle pas');
dire(differents(auFil(400), auFil(400 + BOUCLE)) > 1000, 'la rivière ne coule pas');
const milieu = RIVIERE.cours.map((point) => point.map(Math.round)).filter(([x, y]) => x >= 0 && y >= 0 && x < riviere.largeur && y < riviere.hauteur);
const [avant, apres] = [0, 100].map((t) => milieu.map(([x, y]) => riviere.coursEn(y * riviere.largeur + x, t)[0]));
dire(avant.every((u, i) => apres[i] < u && (i < 10 || u > avant[i - 10])), 'le courant ne descend pas le cours de la rivière');
for (const x of [0, riviere.largeur - 1]) dire(milieu.some(([mx, my]) => mx === x && riviere.profondeur[my * riviere.largeur + x] > 10), `la rivière a une rive au bord du cadre, à x = ${x}`);
{
    let saut = 0;
    for (let o = 1; o < riviere.creux.length; o++) if (o % riviere.largeur && riviere.creux[o] && riviere.creux[o - 1]) saut = Math.max(saut, Math.abs(riviere.coursEn(o, 0)[0] - riviere.coursEn(o - 1, 0)[0]));
    dire(saut < 4, `la surface de la rivière se déchire : ${saut.toFixed(1)} px d'un pixel à l'autre`);
}
dire(riviere.terre.reduce((a, b) => Math.max(a, b), 0) === BERGE, 'la rive du haut de la rivière ne montre pas toute sa terre');

// chacun, dans chaque direction : il quitte l'herbe, tombe dans l'eau assez loin de la rive, s'élance contre elle, le milieu du corps encore sur l'eau, et retombe sur l'herbe
const passages = Object.values(NAGEURS).flatMap((nageur) => Object.keys(VERS).map((d) => ({ nageur, d, tours: 2, ...traverserUnLac(nageur, d, 2, { graine: 4 }) })));
passages.push({ nageur: NAGEURS.bowser, d: 'd', tours: 8, ...traverserUnLac(NAGEURS.bowser, 'd', 8, { plat: 0.62, graine: 4 }) });
passages.push({ nageur: NAGEURS.bowser, ...nagerDansLeCourant(riviere) }, { nageur: NAGEURS.bowser, ...dansLaRiviere(riviere) });
for (const { nageur, d, tours, porte, eau, x, y } of passages) {
    const { moments } = deroule(nageur, tours, porte);
    const cap = capA(d, moments.sort);
    const [dx, dy] = VERS[cap].map((v) => v / Math.hypot(...VERS[cap]));
    const { ou: au } = route(nageur, d, tours, { x, y, porte, courantEn: eau.courantEn });
    const qui = `${nageur.dossier}, ${typeof d === 'string' ? d : 'plusieurs caps'}, ${tours} tours`;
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
    for (const d of Object.keys(VERS)) {
        const [a, voulu] = [(t) => enfoncement(nageur, d, moments, t), nageur.enfonce(d)];
        dire(a(moments.touche - 1) === 0 && a(moments.sort + REMONTE) === 0, `${nageur.dossier}, ${d} : mouillé hors de l'eau`);
        for (let t = moments.touche + 400; t < moments.sort; t += 20) dire(Math.abs(a(t) - voulu) <= 0.12 * voulu + 1, `${nageur.dossier}, ${d} : enfoncé de ${a(t)} px à ${t} ms`);
    }
}

// une image d'une animation, telle qu'elle est, puis plongée de `ligne` px
const images = Object.fromEntries(['bowser', 'mario'].map((qui) => {
    const dossier = join(import.meta.dirname, '..', '..', '..', 'assets', qui);
    return [qui, { table: JSON.parse(readFileSync(join(dossier, 'animations.json'), 'utf8')), feuille: lirePng(readFileSync(join(dossier, 'images.png'))) }];
}));
function plongee(qui, animation, d, t, ligne) {
    const { table, feuille } = images[qui];
    const p = poseA(table, animation, d, t);
    const image = { largeur: p.largeur, hauteur: p.hauteur, pixels: new Uint8ClampedArray(p.largeur * p.hauteur * 4) };
    for (let j = 0; j < p.hauteur; j++) for (let i = 0; i < p.largeur; i++) {
        const o = ((p.sy + j) * feuille.largeur + p.sx + (p.retourne ? p.largeur - 1 - i : i)) * 4;
        image.pixels.set(feuille.pixels.subarray(o, o + 4), (j * p.largeur + i) * 4);
    }
    const mouille = plonger(image, { x: p.x, y: p.y, ligne, large: NAGEURS[qui].large, temps: t }).pixels;
    // les pixels que `lesquels(r, v, b, x, y)` retient, (x, y) comptés depuis le point au sol, et combien l'eau en change
    return (lesquels) => {
        const retenus = [];
        for (let j = 0; j < p.hauteur; j++) for (let i = 0; i < p.largeur; i++) {
            const o = (j * p.largeur + i) * 4;
            const [r, v, b, a] = image.pixels.subarray(o, o + 4);
            if (a && lesquels(r, v, b, p.x + i, p.y + j)) retenus.push(o);
        }
        return [retenus.length, retenus.filter((o) => [0, 1, 2, 3].some((k) => mouille[o + k] !== image.pixels[o + k])).length];
    };
}

// dans les huit directions : les mains de Mario restent dans l'eau à chaque instant, un tiers de ses gants au moins, clairs et gris, sous son visage, coupés par l'eau ou dessous, et les deux tiers au plus fort de sa brasse ; ses yeux restent dehors.
// Bowser a la tête au sec et les pieds sous l'eau ; de face, de trois quarts et de côté, sa langue reste hors de l'eau : ses trois rouges, que rien d'autre n'a si bas ; la base de ses piques est plus orange.
for (const d of Object.keys(VERS)) {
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
}

// le courant : sans nager, Bowser descend, puis remonte avec la rivière, dans le sens du cours à chaque instant, loin des rives ; ce qui flotte va à la vitesse de l'eau qu'on voit
{
    const { nageur, d, tours, porte, x, y } = passages.at(-1);
    const { moments: { lache, reprend } } = deroule(nageur, tours, porte);
    const { ou, derive } = route(nageur, d, tours, { x, y, porte, courantEn: riviere.courantEn });
    const hauteurs = [];
    for (let t = lache; t < reprend - 200; t += 100) {
        const [ici, plusLoin] = [ou(t), ou(t + 200)];
        hauteurs.push(ici[1]);
        const [cx, cy] = riviere.courantEn(...ici);
        const [px, py] = [plusLoin[0] - ici[0], plusLoin[1] - ici[1]];
        dire((px * cx + py * cy) / Math.hypot(px, py) / COURANT > 0.99, `à ${t} ms, le courant n'emporte pas Bowser dans le sens de la rivière`);
        dire([-1, 1].every((cote) => riviere.dansLeCreux(ici[0] + cote * 1.5 * nageur.large, ici[1])), `à ${t} ms, Bowser dérive trop près d'une rive`);
    }
    const bas = Math.max(...hauteurs);
    dire(bas - hauteurs[0] > 100 && bas - hauteurs.at(-1) > 100, `le courant ne fait descendre Bowser que de ${(bas - hauteurs[0]).toFixed(0)} px, et remonter de ${(bas - hauteurs.at(-1)).toFixed(0)}`);
    const [ax, ay] = ou(lache);
    const [bx, by] = derive([ax, ay], 0, 200);
    dire(Math.abs(Math.hypot(bx - ax, by - ay) - COURANT / 5) < 0.5, 'un rond ne dérive pas à la vitesse du courant');
}

// sa nage et le courant s'ajoutent : contre lui, il fait du sur-place ; avec lui, il file ; en travers, il avance de toute sa nage, et le courant le déporte
{
    const { nageur, d, tours, x, y, dits } = passages.at(-2);
    const { moments: { sort } } = deroule(nageur, tours);
    const { ou } = route(nageur, d, tours, { x, y, courantEn: riviere.courantEn });
    const [contre, avec, travers] = dits.slice(2).map(([de]) => de);
    const entre = (de, a) => [0, 1].map((axe) => ou(a)[axe] - ou(de)[axe]);
    dire(Math.hypot(...entre(contre, avec)) < 0.1 * nageur.nage * (avec - contre) / 1000, `contre le courant, il fait ${Math.hypot(...entre(contre, avec)).toFixed(0)} px`);
    for (let t = avec; t < travers; t += 200) {
        const [vite, eau] = [Math.hypot(...entre(t, t + 200)) * 5, riviere.courantEn(...ou(t))];
        const [vx, vy] = VERS[capA(d, t)].map((v, axe) => (v / Math.hypot(...VERS[capA(d, t)])) * nageur.nage + eau[axe]);
        if (capA(d, t) === capA(d, t + 200)) dire(Math.abs(vite - Math.hypot(vx, vy)) < 3 && vite > 1.6 * nageur.nage, `avec le courant, à ${t} ms, il va à ${vite.toFixed(0)} px par seconde`);
    }
    const [aDroite, enBas] = entre(travers, sort);
    dire(aDroite > nageur.nage * (sort - travers) / 1000 && enBas < -50, `en travers du courant, il avance de ${aDroite.toFixed(0)} px, et le courant le déporte de ${enBas.toFixed(0)}`);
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

// les deux eaux : la profonde n'est jamais contre la rive, un haut-fond la troue, et la rivière a des virages profonds entre deux gués qui la barrent d'une rive à l'autre
const [deuxLac, deuxRiviere] = [creerLac(GRAND_LAC), creerRiviere(RIVIERE_A_GUE)];
for (const [qui, eau, moins] of [['le lac', deuxLac, 20], ['la rivière', deuxRiviere, 8]]) {
    const fautif = [...eau.fonds.keys()].filter((o) => eau.fonds[o] > 0 && eau.profondeur[o] < Math.min(moins, 16));
    dire(fautif.length === 0, `${qui} est profond contre la rive en ${fautif.length} points`);
    const part = eau.fonds.reduce((n, f) => n + (f > 0 ? 1 : 0), 0) / eau.profondeur.reduce((n, p) => n + (p ? 1 : 0), 0);
    dire(part > 0.2 && part < 0.7, `${qui} est profond à ${(100 * part).toFixed(0)} %`);
    dire(differents(eauA(eau, 400, PAS).pixels, eauA(eau, 400 + (eau === deuxLac ? BOUCLE : COURS), PAS).pixels) === 0, `${qui} aux deux eaux ne boucle pas`);
}
{
    const [[hx, hy]] = GRAND_LAC.fonds.hauts;
    dire(!deuxLac.enProfond(hx, hy) && deuxLac.enProfond(hx - 110, hy) && deuxLac.enProfond(hx, hy + 110), "le haut-fond du lac n'en est pas un");
    const barre = (y, de, a) => Array.from({ length: a - de }, (_, x) => x + de).filter((x) => deuxRiviere.enProfond(x, y)).length;
    dire(barre(300, 0, 800) === 0, `à y = 300, la rivière ne se passe pas à gué`);
    dire(barre(500, 200, 700) > 150, 'le virage de la rivière est à peine profond');
}

// Bowser traverse le grand lac : au sec sur l'herbe, à pied dans la peu profonde, il quitte le sol et le retrouve là où il a pied, et ne nage que dans la profonde
{
    const { avant, nage, apres, nageDe, nageA, duree, moments } = traverserLesDeuxEaux(deuxLac);
    const { ou } = route(NAGEURS.bowser, nage.d, nage.tours, nage);
    const peu = (ici) => deuxLac.dansLEau(...ici) && !deuxLac.enProfond(...ici);
    dire(!deuxLac.dansLeCreux(...avant.ou(0)) && !deuxLac.dansLeCreux(...apres.ou(apres.duree)), "Bowser ne part pas de l'herbe, ou n'y finit pas");
    dire(peu(ou(moments.quitte)) && peu(ou(moments.pose)), "Bowser ne saute pas d'où il a pied, ou n'y retombe pas");
    for (let t = moments.touche; t <= moments.sort; t += 40) dire(deuxLac.enProfond(...ou(t)), `Bowser nage là où il a pied, à ${t} ms`);
    for (const marche of [avant, apres]) for (let t = 0; t <= marche.duree; t += 40) dire(!deuxLac.enProfond(...marche.ou(t)), `Bowser marche là où il n'a pas pied, à ${t} ms`);
    dire(Math.hypot(avant.ou(avant.duree)[0] - ou(0)[0], ou(nageA - nageDe)[0] - apres.ou(0)[0]) < 1.5 && nageA < duree, 'Bowser saute en passant de la marche à la nage');
    dire(A_PIED.pied < Math.min(...Object.keys(VERS).map(NAGEURS.bowser.enfonce)), "Bowser est plus enfoncé là où il a pied que là où il nage");
}

// la boule à pics : sur l'herbe au départ et à l'arrivée, elle roule au fond de la peu profonde, tout droit malgré le courant, et flotte dans la profonde, où il l'emporte ; elle passe d'une hauteur à l'autre sans à-coup
dire(BOULE.profond.enfonce > BOULE.peu.enfonce + 8 && BOULE.profond.vite < BOULE.peu.vite && BOULE.peu.vite < BOULE.herbe.vite, 'la boule ne va pas moins vite, ou ne plonge pas plus, quand l’eau est plus profonde');
for (const [ou, eau] of [['lac', deuxLac], ['riviere', deuxRiviere]]) {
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
    dire(vus.size === 3 && trajet.eclats.length >= 4, `la boule, ${ou} : elle ne passe que par ${[...vus].join(', ')}`);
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

console.log(fautes.join('\n') || `surface, rive, rivière et courant, passages, formes des lacs, mains de Mario, langue de Bowser, les deux eaux, Bowser et la boule dedans, ronds et éclaboussure : tout est bon (raccord dans le temps : ${dernier} pixels, ${Math.max(...changements)} au plus ailleurs)`);
process.exit(fautes.length ? 1 : 0);
