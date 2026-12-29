// Les scènes des aperçus de l'eau, dessinées sur un canvas comme le jeu le ferait : le sol du jeu, l'eau d'eau.js, Bowser et Mario d'assets/ par animations.js. filmer.mjs les ouvre.
import { chargerPersonnage, dessinerAnimation, poseA } from '../../../animations.js';
import { ANNEAU, BOUCLE, COURS, FAMILLES, SILLAGE, TEINTES, TUILE, anneauA, contourDe, creerLac, creerLacDe, creerRiviere, eauA, gerbeA, meandre, motifA, plonger, proueA, sillageA } from './eau.js';

const SOL = 0.8; // l'échelle du sol dans le jeu, sur une fenêtre de 860 px de haut
const ECART = 6; // px entre deux cases
const ECRAN = [1000, 600]; // le plus grand canvas du jeu, sur un ordinateur (canvas.js)
const ENTREE = 0.25; // la part du saut au-dessus de l'herbe, à l'entrée : il tombe assez loin du bord pour que l'éclaboussure soit toute sur l'eau
const SORTIE = 0.7; // à la sortie, il s'élance quand son corps touche la rive et la déborde un peu : son milieu en est à cette part de sa demi-largeur, dans l'eau
const ROSE = { hg: [0, 0], h: [1, 0], hd: [2, 0], g: [0, 1], d: [2, 1], bg: [0, 2], b: [1, 2], bd: [2, 2] };
export const VERS = { h: [0, -1], hd: [1, -1], d: [1, 0], bd: [1, 1], b: [0, 1], bg: [-1, 1], g: [-1, 0], hg: [-1, -1] };
const sens = (d) => VERS[d].map((v) => v / Math.hypot(...VERS[d])); // le vecteur unité d'une direction

// Chaque nageur : sa case, et la hauteur du sol dedans, qui laisse la place de son saut, px ; de combien il s'enfonce dans l'eau, selon sa direction, sa demi-largeur, son éclaboussure, ses vitesses en px par seconde, le temps d'un coup de bras, et le déroulé de son
// passage : l'entrée, un tour de nage, autant de fois qu'on veut, puis la sortie, chacun [animation, début dans l'animation, durée], ms ; quitte et touche : quand il quitte le sol et touche l'eau, depuis le début de l'entrée ; sort et pose : quand il
// quitte l'eau et retouche le sol, depuis le début de la sortie.
export const NAGEURS = {
    // nage_entre_et_sort est d'un seul tenant ; la nage y va de 1 280 à 2 880 ms, deux tours entiers de sa brasse. De face, sa gueule pend plus bas que son menton de profil : il s'enfonce moins, pour qu'elle reste hors de l'eau.
    bowser: {
        dossier: '/assets/bowser', case: [116, 144], sol: 88, enfonce: (d) => ({ h: 32, b: 22, bg: 26, bd: 26, g: 28, d: 28 })[d] ?? 34, large: 31, force: 30, coup: 400, saute: 100, nage: 58,
        entree: ['nage_entre_et_sort', 0, 1280], tour: ['nage_entre_et_sort', 1280, 1600], sortie: ['nage_entre_et_sort', 2880, 1300], quitte: 720, touche: 1200, sort: 80, pose: 560,
    },
    // il entre et sort par son saut, dont les 440 ms en l'air commencent à 240 ; de dos, ses mains sont plus hautes : il s'enfonce un peu plus, pour qu'elles restent dans l'eau
    mario: {
        dossier: '/assets/mario', case: [92, 104], sol: 62, enfonce: (d) => (d === 'h' ? 22 : 21), large: 13, force: 17, coup: 420, saute: 95, nage: 55,
        entree: ['saute', 0, 680], tour: ['nage', 0, 1680], sortie: ['saute', 240, 440 + 700], quitte: 240, touche: 680, sort: 0, pose: 440,
    },
};

// La rivière montrée, à l'écran du jeu : un méandre, qui descend à gauche, remonte à droite, et redescend au bord
export const RIVIERE = { largeur: ECRAN[0], hauteur: ECRAN[1], cours: meandre({ x: 230, y: 300, angle: (70 * Math.PI) / 180, tour: 1200, avant: 700, apres: 1500 }), demi: 80, graine: 2 };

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
    const morceaux = [entree, ...nages(porte.apres), ...(porte.duree ? [[tour[0], tour[1], porte.duree, true]] : []), ...nages(tours - porte.apres), sortie]; // true : figé
    return { morceaux, moments: { quitte, touche, lache, reprend: lache + porte.duree, sort: debut + sort, pose: debut + pose }, duree: debut + sortie[2] };
}

