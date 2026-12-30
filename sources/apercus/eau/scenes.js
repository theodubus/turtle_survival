// Les scènes des aperçus de l'eau, dessinées sur un canvas comme le jeu le ferait : le sol du jeu, l'eau d'eau.js, Bowser et Mario d'assets/ par animations.js. filmer.mjs les ouvre.
import { chargerPersonnage, dessinerAnimation, poseA } from '../../../animations.js';
import { ANNEAU, BOUCLE, COURS, GERBE, SILLAGE, TEINTES, TUILE, anneauA, auFond, creerLac, creerLacDe, creerRiviere, eauA, gerbeA, meandre, motifA, plonger, proueA, sillageA } from './eau.js';

const SOL = 0.8; // l'échelle du sol dans le jeu, sur une fenêtre de 860 px de haut
const ECART = 6; // px entre deux cases
const ECRAN = [1000, 600]; // le plus grand canvas du jeu, sur un ordinateur (canvas.js)
const ENTREE = 0.25; // la part du saut au-dessus de l'eau peu profonde, à l'entrée : il tombe assez loin dans la profonde
const SORTIE = 0.7; // à la sortie, il s'élance quand son corps touche l'eau peu profonde et la déborde un peu : son milieu en est à cette part de sa demi-largeur, dans la profonde
const ROSE = { hg: [0, 0], h: [1, 0], hd: [2, 0], g: [0, 1], d: [2, 1], bg: [0, 2], b: [1, 2], bd: [2, 2] };
export const VERS = { h: [0, -1], hd: [1, -1], d: [1, 0], bd: [1, 1], b: [0, 1], bg: [-1, 1], g: [-1, 0], hg: [-1, -1] };
const sens = (d) => VERS[d].map((v) => v / Math.hypot(...VERS[d])); // le vecteur unité d'une direction

// Chaque nageur : sa case, et la hauteur du sol dedans, qui laisse la place de son saut, px ; de combien il s'enfonce dans l'eau quand il nage, selon sa direction, sa demi-largeur, son éclaboussure, ses vitesses en px par seconde, le temps d'un coup de bras, et le
// déroulé de sa nage : l'entrée, un tour de nage, autant de fois qu'on veut, puis la sortie, en un ou plusieurs morceaux, chacun [animation, début dans l'animation, durée], ms ; brasse : la part d'un tour au bout de laquelle il peut sortir ; quitte et touche : quand il quitte le sol et
// touche l'eau, depuis le début de l'entrée ; sort et pose : quand il quitte l'eau et retouche le sol, depuis le début de la sortie ; bond : de combien ses pieds passent alors au-dessus de l'eau, px, moins haut que dans son animation. aPied : ses vitesses sur l'herbe et là où il a pied, px par seconde, et de combien il est alors dans l'eau, px.
export const NAGEURS = {
    // nage_entre_et_sort est d'un seul tenant, et il s'y arrête longtemps, avant de sauter et une fois retombé : on n'en garde que 240 ms de chaque côté, accroupi puis qui pousse, retombé puis qui se redresse. La nage y va de 1 280 à 2 880 ms, deux tours entiers de sa brasse. De face, sa gueule pend plus bas que son menton de profil : il s'enfonce moins, pour qu'elle reste hors de l'eau.
    bowser: {
        dossier: '/assets/bowser', case: [116, 144], sol: 88, enfonce: (d) => ({ h: 32, b: 22, bg: 26, bd: 26, g: 28, d: 28 })[d] ?? 34, large: 31, force: 30, coup: 400, saute: 100, nage: 58,
        entree: ['nage_entre_et_sort', 480, 800], tour: ['nage_entre_et_sort', 1280, 1600], sortie: [['nage_entre_et_sort', 2880, 720], ['nage_entre_et_sort', 4320, 80]], brasse: 0.5, quitte: 240, touche: 720, sort: 80, pose: 560, bond: 4,
        aPied: { terre: 75, eau: 62, pied: 16 },
    },
    // il entre et sort par son saut, dont les 440 ms en l'air commencent à 240 ; il y reste debout avant, on n'en garde que 80 ms ; de dos, ses mains sont plus hautes : il s'enfonce un peu plus, pour qu'elles restent dans l'eau
    mario: {
        dossier: '/assets/mario', case: [92, 104], sol: 62, enfonce: (d) => (d === 'h' ? 22 : 21), large: 13, force: 17, coup: 420, saute: 95, nage: 55,
        entree: ['saute', 160, 520], tour: ['nage', 0, 1680], sortie: [['saute', 240, 480]], brasse: 0.25, quitte: 80, touche: 520, sort: 0, pose: 440, bond: 7,
        aPied: { terre: 64, eau: 57, pied: 11 },
    },
};

// Les rivières proposées, à l'écran du jeu : [ce qu'elle a de particulier, creerRiviere]. La première est celle des autres aperçus : un méandre, qui descend à gauche, remonte à droite, et redescend au bord ; elle est profonde sur les deux tiers, et se passe à gué à droite.
const DEGRE = Math.PI / 180;
const MEANDRE = { cours: meandre({ x: 225, y: 300, angle: 62 * DEGRE, tour: 1200, avant: 700, apres: 1500 }), demi: 100, graine: 2, gues: [1300] };
// Trois virages : une bande d'eau peu profonde longe la rive intérieure des deux premiers, le troisième n'a que du profond
const PROFOND = { gues: [], chenal: { large: 1.2, serre: 1.2, decale: 0 } }; // d'une rive à l'autre
const VIRAGES = { ...PROFOND, cours: meandre({ x: 0, y: 300, angle: 58 * DEGRE, tour: 860, avant: 500, apres: 1900 }), demi: 100, graine: 7 };
const DOUX = { ...VIRAGES, cours: meandre({ x: 0, y: 300, angle: 36 * DEGRE, tour: 860, avant: 500, apres: 1900 }) }; // les mêmes, qui tournent moins
export const RIVIERES = Object.entries({
    'Le tracé actuel, une plage dans chaque virage, un gué': MEANDRE,
    'Un fleuve plus large, des bancs, de petites îles': { ...PROFOND, cours: meandre({ x: 0, y: 235, angle: 12 * DEGRE, tour: 1300, avant: 300, apres: 1500, vers: 6 * DEGRE }), demi: 185, graine: 5,
        bancs: [['croissant', 440, -75, 105], ['goutte', 640, 55, 150, 34], ['haricot', 880, -70, 100], ['ruban', 1052, 96, 130], ['trefle', 1205, -50, 118, 35]] },
    'Une île : un bras profond, un bras où l’on a pied': { cours: meandre({ x: 0, y: 300, angle: 14 * DEGRE, tour: 1500, avant: 400, apres: 1500 }), demi: 95, graine: 6, gues: [], chenal: { large: 0.8, serre: 0.8, decale: 0 }, ile: { au: 900, long: 270, demi: 62, bras: 1 } },
    'Peu profond dans certains virages': { ...VIRAGES, plages: [[735, 310, 62], [1165, 310, 62]] },
    'Des virages plus doux, avec une plage de sable': { ...DOUX, plages: [[735, 330, 78, 32, 230], [1165, 330, 78, 32, 230]] },
}).map(([titre, forme]) => [titre, { largeur: ECRAN[0], hauteur: ECRAN[1], ...forme }]);
export const RIVIERE = RIVIERES[0][1];
export const SUR_LA_RIVE = [[460, 290], [760, 565], [500, 375], [830, 230], [880, 190]]; // où Bowser se tient dans chacune, pour l'échelle
// Le grand lac montré, au même écran : une anse à gauche, en pente douce, une petite île devant elle, et le large à droite, où la rive descend vite
export const GRAND_LAC = [{ bassins: [[0.3, 0, 0.72], [-0.35, 0.1, 0.56], [-0.85, 0.3, 0.3]], iles: [[-0.3, -0.12, 0.11]] }, { rayon: 400, plat: 0.66, graine: 9, profonde: 0.5, pente: 0.5, vers: -0.2 }];
const DU_LAC = [-ECRAN[0] / 2 + 10, -ECRAN[1] / 2 - 10]; // le point du monde au coin de l'image, le lac au milieu

