// Les scènes des aperçus de l'eau, dessinées sur un canvas comme le jeu le ferait : le sol du jeu, l'eau d'eau.js, Bowser et Mario d'assets/ par animations.js. filmer.mjs les ouvre.
import { chargerPersonnage, dessinerAnimation, poseA, serieDe } from '../../../animations.js';
import { BOUCLE, TEINTES, TUILE, anneauA, creerLac, gerbeA, lacA, motifA, plonger } from './eau.js';

const SOL = 0.8; // l'échelle du sol dans le jeu, sur une fenêtre de 860 px de haut
const ECART = 6; // px entre deux cases
const BORD = 0.25; // la part du saut au-dessus de l'herbe : il tombe assez loin du bord pour que l'éclaboussure soit toute sur l'eau
const ROSE = { hg: [0, 0], h: [1, 0], hd: [2, 0], g: [0, 1], d: [2, 1], bg: [0, 2], b: [1, 2], bd: [2, 2] };
const VERS = { h: [0, -1], hd: [1, -1], d: [1, 0], bd: [1, 1], b: [0, 1], bg: [-1, 1], g: [-1, 0], hg: [-1, -1] };
const sens = (d) => VERS[d].map((v) => v / Math.hypot(...VERS[d])); // le vecteur unité d'une direction

// Chaque nageur : sa case, et la hauteur du sol dedans, qui laisse la place de son saut, px ; sa taille dans l'eau (ligne, large : voir plonger), son éclaboussure, ses vitesses en px par seconde, le temps d'un coup de bras, et le déroulé de son
// passage : des morceaux [animation, début dans l'animation, durée, dans l'eau ou non], l'un après l'autre, ms.
const NAGEURS = {
    // nage_entre_et_sort est d'un seul tenant : il quitte le sol à 720 ms, touche l'eau à 1 280, s'élance à 2 880, en sort à 2 960 et se pose à 3 520
    bowser: {
        dossier: '/assets/bowser', case: [116, 144], sol: 96, ligne: 21, large: 31, force: 30, coup: 400, saute: 85, nage: 58,
        moments: { quitte: 720, touche: 1280, sort: 2960, pose: 3520 },
        morceaux: (qui, d) => [['nage_entre_et_sort', 0, serieDe(qui, 'nage_entre_et_sort', d).duree + 260]],
    },
    // la nage de Mario s'appelle « court » (D-0208) ; il entre et sort par son saut, dont les 440 ms en l'air commencent à 240
    mario: {
        dossier: '/assets/mario', case: [92, 104], sol: 68, ligne: 13, large: 13, force: 17, coup: 420, saute: 95, nage: 55,
        moments: { quitte: 240, touche: 680, sort: 2360, pose: 2800 },
        morceaux: () => [['saute', 0, 680], ['court', 0, 1680], ['saute', 240, 440 + 700]],
    },
};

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

// Le chemin qu'il a fait depuis le début, en px : à l'arrêt au sol, il avance en l'air et dans l'eau.
function chemin({ moments: { quitte, touche, sort, pose }, saute, nage }, t) {
    const pendant = (a, b) => Math.max(0, Math.min(t, b) - a) / 1000;
    return saute * (pendant(quitte, touche) + pendant(sort, pose)) + nage * pendant(touche, sort);
}

// Une case : la caméra suit le nageur, comme dans le jeu, et le monde passe dessous. Il quitte l'herbe près du bord et y retombe de même (BORD).
function preparerPassage(nageur, qui, d, graine) {
    const { moments: { quitte, touche, sort, pose } } = nageur;
    const [dx, dy] = sens(d);
    const [entre, quitteLEau] = [quitte + BORD * (touche - quitte), pose - BORD * (pose - sort)].map((t) => chemin(nageur, t));
    // le lac, réglé pour que sa traversée dans cette direction fasse juste ce chemin
    const [avant, apres] = [Math.atan2(-dy, -dx), Math.atan2(dy, dx)];
    const essai = creerLac({ rayon: 60, graine });
    const rayon = (60 * (quitteLEau - entre)) / (essai.rayonDe(avant) + essai.rayonDe(apres));
    const lac = creerLac({ rayon, graine });
    const milieu = entre + lac.rayonDe(avant); // le milieu du lac, sur son chemin
    return { nageur, qui, d, dx, dy, lac, milieu, morceaux: nageur.morceaux(qui, d) };
}

