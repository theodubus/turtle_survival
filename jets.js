// Joue la lance d'eau de Mario par son nom (ADR-0014). Comme une flamme, un
// jet n'est pas une suite d'images : ses pixels se calculent à chaque instant.
// L'eau file de la bouche, un trait qui s'évase, bosselé par des boules, et
// finit en étoile ; puis la queue du jet quitte la bouche à son tour.
//   const mario = await chargerPersonnage('assets/mario');
//   const { debut, duree } = JETS.lance;
//   const eau = { serie: 'bd', temps: temps - debut, duree, x, y, graine: 7 };
//   dessinerAnimation(ctx, mario, 'crache_lance', { serie: 'bd', temps, x, y });
//   dessinerJet(ctx, 'lance', eau);
// serie est la direction où il regarde. (x, y) est le point au sol de Mario,
// celui d'animations.js. Quand `boucheDe` dit `derriere`, il cache sa bouche :
// le jet se dessine avant lui.
import { hasard } from './flammes.js';

const AXES = { d: 0, bd: 45, b: 90, bg: 135, g: 180, hg: 225, h: 270, hd: 315 }; // degrés, l'axe y vers le bas
const BOUCHES = { d: [12, -19], bd: [8, -18], b: [0, -16], bg: [-8, -18], g: [-12, -19], hg: [-10, -21], h: [0, -26], hd: [10, -21] }; // px depuis le point au sol
const DERRIERE = ['h', 'hd', 'hg'];
const [BLANC, PALE, CYAN, BLEU] = [[255, 255, 255], [180, 255, 255], [98, 246, 255], [82, 197, 255]]; // l'eau de la planche

// Le réglage de chaque jet, par son nom. En ms : `debut`, l'instant de
// l'animation `crache_lance` où l'eau sort, et `duree`, le temps que le ventre
// de Mario met à s'y vider ; `scintille`, le temps que l'étoile garde sa forme.
// En px : `portee`, de la bouche au bout ; `large`, la moitié de la largeur du
// jet, à la bouche et au bout ; `etoile`, le rayon du bout ; `bord`, ce que
// l'eau prend autour de son axe. `vitesse`, en px par seconde ; `cadence`, en
// boules par seconde.
export const JETS = {
    lance: { debut: 720, duree: 2080, scintille: 80, portee: 98, large: [1.5, 7.5], etoile: 17, bord: 31, vitesse: 280, cadence: 22 },
};

const borner = (v) => Math.min(1, Math.max(0, v));
const distance = (x, y) => Math.sqrt(x * x + y * y);

// D'où sort l'eau : (x, y), compté depuis le point au sol de Mario, et si elle
// passe derrière lui.
export function boucheDe(serie) {
    if (!BOUCHES[serie]) throw new Error(`un jet n'a pas de série ${serie} : ${Object.keys(BOUCHES).join(', ')}`);
    const [x, y] = BOUCHES[serie];
    return { x, y, derriere: DERRIERE.includes(serie) };
}

// Ce qui se tire au hasard d'un jet à un instant : ses boules en vol, `vole` px
// après la bouche, l'étoile de son bout, qui change toutes les `scintille` ms,
// et quatre gouttes autour.
function eauEnVol(jet, { temps, duree, loin, graine, tirage }) {
    const quatre = (g, n) => [0, 1, 2, 3].map((k) => tirage(g, n, k));
    const pas = 1000 / jet.cadence;
    const boules = [];
    for (let n = Math.max(0, Math.floor(temps / pas - (loin / jet.vitesse) * jet.cadence) + 1); n <= Math.floor(Math.min(temps, duree - 1) / pas); n++) {
        const [cote, taille] = quatre(graine, n);
        const vole = ((temps - n * pas) * jet.vitesse) / 1000;
        const large = largeA(jet, vole);
        boules.push({ vole, ecart: (cote - 0.5) * large, rayon: large * (0.85 + 0.45 * taille) });
    }
    const forme = Math.floor(temps / jet.scintille);
    const gouttes = [0, 1, 2, 3].map((k) => {
        const [loinDuBout, ecart] = quatre(graine + 2000 + forme, k);
        return { s: 24 * (loinDuBout - 0.4), p: 46 * (ecart - 0.5), couleur: k % 2 ? CYAN : BLEU };
    });
    return { boules, etoile: quatre(graine + 1000, forme), gouttes };
}

// La moitié de la largeur du jet à s px de la bouche.
function largeA({ large: [mince, epais], portee }, s) {
    return mince + (epais - mince) * borner(s / portee) ** 0.8;
}