const image = (src) => new Promise((ok, echec) => { const i = new Image(); Object.assign(i, { onload: () => ok(i), onerror: echec, src }); });
const toile = (l, h) => Object.assign(document.createElement('canvas'), { width: l, height: h });

// Pose des pixels calculés sur le canvas, par-dessus ce qui y est, leur coin en (x, y).
function poser(ctx, { largeur, hauteur, pixels }, x, y) {
    const calque = toile(largeur, hauteur);
    calque.getContext('2d').putImageData(new ImageData(pixels, largeur, hauteur), 0, 0);
    ctx.drawImage(calque, Math.round(x), Math.round(y));
}

const point = (ctx, x, y, cote, teinte) => {
    ctx.fillStyle = `rgb(${TEINTES[teinte].join()})`;
    ctx.fillRect(Math.round(x), Math.round(y), cote, cote);
};

// L'image d'une animation à un instant, et son coin compté depuis le point au sol.
function vueDe(qui, nom, serie, temps) {
    const p = poseA(qui, nom, serie, temps);
    const calque = toile(p.largeur, p.hauteur);
    const pinceau = calque.getContext('2d', { willReadFrequently: true });
    dessinerAnimation(pinceau, qui, nom, { serie, temps, x: -p.x, y: -p.y });
    return { x: p.x, y: p.y, largeur: p.largeur, hauteur: p.hauteur, pixels: pinceau.getImageData(0, 0, p.largeur, p.hauteur).data };
}

// Le déroulé d'un passage de `tours` tours de nage : ses morceaux, et ses moments, ms. porte : après `apres` tours, il cesse de nager `duree` ms, dans la pose où il est, et reprend ; seul un courant l'emporte alors.
export function deroule({ entree, tour, sortie, quitte, touche, sort, pose }, tours, porte = { apres: tours, duree: 0 }) {
    const lache = entree[2] + porte.apres * tour[2];
    const debut = entree[2] + tours * tour[2] + porte.duree;
    const nages = (n) => [...Array(Math.floor(n)).fill(tour), ...(n % 1 ? [[tour[0], tour[1], (n % 1) * tour[2]]] : [])]; // un demi-tour de Bowser est un tour de sa brasse
    const morceaux = [entree, ...nages(porte.apres), ...(porte.duree ? [[tour[0], tour[1], porte.duree, true]] : []), ...nages(tours - porte.apres), ...sortie]; // true : figé
    return { morceaux, moments: { quitte, touche, lache, reprend: lache + porte.duree, sort: debut + sort, pose: debut + pose }, duree: debut + sortie.reduce((s, [, , ms]) => s + ms, 0) };
}

// Le chemin qu'il a fait de lui-même depuis le début, en px : à l'arrêt au sol, il avance en l'air et quand il nage.
export function chemin({ saute, nage }, { quitte, touche, lache, reprend, sort, pose }, t) {
    const pendant = (a, b) => Math.max(0, Math.min(t, b) - a) / 1000;
    return saute * (pendant(quitte, touche) + pendant(sort, pose)) + nage * (pendant(touche, sort) - pendant(lache, reprend));
}

// De combien il est enfoncé dans l'eau tant qu'il y nage, en px : il y plonge un peu trop, remonte, puis monte et descend à chaque coup de bras.
export function enfoncement({ enfonce, coup }, d, { touche, sort }, t) {
    const [dans, a] = [t - touche, enfonce(d)];
    if (dans < 0 || t >= sort) return 0;
    return Math.round(a * (1 - Math.exp(-dans / 160) * Math.cos(dans / 150)) + 1.4 * Math.min(1, dans / 600) * Math.sin((dans / coup) * 2 * Math.PI));
}

// Son saut pour sortir : la hauteur de ses pieds au-dessus de l'eau, en px, de sa profondeur de nage à celle où il a pied, `a` px, en passant `bond` px au-dessus, comme tout ce qui est lancé ; retombe : quand ils retouchent l'eau, ms.
// Son animation saute plus haut, depuis le sol : ici, il part de plus bas.
export function sautDeSortie({ bond, enfonce }, d, a, { sort, pose }) {
    const part = Math.sqrt(bond + enfonce(d)) / (Math.sqrt(bond + enfonce(d)) + Math.sqrt(bond + a)); // la part du saut où il est au plus haut
    const chute = (bond + a) / (1 - part) ** 2;
    return { hauteur: (t) => bond - chute * ((t - sort) / (pose - sort) - part) ** 2, retombe: sort + (pose - sort) * (part + Math.sqrt(bond / chute)) };
}

// Ce que le courant emporte : avancer(point, ms, part), où il mène en `ms`, pris pour cette part ; derive(point, de, a), où il a mené, d'un instant à l'autre, ce qui flottait en ce point.
export function porterDans({ courantEn = () => [0, 0] }) {
    const avancer = ([px, py], ms, part = 1) => { const [vx, vy] = courantEn(px, py); return [px + (vx * part * ms) / 1000, py + (vy * part * ms) / 1000]; };
    const derive = (point, de, a) => { let ici = point; for (let t = de; t < a; t += 40) ici = avancer(ici, Math.min(40, a - t)); return ici; };
    return { avancer, derive };
}

