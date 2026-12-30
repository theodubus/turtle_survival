// Vérifie l'eau des aperçus (T-0131, T-0132) : la surface se répète sans couture, dans l'espace et dans le temps, la rive et le courant d'une rivière bouclent, les ronds et l'éclaboussure finissent, le corps se bleuit sous l'eau seulement ;
// l'eau est profonde là où elle l'est dans un vrai lac et une vraie rivière ; dans chaque aperçu, on marche là où l'on a pied, on saute dans la profonde, on y nage et on en sort au bon endroit, le visage hors de l'eau et les membres dedans ; le courant n'emporte que qui nage, lui
// fait suivre le chenal et se combine avec sa nage ; il sort de l'eau d'un saut plus bas que celui de son animation ; chaque famille de lacs et chaque rivière proposée a la forme qu'elle dit ; personne ne reste figé avant ni après un saut ; la boule à pics roule au fond, puis flotte.
// Ses parties se lancent ensemble, chacune dans son processus, ou une seule par son nom :
//   node sources/apercus/eau/verifier.mjs [surface | fonds | rivieres | bancs | lacs | traversees | corps | boule]
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lirePng } from '../../../outils/planches.js';
import { poseA } from '../../../animations.js';
import { ANNEAU, BANCS, BERGE, BOUCLE, COURANT, COURS, FAMILLES, GERBE, SILLAGE, TUILE, anneauA, creerLac, creerLacDe, creerRiviere, eauA, gerbeA, meandre, motifA, plonger, proueA, sillageA, surfaceA } from './eau.js';
import { BOULE, FORMES, GRAND_LAC, NAGEURS, PAR_LE_MILIEU, PLAGES, RIVIERE, RIVIERES, SUR_LA_RIVE, VERS, auGue, dUnePlageALAutre, dansLeCourant, dansLeGrandLac, dansLeVirage, deroule, enfoncement, lesHuit, ouEst, parLIle, porterDans, sautDeSortie, trajetDe } from './scenes.js';

const fautes = [];
const dire = (vrai, faute) => { if (!vrai) fautes.push(faute); };
const PAS = 80;
const instants = Array.from({ length: BOUCLE / PAS }, (_, n) => n * PAS);
const differents = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);
const colonne = (motif, x) => Array.from({ length: TUILE }, (_, y) => motif[y * TUILE + x]);
const ligne = (motif, y) => motif.slice(y * TUILE, (y + 1) * TUILE);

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

// les familles de lacs, dix graines chacune : l'eau est d'un seul tenant, l'île est entourée d'eau et les autres n'en ont pas
const taches = (dedans, largeur, hauteur, petit = 30) => { // combien de morceaux, d'un pixel à ses quatre voisins, de plus de `petit` px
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
        if (taille > petit) n++;
    }
    return n;
};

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

// l'eau profonde se voit partout où elle est : chacun de ses morceaux atteint le premier palier sombre, et le large est plus sombre que l'eau où l'on a pied
function profondVisible(qui, { fonds, profondeur, largeur }, vue) {
    const vu = new Uint8Array(fonds.length);
    for (let o = 0; o < fonds.length; o++) {
        if (vu[o] || fonds[o] <= 0) continue;
        const [pile, taille] = [[o], [0, 0]]; // ses points, son plus grand fond
        vu[o] = 1;
        while (pile.length) {
            const p = pile.pop();
            taille[0]++;
            taille[1] = Math.max(taille[1], fonds[p]);
            for (const q of [p % largeur ? p - 1 : -1, (p + 1) % largeur ? p + 1 : -1, p - largeur, p + largeur]) if (q >= 0 && q < fonds.length && !vu[q] && fonds[q] > 0) { vu[q] = 1; pile.push(q); }
        }
        dire(taille[1] >= 7, `${qui} : une poche profonde ne se voit pas, ${taille[0]} points, ${taille[1].toFixed(1)} px de fond`);
    }
    if (!vue) return;
    const clair = (lesquels) => { let [n, s] = [0, 0]; for (let o = 0; o < fonds.length; o++) if (profondeur[o] >= 16 && lesquels(fonds[o])) { n++; s += vue[4 * o] + vue[4 * o + 1] + vue[4 * o + 2]; } return s / n; };
    const ecart = clair((f) => f < -4) - clair((f) => f > 15);
    dire(ecart > 80, `${qui} : l'eau profonde n'est plus sombre que de ${ecart.toFixed(0)}`);
}

