// Ce que chaque élément d'un biome fait à qui le touche (C-0033) : quelques règles, les mêmes partout, et de quoi les voir marcher. Rien n'est joué d'avance : chacun a un chemin, avance, et ce sont les règles qui le contournent, le freinent, le font glisser ou le blessent.
// Le corps de chacun est un rond au sol, aplati comme la vue ; un élément qui bloque aussi.
import { dessinerAnimation } from '../../../animations.js';
import { dessinerSouffles, gueuleDe, hasard, momentDuSouffle } from '../../../flammes.js';
import { ROULE, VERS } from '../eau/scenes.js';
import { TOUR, bruit, enMemoire, pastille, pinceauDe, poserTampon, reste, rvb, toile } from './dessin.js';

// bloque : on le contourne ; casse : la boule à pics le brise ; brule : le feu le consume ; pique : qui le touche s'y pique, Bowser y perd un point, puis un autre à chaque seconde, comme au contact d'un ennemi, et un Mario y disparaît ; recul, piqué, Bowser recule : { force, px par seconde ; duree, ms ; saut, px }.
// allure : la part de sa vitesse qu'on y garde ; enfonce : de combien on y entre, px ; prise : le temps d'y changer de vitesse, s, et enBoule, celui de la boule.
// renvoie : la boule à pics y rebondit, { part : de sa vitesse, ce qu'elle en garde ; ricoche : comme une bille, de biais si elle l'a touché de biais, sinon tout droit en arrière du tronc ; duree, ms ; relance : le temps de reprendre son élan, ms }.
// tuyau : Bowser y entre, et ressort par l'autre ; puis les deux disparaissent dans le sol, `rentre` ms : vingt secondes dans le jeu, bien moins ici.
// Ce que l'humain a choisi y est : la vase 1, le cactus 3 et sa piqûre 2, la glace C, le feu 1, le tuyau 2 (D-0229, D-0230, D-0231).
export const REGLES = {
    rocher: { bloque: true },
    arbre: { bloque: true, brule: true, renvoie: { part: 0.6, duree: 320, relance: 300 } },
    cactus: { bloque: true, casse: true, brule: true, pique: true, recul: { force: 105, duree: 220, saut: 5 } },
    tombe: { bloque: true, casse: true },
    joncs: { brule: true },
    fougere: {},
    tuyau: { bloque: true, tuyau: true, rentre: 3600 },
    vase: { allure: 0.5, enfonce: 13 },
    glace: { prise: 2.4, enBoule: 0.8 },
    sables: { allure: 0.75, enlise: true },
};
// Les variantes (effets.js) en changent un ou plusieurs réglages, par `regles`. Un arbre : cachette, les Mario perdent Bowser de vue derrière lui.
// Un fourré de fougères : freine, la part de leur vitesse que les Mario y gardent ; spores, le temps qu'il met à en refaire, ms, une fois que Bowser y est entré et les a soulevées ; piranha, le temps que Bowser y reste caché avant qu'elle le morde, ms.
// Des sables mouvants : enlise, on s'y enfonce peu à peu ; tourbillon, ils tirent vers leur milieu, qui avale.
export const VITESSES = { bowser: 75, boule: 210, mario: 64, toad: 60 }; // px par seconde : Bowser, la boule et Toad, que l'on mange, comme dans le jeu, sur un ordinateur ; Mario comme dans les aperçus de l'eau
const CORPS = { bowser: 17, boule: 22, mario: 10, toad: 9, etoile: 9, fantome: 9 }; // px
export const VIE = { max: 10, debut: 7, repas: 3 }; // ses points de vie, comme dans le jeu ; celle d'un aperçu commence entamée
export const PLAT = 0.6;
export const COMBUSTION = 1600; // ms : le temps que met un élément à brûler
const SECOUSSE = 700;   // ms
const SONNE = 620;      // ms : le temps qu'il reste sonné, une fois au sol
export const ECLATS = 720;      // ms : celui que ses morceaux mettent à retomber
const REPIT = 1000;             // ms : entre deux points perdus, comme dans le jeu
const PAS = 10;                 // ms
const FEU = { nom: 'bowser_feu', duree: 900 };
const FERME = 560;              // ms : sa gueule se referme
const CAPS = ['d', 'bd', 'b', 'bg', 'g', 'hg', 'h', 'hd'];
const capDe = (x, y) => CAPS[reste(Math.round((Math.atan2(y, x) / TOUR) * 8), 8)];

// Un pas de `ms` pour l'un d'eux, poussé vers (vx, vy), px par seconde, sur ce sol, parmi ces éléments ; touche(element) : ce qu'il touche. C'est tout ce que le jeu aurait à calculer.
export function pousser(g, [vx, vy], sol, elements, ms, touche = () => {}, regles = REGLES) {
    const { allure = 1, prise: aPied, enBoule = aPied } = regles[sol] ?? {};
    const prise = g.forme === 'boule' ? enBoule : aPied;
    const part = prise ? ms / 1000 / prise : 1;
    g.vx += (vx * allure - g.vx) * part;
    g.vy += (vy * allure - g.vy) * part;
    g.x += (g.vx * ms) / 1000;
    g.y += (g.vy * ms) / 1000;
    for (const e of elements) {
        if (!e.regle.bloque || e.parti) continue;
        const rayon = e.rayon + CORPS[g.forme];
        const [dx, dy] = [g.x - e.x, (g.y - e.y) / PLAT];
        if (dx * dx + dy * dy >= rayon * rayon) continue;
        if (touche(e)) continue; // brisé : on passe
        // il glisse le long, du côté où il allait déjà
        const ou = Math.atan2(dy, dx);
        if (g.contre !== e) { g.contre = e; g.sens = -Math.sin(ou) * vx + Math.cos(ou) * vy >= 0 ? 1 : -1; }
        const a = ou + (g.sens * Math.hypot(g.vx, g.vy) * ms) / 1000 / rayon;
        [g.x, g.y] = [e.x + rayon * Math.cos(a), e.y + PLAT * rayon * Math.sin(a)];
    }
}