// Le cap, des huit, de qui suit la rivière, vers l'aval (sens 1) ou l'amont (-1), en revenant vers le milieu du chenal ; `avant`, son cap d'avant, qu'il garde tant qu'un autre n'est pas nettement meilleur.
function capAuFil(eau, [x, y], sensDuFil, avant) {
    const [cx, cy] = eau.courantEn(x, y);
    const long = Math.hypot(cx, cy);
    if (!long) return avant;
    const [sx, sy] = [cx / long, cy / long];
    const ecart = (1.4 * eau.coursEn(Math.round(y) * eau.largeur + Math.round(x), 0)[1]) / RIVIERE.demi;
    const [vx, vy] = [sensDuFil * sx + ecart * sy, sensDuFil * sy - ecart * sx];
    const juste = (d) => { const [dx, dy] = sens(d); return (dx * vx + dy * vy) / Math.hypot(vx, vy); };
    const mieux = Object.keys(VERS).reduce((a, d) => (juste(d) > juste(a) ? d : a));
    return !VERS[avant] || juste(mieux) > juste(avant) + 0.06 ? mieux : avant;
}
const capVers = (eau, vers, ici, avant) => (VERS[vers] ? vers : capAuFil(eau, ici, vers === 'aval' ? 1 : -1, avant));

// Sa nage, instant par instant, depuis (x, y), où il prend son élan : ou(t), son point au sol, ou à la surface de l'eau ; cap(t). `caps` : une direction, 'aval' ou 'amont', ou plusieurs l'une après l'autre, [depuis quand, direction], ms, dans l'ordre. Le courant
// l'emporte dès qu'il touche l'eau, peu à peu. Sans courant, il va tout droit.
const PAS = 10; // ms
export function route(nageur, eau, [x, y], caps, tours, porte) {
    const { moments, duree } = deroule(nageur, tours, porte);
    const { avancer } = porterDans(eau);
    const versA = (t) => (typeof caps === 'string' ? caps : caps.findLast(([de]) => t >= de)[1]);
    const points = [{ ici: [x, y], cap: capVers(eau, versA(0), [x, y]) }];
    for (let t = 0; t < duree; t += PAS) {
        const { ici, cap } = points.at(-1);
        const s = chemin(nageur, moments, t + PAS) - chemin(nageur, moments, t);
        const [px, py] = t >= moments.touche && t < moments.sort ? avancer(ici, PAS, Math.min(1, (t - moments.touche) / 400)) : ici;
        const [dx, dy] = sens(cap);
        // une fois qu'il s'élance pour sortir, il ne tourne plus
        points.push({ ici: [px + dx * s, py + dy * s], cap: t + PAS < moments.sort ? capVers(eau, versA(t + PAS), ici, cap) : cap });
    }
    const a = (t) => points[Math.min(points.length - 1, Math.max(0, Math.round(t / PAS)))];
    return { ou: (t) => a(t).ici, cap: (t) => a(t).cap, moments, duree };
}

// Il marche, depuis un point, par étapes : [cap, fini(x, y, ms)], ms depuis le début de l'étape ; où il est à chaque instant, et son cap. Là où il a pied, le courant ne l'emporte pas.
function marcher({ aPied }, eau, depart, etapes) {
    const points = [{ ici: depart, cap: etapes[0][0] }];
    for (const [cap, fini] of etapes) {
        const [dx, dy] = sens(cap);
        for (let ms = 0; !fini(...points.at(-1).ici, ms); ms += PAS) {
            const [x, y] = points.at(-1).ici;
            const s = ((eau.dansLeCreux(x, y) ? aPied.eau : aPied.terre) * PAS) / 1000;
            points.push({ ici: [x + dx * s, y + dy * s], cap });
            if (points.length > 6000) throw new Error('il marche sans fin');
        }
    }
    const a = (t) => points[Math.min(points.length - 1, Math.max(0, Math.round(t / PAS)))];
    return { duree: PAS * (points.length - 1), ou: (t) => a(t).ici, cap: (t) => a(t).cap };
}

// De combien il est dans l'eau là où il a pied, px : un peu moins contre la rive.
const aPiedA = ({ aPied }, eau, ici) => (eau.dansLeCreux(...ici) ? Math.round(aPied.pied * (0.4 + 0.6 * Math.min(1, eau.aLaRive(...ici) / 14))) : 0);

// Une traversée, d'une rive à l'autre : il part de l'herbe, marche là où il a pied, saute dans l'eau profonde, y nage, en ressort d'un saut là où il a pied de nouveau, et finit à pied. depart : son point au sol ; caps, tours, porte : sa nage (route) ;
// puis : son cap à pied après la nage, jusqu'un peu après la rive, le même s'il n'est pas dit, ou ses étapes (marcher). manque : de combien il s'élance trop tôt pour sortir, en px, trop tard si c'est négatif ; bon : il ne nage que dans la profonde, et ne marche que hors d'elle.
export function traversee(nageur, eau, { depart, caps, tours, porte, puis }) {
    const { moments: { quitte, touche } } = deroule(nageur, tours, porte);
    const cap = capVers(eau, typeof caps === 'string' ? caps : caps[0][1], depart);
    const [dx, dy] = sens(cap);
    let bord = 0; // jusqu'à l'eau profonde
    while (!eau.enProfond(depart[0] + dx * bord, depart[1] + dy * bord)) if ((bord += 0.5) > 2000) return null;
    const elan = bord - (ENTREE * nageur.saute * (touche - quitte)) / 1000;
    const avant = marcher(nageur, eau, depart, [[cap, (x, y) => Math.hypot(x - depart[0], y - depart[1]) >= elan]]);
    const nage = route(nageur, eau, avant.ou(avant.duree), caps, tours, porte);
    const [capFin, la] = [nage.cap(nage.duree), nage.ou(nage.moments.sort)];
    const [fx, fy] = sens(capFin);
    let reste = 0;
    while (reste < 400 && eau.enProfond(la[0] + fx * reste, la[1] + fy * reste)) reste += 0.5;
    const manque = reste - SORTIE * nageur.large * Math.hypot(fx, 0.5 * fy); // vu de biais, son corps est deux fois moins profond que large
    let sec = null;
    const tantQueMouille = (x, y, t) => { sec = eau.dansLeCreux(x, y) ? null : sec ?? t; return sec !== null && t - sec >= 400; };
    const apres = marcher(nageur, eau, nage.ou(nage.duree), Array.isArray(puis) ? puis : [[puis ?? capFin, tantQueMouille]]);
    const tous = (duree, de, a, juste) => { for (let t = de; t <= a; t += 40) if (!juste(t)) return false; return true; };
    const bon = tous(0, nage.moments.touche, nage.moments.sort, (t) => eau.enProfond(...nage.ou(t))) && !eau.enProfond(...nage.ou(nage.moments.pose))
        && [avant, apres].every((marche) => tous(0, 0, marche.duree, (t) => !eau.enProfond(...marche.ou(t))));
    return { nageur, eau, tours, porte, avant, nage, apres, manque, bon, nageDe: avant.duree, nageA: avant.duree + nage.duree, duree: avant.duree + nage.duree + apres.duree };
}

// La première traversée, de ces essais, où il s'élance au bon endroit pour sortir, et finit là où il faut.
export function laBonne(essais, faire, juste = () => true) {
    for (const essai of essais) {
        const passage = faire(essai);
        if (passage?.bon && Math.abs(passage.manque) <= 1.5 && juste(passage.apres.ou(passage.apres.duree), passage.duree)) return passage;
    }
    throw new Error("aucun essai ne l'amène à bon port");
}
const suite = (de, a, pas) => Array.from({ length: Math.floor((a - de) / pas) + 1 }, (_, n) => de + n * pas);