// la part d'une étendue d'eau qui est profonde
const partProfonde = (eau) => eau.fonds.reduce((n, f) => n + (f > 0 ? 1 : 0), 0) / eau.profondeur.reduce((n, p) => n + (p ? 1 : 0), 0);

// une rivière coupée en travers au point i de son cours : [de, à, combien], les bords de l'eau (rive) et du profond, comptés en px depuis le milieu, à droite du courant en plus, et son plus grand fond
function coupeDe(eau, { cours, demi, ile }) {
    const loin = Math.ceil(1.3 * (demi + (ile?.demi ?? 0)));
    return (i) => {
        const [[ax, ay], [bx, by], [x, y]] = [cours[i - 1], cours[i + 1], cours[i]];
        const [sx, sy] = [(bx - ax) / Math.hypot(bx - ax, by - ay), (by - ay) / Math.hypot(bx - ax, by - ay)];
        const points = Array.from({ length: 2 * loin + 1 }, (_, k) => k - loin).map((k) => [k, x - sy * k, y + sx * k]);
        const bords = (dedans) => { const la = points.filter(([, px, py]) => dedans(px, py)).map(([k]) => k); return la.length ? [la[0], la.at(-1), la.length] : null; };
        const plusFond = Math.max(...points.map(([, px, py]) => (eau.dansLEau(px, py) ? eau.fonds[Math.round(py) * eau.largeur + Math.round(px)] : -99)));
        return { rive: bords(eau.dansLEau), profond: bords(eau.enProfond), plusFond };
    };
}

const PARTIES = {};

// la surface, sa rive, et le cours d'une rivière
PARTIES.surface = () => {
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
};

// où l'eau est profonde, dans une rivière surtout
PARTIES.fonds = () => {
    // les deux eaux : la profonde n'est jamais contre la rive, et tout boucle avec elle
    const [riviere, grandLac] = [creerRiviere(RIVIERE), creerLacDe(...GRAND_LAC)];
    for (const [qui, eau, boucle, [peu, trop]] of [['le grand lac', grandLac, BOUCLE, [0.25, 0.6]], ['la rivière', riviere, COURS, [0.6, 0.72]]]) {
        const fautif = [...eau.fonds.keys()].filter((o) => eau.fonds[o] > 0 && eau.profondeur[o] < 7);
        dire(fautif.length === 0, `${qui} est profond contre la rive en ${fautif.length} points`);
        dire(partProfonde(eau) > peu && partProfonde(eau) < trop, `${qui} est profond à ${(100 * partProfonde(eau)).toFixed(0)} %`);
        const vue = eauA(eau, 400, PAS).pixels;
        dire(differents(vue, eauA(eau, 400 + boucle, PAS).pixels) === 0, `${qui} aux deux eaux ne boucle pas`);
        profondVisible(qui, eau, vue);
    }

    // la rivière, coupée en travers tous les 10 px : [de, à], les bords du profond, comptés depuis le milieu, à droite du courant en plus ; rive : ceux de l'eau. Dans le creux d'un virage, le profond serre la rive extérieure, et une plage lui fait face ; entre deux virages, il est
    // d'un seul tenant, plus étroit et moins profond, ou il n'y en a pas, à un gué
    {
        const { demi } = RIVIERE;
        const coupe = coupeDe(riviere, RIVIERE);
        // le départ du méandre est au point 700 du cours ; un virage à droite ou à gauche tous les 600, 300 après chaque passage
        const [passe, aGauche, aDroite] = [coupe(700), coupe(1000), coupe(1300)];
        const retard = coupe(1000 + Math.round(0.4 * demi)); // le creux du virage du bas ; il tourne à gauche : sa rive extérieure est à droite du courant
        const [dehors, plage] = [retard.rive[1] - retard.profond[1], retard.profond[0] - retard.rive[0]];
        dire(dehors < 0.2 * demi && plage > 0.35 * demi && plage > 2 * dehors, `dans le virage, l'eau peu profonde fait ${dehors} px contre la rive extérieure, et ${plage} en face`);
        dire(passe.profond && passe.profond[2] === passe.profond[1] - passe.profond[0] + 1 && passe.profond[2] < aGauche.profond[2] && passe.plusFond < 0.7 * aGauche.plusFond, `entre deux virages, le chenal ne se resserre pas : ${passe.profond} contre ${aGauche.profond}, ${passe.plusFond.toFixed(0)} px de fond contre ${aGauche.plusFond.toFixed(0)}`);
        dire(!aDroite.profond, `le gué est profond : ${aDroite.profond}`);
        for (let i = 640; i <= 1180; i += 10) { const { profond } = coupe(i); dire(profond && profond[2] >= demi, `le chenal se coupe au point ${i} : ${profond}`); }
        // au hasard, un passage sur trois à peu près est un gué, jamais tous
        let [gues, tous] = [0, 0];
        const petite = { largeur: 500, hauteur: 300, cours: meandre({ x: 112, y: 150, angle: (62 * Math.PI) / 180, tour: 600, avant: 350, apres: 750 }), demi: 50 }; // la même, deux fois plus petite : elle se calcule plus vite
        for (let graine = 0; graine < 12; graine++) {
            const eau = creerRiviere({ ...petite, graine });
            profondVisible(`la petite rivière, graine ${graine}`, eau);
            for (const i of [350, 650]) { const [x, y] = petite.cours[i]; tous++; let profond = false; for (let k = -20; k <= 20; k++) profond ||= eau.enProfond(x + k, y); if (!profond) gues++; }
        }
        dire(gues >= 3 && gues <= tous / 2, `${gues} gués sur ${tous} passages`);
    }
};