// Les pixels d'un jet à un instant, en ms depuis que l'eau sort : { x, y,
// largeur, hauteur, pixels }, le coin de l'image compté depuis le point au sol,
// et ses couleurs, quatre octets par pixel. fini : plus rien ne vole. L'eau
// sort duree ms. portee, en px de la bouche, l'arrête où il rencontre quelque
// chose ; angle, en degrés, l'axe y vers le bas, le tourne un peu à côté de sa
// direction. graine change le hasard d'un jet à l'autre.
export function jetA(nom, { serie, temps, duree = Infinity, portee, angle, graine = 0, tirage = (g, n, k) => hasard(g, 4 * n + k) }) {
    const jet = JETS[nom];
    if (!jet) throw new Error(`pas de jet ${nom} : ${Object.keys(JETS).join(', ')}`);
    const bouche = boucheDe(serie);
    const loin = portee ?? jet.portee;
    const queue = Math.max(0, ((temps - duree) * jet.vitesse) / 1000);
    const fini = queue >= loin;
    if (temps < 0 || fini) return { x: 0, y: 0, largeur: 0, hauteur: 0, pixels: new Uint8ClampedArray(0), fini };

    const axe = (angle ?? AXES[serie]) * (Math.PI / 180);
    const [cos, sin] = [Math.cos(axe), Math.sin(axe)];
    const cote = cos < -0.01 ? -1 : 1; // p, en travers du jet, va vers le bas de l'image
    const file = (temps * jet.vitesse) / 1000;
    const pointe = Math.min(loin, file);
    const { boules, etoile, gouttes } = eauEnVol(jet, { temps, duree, loin, graine, tirage });
    const rayon = jet.etoile * Math.min(1, pointe / jet.portee + 0.25) * Math.min(1, (loin - queue) / 40);

    const [gauche, haut] = [bouche.x + Math.min(0, cos * loin), bouche.y + Math.min(0, sin * loin)].map((v) => Math.floor(v - jet.bord));
    const [droite, bas] = [bouche.x + Math.max(0, cos * loin), bouche.y + Math.max(0, sin * loin)].map((v) => Math.ceil(v + jet.bord));
    const [largeur, hauteur] = [droite - gauche + 1, bas - haut + 1];
    const pixels = new Uint8ClampedArray(largeur * hauteur * 4);
    const travers = jet.large[1] * 1.8; // px : une boule, au plus large, et son écart
    for (let o = 0; o < largeur * hauteur; o++) {
        const [dx, dy] = [(o % largeur) + gauche - bouche.x, Math.floor(o / largeur) + haut - bouche.y];
        const s = dx * cos + dy * sin;
        const p = cote * (dy * cos - dx * sin);
        const duBout = distance(s - pointe, p);
        if (duBout > jet.bord && (Math.abs(p) > travers || s < queue - travers || s > pointe)) continue; // l'eau ne peut pas y être
        // dedans : de combien de px l'eau dépasse ce pixel, au plus près d'un bord
        const onde = 1 + 0.16 * Math.sin((s - file) / 5.5 + graine);
        let dedans = Math.min(largeA(jet, s) * onde - distance(Math.min(s - queue, 0), p), pointe - s);
        for (const b of boules) dedans = Math.max(dedans, b.rayon - distance(s - b.vole, p - b.ecart));
        if (duBout < rayon * 1.3) { // plus loin, aucune de ses pointes n'arrive
            const tour = Math.atan2(p, s - pointe);
            const pointes = 0.13 * Math.cos(11 * tour + 6.3 * etoile[0]) + 0.09 * Math.cos(4 * tour + 6.3 * etoile[1]);
            dedans = Math.max(dedans, rayon * (0.85 + 0.2 * etoile[2] + pointes) - duBout);
        }
        let couleur = null;
        if (dedans > 0) {
            const ecume = borner((s / loin - 0.2) / 0.5); // près de la bouche, ni blanc ni pâle ; plus loin, l'écume vient au bord
            couleur = dedans > 2 + 3.6 * ecume ? BLEU : dedans > 3 * ecume ? CYAN : dedans > 1.7 * ecume ? PALE : BLANC;
        }
        for (const g of gouttes) if (distance(s - pointe - g.s, p - g.p) < 1.1) couleur = g.couleur;
        if (couleur) pixels.set([...couleur, 255], o * 4);
    }
    return { x: gauche, y: haut, largeur, hauteur, pixels, fini };
}

let calque = null; // le canvas où un jet se pose avant de se dessiner, agrandi, sur celui du jeu

// Dessine un jet, le point au sol de Mario en (x, y), agrandi d'echelle, avec ce
// que prend jetA ; rend vrai quand il est fini.
export function dessinerJet(ctx, nom, { x, y, echelle = 1, ...quand }) {
    const jet = jetA(nom, quand);
    if (!jet.largeur) return jet.fini;
    calque ??= document.createElement('canvas');
    [calque.width, calque.height] = [jet.largeur, jet.hauteur];
    const pinceau = calque.getContext('2d');
    const image = pinceau.createImageData(jet.largeur, jet.hauteur);
    image.data.set(jet.pixels);
    pinceau.putImageData(image, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(calque, x + jet.x * echelle, y + jet.y * echelle, jet.largeur * echelle, jet.hauteur * echelle);
    ctx.restore();
    return jet.fini;
}