// Où il est, à un instant de sa traversée, et ce qu'il y fait : 'herbe', 'peu' s'il a pied, ou 'profond' s'il nage ou saute.
export function ouEst({ avant, nage, apres, eau, nageDe, nageA }, t) {
    const [ici, tNage] = [t < nageDe ? avant.ou(t) : t < nageA ? nage.ou(t - nageDe) : apres.ou(t - nageA), t - nageDe];
    const nageEncore = tNage >= nage.moments.quitte && tNage < nage.moments.pose;
    return { ici, fait: nageEncore ? 'profond' : eau.dansLeCreux(...ici) ? 'peu' : 'herbe' };
}

// Une traversée d'un lac par son milieu, vers `d`, qui y nage `tours` tours : le rayon du lac se cherche pour cela.
export function parLeMilieu(nageur, d, tours, forme) {
    const [dx, dy] = sens(d);
    let [rayon, avant] = [nageur.nage * tours * 1.2 + 60, null];
    for (let essai = 0; essai < 30; essai++) {
        const eau = creerLac({ ...forme, rayon });
        let s = 0;
        while (eau.dansLeCreux(-dx * s, -dy * s)) s++;
        const passage = traversee(nageur, eau, { depart: [-dx * (s + 24), -dy * (s + 24)], caps: d, tours });
        if (passage?.bon && Math.abs(passage.manque) <= 1.5) return passage;
        // plus l'eau profonde est large, plus il lui reste à nager : on corrige le rayon d'après l'essai d'avant
        const pente = avant && Math.abs(rayon - avant.rayon) > 0.05 ? Math.min(3, Math.max(0.5, (passage.manque - avant.manque) / (rayon - avant.rayon))) : 1.3;
        avant = { rayon, manque: passage.manque };
        rayon -= passage.manque / pente;
    }
    throw new Error(`${nageur.dossier}, ${d} : aucun lac ne tombe juste`);
}

// Les huit directions ensemble : tous partent, sautent, ressortent et s'arrêtent au même instant. L'eau peu profonde n'est pas aussi large de tous les côtés : qui la passe plus vite part de plus loin, sur l'herbe, et marche plus longtemps après.
export function lesHuit(nageur, tours, forme) {
    const passages = Object.keys(VERS).map((d) => [d, parLeMilieu(nageur, d, tours, forme)]);
    const [avant, apres] = ['avant', 'apres'].map((marche) => Math.max(...passages.map(([, passage]) => passage[marche].duree)));
    return passages.map(([d, { eau, avant: marche }]) => {
        const [[dx, dy], [x, y]] = [sens(d), marche.ou(0)];
        const loin = ((avant - marche.duree) * nageur.aPied.terre) / 1000;
        const essais = suite(loin - 1, loin + 2, 0.1).map((recul) => traversee(nageur, eau, { depart: [x - dx * recul, y - dy * recul], caps: d, tours, puis: [[d, (px, py, ms) => ms >= apres]] }));
        return essais.filter((passage) => passage.avant.duree === avant).reduce((a, b) => (Math.abs(b.manque) < Math.abs(a.manque) ? b : a));
    });
}

// Dans la rivière, il entre à gauche par la plage, saute dans le chenal et s'y laisse porter : il descend, prend le virage et remonte, puis nage vers la plage d'en face, à l'intérieur du virage, et en sort à pied. Les essais sont serrés autour d'un bon réglage.
const AU_MILIEU = ([x, y]) => x > 330 && x < 560 && y < 430; // la langue d'herbe, à l'intérieur du virage
const A_FLOT = NAGEURS.bowser.entree[2]; // ms : quand il a fini d'entrer dans l'eau
export const dansLeVirage = (eau) => laBonne(suite(10480, 10360, -40).flatMap((duree) => suite(404, 392, -4).map((y) => [y, duree])), ([y, duree]) =>
    traversee(NAGEURS.bowser, eau, { depart: [50, y], caps: [[0, 'hd'], [A_FLOT + 120, 'd'], [A_FLOT + duree, 'g']], tours: 1, porte: { apres: 0, duree }, puis: 'hg' }), (ici, duree) => AU_MILIEU(ici) && duree <= 3 * COURS - 600);

// Dans la même rivière, il nage contre le courant, puis avec lui, dans le chenal, puis en travers, vers la rive, et jusqu'à la même plage ; dits : ce que l'aperçu écrit, et depuis quand, ms après le début de sa nage.
export function dansLeCourant(eau) {
    const [contre, avec, travers] = [220, 3720, 8000].map((t) => t + A_FLOT);
    const caps = [[0, 'hd'], [contre, 'amont'], [avec, 'aval'], [travers, 'bd'], [travers + 800, 'hg']];
    const passage = laBonne(suite(265, 240, -5), (y) => traversee(NAGEURS.bowser, eau, { depart: [50, y], caps, tours: 6.5 }), AU_MILIEU);
    return { ...passage, dits: [[contre, 'Contre le courant : il fait du sur-place'], [avec, 'Avec le courant : il file'], [travers, 'En travers : il avance, et le courant le déporte']] };
}

// Bowser, puis Mario derrière lui : chacun entre à gauche par la plage, nage en travers du chenal, qui le déporte, et ressort ; plus loin, il passe la même rivière à pied, au gué.
const passerAuGue = (nageur, eau, hauteurs, tours) => laBonne(hauteurs.flatMap((y) => tours.map((n) => [y, n])), ([y, n]) =>
    traversee(nageur, eau, { depart: [-40, y], caps: 'd', tours: n, puis: [['d', (x) => x > 340], ['bd', (x, ici) => ici > 250], ['d', (x) => x > (nageur === NAGEURS.mario ? 815 : 885)]] })); // Mario s'arrête derrière lui
export const auGue = (eau) => [passerAuGue(NAGEURS.bowser, eau, suite(182, 190, 2), [1]), passerAuGue(NAGEURS.mario, eau, suite(162, 170, 2), [1.5])];

// Dans une rivière au sable, d'une plage à l'autre : il descend la première, a pied, saute dans le profond, le suit avec le courant jusqu'au virage d'après, et remonte par la plage de celui-ci, jusqu'à l'herbe. departs : où il part ; puis combien de temps il suit le courant, ms, et où il finit : à cette hauteur, entre ces deux points.
export const PLAGES = {
    sable: [4, { departs: suite(165, 175, 5), y: 250, suivre: suite(4150, 4250, 50), tours: 3, fin: 372, entre: [570, 610] }],
};
export const dUnePlageALAutre = (eau, { departs, y, suivre, tours, fin, entre: [gauche, droite] }) => laBonne(suivre.flatMap((ms) => departs.map((x) => [x, ms])), ([x, ms]) =>
    traversee(NAGEURS.bowser, eau, { depart: [x, y], caps: [[0, 'b'], [A_FLOT, 'aval'], [A_FLOT + ms, 'b']], tours, puis: [['b', (px, py) => py > fin]] }), ([x], duree) => x > gauche && x < droite && duree <= 2 * COURS - 600);