// Le chemin qu'il a fait de lui-même depuis le début, en px : à l'arrêt au sol, il avance en l'air et quand il nage.
export function chemin({ saute, nage }, { quitte, touche, lache, reprend, sort, pose }, t) {
    const pendant = (a, b) => Math.max(0, Math.min(t, b) - a) / 1000;
    return saute * (pendant(quitte, touche) + pendant(sort, pose)) + nage * (pendant(touche, sort) - pendant(lache, reprend));
}

// De combien il est enfoncé dans l'eau, en px : il y plonge un peu trop, remonte, puis monte et descend à chaque coup de bras ; pour sortir, son saut l'en arrache.
export const REMONTE = 220; // ms
export function enfoncement({ enfonce, coup }, d, { touche, sort }, t) {
    const [dans, hors, a] = [t - touche, t - sort, enfonce(d)];
    if (dans < 0 || hors >= REMONTE) return 0;
    if (hors >= 0) return Math.round(a * (1 - hors / REMONTE) ** 1.5);
    return Math.round(a * (1 - Math.exp(-dans / 160) * Math.cos(dans / 150)) + 1.4 * Math.min(1, dans / 600) * Math.sin((dans / coup) * 2 * Math.PI));
}

// Son cap à un instant : `d`, une direction, ou plusieurs l'une après l'autre, [depuis quand, direction], ms, dans l'ordre.
export const capA = (d, t) => (typeof d === 'string' ? d : (d.findLast(([de]) => t >= de) ?? d[0])[1]);

// Un passage, instant par instant : ou(t), son point au sol, ou à la surface de l'eau ; derive(point, de, a), où le courant a mené ce qui flottait en ce point. Sans courant, il va tout droit.
export function route(nageur, d, tours, { x, y, porte, courantEn = () => [0, 0] }) {
    const PAS = 10; // ms
    const { moments, duree } = deroule(nageur, tours, porte);
    const avancer = ([px, py], ms, part = 1) => { const [vx, vy] = courantEn(px, py); return [px + (vx * part * ms) / 1000, py + (vy * part * ms) / 1000]; };
    const points = [[x, y]];
    for (let t = 0; t < duree; t += PAS) {
        const s = chemin(nageur, moments, t + PAS) - chemin(nageur, moments, t);
        // le courant le prend peu à peu
        const [px, py] = t >= moments.touche && t < moments.sort ? avancer(points.at(-1), PAS, Math.min(1, (t - moments.touche) / 400)) : points.at(-1);
        const [dx, dy] = sens(capA(d, t));
        points.push([px + dx * s, py + dy * s]);
    }
    const ou = (t) => points[Math.min(points.length - 1, Math.max(0, Math.round(t / PAS)))];
    const derive = (point, de, a) => { let ici = point; for (let t = de; t < a; t += 4 * PAS) ici = avancer(ici, Math.min(4 * PAS, a - t)); return ici; };
    return { ou, derive };
}

// De combien il s'élance trop loin de la rive, en px, trop près si c'est négatif. (x, y) : où il est quand il s'élance ; dedans(x, y) : dans l'eau ou sous l'herbe de la rive du haut.
function tropLoin(nageur, d, x, y, dedans) {
    const [dx, dy] = sens(d);
    let loin = 0;
    while (loin < 400 && dedans(x + dx * loin, y + dy * loin)) loin += 0.5;
    return loin - SORTIE * nageur.large * Math.hypot(dx, 0.5 * dy); // vu de biais, son corps est deux fois moins profond que large
}

// Un passage dans un lac, réglé pour que sa traversée dans cette direction, par son milieu, dure `tours` tours de nage : (x, y), son point au sol au départ, compté depuis le milieu du lac.
export function traverserUnLac(nageur, d, tours, forme) {
    const [dx, dy] = sens(d);
    const { moments } = deroule(nageur, tours);
    const { quitte, touche, sort } = moments;
    const depart = (dedans) => chemin(nageur, moments, quitte + ENTREE * (touche - quitte)) + dedans(Math.atan2(-dy, -dx)); // sur son chemin, du départ au milieu
    let [petit, grand] = [20, 1500];
    while (grand - petit > 0.05) {
        const contour = contourDe({ ...forme, rayon: (petit + grand) / 2 });
        const s = chemin(nageur, moments, sort) - depart(contour);
        if (tropLoin(nageur, d, dx * s, dy * s, (x, y) => Math.hypot(x, y) < contour(Math.atan2(y, x))) > 0) grand = (petit + grand) / 2;
        else petit = (petit + grand) / 2;
    }
    const contour = contourDe({ ...forme, rayon: petit });
    return { eau: creerLac({ ...forme, rayon: petit }), x: -dx * depart(contour), y: -dy * depart(contour) };
}

