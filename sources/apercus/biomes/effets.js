// Ce qu'un même geste pourrait faire, dans chaque biome (T-0135) : quatre règles par aperçu, la première étant celle d'aujourd'hui, jouées par regles.js, les mêmes gens au même endroit. Rien n'est joué d'avance : on ne change que les réglages d'une règle.
import { bruit } from './dessin.js';
import * as decors from './decors.js';
import { TOUR_COMPLET, creerMer, eauDe, enImage } from './eaux.js';
import { REGLES, dessinerMoment, jouer } from './regles.js';
import { CASE, VASE, chargerLieux, courbe, dessinerBowser, etaler, gelerDans, genreDuSol, ombreBleue, ombreChaude, ombrer, ronds } from './scenes.js';
import { creerSol } from './sols.js';
import { MOUSSE_MAUVE, enQuatre } from './variantes.js';
import { creerRiviere } from '../eau/eau.js';

const [L, H] = CASE;
const DUREE = 11200; // ms
const PAS = 80;
const [GAUCHE, DROITE] = [-34, L + 40];
const MILIEU = [250, 200];
const avec = (genre, plus) => ({ ...REGLES, [genre]: { ...REGLES[genre], ...plus } });
// Deux ou trois Mario derrière Bowser, chacun un peu à côté.
const suivis = (departs, ecarts = [[0, -20], [-14, 20], [-34, 0]]) => departs.map((ou, k) => ({ qui: 'mario', suit: 0, ecart: ecarts[k], chemin: [ou] }));

// Quatre cases jouées : chacune, { sol, teinte : de l'ombre, elements, acteurs, solEn, aPlat, regles, pousseEn, voir, peindre }.
function quatreJouees(qui, cases, duree = DUREE) {
    const faites = cases.map(({ sol, teinte, elements = [], solEn, acteurs, regles, pousseEn, aPlat, voir, peindre }) => {
        const ombre = etaler(sol, 0, 0, L, H);
        ombrer(ombre, elements, teinte);
        return { elements, sols: [sol, ombre], aPlat, options: { voir, regles, peindre }, images: jouer({ elements, solEn, acteurs, duree, pas: PAS, regles, pousseEn }) };
    });
    return {
        ...enQuatre(faites.map(({ elements, sols, aPlat, options, images }) => (ctx, t) => {
            const { peindre } = options;
            dessinerMoment(ctx, images[Math.round(t / PAS)], elements, qui, sols, (c) => aPlat?.(c, t), { ...options, peindre: peindre && ((c, lui, g) => peindre(c, lui, g, t)) });
        }), duree),
        jeu: faites.map(({ elements, images }) => ({ elements, images })),
    };
}

// --- la vase : ce qu'elle fait à qui y marche ---
function vase(qui) {
    const sol = etaler(creerSol('marais', { graine: 5 }), ...VASE, L, H);
    const solEn = genreDuSol(sol, 'vase', ['vase', 'seche']);
    const acteurs = [{ qui: 'bowser', chemin: [[100, 160], [DROITE + 60, 160]] }, ...suivis([[40, 134], [16, 192], [-10, 160]])];
    return quatreJouees(qui, [{}, { enlise: true, allure: 1 }, { colle: 2500 }, { pour: 'mario' }].map((plus) => ({ sol, solEn, acteurs, regles: avec('vase', plus) })));
}

// --- les vagues ---
const COTE = { milieu: [300, 135], normale: [0.9, 0.44] };
function vague(qui) {
    const sol = etaler(creerSol('plage', { graine: 8 }), 60, 300, L, H);
    const [large, moyen] = [bruit(51, 230), bruit(52, 80)];
    const [[mx, my], [c, s]] = [COTE.milieu, COTE.normale];
    const long = (x, y) => -(x - mx) * s + (y - my) * c;
    const dAu = (x, y) => (x - mx) * c + (y - my) * s + 14 * large(long(x, y) + 400, 9) + 7 * moyen(long(x, y) + 400, 3);
    const mer = creerMer({ largeur: L, hauteur: H, d: dAu, long, graine: 4 });
    const dedans = (x, y) => x >= 0 && y >= 0 && x < L - 1 && y < H - 1;
    const eauEn = (x, y, t) => (dedans(x, y) ? mer.eauEn(x, y, t) : 0);
    const monte = (g, t) => eauEn(g.x, g.y, t + 120) > eauEn(g.x, g.y, t - 40);
    const vers = (force) => [c * force, s * force];
    const chemin = [[332, 40], [246, 236], [332, 40], [246, 236], [332, 40]];
    const acteurs = [{ qui: 'bowser', chemin }, ...suivis([[322, -6], [298, 14]], [[22, 4], [2, -28]])];
    const peindre = (ctx, lui, g, t) => { dessinerBowser(ctx, lui, { ou: () => [g.x, g.y], cap: () => g.cap }, t, { petit: g.qui === 'mario', enfonce: (x, y) => eauEn(x, y, t), mouille: dedans }); return true; };
    const pousses = [
        undefined,
        (g, t) => (eauEn(g.x, g.y, t) > 0 && monte(g, t) ? vers(-150) : [0, 0]),
        (g, t) => (eauEn(g.x, g.y, t) > 0 && !monte(g, t) ? vers(82) : [0, 0]),
        (g, t) => { // les Mario, trop légers, partent au large, et y disparaissent
            if (g.qui !== 'mario') return [0, 0];
            if (eauEn(g.x, g.y, t) > 5) g.emporte = true;
            if (!g.emporte) return [0, 0];
            if (dAu(g.x, g.y) > 118) g.mort = t;
            return vers(118);
        },
    ];
    return quatreJouees(qui, pousses.map((pousseEn) => ({ sol, acteurs, pousseEn, peindre, aPlat: (ctx, t) => ctx.drawImage(enImage(mer.dessiner(t)), 0, 0) })), 2 * TOUR_COMPLET);
}