// Dans le fleuve aux bancs, il nage de la rive à la petite île, contre le courant, la passe à pied, en repart à la nage et reprend pied sur un banc, au milieu : deux traversées, l'une après l'autre.
export function parLIle(eau) {
    let premiere;
    const seconde = laBonne(suite(376, 392, 2), (y) => {
        premiere = laBonne(suite(424, 440, 2), (x) => traversee(NAGEURS.bowser, eau, { depart: [x, 80], caps: 'bg', tours: 2, puis: [['b', (px, py) => py >= y]] }));
        return traversee(NAGEURS.bowser, eau, { depart: premiere.apres.ou(premiere.apres.duree), caps: 'd', tours: 0.5, puis: [['bd', (px, py) => py >= 398], ['d', (px) => px >= 760]] });
    });
    return [premiere, seconde];
}

// Le grand lac, traversé d'un bord à l'autre : l'anse à pied, longtemps, puis le large à la nage, et la rive raide.
const passerLeLac = (nageur, eau, hauteurs) => laBonne(hauteurs.flatMap((y) => suite(3, 6, nageur.brasse).map((n) => [y, n])), ([y, n]) => traversee(nageur, eau, { depart: [eau.x0 - 30, y], caps: 'd', tours: n, puis: [['d', (x) => x > (nageur === NAGEURS.mario ? 400 : 460)]] }));
export const dansLeGrandLac = (eau) => [passerLeLac(NAGEURS.bowser, eau, suite(94, 110, 1)), passerLeLac(NAGEURS.mario, eau, suite(80, 95, 1))];

// Le sol, puis l'eau, le point (gauche, haut) du monde au coin de l'image.
function dessinerLesLieux(ctx, sol, eau, t, [gauche, haut]) {
    const cote = sol.width;
    const debut = (v) => -(((v % cote) + cote) % cote);
    for (let x = debut(gauche); x < ctx.canvas.width; x += cote) for (let y = debut(haut); y < ctx.canvas.height; y += cote) ctx.drawImage(sol, x, y);
    const { toile: vue, x, y } = eauDessinee(eau, t);
    ctx.drawImage(vue, x - gauche, y - haut);
}

// L'eau à un instant, dessinée une fois par boucle : la surface d'une rivière se calcule pixel par pixel.
const dessinees = new WeakMap();
function eauDessinee(eau, t) {
    const boucle = eau.coursEn ? COURS : BOUCLE;
    const cle = ((t % boucle) + boucle) % boucle;
    if (!dessinees.has(eau)) dessinees.set(eau, new Map());
    const vues = dessinees.get(eau);
    if (!vues.has(cle)) {
        const { x, y, largeur, hauteur, pixels } = eauA(eau, cle);
        const calque = toile(largeur, hauteur);
        calque.getContext('2d').putImageData(new ImageData(pixels, largeur, hauteur), 0, 0);
        vues.set(cle, { toile: calque, x, y });
    }
    return vues.get(cle);
}

// Celui qui traverse, à un instant t de sa traversée, sur l'eau à son instant `heure` : ses ronds, son éclaboussure, puis lui. Avant de partir et une fois arrivé, il est debout.
function dessinerTraversee(ctx, qui, passage, t, heure, [gauche, haut]) {
    const { nageur, eau, tours, porte, avant, nage, apres, nageDe, nageA, duree } = passage;
    const { coup, force, large } = nageur;
    const { morceaux } = deroule(nageur, tours, porte);
    const { quitte, touche, lache, reprend, sort, pose } = nage.moments;
    const { derive } = porterDans(eau);
    const ecran = ([x, y]) => [Math.round(x) - gauche, Math.round(y) - haut];
    const mouille = (x, y) => eau.dansLEau(x + gauche, y + haut); // un point de l'écran
    const ou = (ms) => ouEst(passage, ms).ici;

    // les ronds, que le courant emporte, ne se dessinent que sur l'eau : un par pas là où il a pied, un par coup de bras, un de temps en temps quand il se laisse porter, et deux à l'entrée
    const ronds = [{ ne: touche, taille: large + 5 }, { ne: touche + 130, taille: large }, { ne: sort + 60, taille: large }];
    for (let ne = touche + coup; ne < sort; ne += ne >= lache && ne < reprend ? 3 * coup : coup) ronds.push({ ne, taille: large - 2 });
    for (const rond of ronds) rond.ne += nageDe;
    for (const [de, a] of [[0, nageDe], [nageA, duree]]) for (let ne = de; ne < a; ne += 320) if (eau.dansLeCreux(...ou(ne))) ronds.push({ ne, taille: 0.6 * large });
    for (const { ne, taille } of ronds.filter((r) => t >= r.ne && t < r.ne + ANNEAU)) {
        const [x, y] = ecran(derive(ou(ne), ne, t));
        for (const [px, py, teinte] of anneauA({ age: t - ne, taille, graine: ne })) if (mouille(x + px, y + py)) point(ctx, x + px, y + py, 1, teinte);
    }

    // l'éclaboussure, quand il tombe dans l'eau, quand il s'en arrache, et une petite quand il retombe là où il a pied : ce qui est derrière lui d'abord, puis lui, puis ce qui est devant
    const { hauteur, retombe } = sautDeSortie(nageur, nage.cap(sort), aPiedA(nageur, eau, nage.ou(pose)), nage.moments);
    const gerbes = [{ ne: touche, a: touche, f: force }, { ne: sort - 20, a: sort, f: 0.8 * force }, { ne: retombe, a: pose, f: eau.dansLeCreux(...nage.ou(pose)) ? 0.45 * force : 0 }].filter(({ f }) => f).flatMap(({ ne, a, f }) => {
        const [x, y] = ecran(derive(nage.ou(a), nageDe + a, t));
        return gerbeA({ age: t - nageDe - ne, force: f, graine: ne }).filter(([px, , , , , pied]) => pied === undefined || mouille(x + px, y + pied))
            .map(([px, py, cube, teinte, derriere]) => ({ x: x + px, y: y + py, cube, teinte, derriere }));
    });
    const gouttes = (derriere) => gerbes.filter((g) => g.derriere === derriere).forEach((g) => point(ctx, g.x, g.y, g.cube, g.teinte));

    let [animation, serie, temps, enfonce] = ['debout', t < nageDe ? avant.cap(t) : apres.cap(t - nageA), 0, aPiedA(nageur, eau, ou(t))];
    if (t >= nageDe && t < nageA) {
        const la = t - nageDe;
        let [reste, k] = [la, 0];
        while (k < morceaux.length - 1 && reste >= morceaux[k][2]) reste -= morceaux[k++][2];
        const [nom, depuis, , fige] = morceaux[k];
        [animation, serie, temps] = [nom, nage.cap(la), depuis + (fige ? 0 : reste)];
        enfonce = Math.max(enfoncement(nageur, serie, nage.moments, la), la < quitte || la >= pose ? enfonce : 0);
    } else if (t >= 0 && t < duree) [animation, temps] = ['marche', t];
    const vue = vueDe(qui, animation, serie, temps);
    if (t >= nageDe + sort && t < nageDe + pose) enfonce = Math.round(-vue.y - vue.hauteur - hauteur(t - nageDe)); // la hauteur de ses pieds dans l'animation, moins celle qu'on veut
    gouttes(true);
    poserDansLEau(ctx, vue, ecran(ou(t)), { enfonce, large, t: heure, mouille });
    gouttes(false);
}