// les rivières proposées : chacune a ce que dit son titre
PARTIES.rivieres = () => {
    const eaux = RIVIERES.map(([, forme]) => creerRiviere(forme));
    const coupes = eaux.map((eau, n) => coupeDe(eau, RIVIERES[n][1]));
    const lettre = (n) => `la rivière ${'ABCDE'[n]}`;
    eaux.forEach((eau, n) => {
        const { creux, fonds, profondeur, largeur, hauteur } = eau;
        profondVisible(lettre(n), eau);
        dire(taches((o) => profondeur[o], largeur, hauteur) === 1, `${lettre(n)} : son eau est en ${taches((o) => profondeur[o], largeur, hauteur)} morceaux`);
        for (const x of [0, largeur - 1]) dire(Array.from({ length: hauteur }, (_, y) => profondeur[y * largeur + x]).some((p) => p > 10), `${lettre(n)} a une rive au bord du cadre, à x = ${x}`);
        dire([...fonds.keys()].every((o) => fonds[o] <= 0 || profondeur[o] >= 7), `${lettre(n)} est profonde contre la rive`);
        dire(partProfonde(eau) > 0.5, `${lettre(n)} n'est profonde qu'à ${(100 * partProfonde(eau)).toFixed(0)} %`);
        const [bx, by] = SUR_LA_RIVE[n];
        for (let x = bx - 28; x <= bx + 28; x += 4) for (let y = by - 8; y <= by + 4; y += 4) dire(!eau.dansLeCreux(x, y) && !eau.surLeSable(x, y), `${lettre(n)} : Bowser, debout, a les pieds dans l'eau en (${x}, ${y})`);
        for (const au of RIVIERES[n][1].gues) { const [x, y] = RIVIERES[n][1].cours[au].map(Math.round); if (x > 0 && x < largeur && y > 0 && y < hauteur) dire(!coupes[n](au + Math.round(0.4 * RIVIERES[n][1].demi)).profond, `${lettre(n)} : on n'a pas pied au gué ${au}`); }
        dire(taches((o) => !creux[o], largeur, hauteur) >= 2, `${lettre(n)} n'a pas deux rives`);
    });
    // ce qui flotte, parti d'un bord du cadre, ressort à l'autre sans toucher une rive ; le courant contourne l'île par le bras profond, et les plages, sans jamais sortir du profond
    eaux.forEach((eau, n) => {
        const { avancer } = porterDans(eau);
        // il part du milieu du cours, ou du milieu du profond, qu'une plage en écarte
        const { cours, plages } = RIVIERES[n][1];
        let debut = cours.findIndex(([x, y]) => x >= (plages ? 140 : 2) && y >= 0 && y < eau.hauteur);
        while (!coupes[n](debut).profond) debut++;
        const [de, a] = plages ? coupes[n](debut).profond : [0, 0]; // à 140 px du bord, la coupe est entière
        const [[ax, ay], [bx, by]] = [cours[debut - 1], cours[debut + 1]];
        let ici = [cours[debut][0] - ((by - ay) * (de + a)) / 4, cours[debut][1] + ((bx - ax) * (de + a)) / 4]; // de + a, sur 2, et bx - ax sur 2 px
        let [ms, dehors, aPied] = [0, 0, 0];
        for (; ici[0] < eau.largeur - 3 && ms < 60000; ms += 40) { if (!eau.dansLEau(...ici)) dehors++; else if (!eau.enProfond(...ici)) aPied++; ici = avancer(ici, 40); }
        dire(ms < 60000 && dehors === 0 && aPied <= (RIVIERES[n][1].ile || RIVIERES[n][1].plages ? 0 : 0.3 * ms / 40), `${lettre(n)} : ce qui flotte touche terre à ${dehors} instants, et l'eau claire à ${aPied} sur ${ms / 40}`);
    });
    const [, b, c] = eaux;
    // B : large ; chaque banc a sa forme, l'eau profonde l'entoure, et on y tient debout ; deux portent une petite île d'un seul morceau, que l'eau où l'on a pied entoure de loin
    {
        const { bancs, demi } = RIVIERES[1][1];
        const peu = (o) => b.profondeur[o] && b.fonds[o] <= 0;
        const [clairs, tenables] = [30, 3000].map((petit) => taches(peu, b.largeur, b.hauteur, petit));
        dire(demi > 150 && new Set(bancs.map(([forme]) => forme)).size === bancs.length && bancs.length >= 4, 'B : elle est étroite, ou deux de ses bancs ont la même forme');
        dire(clairs === bancs.length + 2 && tenables === clairs, `B : ${clairs} morceaux d'eau claire, dont ${tenables} assez grands, pour ${bancs.length} bancs et deux rives`);
        const iles = bancs.filter(([, , , , marge]) => marge);
        dire(iles.length >= 2 && taches((o) => !b.creux[o], b.largeur, b.hauteur, 0) === iles.length + 2, `B : ${taches((o) => !b.creux[o], b.largeur, b.hauteur, 0)} morceaux de terre pour ${iles.length} îles et deux rives`);
        // Bowser va de la rive à l'île, puis de l'île à un banc, sans saut d'un trajet à l'autre
        const [premiere, seconde] = parLIle(b);
        const vus = [premiere, seconde].map((passage) => { const la = []; for (let t = 0; t <= passage.duree; t += 20) { const { fait } = ouEst(passage, t); if (la.at(-1) !== fait) la.push(fait); } return la.join(); });
        dire(vus.join(' ; ') === 'herbe,peu,profond,peu,herbe ; herbe,peu,profond,peu' && premiere.apres.ou(premiere.apres.duree).join() === seconde.avant.ou(0).join(), `B : Bowser passe par ${vus.join(' ; ')}`);
        dire(premiere.duree + seconde.duree <= 2 * COURS - 600, `B : son trajet dure ${premiere.duree + seconde.duree} ms`);
    }
    // D et E : dans les deux premiers virages, l'eau peu profonde longe la rive intérieure, à peu près à la même distance partout, au moins cinq fois plus longue que large, et la rejoint en pente douce ; de là à l'autre rive, l'eau est profonde. Dans le troisième, elle est profonde
    // d'une rive à l'autre. Dans E, le sable vient d'abord, au sec, entre l'herbe et l'eau, et la suit de même, plus mince qu'elle
    for (const n of [3, 4]) {
        const eau = eaux[n];
        const { cours, demi, plages } = RIVIERES[n][1];
        for (const [k, [au, , peu, sable = 0]] of plages.entries()) {
            const dedans = k ? 1 : -1; // le premier virage tourne à gauche, le second à droite
            const bande = []; // tous les 5 px du cours : [le chemin fait le long de la rive, la largeur du sable, celle du sable et de l'eau peu profonde], px ; vide au bord du cadre
            for (let i = au - 420, rive = null, chemin = 0; i <= au + 420; i += 5) {
                const [[ax, ay], [bx, by], [x, y]] = [cours[i - 1], cours[i + 1], cours[i]];
                const long = Math.hypot(bx - ax, by - ay);
                const la = (t) => [x - (dedans * t * (by - ay)) / long, y + (dedans * t * (bx - ax)) / long]; // à t px du milieu, vers l'intérieur du virage
                let t = 1.3 * demi; // on vient de l'herbe
                while (t > 0 && !eau.dansLeCreux(...la(t)) && !eau.surLeSable(...la(t))) t--;
                let s = t;
                while (eau.surLeSable(...la(s))) s--;
                let p = s;
                while (p > -demi && !eau.enProfond(...la(p))) p--;
                let q = p;
                while (eau.enProfond(...la(q))) q--;
                const horsDuCadre = ([px, py]) => px < 2 || py < 2 || px > eau.largeur - 3 || py > eau.hauteur - 3;
                if (horsDuCadre(la(t)) || horsDuCadre(la(p))) { rive = null; continue; }
                chemin += rive ? Math.hypot(la(t)[0] - rive[0], la(t)[1] - rive[1]) : 0;
                rive = la(t);
                bande.push({ i, chemin, sable: t - s, large: t - p, profond: p - q });
            }
            const milieu = bande.filter(({ i }) => Math.abs(i - au) <= 100); // le virage lui-même
            const visible = bande.filter(({ large }) => large > 24); // ailleurs, l'eau claire du bord en fait une quinzaine
            const long = visible.at(-1).chemin - visible[0].chemin;
            const [mince, epais] = [Math.min, Math.max].map((f) => f(...milieu.map(({ large }) => large)));
            const pente = Math.max(...bande.slice(2).map(({ large, chemin }, j) => Math.abs(large - bande[j].large) / Math.max(5, chemin - bande[j].chemin)));
            const qui = `${lettre(n)}, plage ${k + 1}`;
            dire(mince > 0.75 * peu && epais < 1.2 * peu, `${qui} : dans le virage, l'eau peu profonde va de ${mince} à ${epais} px de la rive`);
            dire(long > 5 * epais, `${qui} : ${long.toFixed(0)} px de long pour ${epais} de large`);
            dire(pente < 1.2, `${qui} : elle rejoint la rive d'un coup, ${pente.toFixed(1)} px par px`);
            dire(milieu.every(({ profond }) => profond > 0.8 * demi), `${qui} : il ne reste que ${Math.min(...milieu.map(({ profond }) => profond))} px d'eau profonde en face`);
            dire(bande.every((b) => !b.sable || b.large - b.sable > 25), `${qui} : le sable touche presque l'eau profonde`);
            dire(sable ? milieu.every((b) => b.sable > 0.6 * sable && b.sable < 1.4 * sable) : bande.every((b) => !b.sable), `${qui} : ${milieu.map((b) => b.sable)} px de sable dans le virage`);
        }
        const troisieme = coupes[n](1595);
        dire(troisieme.profond[2] > 0.8 * troisieme.rive[2], `${lettre(n)} : le troisième virage n'est profond que sur ${troisieme.profond[2]} px de ${troisieme.rive[2]}`);
    }
    {
        const ample = (n) => { const ys = RIVIERES[n][1].cours.map(([, y]) => y); return Math.max(...ys) - Math.min(...ys); };
        dire(ample(4) < 0.7 * ample(3), `E : ses virages ne sont pas plus doux que ceux de D, ${ample(4).toFixed(0)} et ${ample(3).toFixed(0)} px de l'un à l'autre`);
        for (const [n, trajet] of Object.values(PLAGES)) {
            const eau = eaux[n];
            dire(eau.sable.some((v) => v) && !eau.sable.some((v, o) => v && (eau.profondeur[o] || eau.fonds[o] > 0)), `${lettre(n)} : son sable est dans l’eau`);
            dire(differents(eauA(eau, 400, PAS).pixels, eauA(eau, 400 + COURS, PAS).pixels) === 0, `${lettre(n)} : le sable mouillé ne boucle pas`);
            const passage = dUnePlageALAutre(eau, trajet);
            const vus = []; // sur son trajet
            for (let t = 0; t <= passage.duree; t += 20) { const { ici, fait } = ouEst(passage, t); const quoi = fait === 'herbe' && eau.surLeSable(...ici) ? 'sable' : fait; if (vus.at(-1) !== quoi) vus.push(quoi); }
            dire(vus.join() === 'herbe,sable,peu,profond,peu,sable,herbe', `${lettre(n)} : Bowser passe par ${vus.join(', ')}`);
        }
    }
    // C : l'île est de la terre entourée d'eau ; à droite du courant, son bras est profond, à gauche, on y a pied d'un bout à l'autre
    dire(terresDe(c).length > 300, "C n'a pas d'île");
    for (let i = 680; i <= 1120; i += 20) { const { profond, rive } = coupes[2](i); dire(profond && profond[0] > 0 && rive[0] < -60, `C : au point ${i}, le profond va de ${profond?.[0]} à ${profond?.[1]}, l'eau commence à ${rive[0]}`); }
};