// --- le cactus ---
function cactus(qui) {
    const sol = etaler(creerSol('desert', { graine: 13 }), 90, 160, L, H);
    const vue = decors.cactus(1, 112);
    const cueillie = decors.recolorer(vue, (t) => ({ '#6a1238': '#123c1c', '#d63a78': '#2a7a34', '#ff70a4': '#48a545', '#ffc0d4': '#8fd05a', '#ffd84a': '#48a545' })[t] ?? t);
    const elements = [{ genre: 'cactus', vue, cueillie, x: MILIEU[0], y: MILIEU[1], rayon: 15 }];
    const acteurs = [{ qui: 'bowser', chemin: [[70, 204], [DROITE + 60, 196]] }, ...suivis([[2, 178], [-22, 226], [-48, 202]])];
    return quatreJouees(qui, [{}, { pique: false }, { pique: 'tous' }, { pique: false, fleur: true }].map((plus) => ({ sol, teinte: ombreChaude, elements, acteurs, regles: avec('cactus', plus) })));
}

// --- la glace ---
function glace(qui) {
    const lac = gelerDans(L, H, ronds([[190, 130, 120], [300, 170, 130]], 67, { plat: 0.62, bosses: 10 }), 64);
    const sol = etaler(creerSol('neige', { graine: 3 }), 40, 60, L, H);
    const chemin = [[70, 96], { vers: 'd', ms: 1900 }, { vers: 'b', ms: 1500 }, { vers: 'd', ms: 9000 }];
    const acteurs = [{ qui: 'bowser', chemin }, ...suivis([[-8, 90], [-30, 120], [-56, 100]])];
    return quatreJouees(qui, [{}, { prise: undefined, tout_droit: true }, { prise: undefined, allure: 1.8 }, { pour: 'mario' }].map((plus) => ({ sol, acteurs, regles: avec('glace', plus), solEn: (x, y) => (lac.dedans(x, y) ? 'glace' : null), aPlat: (ctx) => ctx.drawImage(lac.glace, 0, 0) })));
}

// --- la lave ---
function lave(qui) {
    const eau = creerRiviere({ largeur: L, hauteur: H, cours: courbe([[270, -160], [262, -40], [232, 60], [262, 160], [240, 260], [250, 420]]), demi: 48, graine: 9 });
    const sol = etaler(creerSol('volcan', { graine: 6 }), 330, 180, L, H);
    const traverse = [[70, 160], [DROITE + 60, 160]];
    const longe = [[70, 160], { vers: 'd', ms: 3000 }, { vers: 'bd', ms: 1500 }, { vers: 'hd', ms: 3400 }, { vers: 'g', ms: 9000 }];
    const mario = suivis([[6, 134], [-22, 192], [-48, 160]]);
    return quatreJouees(qui, [[{}, traverse], [{ mur: true }, longe], [{ bond: true }, traverse], [{ brulure: 'mario', allure: 1 }, traverse]].map(([plus, chemin]) => ({
        sol, acteurs: [{ qui: 'bowser', chemin }, ...mario], regles: avec('lave', plus), solEn: (x, y) => (eau.dansLeCreux(x, y) ? 'lave' : null), aPlat: (ctx, t) => ctx.drawImage(enImage(eauDe(eau, t, 'lave')), 0, 0),
    })));
}

