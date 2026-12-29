// Les scènes des aperçus de l'eau, dessinées sur un canvas comme le jeu le ferait : le sol du jeu, l'eau d'eau.js, Bowser et Mario d'assets/ par animations.js. filmer.mjs les ouvre.
import { chargerPersonnage, dessinerAnimation, poseA } from '../../../animations.js';
import { BOUCLE, COURS, TEINTES, TUILE, anneauA, contourDe, creerLac, creerRiviere, eauA, gerbeA, motifA, plonger } from './eau.js';

const SOL = 0.8; // l'échelle du sol dans le jeu, sur une fenêtre de 860 px de haut
const ECART = 6; // px entre deux cases
const ECRAN = [1000, 600]; // le plus grand canvas du jeu, sur un ordinateur (canvas.js)
const ENTREE = 0.25; // la part du saut au-dessus de l'herbe, à l'entrée : il tombe assez loin du bord pour que l'éclaboussure soit toute sur l'eau
const SORTIE = 0.7; // à la sortie, il s'élance quand son corps touche la rive et la déborde un peu : son milieu en est à cette part de sa demi-largeur, dans l'eau
const ROSE = { hg: [0, 0], h: [1, 0], hd: [2, 0], g: [0, 1], d: [2, 1], bg: [0, 2], b: [1, 2], bd: [2, 2] };
export const VERS = { h: [0, -1], hd: [1, -1], d: [1, 0], bd: [1, 1], b: [0, 1], bg: [-1, 1], g: [-1, 0], hg: [-1, -1] };
const sens = (d) => VERS[d].map((v) => v / Math.hypot(...VERS[d])); // le vecteur unité d'une direction

// Chaque nageur : sa case, et la hauteur du sol dedans, qui laisse la place de son saut, px ; sa taille dans l'eau (ligne, large : voir plonger), son éclaboussure, ses vitesses en px par seconde, le temps d'un coup de bras, et le déroulé de son
// passage : l'entrée, un tour de nage, autant de fois qu'on veut, puis la sortie, chacun [animation, début dans l'animation, durée], ms ; quitte et touche : quand il quitte le sol et touche l'eau, depuis le début de l'entrée ; sort et pose : quand il
// quitte l'eau et retouche le sol, depuis le début de la sortie.
export const NAGEURS = {
    // nage_entre_et_sort est d'un seul tenant ; la nage y va de 1 280 à 2 880 ms, deux tours entiers de sa brasse
    bowser: {
        dossier: '/assets/bowser', case: [116, 144], sol: 96, ligne: 21, large: 31, force: 30, coup: 400, saute: 85, nage: 58,
        entree: ['nage_entre_et_sort', 0, 1280], tour: ['nage_entre_et_sort', 1280, 1600], sortie: ['nage_entre_et_sort', 2880, 1300], quitte: 720, touche: 1280, sort: 80, pose: 640,
    },
    // la nage de Mario s'appelle « court » (D-0208) ; il entre et sort par son saut, dont les 440 ms en l'air commencent à 240
    mario: {
        dossier: '/assets/mario', case: [92, 104], sol: 68, ligne: 13, large: 13, force: 17, coup: 420, saute: 95, nage: 55,
        entree: ['saute', 0, 680], tour: ['court', 0, 1680], sortie: ['saute', 240, 440 + 700], quitte: 240, touche: 680, sort: 0, pose: 440,
    },
};

// La rivière montrée, à l'écran du jeu
export const RIVIERE = { largeur: ECRAN[0], hauteur: ECRAN[1], milieu: (x) => 300 + 105 * Math.sin(x / 160 - 0.6) + 14 * Math.sin(x / 71 + 1), demi: 104, graine: 2 };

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

// Le déroulé d'un passage de `tours` tours de nage : ses morceaux, et ses moments, ms.
export function deroule({ entree, tour, sortie, quitte, touche, sort, pose }, tours) {
    const debut = entree[2] + tours * tour[2];
    return { morceaux: [entree, ...Array(tours).fill(tour), sortie], moments: { quitte, touche, sort: debut + sort, pose: debut + pose }, duree: debut + sortie[2] };
}

// Le chemin qu'il a fait depuis le début, en px : à l'arrêt au sol, il avance en l'air et dans l'eau.
export function chemin({ saute, nage }, { quitte, touche, sort, pose }, t) {
    const pendant = (a, b) => Math.max(0, Math.min(t, b) - a) / 1000;
    return saute * (pendant(quitte, touche) + pendant(sort, pose)) + nage * pendant(touche, sort);
}

// La hauteur de l'eau à son corps, le milieu de ses ronds, comptée depuis son point au sol.
export const aLaSurface = ({ ligne, large }) => -ligne + Math.round(0.13 * large);