function dessinerPassage(ctx, { nageur, qui, d, dx, dy, lac, milieu, morceaux }, sol, t) {
    const { moments: { touche, sort }, coup, force, ligne, large, sol: auSol } = nageur;
    const fait = chemin(nageur, t);
    // un point du monde, à `s` px sur son chemin, est à l'écran en :
    const [cx, cy] = [nageur.case[0] / 2, auSol];
    const ecran = (s) => [cx + Math.round(dx * (s - fait)), cy + Math.round(dy * (s - fait))];
    const cote = sol.width;
    const [ox, oy] = [-dx * fait, -dy * fait].map((v) => ((Math.round(v) % cote) - cote) % cote);
    for (const i of [0, 1]) for (const j of [0, 1]) ctx.drawImage(sol, ox + i * cote, oy + j * cote);
    const eau = lacA(lac, t);
    const [lx, ly] = ecran(milieu);
    poser(ctx, eau, lx + eau.x, ly + eau.y);

    // les ronds restent où ils sont nés, un par coup de bras, et deux à l'entrée ; ils ne se dessinent que sur l'eau
    const surface = (y) => y - ligne + Math.round(0.13 * large); // la hauteur de l'eau à son corps, le milieu des ronds
    const ronds = [{ ne: touche, taille: large + 5 }, { ne: touche + 130, taille: large }, { ne: sort + 60, taille: large }];
    for (let ne = touche + coup; ne < sort; ne += coup) ronds.push({ ne, taille: large - 2 });
    for (const { ne, taille } of ronds) {
        const [x, y] = ecran(chemin(nageur, ne));
        for (const [px, py, teinte] of anneauA({ age: t - ne, taille, graine: ne })) if (lac.dansLEau(x + px - lx, surface(y) + py - ly)) point(ctx, x + px, surface(y) + py, 1, teinte);
    }

    // l'éclaboussure : ce qui est derrière lui d'abord, puis lui, puis ce qui est devant
    const gerbes = [{ ne: touche - 40, s: chemin(nageur, touche), force }, { ne: sort - 20, s: chemin(nageur, sort), force: force * 0.8 }].map(({ ne, s, force: f }) => {
        const [x, y] = ecran(s);
        return gerbeA({ age: t - ne, force: f, graine: ne }).map(([px, py, cote, teinte, derriere]) => ({ x: x + px, y: surface(y) + py, cote, teinte, derriere }));
    }).flat();
    const gouttes = (derriere) => gerbes.filter((g) => g.derriere === derriere).forEach((g) => point(ctx, g.x, g.y, g.cote, g.teinte));
    gouttes(true);
    let [reste, k] = [t, 0];
    while (k < morceaux.length - 1 && reste >= morceaux[k][2]) reste -= morceaux[k++][2];
    const vue = vueDe(qui, morceaux[k][0], d, morceaux[k][1] + reste);
    poser(ctx, t >= touche && t < sort ? plonger(vue, { x: vue.x, y: vue.y, ligne, large, temps: t }) : vue, cx + vue.x, cy + vue.y);
    gouttes(false);
}

// Une scène : { largeur, hauteur, images, pas, dessiner(ctx, t) }, en px du monde, sans l'agrandissement.
export async function preparer(nom) {
    const herbe = await image('/assets/ground.jpeg');
    const sol = toile(herbe.width * SOL, herbe.height * SOL);
    sol.getContext('2d').drawImage(herbe, 0, 0, sol.width, sol.height);

    if (nom === 'surface') {
        const pas = 80;
        return { largeur: 3 * TUILE, hauteur: 2 * TUILE, images: BOUCLE / pas, pas, dessiner: (ctx, t) => {
            const pixels = Uint8ClampedArray.from(motifA(t).flatMap((teinte) => [...TEINTES[teinte], 255]));
            for (const i of [0, 1, 2]) for (const j of [0, 1]) poser(ctx, { largeur: TUILE, hauteur: TUILE, pixels }, i * TUILE, j * TUILE);
        } };
    }
    if (nom === 'lac') {
        const pas = 80;
        const [largeur, hauteur] = [380, 270];
        const lac = creerLac({ rayon: 138, graine: 4 });
        return { largeur, hauteur, images: BOUCLE / pas, pas, dessiner: (ctx, t) => {
            ctx.drawImage(sol, -150, -300);
            const eau = lacA(lac, t);
            poser(ctx, eau, largeur / 2 + eau.x, hauteur / 2 + eau.y);
        } };
    }
    const nageur = NAGEURS[nom];
    const qui = await chargerPersonnage(nageur.dossier);
    const [large, haute] = nageur.case;
    const passages = Object.keys(ROSE).map((d) => ({ d, passage: preparerPassage(nageur, qui, d, 4) }));
    const duree = Math.max(...passages.map(({ passage }) => passage.morceaux.reduce((s, m) => s + m[2], 0)));
    const pas = 60;
    return { largeur: 3 * large + 2 * ECART, hauteur: 3 * haute + 2 * ECART, images: Math.ceil(duree / pas), pas, dessiner: (ctx, t) => {
        for (const { d, passage } of passages) {
            const [c, l] = ROSE[d];
            const vue = toile(large, haute);
            dessinerPassage(vue.getContext('2d'), passage, sol, t);
            ctx.drawImage(vue, c * (large + ECART), l * (haute + ECART));
        }
    } };
}