// Une image enfoncée dans l'eau de `enfonce` px, son point au sol en (x, y) à l'écran, là où l'eau le touche ; à 0, elle est posée au sol, et en dessous de 0, plus haut.
function poserDansLEau(ctx, vue, [x, y], { enfonce, large, t, mouille }) {
    const bas = y + enfonce;
    poser(ctx, enfonce > 0 ? plonger(vue, { x: vue.x, y: vue.y, ligne: enfonce, large, temps: t, dansLEau: (px, py) => mouille(x + px, bas + py) }) : vue, x + vue.x, bas + vue.y);
}

const lisse = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

// La boule à pics de Bowser, à l'écran du jeu : sur l'herbe, dans l'eau peu profonde, où elle roule au fond, sans que le courant l'emporte, et dans la profonde, où elle flotte et où il l'emporte. vite : px par seconde ; sur l'herbe, celle
// que l'étoile donne dans le jeu, sur un ordinateur ; enfonce : de combien elle est dans l'eau, px. eclat : la force de l'éclaboussure quand elle y passe.
export const BOULE = {
    large: 27,
    herbe: { vite: 210, enfonce: 0, eclat: 10 },
    peu: { vite: 190, enfonce: 15, eclat: 14 },
    profond: { vite: 105, enfonce: 28, eclat: 24 },
};

// Un trajet de la boule, depuis (x, y), par étapes : { vers, fini(x, y, ms) }, vers : une direction, ou 'aval' et 'amont' ; fini : quand passer à la suivante, ms depuis le début de l'étape. Rend ou(t), cap(t), fond(t), où elle est, e(t), de
// combien elle est enfoncée, ses éclaboussures et derive.
export function trajetDeBoule(eau, [x, y], etapes) {
    const { avancer, derive } = porterDans(eau);
    const fondEn = (ici) => (eau.enProfond(...ici) ? 'profond' : eau.dansLeCreux(...ici) ? 'peu' : 'herbe');
    const points = [{ ici: [x, y], cap: etapes[0].vers, fond: fondEn([x, y]), e: 0, porte: 0 }]; // porte : la part du courant qui l'emporte
    const eclats = [];
    for (const { vers, fini } of etapes) {
        for (const debut = points.length; !fini(...points.at(-1).ici, (points.length - debut) * PAS);) {
            if (points.length > 6000) throw new Error('la boule ne finit pas son trajet');
            const { ici, cap: avant, fond: dou, e: dedans, porte } = points.at(-1);
            const cap = capVers(eau, vers, ici, avant);
            const { vite, enfonce } = BOULE[dou];
            const [px, py] = avancer(ici, PAS, porte);
            const [dx, dy] = sens(cap).map((v) => (v * vite * PAS) / 1000);
            const la = [px + dx, py + dy];
            const pas = Math.hypot(la[0] - ici[0], la[1] - ici[1]);
            const fond = fondEn(la);
            if (fond !== dou && !(eclats.at(-1)?.t > (points.length - 15) * PAS)) eclats.push({ t: points.length * PAS, force: BOULE[fond].eclat, en: la });
            const vise = BOULE[fond].enfonce;
            points.push({ ici: la, cap, fond, e: dedans + Math.max(-0.7 * pas, Math.min(0.7 * pas, vise - dedans)), porte: Math.min(1, Math.max(0, porte + (fond === 'profond' ? 0.025 : -0.05))) });
        }
    }
    const a = (t) => points[Math.min(points.length - 1, Math.max(0, Math.round(t / PAS)))];
    const e = (t) => { const { e: dedans, fond } = a(t); return Math.round(dedans + (fond === 'profond' ? 1.5 * lisse((dedans - 20) / 8) * Math.sin((t / 400) * 2 * Math.PI) : 0)); };
    return { ou: (t) => a(t).ici, cap: (t) => a(t).cap, fond: (t) => a(t).fond, e, duree: (points.length - 1) * PAS, eclats, derive };
}

// Les deux trajets montrés. Le grand lac : l'anse, où elle roule, le large, où elle flotte, puis le retour, par l'anse encore. La rivière : la plage, le chenal, qui l'emporte dans le virage, jusqu'au gué, où elle reprend pied et sort,
// puis le retour tout droit, au gué, et à travers le chenal.
export const TRAJETS = {
    lac: { depart: [-560, 70], etapes: () => [
        { vers: 'd', fini: (x) => x > 160 }, { vers: 'hd', fini: (x, y) => y < -90 }, { vers: 'g', fini: (x) => x < 60 }, { vers: 'bg', fini: (x, y) => y > 44 }, { vers: 'g', fini: (x) => x < -550 }] },
    riviere: { depart: [-50, 230], etapes: (eau) => [
        { vers: 'd', fini: (x, y) => eau.enProfond(x, y) && eau.coursEn(Math.round(y) * eau.largeur + Math.round(x), 0)[1] < 6 },
        { vers: 'aval', fini: (x, y) => x > 560 && y < 330 }, { vers: 'd', fini: (x) => x > 850 }, { vers: 'h', fini: (x, y, ms) => ms > 200 }, { vers: 'g', fini: (x) => x < -60 }] },
};
export const trajetDe = (ou, eau) => trajetDeBoule(eau, TRAJETS[ou].depart, TRAJETS[ou].etapes(eau));

// Les huit directions de la boule, des quatre de la planche : rouler vers la gauche, c'est rouler vers la droite à l'envers.
const ROULE = { d: ['d', 1], g: ['d', -1], h: ['h', 1], b: ['h', -1], hd: ['hd', 1], bg: ['hd', -1], bd: ['bd', 1], hg: ['bd', -1] };