// Un passage dans une rivière : il y entre depuis la rive, à la hauteur `depart`, nage `apres` tours, se laisse porter, puis nage encore jusqu'à l'autre rive. Il se laisse porter juste assez, au plus près de `vers` ms, pour y arriver au bout de ses tours.
export function seLaisserPorter(nageur, d, tours, apres, eau, depart, vers) {
    const [dx, dy] = sens(d);
    const { quitte, touche } = deroule(nageur, tours).moments;
    const avant = chemin(nageur, deroule(nageur, tours).moments, quitte + ENTREE * (touche - quitte));
    let s = 0; // depuis le bord du cadre, jusqu'à la rive
    while (s < 2000 && !eau.dansLeCreux(dx * s, depart + dy * s)) s += 0.5;
    const [x, y] = [dx * (s - avant), depart + dy * (s - avant)];
    for (let e = 0; e < 200; e++) {
        const porte = { apres, duree: vers + (e % 2 ? -1 : 1) * Math.ceil(e / 2) * 20 };
        const { moments } = deroule(nageur, tours, porte);
        if (Math.abs(tropLoin(nageur, d, ...route(nageur, d, tours, { x, y, porte, courantEn: eau.courantEn }).ou(moments.sort), eau.dansLeCreux)) <= 1) return { eau, x, y, porte };
    }
    throw new Error("il n'arrive nulle part à l'autre rive");
}

// Celui que montre l'aperçu : Bowser saute dans la rivière là où elle descend, et le courant lui fait prendre le virage.
export const dansLaRiviere = (eau) => ({ d: 'd', tours: 1, ...seLaisserPorter(NAGEURS.bowser, 'd', 1, 0.5, eau, 210, 12000) });

// Celui que montre l'aperçu du courant : dans la même rivière, au même endroit de son cours, Bowser entre en travers du courant, nage contre lui, puis avec lui, puis en travers encore, jusqu'à l'autre rive. Il tourne comme un joueur le ferait, d'une des
// huit directions à l'autre ; son dernier virage se règle pour qu'il arrive à la rive au bout de ses tours. dits : ce que l'aperçu écrit, et depuis quand, ms.
export function nagerDansLeCourant(eau) {
    const [nageur, tours, depart, contre, dure] = [NAGEURS.bowser, 6, 200, 2400, 2800];
    const { quitte, touche, sort } = deroule(nageur, tours).moments;
    const avant = chemin(nageur, deroule(nageur, tours).moments, quitte + ENTREE * (touche - quitte));
    let rive = 0;
    while (!eau.dansLeCreux(rive, depart)) rive += 0.5;
    const avec = contre + dure;
    for (let vire = 1000; vire <= 1500; vire += 10) {
        const d = [[0, 'd'], [contre, 'h'], [contre + dure / 2, 'hg'], [avec, 'b'], [avec + vire, 'bd'], [avec + vire + 600, 'd']];
        const passage = { d, tours, eau, x: rive - avant, y: depart };
        const { ou } = route(nageur, d, tours, { ...passage, courantEn: eau.courantEn });
        if (Math.abs(tropLoin(nageur, 'd', ...ou(sort), eau.dansLeCreux)) <= 1) {
            let travers = d.at(-1)[0]; // la rivière tourne, lui non : en travers, dès que le courant va plus vers le haut que vers la droite
            const monte = ([vx, vy]) => -vy > vx;
            while (travers < sort && !monte(eau.courantEn(...ou(travers)))) travers += 10;
            return { ...passage, dits: [[0, ''], [touche, 'En travers du courant'], [contre, 'Contre le courant'], [avec, 'Avec le courant'], [travers, 'En travers du courant']] };
        }
    }
    throw new Error("il n'arrive nulle part à l'autre rive");
}