// Joue une petite scène : les éléments, { genre, vue, x, y, rayon } ; massifs : les fourrés, { x, y, rx, ry } ; solEn(x, y), le genre du sol, et solEn.loin(x, y), à combien de px de son bord on est ; et chacun, { qui, forme, depart, chemin }, chemin : des points où aller, [x, y], { vers: direction, ms }, { attend: ms }, { devient: forme } et { souffle: direction }, où il s'arrête cracher ; suit : le rang de celui qu'il poursuit, ecart, où il vise à côté de lui, et mord, s'il lui fait mal en le touchant ;
// dans : le rang de l'arbre où il se cache ; tapi : il attend dans les fougères que Bowser passe. regles : celles d'une variante. Rend une image tous les `pas` ms.
export function jouer({ elements = [], massifs = [], solEn = () => null, acteurs, duree, pas = 80, regles = REGLES }) {
    const choses = elements.map((e) => ({ ...e, regle: regles[e.genre] }));
    const fourres = massifs.map((m) => ({ ...m, cache: 0 }));
    const gens = acteurs.map((a) => ({ depart: a.dans === undefined && !a.tapi ? 0 : Infinity, etape: 1, vx: 0, vy: 0, cap: 'd', marche: 0, coup: -1e9, coups: [], repas: [], profond: 0, ...a, forme: a.forme ?? a.qui, x: a.chemin[0][0], y: a.chemin[0][1] }));
    const images = [];
    const monde = { gens, choses, fourres, solEn, regles };
    for (let t = 0; t < duree; t += PAS) {
        const depuis = (quand) => (quand === undefined ? undefined : t - quand);
        if (t % pas === 0) images.push({ t, choses: choses.map(({ feu, brise, vers, secoue, plie, rentre, regle }) => ({ feu: depuis(feu), brise: depuis(brise), secoue: depuis(secoue), plie: depuis(plie), rentre: depuis(rentre), revient: regle.rentre, vers })), fourres: fourres.map((m) => ({ ...m, spores: depuis(m.spores), mord: depuis(m.mord) })), gens: gens.map((g) => ({ ...g, vu: t >= g.depart, mort: depuis(g.mort), etourdi: depuis(g.etourdi), coups: g.coups.map(depuis), repas: g.repas.map(depuis) })) });
        choses.forEach((e, k) => {
            if (e.secoue === t - PAS) for (const g of gens) if (g.dans === k && g.depart === Infinity) { g.depart = t; g.tombe = { debut: t + RETARD, x: e.x + e.vers * 40, y: e.y + 12, vers: e.vers }; } // ce qui s'y cachait en tombe
            if (e.rentre !== undefined) { e.parti = t - e.rentre > SOUS_TERRE.descend && t - e.rentre < e.regle.rentre; if (t - e.rentre >= e.regle.rentre + SOUS_TERRE.remonte) e.rentre = undefined; }
            if (e.feu !== undefined && t - e.feu >= COMBUSTION) e.parti = true;
        });
        for (const m of fourres) vivreFourre(m, t, monde);
        for (const g of gens) {
            if (g.qui === 'bowser') g.cache = cachePar(g, monde);
            if (g.tapi && g.depart === Infinity && t % 1200 === 0) { const e = choses.filter((c) => c.genre === 'fougere').reduce((a, c) => (Math.hypot(c.x - g.x, c.y - g.y) < Math.hypot(a.x - g.x, a.y - g.y) ? c : a)); [e.secoue, e.vers] = [t, 1]; } // la touffe où il est remue
            if (g.tapi && g.depart === Infinity && gens.some((lui) => lui.qui === 'bowser' && Math.hypot(lui.x - g.x, (lui.y - g.y) / PLAT) < 66)) { g.depart = t; g.bond = t; } // il en sort d'un bond
        }
        for (const g of gens) if (t >= g.depart && g.mort === undefined) vivre(g, t, monde);
    }
    return images;
}
const blesser = (g, t) => { if (g.qui !== 'bowser' || g.forme === 'boule' || t - g.coup < REPIT) return false; g.coup = t; g.coups.push(t); return true; };
// Renvoyé, il ne se dirige plus : `duree` ms, de moins en moins vite ; haut : de combien il décolle, px.
const lancer = (g, t, [vx, vy], duree, haut = 0) => { g.sol = null; g.elan = { debut: t, duree, vx, vy, haut, versX: vx, versY: vy }; };
// Ce qui le cache aux Mario : un arbre devant lui, un tuyau, ou un fourré où une plante guette, tant qu'elle n'a pas mordu.
const dansLeFourre = (g, m) => ((g.x - m.x) / m.rx) ** 2 + ((g.y - m.y) / m.ry) ** 2 < 1;
const cachePar = (g, { choses, fourres, regles }) => Boolean(g.passe) || choses.some((e) => e.regle.cachette && !e.parti && Math.abs(g.x - e.x) < 44 && g.y < e.y + 2 && g.y > e.y - 92)
    || Boolean(regles.fougere.piranha) && fourres.some((m) => m.mord === undefined && dansLeFourre(g, m));