// La boule, sur son trajet, à un instant ; (gauche, haut) : le point du monde au coin de l'image.
function dessinerBoule(ctx, qui, sol, eau, { ou, cap, fond, e, eclats, derive }, t, [gauche, haut]) {
    const { large } = BOULE;
    dessinerLesLieux(ctx, sol, eau, t, [gauche, haut]);
    const mouille = (px, py) => eau.dansLEau(px + gauche, py + haut);
    const ecran = ([x, y]) => [Math.round(x) - gauche, Math.round(y) - haut];
    const angleA = (ms) => Math.atan2(...[...sens(cap(ms))].reverse());
    const poserSur = ([cx, cy], points) => points.forEach(([px, py, teinte]) => { if (mouille(cx + px, cy + py)) point(ctx, cx + px, cy + py, 1, teinte); });
    const gerbes = [];
    const gerbe = ([cx, cy], force, ne) => gerbes.push(...gerbeA({ age: t - ne, force, graine: ne }).filter(([px, , , , , pied]) => pied === undefined || mouille(cx + px, cy + pied)).map(([px, py, ...reste]) => [cx + px, cy + py, ...reste]));
    const ici = ecran(ou(t));

    // son sillage : là où elle est passée, et où le courant l'a mené
    for (let ne = 4 * Math.ceil(Math.max(0, t - SILLAGE) / 4); ne <= t; ne += 4) if (e(ne) > 10) poserSur(ecran(derive(ou(ne), ne, t)), sillageA({ age: t - ne, large: large - 4, angle: angleA(ne), n: ne / 4 }));
    for (const { t: ne, force, en } of eclats) if (t >= ne && t < ne + GERBE) gerbe(ecran(derive(en, ne, t)), force, ne);
    // au fond, elle pousse une vague devant elle
    if (fond(t) === 'peu' && e(t) > 6) gerbes.push(...proueA({ large: large - 1, haut: 9, angle: angleA(t), temps: t }).filter(([px, , , , , pied]) => mouille(ici[0] + px, ici[1] + pied)).map(([px, py, ...reste]) => [ici[0] + px, ici[1] + py, ...reste]));
    // à flot, elle tourne comme une roue à aubes : ses pics jettent de l'eau derrière elle
    for (let ne = 80 * Math.ceil(Math.max(0, t - GERBE) / 80); ne <= t; ne += 80) {
        const [bx, by] = ecran(derive(ou(ne), ne, t));
        if (fond(ne) === 'profond') gerbe([bx - Math.round(24 * Math.cos(angleA(ne))), by - Math.round(12 * Math.sin(angleA(ne)))], 9, ne + 1);
    }
    const gouttes = (derriere) => gerbes.filter((g) => g[4] === derriere).forEach(([px, py, cote, teinte]) => point(ctx, px, py, cote, teinte));
    gouttes(true);
    const [serie, tourne] = ROULE[cap(t)];
    poserDansLEau(ctx, vueDe(qui, 'boule_a_pics', serie, tourne * t), ici, { enfonce: e(t), large, t, mouille });
    gouttes(false);
}

// Les lacs montrés côte à côte : un petit, sans eau profonde, puis un de chaque famille. Et combien de tours chacun nage dans l'aperçu des huit directions.
export const FORMES = [['rond', { rayon: 104, graine: 4, profonde: 0 }], ['haricot', { rayon: 148, graine: 3 }], ['huit', { rayon: 148, graine: 3 }], ['long', { rayon: 148, graine: 3 }], ['trefle', { rayon: 148, graine: 3 }], ['ile', { rayon: 148, graine: 3 }]];
export const PAR_LE_MILIEU = { bowser: 1.5, mario: 1.5 };