// Le sol, puis l'eau, le point (gauche, haut) du monde au coin de l'image.
function dessinerLesLieux(ctx, sol, eau, t, gauche, haut) {
    const cote = sol.width;
    const debut = (v) => -(((v % cote) + cote) % cote);
    for (let x = debut(gauche); x < ctx.canvas.width; x += cote) for (let y = debut(haut); y < ctx.canvas.height; y += cote) ctx.drawImage(sol, x, y);
    const vue = eauA(eau, t);
    poser(ctx, vue, vue.x - gauche, vue.y - haut);
}

// Le sol, l'eau, puis le nageur, à un instant. camera(x, y) : le point du monde au coin de l'image, quand il est en (x, y).
function dessinerPassage(ctx, { nageur, qui, d, tours, porte, eau, x: x0, y: y0 }, sol, t, camera) {
    const cap = capA(d, t);
    const { coup, force, large } = nageur;
    const { morceaux, moments } = deroule(nageur, tours, porte);
    const { touche, lache, reprend, sort } = moments;
    const { ou, derive } = route(nageur, d, tours, { x: x0, y: y0, porte, courantEn: eau.courantEn });
    const [gauche, haut] = camera(...ou(t)).map(Math.round);
    const ecran = ([x, y]) => [Math.round(x) - gauche, Math.round(y) - haut];
    dessinerLesLieux(ctx, sol, eau, t, gauche, haut);
    const mouille = (x, y) => eau.dansLEau(x + gauche, y + haut); // un point de l'écran

    // les ronds restent sur l'eau où ils sont nés, et le courant les emporte, un par coup de bras, un de temps en temps quand il se laisse porter, et deux à l'entrée ; ils ne se dessinent que sur l'eau
    const ronds = [{ ne: touche, taille: large + 5 }, { ne: touche + 130, taille: large }, { ne: sort + 60, taille: large }];
    for (let ne = touche + coup; ne < sort; ne += ne >= lache && ne < reprend ? 3 * coup : coup) ronds.push({ ne, taille: large - 2 });
    for (const { ne, taille } of ronds.filter((r) => t >= r.ne && t < r.ne + ANNEAU)) {
        const [x, y] = ecran(derive(ou(ne), ne, t));
        for (const [px, py, teinte] of anneauA({ age: t - ne, taille, graine: ne })) if (mouille(x + px, y + py)) point(ctx, x + px, y + py, 1, teinte);
    }

    // l'éclaboussure : ce qui est derrière lui d'abord, puis lui, puis ce qui est devant
    const gerbes = [{ ne: touche, a: touche, force }, { ne: sort - 20, a: sort, force: force * 0.8 }].flatMap(({ ne, a, force: f }) => {
        const [x, y] = ecran(derive(ou(a), a, t));
        return gerbeA({ age: t - ne, force: f, graine: ne }).filter(([px, , , , , pied]) => pied === undefined || mouille(x + px, y + pied))
            .map(([px, py, cube, teinte, derriere]) => ({ x: x + px, y: y + py, cube, teinte, derriere }));
    });
    const gouttes = (derriere) => gerbes.filter((g) => g.derriere === derriere).forEach((g) => point(ctx, g.x, g.y, g.cube, g.teinte));
    gouttes(true);
    let [reste, k] = [t, 0];
    while (k < morceaux.length - 1 && reste >= morceaux[k][2]) reste -= morceaux[k++][2];
    const [animation, depuis, , fige] = morceaux[k];
    poserDansLEau(ctx, vueDe(qui, animation, cap, depuis + (fige ? 0 : reste)), ecran(ou(t)), { enfonce: enfoncement(nageur, cap, moments, t), large, t, mouille });
    gouttes(false);
}

// Une image enfoncée dans l'eau de `enfonce` px, son point au sol en (x, y) à l'écran, là où l'eau le touche ; à 0, elle est posée au sol.
function poserDansLEau(ctx, vue, [x, y], { enfonce, large, t, mouille }) {
    const bas = y + enfonce;
    poser(ctx, enfonce ? plonger(vue, { x: vue.x, y: vue.y, ligne: enfonce, large, temps: t, dansLEau: (px, py) => mouille(x + px, bas + py) }) : vue, x + vue.x, bas + vue.y);
}