// Le temps d'un tuyau qui descend dans le sol, puis qui en ressort, ms.
const SOUS_TERRE = { tremble: 260, descend: 860, annonce: 700, remonte: 640 };
const SPORES = 2600;   // ms : un nuage de spores, et un Mario étourdi
const PIRANHA = { annonce: 700, monte: 240, reste: 1100 }; // ms : elle remue avant de mordre, se dresse, puis rentre
// Ce qu'un fourré fait de lui-même.
function vivreFourre(m, t, { gens, choses, regles: { fougere: { spores, piranha } } }) {
    const lui = gens.find((g) => g.qui === 'bowser' && t >= g.depart);
    const la = lui && !lui.passe && dansLeFourre(lui, m);
    if (spores) {
        if (m.spores !== undefined && t - m.spores >= spores) m.spores = undefined;
        if (la && m.spores === undefined) m.spores = t;
        if (m.spores !== undefined && t - m.spores < SPORES - 400) for (const g of gens) if (g.qui === 'mario' && g.etourdi === undefined && t >= g.depart && ((g.x - m.x) / (m.rx + 24)) ** 2 + ((g.y - m.y) / (m.ry + 22)) ** 2 < 1) g.etourdi = t;
    }
    if (piranha) {
        if (m.mord !== undefined && t - m.mord > PIRANHA.monte + PIRANHA.reste + 600) { m.mord = undefined; m.cache = 0; }
        m.cache = la && m.mord === undefined ? m.cache + PAS : 0;
        if (m.cache > piranha - PIRANHA.annonce) { const e = choses.filter((c) => c.genre === 'fougere').reduce((a, c) => (Math.hypot(c.x - lui.x - 44, c.y - lui.y) < Math.hypot(a.x - lui.x - 44, a.y - lui.y) ? c : a)); if (m.cache % 700 < 2 * PAS || e.secoue === undefined) [e.secoue, e.vers] = [t, 1]; }
        if (m.cache >= piranha) {
            Object.assign(m, { mord: t, plante: [lui.x + 46, lui.y + 3] });
            if (blesser(lui, t + PIRANHA.monte)) { lancer(lui, t + PIRANHA.monte, [-150, 0], 260, 8); lui.etape++; lui.arrete = true; }
        }
    }
}
// Un Mario qui suit Bowser : où il va. Il le perd de vue s'il se cache, et cherche là où il l'a vu pour la dernière fois.
function suivre(g, t, { gens }) {
    const lui = gens[g.suit];
    const loin = Math.hypot(lui.x - g.x, (lui.y - g.y) / PLAT);
    if (g.mord && loin < 27 && !lui.passe && blesser(lui, t)) g.mort = t; // comme dans le jeu : au contact, Bowser perd un point, et le Mario disparaît
    if (!lui.cache) g.perdu = undefined; else if (!g.perdu) g.perdu = [lui.x, lui.y];
    if (g.mord && !g.perdu && loin < 70) return [lui.x, lui.y];
    const [[x, y], large] = [g.perdu ?? [lui.x, lui.y], g.perdu ? 1.9 : 1];
    return [x + (g.ecart?.[0] ?? 0) * large, y + (g.ecart?.[1] ?? 0) * large];
}
// Ce qui tombe d'un arbre : attiré par le sol, il rebondit deux fois, de moins en moins haut. Sa hauteur, px, `ms` après s'être décroché, puis 0.
const RETARD = 160;  // ms : entre le choc et sa chute
const POIDS = 1000;  // px par seconde, à chaque seconde
const [HAUTEUR, ...SAUTS] = [92, 13, 4]; // px
const dureeDe = (h) => 2 * Math.sqrt((2 * h) / POIDS);
const AU_SOL = 1000 * (dureeDe(HAUTEUR) / 2 + SAUTS.reduce((s, h) => s + dureeDe(h), 0)); // ms : il ne bouge plus
const TOUCHE = 500 * dureeDe(HAUTEUR); // ms : il touche le sol
function hauteurDeChute(ms) {
    let s = ms / 1000;
    if (s <= 0) return HAUTEUR;
    if (s < dureeDe(HAUTEUR) / 2) return HAUTEUR - (POIDS * s * s) / 2;
    s -= dureeDe(HAUTEUR) / 2;
    for (const h of SAUTS) { const d = dureeDe(h); if (s < d) return 4 * h * (s / d) * (1 - s / d); s -= d; }
    return 0;
}
// Le passage d'un tuyau, ms : il saute sur le bord, y descend, n'est plus là, remonte dans l'autre, et en descend d'un saut.
export const TUYAU = { bord: 280, dedans: 600, sort: 1200, dehors: 1520, fini: 1800, haut: 40 };
function vivre(g, t, monde) {
    const { gens, choses, fourres, solEn, regles } = monde;
    if (g.passe) {
        const { debut, de, a, d } = g.passe;
        const ms = t - debut;
        const monte = (u) => TUYAU.haut * u + 16 * 4 * u * (1 - u) * 0.6; // un petit saut
        const u = ms < TUYAU.bord ? ms / TUYAU.bord : ms >= TUYAU.dehors ? 1 - (ms - TUYAU.dehors) / (TUYAU.fini - TUYAU.dehors) : 1;
        const ou = ms < TUYAU.dedans + 200 ? de : a;
        const vers = ms < TUYAU.bord ? d : a.sortie;
        [g.x, g.y] = [ou.x + (vers[0] - ou.x) * (1 - u), ou.y + (vers[1] - ou.y) * (1 - u)];
        g.haut = monte(Math.max(0, u));
        g.dansTuyau = ms < TUYAU.bord ? 0 : ms < TUYAU.dedans ? (ms - TUYAU.bord) / (TUYAU.dedans - TUYAU.bord) : ms < TUYAU.sort ? 1 : ms < TUYAU.dehors ? 1 - (ms - TUYAU.sort) / (TUYAU.dehors - TUYAU.sort) : 0;
        g.tuyau = [ou.x, ou.y];
        if (ms >= TUYAU.sort) g.cap = 'b';
        if (ms >= TUYAU.fini) { g.passe = g.tuyau = undefined; g.haut = 0; g.dansTuyau = 0; g.etape++; de.rentre = a.rentre = t; }
        return;
    }
    if (g.elan && t >= g.elan.debut) {
        const u = (t - g.elan.debut) / g.elan.duree;
        const part = 1.6 * (1 - u);
        g.haut = 4 * g.elan.haut * u * (1 - u);
        // la boule roule à l'envers quand elle recule ; Bowser, lui, ne marche pas
        if (g.forme === 'boule') g.marche += PAS * part * Math.sign(g.elan.vx * g.elan.versX + g.elan.vy * g.elan.versY || -1) * 0.5;
        if (u < 1) { g.x += (g.elan.vx * part * PAS) / 1000; g.y += (g.elan.vy * part * PAS) / 1000; return; }
        g.elan = undefined;
        g.haut = 0;
    }
    if (g.avale !== undefined) { // au fond du tourbillon : un instant sous le sable, puis il est recraché vers où il allait
        if (t - g.avale < ENGLOUTI) return;
        const but = g.chemin.slice(g.etape).find((b) => Array.isArray(b)) ?? [g.x + 100, g.y];
        const loin = Math.hypot(but[0] - g.x, but[1] - g.y);
        g.avale = undefined;
        g.profond = 0;
        lancer(g, t, [(250 * (but[0] - g.x)) / loin, (250 * (but[1] - g.y)) / loin], 620, 58);
        return;
    }
    if (g.tombe) { // d'un arbre : il touche le sol, reste un instant sonné, puis s'en va
        const ms = t - g.tombe.debut;
        const part = Math.min(1, Math.max(0, ms) / (g.flotte ? 1700 : AU_SOL));
        g.haut = g.flotte ? 8 + (HAUTEUR - 8) * (1 - part * part * (3 - 2 * part)) + 3 * Math.sin(ms / 260) : hauteurDeChute(ms); // un fantôme ne pèse rien : il descend
        [g.x, g.y] = [g.tombe.x + g.tombe.vers * 16 * part + (g.flotte ? 9 * Math.sin(ms / 420) : 0), g.tombe.y];
        g.marche += PAS;
        g.arrete = ms >= AU_SOL;
        if (ms >= AU_SOL + SONNE && g.chemin.length > 1) { g.tombe = undefined; g.haut = 0; }
        return;
    }
    if (g.etourdi !== undefined) { if (t - g.etourdi < SPORES) { g.arrete = true; g.marche += PAS; return; } g.etourdi = undefined; }
    if (g.qui === 'bowser') for (const eux of gens) if ((eux.dans !== undefined || (eux.tapi && t - eux.bond > 420)) && eux.qui !== 'mario' && t >= eux.depart && (!eux.tombe || t - eux.tombe.debut > 900) && eux.mort === undefined && Math.hypot(eux.x - g.x, (eux.y - g.y) / PLAT) < 34) { eux.mort = t; if (eux.qui === 'toad') g.repas.push(t); if (eux.qui === 'etoile') g.forme = 'boule'; } // un Toad se mange, l'étoile donne la boule
    let but = g.chemin[g.etape];
    if (g.suit !== undefined) but = suivre(g, t, monde);
    g.arrete = false;
    if (!but) return;
    if (but.souffle) {
        g.souffle ??= { serie: but.souffle, debut: t };
        g.cap = but.souffle;
        g.crache = souffler(g, t - g.souffle.debut, choses, t);
        if (g.crache === undefined) { g.souffle = g.portee = undefined; g.etape++; }
        return;
    }
    const compter = (ms) => { g.reste = (g.reste ?? ms) - PAS; if (g.reste <= 0) { g.reste = undefined; g.etape++; } };
    if (but.devient) { g.forme = but.devient; g.etape++; return; } // l'étoile a fini son effet
    if (but.attend) { g.arrete = true; g.marche += PAS; compter(but.attend); if (!regles[g.sol]?.enlise) return; } // dans le sable, il s'enfonce sans bouger
    if (but.vers) compter(but.ms); // il va d'un côté, un temps, comme on tient une touche
    if (but.vers && g.touche && but.vers !== g.touche) g.tourne = g.x; // là où la touche a changé
    g.touche = but.vers;
    const [dx, dy] = but.attend ? [0, 0] : but.vers ? VERS[but.vers].map((v) => v * 100) : [but[0] - g.x, but[1] - g.y];
    const loin = Math.hypot(dx, dy) || 1;
    if (g.suit === undefined && !but.attend && loin < 4) { g.etape++; return; }
    if (g.suit !== undefined && loin < (g.perdu ? 6 : g.mord ? 14 : 40)) { g.arrete = true; g.marche += PAS; return; }
    const empetre = g.qui === 'mario' && regles.fougere.freine && fourres.some((m) => dansLeFourre(g, m)) ? regles.fougere.freine : 1;
    const vite = VITESSES[g.forme] * empetre * (g.relance ? Math.min(1, 0.1 + (t - g.relance.debut) / g.relance.duree) : 1); // après un choc, elle reprend son élan
    if (g.relance && t - g.relance.debut >= g.relance.duree) g.relance = undefined;
    const [ax, ay] = [g.x, g.y];
    g.sol = solEn(g.x, g.y);
    const regle = regles[g.sol] ?? {};
    let veut = [(dx / loin) * vite, (dy / loin) * vite];
    if (regle.enlise) veut = senliser(g, t, veut, solEn, regle); else g.profond = 0;
    if (g.mort !== undefined || g.avale !== undefined) return;
    let contre = false;
    pousser(g, veut, g.sol, choses, PAS, (e) => {
        const boule = g.forme === 'boule';
        if (e.regle.tuyau && e.mene !== undefined && e.rentre === undefined && g.qui === 'bowser') { g.passe = { debut: t, de: e, a: choses[e.mene], d: [g.x, g.y] }; g.sol = null; return true; }
        if (boule && e.regle.renvoie) { // ce qui va vers l'arbre repart en arrière ; si elle ricoche, ce qui va le long continue
            const { part, ricoche = false, duree, relance } = e.regle.renvoie;
            const [nx, ny] = [g.x - e.x, (g.y - e.y) / PLAT].map((v, _, [a, b]) => v / Math.hypot(a, b));
            const [vx, vy] = [veut[0], veut[1] / PLAT];
            const vers = vx * nx + vy * ny;
            const [lx, ly] = [vx - vers * nx, vy - vers * ny];
            lancer(g, t, [part * (ricoche * lx - vers * nx), part * (ricoche * ly - vers * ny) * PLAT], duree);
            [g.elan.versX, g.elan.versY] = veut;
            [e.secoue, e.vers, g.relance] = [t, Math.sign(e.x - g.x) || 1, { debut: t + duree, duree: relance }];
            [g.vx, g.vy] = [0, 0];
            g.chocs = [...(g.chocs ?? []), t];
            g.etape++; // celui qui la mène change de direction
            return true;
        }
        if (boule && e.regle.casse) { [e.brise, e.parti, e.vers] = [t, true, Math.sign(g.vx) || 1]; return true; }
        if (e.regle.pique && g.qui === 'mario') { [g.mort, g.pique, g.contreQuoi, e.secoue, e.vers] = [t, Math.sign(g.x - e.x) || -1, ((c) => (c === 'h' || c === 'b' ? c : c.includes('d') ? 'd' : 'g'))(capDe(...veut)), t, 1]; return true; }
        if (e.regle.pique && blesser(g, t)) {
            [g.pique, e.secoue, e.vers] = [Math.sign(g.x - e.x) || -1, t, 1];
            if (g.chemin[g.etape + 1]) g.etape++; // il n'insiste pas
            if (e.regle.recul) { const [nx, ny] = [g.x - e.x, (g.y - e.y) / PLAT]; const n = Math.hypot(nx, ny); const { force, duree, saut = 0 } = e.regle.recul; lancer(g, t, [(nx / n) * force, (ny / n) * force * PLAT], duree, saut); g.arrete = true; }
        }
        contre = true;
        return false;
    }, regles);
    if (g.forme === 'boule') for (const e of choses) if (e.genre === 'fougere' && Math.abs(g.x - e.x) < 34 && Math.abs(g.y - e.y) < 20) [e.plie, e.vers] = [t, Math.sign(g.vx) || 1]; // elle les couche
    if (!contre) g.contre = undefined;
    g.cap = contre && !g.elan ? capDe(g.x - ax, g.y - ay) : capDe(...veut); // en reculant, il regarde encore ce qui l'a arrêté
    g.marche += PAS * (g.forme === 'boule' ? 1 : empetre * Math.min(1, regle.allure ?? 1)); // la boule tourne de 19 degrés par pose : dans la vase, à 105 px par seconde, c'est juste ce qu'elle roule
    g.haut = t - g.bond < 420 ? 4 * 26 * ((t - g.bond) / 420) * (1 - (t - g.bond) / 420) : 0;
}
// Dans les sables : de combien il s'y enfonce, et ce qu'il lui reste d'allure. Le trou est en pente : près du bord, on n'y entre pas plus que de quelques px. La boule va trop vite pour s'enfoncer.
const AU_COU = { bowser: 44, mario: 32 }; // px : on n'en voit plus que la tête, et un Mario disparaît
const ENLISE = { bowser: [9, 26], mario: [12, 26] }; // px par seconde : en marchant, puis à l'arrêt
const ENGLOUTI = 700; // ms
function senliser(g, t, veut, { loin, milieu, rayon }, { tourbillon }) {
    const boule = g.forme === 'boule';
    if (!tourbillon) {
        if (boule) return veut;
        const fond = AU_COU[g.forme];
        g.profond = Math.min(fond, 3 + 1.1 * loin(g.x, g.y), g.profond + (ENLISE[g.forme][veut[0] || veut[1] ? 0 : 1] * PAS) / 1000);
        if (g.profond >= fond) { if (g.qui === 'mario') g.mort = t; else blesser(g, t); }
        return veut.map((v) => v * (1 - (0.5 * g.profond) / fond));
    }
    const [dx, dy] = [milieu[0] - g.x, (milieu[1] - g.y) / PLAT];
    const d = Math.hypot(dx, dy) || 1;
    const pres = Math.max(0, 1 - d / rayon);
    if (d < 13 && !boule) {
        if (g.qui === 'mario') g.mort = t; else { g.avale = t; blesser(g, t); g.etape += g.chemin[g.etape]?.attend ? 1 : 0; g.reste = undefined; }
        return [0, 0];
    }
    g.profond = boule ? 0 : 26 * pres ** 1.6;
    const tire = (boule ? 40 : 30 + 46 * pres);
    return [veut[0] + (tire * dx) / d, veut[1] + (tire * dy * PLAT) / d];
}
// Son souffle, `ms` après qu'il s'est arrêté : il allume ce qui brûle devant lui, et s'arrête à ce qui bloque ; rien une fois sa gueule refermée. La table des flammes n'est pas chargée ici : ses temps sont ceux d'assets/flammes.
const OUVRE = 1360;
const VOLE = 230; // px par seconde
const GUEULE = 37;
function souffler(g, ms, choses, t) {
    if (ms >= OUVRE + FEU.duree + FERME) return undefined;
    const vers = CAPS.indexOf(g.cap) * (TOUR / 8);
    let portee = 125;
    for (const e of choses) {
        if (e.parti || (!e.regle.bloque && !e.regle.brule)) continue;
        const [dx, dy] = [e.x - g.x, e.y - g.y];
        const [loin, cote] = [dx * Math.cos(vers) + dy * Math.sin(vers) - GUEULE, Math.abs(dy * Math.cos(vers) - dx * Math.sin(vers))];
        if (loin < 0 || loin > portee || cote > 30) continue;
        if (e.regle.bloque) portee = Math.max(20, loin - 0.3 * e.rayon);
        if (e.regle.brule && e.feu === undefined && ms >= OUVRE + (1000 * loin) / VOLE) e.feu = t;
    }
    g.portee = Math.min(g.portee ?? 125, portee);
    return ms;
}