// De combien il s'élance trop loin de la rive, en px, trop près si c'est négatif. (x, y) : son point au sol quand il s'élance ; dedans(x, y) : dans l'eau ou sous l'herbe de la rive du haut.
function tropLoin(nageur, d, x, y, dedans) {
    const [dx, dy] = sens(d);
    const hauteur = y + aLaSurface(nageur);
    let loin = 0;
    while (loin < 400 && dedans(x + dx * loin, hauteur + dy * loin)) loin += 0.5;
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

// Un passage à travers une rivière : l'endroit, au plus près de x = `vers`, où sa largeur fait `tours` tours de nage.
export function traverserUneRiviere(nageur, d, tours, eau, vers) {
    const [dx, dy] = sens(d);
    const { moments } = deroule(nageur, tours);
    const { quitte, touche, sort } = moments;
    const avant = chemin(nageur, moments, quitte + ENTREE * (touche - quitte));
    for (let e = 0; e < 400; e++) {
        const x0 = vers + (e % 2 ? -1 : 1) * Math.ceil(e / 2);
        let s = 0; // depuis le bord du cadre, jusqu'à la rive
        const y0 = dy > 0 ? 0 : eau.hauteur - 1;
        while (s < 2000 && !eau.dansLeCreux(x0 + dx * s, y0 + dy * s)) s += 0.5;
        const [x, y] = [x0 + dx * (s - avant), y0 + dy * (s - avant)];
        const jusque = chemin(nageur, moments, sort);
        if (Math.abs(tropLoin(nageur, d, x + dx * jusque, y + dy * jusque, eau.dansLeCreux)) <= 1) return { eau, x, y };
    }
    throw new Error("la rivière n'a nulle part la bonne largeur");
}

// Le sol, l'eau, puis le nageur, à un instant. camera(x, y) : le point du monde au coin de l'image, quand il est en (x, y).
function dessinerPassage(ctx, { nageur, qui, d, tours, eau, x: x0, y: y0 }, sol, t, camera) {
    const { coup, force, ligne, large } = nageur;
    const { morceaux, moments } = deroule(nageur, tours);
    const { touche, sort } = moments;
    const [dx, dy] = sens(d);
    const monde = (s) => [x0 + dx * s, y0 + dy * s]; // son point au sol, à `s` px sur son chemin
    const [gauche, haut] = camera(...monde(chemin(nageur, moments, t))).map(Math.round);
    const ecran = (s) => { const [x, y] = monde(s); return [Math.round(x) - gauche, Math.round(y) - haut]; };
    const cote = sol.width;
    const debut = (v) => -(((v % cote) + cote) % cote);
    for (let x = debut(gauche); x < ctx.canvas.width; x += cote) for (let y = debut(haut); y < ctx.canvas.height; y += cote) ctx.drawImage(sol, x, y);
    const vueDeLEau = eauA(eau, t);
    poser(ctx, vueDeLEau, vueDeLEau.x - gauche, vueDeLEau.y - haut);
    const mouille = (x, y) => eau.dansLEau(x + gauche, y + haut); // un point de l'écran

    // les ronds restent où ils sont nés, un par coup de bras, et deux à l'entrée ; ils ne se dessinent que sur l'eau
    const surface = aLaSurface(nageur);
    const ronds = [{ ne: touche, taille: large + 5 }, { ne: touche + 130, taille: large }, { ne: sort + 60, taille: large }];
    for (let ne = touche + coup; ne < sort; ne += coup) ronds.push({ ne, taille: large - 2 });
    for (const { ne, taille } of ronds) {
        const [x, y] = ecran(chemin(nageur, moments, ne));
        for (const [px, py, teinte] of anneauA({ age: t - ne, taille, graine: ne })) if (mouille(x + px, y + surface + py)) point(ctx, x + px, y + surface + py, 1, teinte);
    }

    // l'éclaboussure : ce qui est derrière lui d'abord, puis lui, puis ce qui est devant
    const gerbes = [{ ne: touche - 40, s: chemin(nageur, moments, touche), force }, { ne: sort - 20, s: chemin(nageur, moments, sort), force: force * 0.8 }].map(({ ne, s, force: f }) => {
        const [x, y] = ecran(s);
        return gerbeA({ age: t - ne, force: f, graine: ne }).filter(([px, , , , , pied]) => pied === undefined || mouille(x + px, y + surface + pied))
            .map(([px, py, cube, teinte, derriere]) => ({ x: x + px, y: y + surface + py, cube, teinte, derriere }));
    }).flat();
    const gouttes = (derriere) => gerbes.filter((g) => g.derriere === derriere).forEach((g) => point(ctx, g.x, g.y, g.cube, g.teinte));
    gouttes(true);
    let [reste, k] = [t, 0];
    while (k < morceaux.length - 1 && reste >= morceaux[k][2]) reste -= morceaux[k++][2];
    const vue = vueDe(qui, morceaux[k][0], d, morceaux[k][1] + reste);
    const [cx, cy] = ecran(chemin(nageur, moments, t));
    const dansLEau = (px, py) => mouille(cx + px, cy + py);
    poser(ctx, t >= touche && t < sort ? plonger(vue, { x: vue.x, y: vue.y, ligne, large, temps: t, dansLEau }) : vue, cx + vue.x, cy + vue.y);
    gouttes(false);
}

// Une scène : { largeur, hauteur, images, pas, dessiner(ctx, t) }, en px du monde, sans l'agrandissement.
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
        const { duree: sienne } = deroule(nageur, passage.tours);
        if (attend + sienne > duree) throw new Error(`${nom} : il lui faut ${attend + sienne} ms, pas ${duree}`);
        return { largeur: ECRAN[0], hauteur: ECRAN[1], images: duree / pas, pas, dessiner: (ctx, t) => dessinerPassage(ctx, { nageur, qui, ...passage }, sol, t - attend, () => camera) };
    };
    if (nom === 'lac') {
        const [d, tours] = ['d', 8];
        const passage = traverserUnLac(nageur, d, tours, { plat: 0.62, graine: 4 });
        return enGrand({ d, tours, ...passage }, [-ECRAN[0] / 2, -ECRAN[1] / 2 - 10], 5 * BOUCLE);
    }
    if (nom === 'riviere') {
        const [d, tours] = ['b', 2];
        const eau = creerRiviere(RIVIERE);
        return enGrand({ d, tours, ...traverserUneRiviere(nageur, d, tours, eau, 500) }, [0, 0], COURS);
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