// Une scène : { largeur, hauteur, images, pas, dessiner(ctx, t), dire(t) }, en px du monde, sans l'agrandissement ; dire(t), s'il y en a un : ce que l'aperçu écrit sous son titre à cet instant.
export async function preparer(nom) {
    const herbe = await image('/assets/ground.jpeg');
    const sol = toile(herbe.width * SOL, herbe.height * SOL);
    sol.getContext('2d').drawImage(herbe, 0, 0, sol.width, sol.height);

    if (nom === 'surface') { // la peu profonde à gauche, la profonde à droite, et leur limite, qui ondule et se répète comme le motif
        const pas = 80;
        const [large, haute] = [2 * TUILE, 1.25 * TUILE];
        const fond = (x, y, t) => x - large / 2 + 14 * Math.sin((y / TUILE) * 4 * Math.PI + 1) + 6 * Math.sin((y / TUILE) * 10 * Math.PI) + 2 * Math.sin((t / BOUCLE) * 2 * Math.PI + y / 9);
        return { largeur: large, hauteur: haute, images: BOUCLE / pas, pas, dessiner: (ctx, t) => {
            const motif = motifA(t);
            const pixels = new Uint8ClampedArray(large * haute * 4);
            for (let y = 0; y < haute; y++) for (let x = 0; x < large; x++) {
                const [teinte, f] = [motif[(y % TUILE) * TUILE + (x % TUILE)], fond(x, y, t)];
                pixels.set([...TEINTES[f > -4 ? auFond(teinte, f) : teinte], 255], (y * large + x) * 4);
            }
            poser(ctx, { largeur: large, hauteur: haute, pixels }, 0, 0);
        } };
    }
    const [bowser, mario] = await Promise.all([NAGEURS.bowser, NAGEURS.mario].map(({ dossier }) => chargerPersonnage(dossier)));
    const quiEst = (nageur) => (nageur === NAGEURS.mario ? mario : bowser);
    // l'écran du jeu, immobile ; la durée est un nombre entier de boucles de l'eau
    const enGrand = (boucle, duree, dessiner, dire) => ({ largeur: ECRAN[0], hauteur: ECRAN[1], images: (boucle * Math.ceil(duree / boucle)) / 80, pas: 80, dessiner, dire });
    // ceux qui traversent, chacun parti `depuis` ms, le plus haut dessiné d'abord ; l'aperçu dit ce que fait le premier ; visible(t) : celui qui ne se montre pas toujours
    const DITS = { herbe: '', peu: 'Eau peu profonde : il a pied', profond: 'Eau profonde : il nage' };
    const traverser = (eau, boucle, coin, passages, dire = (t) => DITS[ouEst(passages[0].passage, t - passages[0].depuis).fait]) => enGrand(boucle, Math.max(...passages.map(({ passage, depuis }) => depuis + passage.duree)) + 300, (ctx, t) => {
        dessinerLesLieux(ctx, sol, eau, t, coin);
        for (const { passage, depuis } of passages.filter(({ visible = () => true }) => visible(t)).sort((a, b) => ouEst(a.passage, t - a.depuis).ici[1] - ouEst(b.passage, t - b.depuis).ici[1])) dessinerTraversee(ctx, quiEst(passage.nageur), passage, t - depuis, t, coin);
    }, dire);
    const lUnPuisLAutre = ([premier, second], apres) => [{ passage: premier, depuis: 300 }, { passage: second, depuis: apres }];

    if (nom === 'lac') {
        const eau = creerLacDe(...GRAND_LAC);
        return traverser(eau, BOUCLE, DU_LAC, lUnPuisLAutre(dansLeGrandLac(eau), 1800));
    }
    if (nom === 'virage') {
        const eau = creerRiviere(RIVIERE);
        const passage = dansLeVirage(eau);
        const { lache, reprend, quitte } = passage.nage.moments;
        return traverser(eau, COURS, [0, 0], [{ passage, depuis: 300 }], (t) => {
            const la = t - 300 - passage.nageDe;
            if (la >= lache && la < reprend) return 'Eau profonde : il ne nage pas, le courant l’emporte';
            return la >= quitte && la < lache ? 'Eau profonde : il saute' : DITS[ouEst(passage, t - 300).fait];
        });
    }
    if (nom === 'courant') {
        const eau = creerRiviere(RIVIERE);
        const passage = dansLeCourant(eau);
        return traverser(eau, COURS, [0, 0], [{ passage, depuis: 300 }], (t) => {
            const [la, { fait }] = [t - 300 - passage.nageDe, ouEst(passage, t - 300)];
            return fait === 'profond' ? passage.dits.findLast(([de]) => la >= de)?.[1] ?? 'Eau profonde : il saute' : DITS[fait];
        });
    }
    if (PLAGES[nom]) {
        const [n, trajet] = PLAGES[nom];
        const eau = creerRiviere(RIVIERES[n][1]);
        const passage = dUnePlageALAutre(eau, trajet);
        return traverser(eau, COURS, [0, 0], [{ passage, depuis: 300 }], (t) => { const { ici, fait } = ouEst(passage, t - 300); return eau.surLeSable(...ici) && fait === 'herbe' ? 'Sur le sable : il est au sec' : DITS[fait]; });
    }
    if (nom === 'bancs') { // le même Bowser, deux fois
        const eau = creerRiviere(RIVIERES[1][1]);
        const [premiere, seconde] = parLIle(eau);
        const repart = 300 + premiere.duree;
        return traverser(eau, COURS, [0, 0], [{ passage: premiere, depuis: 300, visible: (t) => t < repart }, { passage: seconde, depuis: repart, visible: (t) => t >= repart }], (t) => {
            const { ici, fait } = t < repart ? ouEst(premiere, t - 300) : ouEst(seconde, t - repart);
            return fait === 'herbe' && ici[1] > 250 ? 'Une petite île : il est au sec' : fait === 'peu' && t > repart && ici[0] > 560 ? 'Un banc : il reprend pied au milieu du fleuve' : DITS[fait];
        });
    }
    if (nom === 'gue') {
        const eau = creerRiviere(RIVIERE);
        return traverser(eau, COURS, [0, 0], lUnPuisLAutre(auGue(eau), 2200));
    }
    if (nom === 'boule-lac' || nom === 'boule-riviere') {
        const lac = nom === 'boule-lac';
        const eau = lac ? creerLacDe(...GRAND_LAC) : creerRiviere(RIVIERE);
        const trajet = trajetDe(lac ? 'lac' : 'riviere', eau);
        return enGrand(lac ? BOUCLE : COURS, trajet.duree, (ctx, t) => dessinerBoule(ctx, bowser, sol, eau, trajet, t, lac ? DU_LAC : [0, 0]),
            (t) => (t >= trajet.duree ? '' : { herbe: "Sur l'herbe : elle roule", peu: 'Eau peu profonde : elle roule au fond', profond: 'Eau profonde : elle flotte' }[trajet.fond(t)]));
    }
    if (nom === 'formes') {
        const [large, haute] = [ECRAN[0] / 3, ECRAN[1] / 2];
        const eaux = FORMES.map(([famille, forme]) => (famille === 'rond' ? creerLac(forme) : creerLacDe(famille, forme)));
        return enGrand(BOUCLE, BOUCLE, (ctx, t) => {
            eaux.forEach((eau, n) => {
                const [x, y] = [Math.round(((n % 3) + 0.5) * large), Math.round((Math.floor(n / 3) + 0.5) * haute)];
                if (n === 0) dessinerLesLieux(ctx, sol, eau, t, [-x, -y]);
                else { const { toile: vue, x: vx, y: vy } = eauDessinee(eau, t); ctx.drawImage(vue, vx + x, vy + y); }
            });
            // Bowser, sur l'île du dernier, donne l'échelle
            dessinerAnimation(ctx, bowser, 'debout', { serie: 'b', temps: t, x: Math.round(2.5 * large), y: Math.round(1.5 * haute) + 20 });
        });
    }
    if (nom === 'rivieres') { // les rivières proposées, chacune à l'écran du jeu, réduite de moitié, sa lettre et son titre au-dessus ; Bowser, debout sur la rive, donne l'échelle
        const [large, haute, bande] = [ECRAN[0] / 2, ECRAN[1] / 2, 26];
        const eaux = RIVIERES.map(([, forme]) => creerRiviere(forme));
        const grande = toile(...ECRAN);
        const pinceau = grande.getContext('2d');
        return { largeur: 2 * large + ECART, hauteur: Math.ceil(eaux.length / 2) * (haute + bande), images: COURS / 160, pas: 160, dessiner: (ctx, t) => {
            ctx.imageSmoothingQuality = 'high';
            eaux.forEach((eau, n) => {
                const [x, y] = [(n % 2) * (large + ECART), Math.floor(n / 2) * (haute + bande)];
                dessinerLesLieux(pinceau, sol, eau, t, [0, 0]);
                const [bx, by] = SUR_LA_RIVE[n];
                dessinerAnimation(pinceau, bowser, 'debout', { serie: 'b', temps: t, x: bx, y: by });
                ctx.fillStyle = '#222';
                ctx.font = 'bold 17px sans-serif';
                ctx.fillText(`${'ABCDE'[n]} — ${RIVIERES[n][0]}`, x + 2, y + 19);
                ctx.font = '13px sans-serif';
                ctx.fillText(...((dit) => [dit, x + large - 4 - ctx.measureText(dit).width, y + 19])(['', '', '', '', 'avant : F'][n]));
                ctx.drawImage(grande, x, y + bande, large, haute);
            });
        } };
    }
    // une direction par case, qui le suit
    const nageur = NAGEURS[nom];
    const [large, haute] = nageur.case;
    const passages = lesHuit(nageur, PAR_LE_MILIEU[nom], { graine: 4 });
    const pas = nom === 'bowser' ? 80 : 60;
    return { largeur: 3 * large + 2 * ECART, hauteur: 3 * haute + 2 * ECART, images: Math.ceil((Math.max(...passages.map(({ duree }) => duree)) + 200) / pas), pas, dessiner: (ctx, t) => {
        for (const passage of passages) {
            const [c, l] = ROSE[passage.avant.cap(0)];
            const vue = toile(large, haute);
            const [x, y] = ouEst(passage, t).ici.map(Math.round);
            const coin = [x - large / 2, y - nageur.sol];
            dessinerLesLieux(vue.getContext('2d'), sol, passage.eau, t, coin);
            dessinerTraversee(vue.getContext('2d'), quiEst(nageur), passage, t, t, coin);
            ctx.drawImage(vue, c * (large + ECART), l * (haute + ECART));
        }
    } };
}