// un fleuve droit, un banc au milieu et son île, chaque forme au hasard : l'eau claire et l'île sont chacune d'un seul tenant, sans miettes
PARTIES.bancs = () => {
    for (const forme of Object.keys(BANCS)) for (let graine = 0; graine < 5; graine++) {
        const { profondeur, fonds, creux, largeur, hauteur } = creerRiviere({ largeur: 420, hauteur: 400, cours: Array.from({ length: 700 }, (_, k) => [k - 140, 200]), demi: 145, graine, gues: [], chenal: { large: 1.2, serre: 1.2, decale: 0 }, bancs: [[forme, 350, 0, 115, 24]] });
        const [clairs, terres] = [taches((o) => profondeur[o] && fonds[o] <= 0, largeur, hauteur, 0), taches((o) => !creux[o], largeur, hauteur, 0)];
        dire(clairs === 3 && (terres === 3 || (terres === 2 && 'croissant ruban'.includes(forme))), `un banc « ${forme} », graine ${graine} : ${clairs} morceaux d'eau claire, ${terres} de terre, pour deux rives`); // ces deux-là sont trop minces pour toujours porter une île
    }
};

// les lacs : leur fond et leurs formes
PARTIES.lacs = () => {
    const grandLac = creerLacDe(...GRAND_LAC);
    // les lacs : peu profonds dans une anse, un passage étroit et autour d'une île ; un petit peut n'être profond nulle part
    {
        const loin = (eau, x, y, dx, dy) => { let s = 0; while (s < 600 && !eau.enProfond(x + dx * s, y + dy * s)) s++; let rive = s; while (eau.dansLEau(x + dx * rive, y + dy * rive)) rive--; return s - rive; }; // du profond à la rive, en venant de loin
        const [anse, raide] = [loin(grandLac, -500, 60, 1, 0), loin(grandLac, 500, 0, -1, 0)];
        dire(anse > 250 && raide < 60, `le grand lac : ${anse} px d'eau peu profonde dans l'anse, ${raide} contre la rive raide`);
        for (let graine = 0; graine < 10; graine++) {
            const ile = creerLacDe('ile', { rayon: 148, graine });
            const ellesMemes = terresDe(ile); // les points de l'île : la terre que l'eau sépare du bord du cadre
            let contre = 0;
            for (let o = 0; o < ile.fonds.length; o++) if (ile.fonds[o] > 0 && ellesMemes.some(([x, y]) => Math.hypot(o % ile.largeur - x, Math.floor(o / ile.largeur) - y) < 14)) contre++;
            dire(ellesMemes.length > 50 && contre === 0, `l'île, graine ${graine} : ${contre} points profonds contre elle`);
            const huit = creerLacDe('huit', { rayon: 148, graine });
            // sa colonne la plus étroite, entre les deux bassins
            const hautes = Array.from({ length: 81 }, (_, k) => k - 40).map((x) => { let [n, fond] = [0, 0]; for (let y = 0; y < huit.hauteur; y++) { const o = y * huit.largeur + x - huit.x0; if (huit.profondeur[o]) n++; if (huit.fonds[o] > 0) fond++; } return [n, fond]; }).sort((p, q) => p[0] - q[0]);
            dire(hautes[0][1] === 0, `les deux bassins, graine ${graine} : le passage étroit est profond sur ${hautes[0][1]} px de ${hautes[0][0]}`);
        }
        const parts = Array.from({ length: 16 }, (_, graine) => partProfonde(creerLac({ rayon: 90, graine })));
        dire(parts.filter((p) => p === 0).length >= 4 && parts.filter((p) => p > 0.15).length >= 4, `les petits lacs : ${parts.filter((p) => p === 0).length} sans eau profonde sur ${parts.length}`);
        const montres = FORMES.map(([famille, forme]) => partProfonde(famille === 'rond' ? creerLac(forme) : creerLacDe(famille, forme)));
        dire(montres[0] === 0 && montres.slice(1).every((p) => p > 0.2 && p < 0.6), `les lacs montrés côte à côte sont profonds à ${montres.map((p) => (100 * p).toFixed(0)).join(', ')} %`);
    }

    for (const famille of Object.keys(FAMILLES)) {
        for (let graine = 0; graine < 10; graine++) {
            const lac = creerLacDe(famille, { rayon: 148, graine });
            const { creux, largeur, hauteur } = lac;
            profondVisible(`un lac « ${famille} », graine ${graine}`, lac);
            const [eaux, terres] = [taches((o) => creux[o], largeur, hauteur), taches((o) => !creux[o], largeur, hauteur)];
            dire(eaux === 1 && terres === (famille === 'ile' ? 2 : 1), `un lac « ${famille} », graine ${graine} : ${eaux} morceaux d'eau, ${terres} de terre`);
            dire(![...creux.keys()].some((o) => creux[o] && (o < largeur || o >= largeur * (hauteur - 1) || o % largeur === 0 || o % largeur === largeur - 1)), `un lac « ${famille} », graine ${graine}, déborde de son cadre`);
        }
    }
};