// --- le dessin ---
// Un tampon qui brûle, à la part u de sa combustion : il noircit, puis se défait de haut en bas, un liseré de braise au bord.
const cendres = new Map();
function defait(vue, u) {
    if (!cendres.has(vue)) {
        const { width: l, height: h } = vue.image;
        const grain = bruit(17, 15);
        const { data } = pinceauDe(vue.image).getImageData(0, 0, l, h);
        const pleins = [];
        const quand = Float32Array.from({ length: l * h }, (_, o) => { if (data[4 * o + 3]) pleins.push(o); return 0.3 + 0.5 * (Math.floor(o / l) / h) + 0.16 * grain(o % l, Math.floor(o / l)); });
        cendres.set(vue, { l, h, data, pleins, quand });
    }
    const { l, h, data, pleins, quand } = cendres.get(vue);
    const image = new ImageData(l, h);
    const memoire = new Uint32Array(image.data.buffer);
    const [braise, vif] = [enMemoire(rvb('#d9481a')), enMemoire(rvb('#ffb02a'))];
    const nuit = [1, 0.72, 0.5, 0.34][Math.min(3, Math.floor(u * 9))];
    for (const o of pleins) if (quand[o] >= u) memoire[o] = quand[o] < u + 0.025 ? vif : quand[o] < u + 0.06 ? braise : enMemoire([0, 1, 2].map((k) => Math.round(data[4 * o + k] * nuit)));
    const canvas = toile(l, h);
    pinceauDe(canvas).putImageData(image, 0, 0);
    return { image: canvas, ax: vue.ax, ay: vue.ay };
}
function flamber(ctx, vue, x, y, age, combien = 46) {
    const u = age / COMBUSTION;
    poserTampon(ctx, defait(vue, u), x, y);
    const { l, pleins, quand } = cendres.get(vue);
    for (let k = 0; k < combien; k++) { // des flammes, d'où il en reste
        const v = age / 420 + hasard(81, k);
        const o = pleins[Math.floor(hasard(83 + Math.floor(v), k) * pleins.length)];
        if (quand[o] < u - 0.05 || u > 0.9) continue;
        const p = v % 1;
        const r = (4 + 5 * hasard(85, k)) * (1 - 0.75 * p) * Math.min(1, u * 8);
        pastille(ctx, x - vue.ax + (o % l) + 3 * Math.sin(8 * p + k), y - vue.ay + Math.floor(o / l) - 26 * p, r, r * 1.15, p < 0.25 ? '#fff07c' : p < 0.5 ? '#ffb02a' : p < 0.75 ? '#f0601a' : '#b0301a');
    }
}
// Un tampon brisé : ses morceaux volent du côté où allait la boule, et retombent.
const COTE = 18;
function voler(ctx, { image, ax, ay }, x, y, age, vers) {
    const s = age / 1000;
    for (let j = 0, k = 0; j < image.height; j += COTE) for (let i = 0; i < image.width; i += COTE, k++) {
        const [a, b, c] = [0, 1, 2].map((n) => hasard(91, 3 * k + n));
        if (a < 0.3) continue;
        const haut = ay - j; // sa hauteur, d'où il tombe
        const py = y - haut - (70 + 130 * b) * s + 520 * s * s;
        if (py > y + 6 + 14 * c) continue;
        const cote = COTE * (1 - 0.35 * a);
        ctx.drawImage(image, i, j, cote, cote, Math.round(x - ax + i + (vers * (50 + 150 * c) + 70 * (b - 0.5)) * s), Math.round(py), cote, cote);
    }
}
// La barre de vie, celle du jeu (drawHealthBar, player.js) : 33 px sur 5, sous ses pieds, le vert qui baisse ou remonte d'un coup. C'est tout ce que le jeu montre d'un point perdu.
function barreDeVie(ctx, g) {
    const perdus = g.coups.filter((c) => c >= 0).length;
    const pv = Math.min(VIE.max, VIE.debut - perdus + VIE.repas * g.repas.filter((c) => c >= 0).length);
    const [x, y] = [Math.round(g.x - 16.5), Math.round(g.y + 8)];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.fillRect(x, y, 33, 5);
    ctx.fillStyle = 'rgb(0, 255, 0)'; ctx.fillRect(x, y, Math.round((33 * pv) / VIE.max), 5);
}
// Une petite bouffée : de quoi faire disparaître quelqu'un.
export function bouffee(ctx, x, y, age, teintes = ['#ffffff', '#e8e4da']) {
    if (age < 0 || age >= 480) return;
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TOUR; const r = 6 * (1 - age / 480) + 1; pastille(ctx, x + (8 + age / 22) * Math.cos(a), y - 16 + (6 + age / 30) * Math.sin(a) - age / 26, r, r, teintes[k % 2]); }
}
// L'un d'eux, un personnage ou sa pose déjà prête, un tampon, son point au sol en (x, y) ; enfonce : de combien le sol le cache, px, et large : la demi-largeur de ce qui se referme devant lui, en arc.
export function dessinerUn(ctx, qui, forme, { x, y, cap, marche, enfonce = 0, large = 21, arrete = false, haut = 0, perdu, etourdi, geste }) {
    const [px, py] = [Math.round(x), Math.round(y)];
    const [nom, serie, temps] = geste ?? (forme === 'boule' ? ['boule_a_pics', ROULE[cap][0], ROULE[cap][1] * marche] : haut > 0 ? ['saute', cap, 420] : (perdu || etourdi !== undefined) && arrete ? ['dit_non', 'b', marche] : [arrete ? 'debout' : 'marche', cap, marche]); // il l'a perdu de vue : il cherche, de la tête
    ctx.save();
    if (enfonce) { // ligne par ligne, pour que rien ne soit flou
        ctx.beginPath();
        ctx.rect(px - 90, py - 160, 180, 160);
        for (let j = 0; j < 6; j++) { const l = Math.round(large * Math.sqrt(1 - (j / 6) ** 2)); ctx.rect(px - l, py + j, 2 * l, 1); }
        ctx.clip();
    }
    if (qui.image) poserTampon(ctx, qui, px, py + enfonce - Math.round(haut)); else dessinerAnimation(ctx, qui, nom, { serie, temps, x: px, y: py + enfonce - Math.round(haut) });
    ctx.restore();
}
// Le même, dans la vase, où ses jambes s'enfoncent : un creux à peine plus sombre autour d'elles, un bord clair devant.
const TEINTES_DE_VASE = { creux: '#66502a', bord: '#94794a' };
const largeurDe = (forme) => (forme === 'mario' ? 11 : forme === 'boule' ? 24 : 22);
export const enfonceDe = (forme) => ({ mario: 0.6, boule: 0.7 }[forme] ?? 1) * REGLES.vase.enfonce;
// La demi-largeur du creux autour de lui : il s'ouvre quand il y entre, et suit son ventre quand il y descend.
export const largeurA = (forme, px) => Math.round(largeurDe(forme) * (0.7 + 0.3 * Math.min(1, px / enfonceDe(forme))) + (forme === 'mario' ? 0 : Math.max(0, px - 13) * 0.3));
// px : de combien il y est, moins au bord qu'au milieu.
export function dessinerEnfonce(ctx, qui, forme, ou, { px: enfonce = enfonceDe(forme), teintes = TEINTES_DE_VASE } = {}) {
    if (enfonce < 1.5) { dessinerUn(ctx, qui, forme, ou); return; }
    const large = largeurA(forme, enfonce);
    const [px, py] = [Math.round(ou.x), Math.round(ou.y)];
    pastille(ctx, px, py, large + 1, 5.4, teintes.creux);
    dessinerUn(ctx, qui, forme, { ...ou, enfonce: Math.round(enfonce), large });
    for (let l = -large; l <= large; l++) { ctx.fillStyle = teintes.bord; ctx.fillRect(px + l, py + Math.round(6 * Math.sqrt(1 - (l / (large + 0.5)) ** 2)), 1, 1); }
}
// Bowser qui passe un tuyau : au-dessus du bord, on le voit ; dessous, non.
function dansLeTuyau(ctx, qui, g) {
    if (g.dansTuyau >= 1) return;
    const [tx, ty] = [Math.round(g.tuyau[0]), Math.round(g.tuyau[1])];
    ctx.save();
    if (g.dansTuyau > 0) { ctx.beginPath(); ctx.rect(tx - 90, ty - 200, 180, 200 - TUYAU.haut + 6); ctx.clip(); }
    dessinerUn(ctx, qui, g.forme, { ...g, haut: Math.max(0.1, g.haut - 74 * g.dansTuyau), geste: g.dansTuyau > 0 && g.forme !== 'boule' ? ['debout', 'b', 0] : undefined });
    ctx.restore();
}
// Un Toad, de la nourriture du jeu, à la taille où il la dessine, ou un autre objet du jeu, tombé d'un arbre : { image, large, haut, flotte }. Quand il touche le sol, il se tasse un instant.
function dessinerObjet(ctx, { toads, objets = {} }, g, t) {
    const objet = objets[g.qui];
    const ms = g.tombe ? t - g.tombe.debut : Infinity;
    const [large, haute] = objet ? [objet.large, objet.haut] : [30, 39];
    const tasse = [0, 150, 300].some((d, k) => ms >= TOUCHE + d + 40 * k && ms < TOUCHE + d + 70) && g.haut < 6 ? 0.84 : 1;
    const [l, h] = [Math.round(large / Math.sqrt(tasse)), Math.round(haute * tasse)];
    pastille(ctx, g.x, g.y, Math.max(3, 10 - g.haut / 14), Math.max(1, 3 - g.haut / 40), 'rgba(20, 10, 20, 0.35)');
    const vues = objet ? objet.vues : toads[g.tombe ? 'b' : g.cap] ?? toads.d;
    const image = vues[(g.arrete || (g.tombe && ms < 0) ? 0 : Math.floor(g.marche / (g.tombe ? 50 : 90))) % vues.length];
    const penche = g.tombe && g.haut > 14 && !objet?.droit ? 0.16 * Math.sin(ms / 60) : 0; // il gigote en tombant
    ctx.save();
    ctx.translate(Math.round(g.x), Math.round(g.y + 2 - g.haut));
    if (penche) ctx.rotate(penche);
    ctx.drawImage(image, -Math.round(l / 2), -h, l, h);
    ctx.restore();
}
// Quelques feuilles qui tombent de l'arbre secoué, `age` ms après.
const FEUILLES = 1500; // ms
export const SABLE = { creux: '#b9792f', bord: '#f6cf8c' };
function effeuiller(ctx, e, { ax, ay }, age, combien = 7) {
    for (let k = 0; k < combien; k++) {
        const [a, b, c, d] = [0, 1, 2, 3].map((n) => hasard(97 + Math.round(e.x), 4 * k + n));
        const ms = age - 260 * a;
        const u = ms / (FEUILLES - 300 + 40 * d);
        if (u <= 0 || u >= 1) continue;
        const [haut, bas] = [ay * (0.45 + 0.3 * b), 16 * (c - 0.3)];
        const x = e.x + ax * 1.1 * (c - 0.5) + 9 * Math.sin(5 * u + 6 * d) + e.versFeuille * 10 * u;
        const y = e.y + bas - haut * (1 - u ** 1.35);
        pastille(ctx, x, y, 3, Math.max(1, 2 * Math.abs(Math.cos(9 * u + 6 * a))), k % 3 ? '#2f7a52' : '#4a9a60');
    }
}
// Un tuyau qui s'enfonce dans le sol, `ms` après, ou en ressort au bout de `revient` : la terre tremble d'abord, et ses mottes sautent ; entre les deux, il en reste un rond de terre remuée.
function enfoncer(ctx, vue, x, y, ms, revient) {
    const { tremble, descend, annonce, remonte } = SOUS_TERRE;
    const w = (ms - revient) / remonte;
    const u = ms < tremble ? 0 : ms < descend ? ((ms - tremble) / (descend - tremble)) ** 1.6 : ms < revient ? 1 : 1 - (w < 0.7 ? (w / 0.7) * 1.08 : 1.08 - 0.08 * ((w - 0.7) / 0.3)); // il dépasse un peu, puis se pose
    const remue = ms < descend || ms > revient - annonce;
    const cote = remue && ms < revient + 0.7 * remonte ? 2 * Math.sign(Math.sin(ms / 22)) : 0;
    const [large, plat] = [40, 11];
    pastille(ctx, x, y - 2, large, plat, '#1d2a26');
    pastille(ctx, x, y - 3, large - 3, plat - 2, '#4a3a2c');
    if (u >= 1) for (const [dx, dy, l] of [[-14, -5, 13], [12, -2, 16], [-4, 1, 9]]) pastille(ctx, x + dx + cote / 2, y + dy, l, 2, '#654f3a');
    else {
        ctx.save();
        ctx.beginPath(); ctx.rect(x - 90, y - 170, 180, 168); ctx.ellipse(x, y - 3, large - 2, plat - 1, 0, 0, TOUR); ctx.clip();
        poserTampon(ctx, vue, x + cote, y + Math.round(u * 62));
        ctx.restore();
    }
    if (remue) for (let k = 0; k < 12; k++) { // des mottes, qui sautent tout autour
        const [a, b, c] = [0, 1, 2].map((n) => hasard(57, 3 * k + n));
        const v = (ms / 420 + a) % 1;
        const angle = (k / 12) * TOUR;
        pastille(ctx, x + (large + 7 * v) * Math.cos(angle), y - 2 + (plat + 3 * v) * Math.sin(angle) - (10 + 12 * b) * 4 * v * (1 - v) * 0.7, 2 + 2 * c, 1.6 + 1.4 * c, k % 2 ? '#654f3a' : '#4a3a2c');
    }
}
// Le nuage de spores qu'un fourré lâche quand Bowser y entre.
function nuage(ctx, m, age) {
    const u = age / SPORES;
    for (let k = 0; k < 150; k++) {
        const [a, b, c, d] = [0, 1, 2, 3].map((n) => hasard(63, 4 * k + n));
        const v = (age - 420 * a) / (SPORES - 900 + 440 * d);
        if (v <= 0 || v >= 1) continue;
        const [angle, loin] = [b * TOUR, Math.sqrt(c) * (0.75 + 0.45 * v)];
        const [x, y] = [m.x + (m.rx + 12) * loin * Math.cos(angle) + 6 * Math.sin(age / 300 + k), m.y + (m.ry + 8) * loin * Math.sin(angle) - 14 - 40 * v];
        if (k < 26) { // une brume claire, puis les grains dedans
            const r = (15 + 15 * d) * Math.min(1, 5 * v) * (1 - 0.5 * v);
            ctx.globalAlpha = v < 0.55 ? 0.42 : v < 0.8 ? 0.26 : 0.12;
            pastille(ctx, x, y, r, r * 0.72, '#e2ea9c');
            ctx.globalAlpha = 1;
        } else { const r = (1.3 + 1.7 * d) * (1 - 0.6 * v); pastille(ctx, x, y - 14 * u, r, r, k % 3 ? '#f4eda0' : '#e8b820'); }
    }
}
// Trois étoiles qui tournent au-dessus d'un Mario étourdi.
const etoiles = (ctx, x, y, t) => { for (let k = 0; k < 3; k++) { const a = t / 170 + (k / 3) * TOUR; pastille(ctx, x + 12 * Math.cos(a), y - 44 + 4 * Math.sin(a), 2.4, 2.4, '#7a4a00'); pastille(ctx, x + 12 * Math.cos(a), y - 44 + 4 * Math.sin(a), 1.4, 1.4, '#ffe14a'); } };
// La plante piranha, `age` ms après avoir surgi : elle se dresse, claque deux fois, puis rentre.
function surgir(ctx, [ouverte, fermee], [x, y], age) {
    const { monte, reste: tient } = PIRANHA;
    const u = age < monte ? age / monte : age < monte + tient ? 1 : 1 - (age - monte - tient) / 600;
    if (u <= 0) return;
    const claque = age > monte && age < monte + 900 && Math.floor((age - monte) / 160) % 2 === 0;
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 60, y - 150, 120, 154); ctx.clip();
    poserTampon(ctx, claque || age > monte + 900 ? fermee : ouverte, x, y + Math.round((1 - u) * 74));
    ctx.restore();
}
// Un tampon incliné autour de son pied : `angle`, en radians.
function pencher(ctx, vue, x, y, angle) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(vue.image, -vue.ax, -vue.ay);
    ctx.restore();
}
// Une image de `jouer`. sols : [nu, ombré], le même sol sans puis avec l'ombre des éléments, qui s'en va avec eux ; aPlat(ctx) : ce qui est au sol, l'eau, la glace.
// voir : ce que devient l'arbre qui cache quelqu'un, 'cache', 'transparent' ou 'silhouette' ; peindre(ctx, qui, g) : dessine quelqu'un à sa façon, ou rend faux ; enPlus : ce qui se dresse en plus, { y, dessiner() } ;
// mourir(ctx, mario, g) : comment un Mario disparaît, d'habitude une bouffée ; barre : montrer la barre de vie.
export function dessinerMoment(ctx, { choses, fourres = [], gens, t }, elements, { bowser, mario, flammes, toads, objets, piranha }, [nu, ombre], aPlat = () => {}, { voir = 'cache', peindre = () => false, enPlus = [], mourir = (c, _qui, g) => bouffee(c, g.x, g.y, g.mort), barre = false } = {}) {
    ctx.drawImage(nu, 0, 0);
    aPlat(ctx);
    const debout = [...enPlus];
    const presents = gens.filter((g) => g.vu && g.mort === undefined && !g.dansTuyau);
    for (const m of fourres) {
        if (m.spores < SPORES) debout.push({ y: m.y + m.ry + 12, dessiner: () => nuage(ctx, m, m.spores) });
        if (m.mord !== undefined) debout.push({ y: m.plante[1] + 1, dessiner: () => surgir(ctx, piranha, m.plante, m.mord) });
    }
    elements.forEach((e, k) => {
        const { feu, brise, vers, secoue, plie, rentre, revient } = choses[k];
        const vue = e.nue && fourres[e.massif]?.spores !== undefined ? e.nue : e.vue; // ses spores parties, une fougère est nue
        const vues = Array.isArray(vue) ? vue : [vue];
        const milieu = vues[vues.length >> 1];
        if (brise !== undefined) { if (brise < ECLATS) debout.push({ y: e.y, dessiner: () => voler(ctx, milieu, e.x, e.y, brise, vers) }); return; }
        if (feu >= COMBUSTION) { pastille(ctx, e.x, e.y, 24, 7, '#4a4244'); pastille(ctx, e.x - 4, e.y - 1, 14, 4, '#6a6062'); return; }
        if (rentre !== undefined) { const dessiner = () => enfoncer(ctx, milieu, e.x, e.y, rentre, revient); if (rentre > SOUS_TERRE.descend && rentre < revient) dessiner(); else debout.push({ y: e.y, dessiner }); return; } // rentré, on marche dessus
        const [large, haut, decale] = milieu.ombre;
        const [ox, oy, ol, oh] = [e.x + decale - large - 2, e.y - haut - 2, 2 * large + 5, 2 * haut + 6].map(Math.round);
        ctx.drawImage(ombre, ox, oy, ol, oh, ox, oy, ol, oh);
        if (feu !== undefined) { debout.push({ y: e.y, dessiner: () => flamber(ctx, milieu, e.x, e.y, feu) }); return; }
        // ce qu'on traverse s'écarte de qui passe
        const pres = vues.length > 1 && presents.find((g) => Math.abs(g.x - e.x) < 34 && Math.abs(g.y - e.y) < 24);
        const tremble = secoue < SECOUSSE ? Math.sin(secoue / 45) * (1 - secoue / SECOUSSE) : 0;
        const derriere = voir === 'cache' ? [] : presents.filter((g) => g.y < e.y && g.y > e.y - milieu.ay && Math.abs(g.x - e.x) < milieu.ax * 0.8);
        if (secoue < FEUILLES && e.genre === 'arbre') debout.push({ y: e.y + 14, dessiner: () => effeuiller(ctx, { ...e, versFeuille: vers }, milieu, secoue) });
        debout.push({ y: e.y, dessiner: () => {
            if (plie < 2600 && e.pliees) { poserTampon(ctx, e.pliees[plie < 2200 ? 1 : 0], e.x, e.y); return; }
            if (tremble) { pencher(ctx, milieu, e.x, e.y, (e.genre === 'fougere' ? 0.14 : 0.04) * tremble); return; }
            if (derriere.length && voir === 'transparent') ctx.globalAlpha = 0.35;
            poserTampon(ctx, pres ? vues.at(pres.x < e.x ? -1 : 0) : milieu, e.x, e.y);
            ctx.globalAlpha = 1;
            if (derriere.length && voir === 'silhouette') silhouettes(ctx, milieu, e, derriere, { bowser, mario });
        } });
    });
    for (const g of gens) {
        if (!g.vu || g.avale !== undefined) continue;
        const qui = g.qui === 'mario' ? mario : bowser;
        if (g.mort !== undefined) { if (g.qui === 'mario') debout.push({ y: g.y, dessiner: () => mourir(ctx, qui, g) }); continue; }
        if (g.qui !== 'mario' && g.qui !== 'bowser') { debout.push({ y: g.haut > 58 ? g.tombe.y - 14 : g.y, dessiner: () => dessinerObjet(ctx, { toads, objets }, g, t) }); continue; } // tant qu'il est haut, le feuillage le cache
        if (g.tuyau) { debout.push({ y: g.tuyau[1] + 1, dessiner: () => dansLeTuyau(ctx, qui, g) }); continue; }
        debout.push({ y: g.y, dessiner: () => {
            const feux = g.crache === undefined ? [] : [{ nom: FEU.nom, serie: g.cap, duree: FEU.duree, portee: g.portee, graine: 7, x: Math.round(g.x), y: Math.round(g.y), temps: momentDuSouffle(flammes, FEU.nom, { serie: g.cap, temps: g.crache, duree: FEU.duree }).feu }];
            const derriere = feux.length && gueuleDe(flammes, FEU.nom, g.cap).derriere;
            if (derriere) dessinerSouffles(ctx, flammes, feux);
            if (feux.length) dessinerAnimation(ctx, qui, 'souffle_de_feu', { serie: g.cap, temps: momentDuSouffle(flammes, FEU.nom, { serie: g.cap, temps: g.crache, duree: FEU.duree }).corps, x: Math.round(g.x), y: Math.round(g.y) });
            else if (!peindre(ctx, qui, g)) {
                if (g.haut > 0) pastille(ctx, g.x, g.y, g.qui === 'mario' ? 9 : 18, 4, 'rgba(20, 10, 20, 0.35)');
                if (g.profond > 0 && !g.haut) dessinerEnfonce(ctx, qui, g.forme, g, { px: g.profond, teintes: SABLE }); else dessinerUn(ctx, qui, g.forme, g);
                if (g.etourdi !== undefined) etoiles(ctx, g.x, g.y, g.etourdi);
            }
            if (feux.length && !derriere) dessinerSouffles(ctx, flammes, feux);
        } });
    }
    for (const { dessiner } of debout.sort((a, b) => a.y - b.y)) dessiner();
    if (barre) for (const g of gens) if (g.qui === 'bowser' && g.forme !== 'boule' && !g.dansTuyau) barreDeVie(ctx, g);
}
// Ceux qu'un élément cache, en une seule teinte par-dessus lui.
function silhouettes(ctx, vue, e, eux, { bowser, mario }) {
    const [l, h] = [vue.image.width, vue.image.height];
    const [x, y] = [Math.round(e.x) - vue.ax, Math.round(e.y) - vue.ay];
    const calque = toile(l, h);
    const p = pinceauDe(calque);
    for (const g of eux) dessinerUn(p, g.qui === 'mario' ? mario : bowser, g.forme, { ...g, x: g.x - x, y: g.y - y });
    p.globalCompositeOperation = 'source-in';
    p.fillStyle = '#ffe9a0';
    p.fillRect(0, 0, l, h);
    p.globalCompositeOperation = 'destination-in';
    p.drawImage(vue.image, 0, 0);
    ctx.globalAlpha = 0.6;
    ctx.drawImage(calque, x, y);
    ctx.globalAlpha = 1;
}