// La boule à pics de Bowser sur l'eau : deux façons (T-0133), chacune d'une rive à l'autre, vers la droite, en une boucle de l'eau. x(t), son point au sol ; e(t), de combien elle est enfoncée ; px, t en ms.
export const BOULE = { cadre: [440, 200], lac: { rayon: 150, plat: 0.44, graine: 9 }, large: 27, duree: BOUCLE };
const lisse = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
// Son chemin, d'une vitesse à l'autre : `vitesses`, [px depuis le milieu du lac où elle commence, px par seconde], dans l'ordre ; de gauche à droite du cadre, et au-delà.
function rouler(vitesses) {
    const points = [-BOULE.cadre[0] / 2 - 40];
    for (let t = 0; t < BOULE.duree; t += 10) points.push(points.at(-1) + vitesses.findLast(([de]) => points.at(-1) >= de)[1] / 100);
    return (t) => { const [n, part] = [Math.floor(t / 10), (t % 10) / 10]; return n + 1 < points.length ? points[n] + part * (points[n + 1] - points[n]) : points.at(-1); };
}
export const BOULES = {
    flotte: () => {
        const x = rouler([[-Infinity, 260], [-132, 130], [135, 260]]);
        return { x, e: (t) => Math.round((27 + 1.5 * Math.sin((t / 400) * 2 * Math.PI)) * lisse((x(t) + 146) / 34) * lisse((150 - x(t)) / 34)) };
    },
    fend: () => {
        const x = rouler([[-Infinity, 175]]);
        return { x, e: (t) => Math.round(45 * lisse((x(t) + 146) / 46) * lisse((150 - x(t)) / 46)) };
    },
};

function dessinerBoule(ctx, qui, sol, eau, nom, t) {
    const { x, e } = BOULES[nom]();
    const { cadre: [largeur, hauteur], large } = BOULE;
    const [gauche, haut] = [-largeur / 2, -hauteur / 2 - 4];
    dessinerLesLieux(ctx, sol, eau, t, gauche, haut);
    const mouille = (px, py) => eau.dansLEau(px + gauche, py + haut);
    const y = -haut;
    const ici = Math.round(x(t)) - gauche;
    const poserSur = (cx, cy, points) => points.forEach(([px, py, teinte]) => { if (mouille(cx + px, cy + py)) point(ctx, cx + px, cy + py, 1, teinte); });
    const gerbes = [];
    const gerbe = (cx, force, ne) => gerbes.push(...gerbeA({ age: t - ne, force, graine: ne }).filter(([px, , , , , pied]) => pied === undefined || mouille(cx + px, y + pied)).map(([px, py, ...reste]) => [cx + px, y + py, ...reste]));
    const quand = (px) => { let ms = 0; while (ms < BOULE.duree && x(ms) < px) ms += 10; return ms; };

    const sillage = (enfoncee, demi) => { // là où elle est passée, assez enfoncée
        for (let ne = 4 * Math.ceil(Math.max(0, t - SILLAGE) / 4); ne <= t; ne += 4) if (e(ne) > enfoncee) poserSur(Math.round(x(ne)) - gauche, y, sillageA({ age: t - ne, large: demi, angle: 0, n: ne / 4 }));
    };
    // l'éclaboussure de l'entrée et celle de la sortie
    for (const [px, force] of [[-112, 24], [122, 18]]) gerbe(px - gauche, force, quand(px));
    if (nom === 'fend') {
        sillage(30, large - 4);
        if (e(t) > 20) gerbes.push(...proueA({ large: large - 1, haut: 13 * (e(t) / 45), angle: 0, temps: t }).filter(([px, , , , , pied]) => mouille(ici + px, y + pied)).map(([px, py, ...reste]) => [ici + px, y + py, ...reste]));
    }
    if (nom === 'flotte') {
        sillage(20, large - 2);
        // la roue à aubes : ses pics jettent de l'eau derrière elle
        for (let ne = 0; ne < BOULE.duree; ne += 80) if (e(ne) > 20) gerbe(Math.round(x(ne)) - gauche - 24, 9, ne + 1);
    }
    const gouttes = (derriere) => gerbes.filter((g) => g[4] === derriere).forEach(([px, py, cote, teinte]) => point(ctx, px, py, cote, teinte));
    gouttes(true);
    poserDansLEau(ctx, vueDe(qui, 'boule_a_pics', 'd', t), [ici, y], { enfonce: e(t), large, t, mouille });
    gouttes(false);
}