// --- les arbres ---
const solDeForet = () => etaler(creerSol('foret', { graine: 4 }), 100, 40, L, H);
const grand = (x, y, plus = {}) => ({ genre: 'arbre', vue: decors.grandArbre(1, 168), x, y, rayon: 30, ...plus });
// se cacher derrière : Bowser s'y arrête, puis repart
function cachette(qui) {
    const sol = solDeForet();
    const elements = [grand(270, 222)];
    const acteurs = [{ qui: 'bowser', chemin: [[60, 172], [270, 166], { attend: 3600 }, [DROITE + 60, 166]] }, ...suivis([[-20, 150], [-44, 196]])];
    return quatreJouees(qui, [['cache'], ['transparent'], ['silhouette'], ['cache', { cachette: true }]].map(([voir, plus]) => ({ sol, elements, acteurs, voir, regles: avec('arbre', plus) })));
}
function boule(qui) {
    const sol = solDeForet();
    const vue = decors.grandArbre(1, 168);
    const elements = [grand(...MILIEU, { souche: decors.souche(vue) })];
    const acteurs = [{ qui: 'bowser', forme: 'boule', depart: 700, chemin: [[GAUCHE, 201], [DROITE, 201], [DROITE, 214], [GAUCHE, 214]] }];
    const parLaDroite = [{ qui: 'bowser', forme: 'boule', depart: 700, chemin: [[GAUCHE, 196], [DROITE, 196], [GAUCHE, 176]] }];
    return quatreJouees(qui, [{}, { boule: 'rebond' }, { boule: 'secoue' }, { boule: 'couche' }].map((plus) => ({ sol, elements, acteurs: plus.boule === 'rebond' ? parLaDroite : acteurs, regles: avec('arbre', plus) })), 6400);
}
function feu(qui) {
    const sol = solDeForet();
    const brulee = decors.arbreMort(5, 100, decors.BRULE);
    const petits = [[238, 206, 1], [336, 188, 5], [428, 212, 3]].map(([x, y, g]) => ({ genre: 'arbre', vue: decors.grandArbre(g, 124), brulee, x, y, rayon: 26 }));
    const acteurs = [{ qui: 'bowser', chemin: [[GAUCHE, 208], [112, 208], { souffle: 'd' }, [DROITE, 208]] }];
    return quatreJouees(qui, [{}, { feu: 'tronc' }, { feu: 'gagne' }, { brule: false }].map((plus) => ({ sol, elements: petits, acteurs, regles: avec('arbre', plus) })), 12800);
}

// --- les biomes de plus : ce que chacun fait à qui le touche ---
const suivants = suivis([[-8, 176], [-30, 226], [-56, 200]]);
const gestes = [
    [{ qui: 'bowser', chemin: [[GAUCHE, 194], [DROITE, 200]] }],
    [{ qui: 'bowser', forme: 'boule', depart: 900, chemin: [[GAUCHE, 192], [DROITE, 196], [DROITE, 214], [GAUCHE, 214]] }],
    [{ qui: 'bowser', chemin: [[GAUCHE, 204], [136, 204], { souffle: 'd' }, [DROITE, 204]] }],
    [{ qui: 'bowser', chemin: [[60, 196], [DROITE + 60, 196]] }, ...suivants],
];
function rebond(qui) {
    const sol = etaler(creerSol('foret', { graine: 4, teintes: MOUSSE_MAUVE, tons: ['#c49ad0', '#e2c0e4'], feuilles: 200 }), 300, 200, L, H);
    const vue = decors.champignon(1, 128);
    const elements = [{ genre: 'champignon', vue, ecrasees: [0.4, 1].map((e) => decors.champignon(1, 128, undefined, e)), x: MILIEU[0], y: MILIEU[1], rayon: 24 }];
    const regles = { ...REGLES, champignon: { bloque: true, rebond: true, brule: true } };
    return quatreJouees(qui, gestes.map((acteurs) => ({ sol, elements, acteurs, regles })));
}
function pierres(qui) {
    const sols = [etaler(creerSol('dalles', { graine: 2 }), 40, 20, L, H), etaler(creerSol('marais', { graine: 9, teintes: { encre: '#38405e', vase: '#5c5668', seche: '#665f70', sombre: '#4c5676', moyen: '#556080', clair: '#606c8c' } }), 260, 420, L, H)];
    const vues = [decors.colonne(132), decors.tombe(1, 80)];
    const regles = { ...REGLES, pierre: { bloque: true, casse: true } };
    return quatreJouees(qui, [[0, 3], [0, 1], [1, 3], [1, 1]].map(([n, geste]) => ({ sol: sols[n], teinte: ombreBleue, elements: [{ genre: 'pierre', vue: vues[n], x: MILIEU[0], y: MILIEU[1], rayon: n ? 22 : 24 }], acteurs: gestes[geste], regles })));
}

const SCENES = { vase, vague, cactus, glace, lave, cachette, boule, feu, rebond, pierres };
export const NOMS_DES_SCENES = Object.keys(SCENES);
export const preparer = async (nom) => SCENES[nom](await chargerLieux());