// les traversées à pied et à la nage, et le courant
PARTIES.traversees = () => {
    // toutes les traversées des aperçus : il part de l'herbe et y finit, marche sans jamais perdre pied, et le courant ne l'emporte pas alors ; il quitte le sol et le retrouve là où il a pied, ne nage que dans la profonde, y tombe assez loin du bord, et s'élance contre le bord pour
    // sortir ; de la marche à la nage, il ne saute pas d'un endroit à l'autre
    const [riviere, grandLac] = [creerRiviere(RIVIERE), creerLacDe(...GRAND_LAC)];
    const virage = dansLeVirage(riviere);
    const courant = dansLeCourant(riviere);
    // les huit directions partent, sautent, ressortent et s'arrêtent au même instant
    const lesHuits = Object.entries(PAR_LE_MILIEU).map(([qui, tours]) => [qui, lesHuit(NAGEURS[qui], tours, { graine: 4 })]);
    for (const [qui, passages] of lesHuits) for (const [quoi, quand] of Object.entries({ saute: (p) => p.nageDe + p.nage.moments.quitte, ressort: (p) => p.nageDe + p.nage.moments.sort, 'se pose': (p) => p.nageDe + p.nage.moments.pose, "s'arrête": (p) => p.duree })) {
        const instantsDe = passages.map(quand);
        dire(new Set(instantsDe).size === 1 && new Set(passages.map((p) => p.avant.cap(0))).size === 8, `${qui} ne ${quoi} pas au même instant dans les huit directions : ${instantsDe}`);
    }
    const [fleuve, ...plages] = [1, ...Object.values(PLAGES).map(([n]) => n)].map((n) => creerRiviere(RIVIERES[n][1]));
    const traversees = [
        ...lesHuits.flatMap(([qui, passages]) => passages.map((passage) => [`${qui}, ${passage.avant.cap(0)}`, passage])),
        ...dansLeGrandLac(grandLac).map((passage, n) => [`le grand lac, ${n ? 'mario' : 'bowser'}`, passage]), ...auGue(riviere).map((passage, n) => [`le gué, ${n ? 'mario' : 'bowser'}`, passage]), ['le virage', virage], ['le courant', courant], ...Object.entries(PLAGES).map(([nom, [, trajet]], k) => [nom, dUnePlageALAutre(plages[k], trajet)]), ...parLIle(fleuve).map((passage, n) => [n ? 'un banc' : 'une petite île', passage]),
    ];
    for (const [qui, { nageur, eau, avant, nage, apres, nageDe, nageA, duree }] of traversees) {
        const { moments: { quitte, touche, sort, pose }, ou } = nage;
        dire(!eau.dansLeCreux(...avant.ou(0)) && (qui === 'un banc' || !eau.dansLeCreux(...apres.ou(apres.duree))), `${qui} : il ne part pas de l'herbe, ou n'y finit pas`);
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
    }

    // le courant : sans nager, Bowser descend, puis remonte avec la rivière, dans le sens du chenal à chaque instant ; ce qui flotte va à la vitesse de l'eau qu'on voit
    {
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
    }

    // sa nage et le courant s'ajoutent : contre lui, il fait du sur-place ; avec lui, il file ; en travers, il avance vers la plage, et le courant le déporte
    {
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
    }
};