// Une scène : { largeur, hauteur, images, pas, dessiner(ctx, t), dire(t) }, en px du monde, sans l'agrandissement ; dire(t), s'il y en a un : ce que l'aperçu écrit sous son titre à cet instant.
export async function preparer(nom) {
    const herbe = await image('/assets/ground.jpeg');
    const sol = toile(herbe.width * SOL, herbe.height * SOL);
    sol.getContext('2d').drawImage(herbe, 0, 0, sol.width, sol.height);

    if (nom === 'surface') {
        const pas = 80;
        return { largeur: 1.5 * TUILE, hauteur: 1.5 * TUILE, images: BOUCLE / pas, pas, dessiner: (ctx, t) => {
            const pixels = Uint8ClampedArray.from(motifA(t).flatMap((teinte) => [...TEINTES[teinte], 255]));
            for (const i of [0, 1]) for (const j of [0, 1]) poser(ctx, { largeur: TUILE, hauteur: TUILE, pixels }, i * TUILE, j * TUILE);
        } };
    }
    const nageur = NAGEURS[nom] ?? NAGEURS.bowser;
    const qui = await chargerPersonnage(nageur.dossier);
    // l'écran du jeu, immobile, et Bowser qui traverse l'eau de part en part ; il attend au départ et à l'arrivée, le temps que l'eau finisse sa boucle
    const enGrand = (passage, camera, duree) => {
        const pas = 80;
        const attend = 400;
        const { duree: sienne } = deroule(nageur, passage.tours, passage.porte);
        if (attend + sienne > duree) throw new Error(`${nom} : il lui faut ${attend + sienne} ms, pas ${duree}`);
        return { largeur: ECRAN[0], hauteur: ECRAN[1], images: duree / pas, pas, dessiner: (ctx, t) => dessinerPassage(ctx, { nageur, qui, ...passage }, sol, t - attend, () => camera),
            dire: (t) => passage.dits?.findLast(([de]) => t - attend >= de)?.[1] ?? '' };
    };
    if (nom === 'lac') {
        const [d, tours] = ['d', 8];
        const passage = traverserUnLac(nageur, d, tours, { plat: 0.62, graine: 4 });
        return enGrand({ d, tours, ...passage }, [-ECRAN[0] / 2, -ECRAN[1] / 2 - 10], 5 * BOUCLE);
    }
    if (nom === 'riviere') return enGrand(dansLaRiviere(creerRiviere(RIVIERE)), [0, 0], 3 * COURS);
    if (nom === 'courant') return enGrand(nagerDansLeCourant(creerRiviere(RIVIERE)), [0, 0], 2 * COURS);
    if (BOULES[nom]) {
        const pas = 50;
        const eau = creerLac(BOULE.lac);
        return { largeur: BOULE.cadre[0], hauteur: BOULE.cadre[1], images: BOULE.duree / pas, pas, dessiner: (ctx, t) => dessinerBoule(ctx, qui, sol, eau, nom, t) };
    }
    if (nom === 'formes') {
        const pas = 80;
        const [large, haute] = [ECRAN[0] / 3, ECRAN[1] / 2];
        const eaux = [creerLac({ rayon: 128, graine: 4 }), ...Object.keys(FAMILLES).map((famille) => creerLacDe(famille, { rayon: 148, graine: 3 }))];
        return { largeur: ECRAN[0], hauteur: ECRAN[1], images: BOUCLE / pas, pas, dessiner: (ctx, t) => {
            eaux.forEach((eau, n) => {
                const [x, y] = [Math.round(((n % 3) + 0.5) * large), Math.round((Math.floor(n / 3) + 0.5) * haute)];
                if (n === 0) dessinerLesLieux(ctx, sol, eau, t, -x, -y);
                else { const vue = eauA(eau, t); poser(ctx, vue, vue.x + x, vue.y + y); }
            });
            // Bowser, sur l'île du dernier, donne l'échelle
            dessinerAnimation(ctx, qui, 'debout', { serie: 'b', temps: t, x: Math.round(2.5 * large), y: Math.round(1.5 * haute) + 20 });
        } };
    }
    const [large, haute] = nageur.case;
    const tours = 2;
    const passages = Object.keys(ROSE).map((d) => ({ nageur, qui, d, tours, ...traverserUnLac(nageur, d, tours, { graine: 4 }) }));
    const pas = 60;
    return { largeur: 3 * large + 2 * ECART, hauteur: 3 * haute + 2 * ECART, images: Math.ceil(deroule(nageur, tours).duree / pas), pas, dessiner: (ctx, t) => {
        for (const passage of passages) {
            const [c, l] = ROSE[passage.d];
            const vue = toile(large, haute);
            dessinerPassage(vue.getContext('2d'), passage, sol, t, (x, y) => [x - large / 2, y - nageur.sol]);
            ctx.drawImage(vue, c * (large + ECART), l * (haute + ECART));
        }
    } };
}