// le corps dans l'eau : de combien il s'enfonce, et ce qui en sort
const suiteDe = (de, a) => Array.from({ length: Math.round((a - de) / 10) + 1 }, (_, n) => de + 10 * n);
function poseDe(qui, morceaux, d, t) { // sa pose à cet instant de son déroulé
    let [reste, k] = [t, 0];
    while (k < morceaux.length - 1 && reste >= morceaux[k][2]) reste -= morceaux[k++][2];
    return poseA(images[qui].table, morceaux[k][0], d, morceaux[k][1] + reste);
}
PARTIES.corps = () => {
    // il s'enfonce en entrant, reste enfoncé tant qu'il nage, et ressort sec
    for (const [qui, nageur] of Object.entries(NAGEURS)) {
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
    }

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
};

// la boule à pics, les ronds, les éclaboussures et les sillages
PARTIES.boule = () => {
    const [riviere, grandLac] = [creerRiviere(RIVIERE), creerLacDe(...GRAND_LAC)];
    // la boule à pics : sur l'herbe au départ et à l'arrivée, elle roule au fond de la peu profonde, tout droit malgré le courant, et flotte dans la profonde, où il l'emporte ; elle passe d'une hauteur à l'autre sans à-coup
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

    dire(sillageA({ age: 0, large: 20, angle: 0, n: 1 }).length > 2 && sillageA({ age: SILLAGE, large: 20, angle: 0, n: 1 }).length === 0, 'le sillage ne naît pas, ou ne finit pas');
    dire(proueA({ large: 26, haut: 13, angle: 0, temps: 0 }).every(([px]) => px >= 0), 'la vague de la proue passe derrière');

    // un rond et une éclaboussure finissent, et une éclaboussure ne laisse rien en l'air
    dire(anneauA({ age: ANNEAU, taille: 20 }).length === 0 && anneauA({ age: 0, taille: 20 }).length > 40, 'un rond ne naît pas entier, ou ne finit pas');
    dire(gerbeA({ age: GERBE - 1, force: 30 }).length === 0, `une éclaboussure s'arrête en l'air : ${gerbeA({ age: GERBE - 1, force: 30 }).length} gouttes`);
};

const [, , demandee] = process.argv;
if (demandee) {
    PARTIES[demandee]();
    console.log(fautes.join('\n') || `${demandee} : tout est bon`);
    process.exitCode = fautes.length ? 1 : 0;
} else {
    for (const nom of Object.keys(PARTIES)) execFile(process.execPath, [import.meta.filename, nom], { maxBuffer: 1e8 }, (erreur, sortie, plaintes) => {
        process.stdout.write(sortie + plaintes);
        if (erreur) process.exitCode = 1;
    });
}
