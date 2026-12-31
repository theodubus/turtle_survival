// Vérifie les variantes des biomes, en moins d'une minute : chaque aspect boucle sans saut et reste calme, et chaque règle fait ce que dit le titre de sa case, en la comparant aux trois autres ; les empreintes se voient sans rien faire bouger d'autre, le marécage va peu à peu de la terre à l'eau, il neige puis il ne neige plus. Puis la réponse donnée à l'humain : des obstacles assez espacés ne coincent aucun Mario, et des obstacles collés, si.
//   node sources/apercus/biomes/verifierVariantes.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(import.meta.dirname, '..', '..', '..');
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpeg': 'image/jpeg' };
let rates = 0;
const dire = (bon, quoi) => { console.log(`${bon ? 'ok  ' : 'RATÉ'} ${quoi}`); if (!bon) rates++; };
const navigateur = await chromium.launch();
async function ouvrir() {
    const vue = await (await navigateur.newContext()).newPage();
    await vue.route('**/*', (route) => {
        const chemin = decodeURIComponent(new URL(route.request().url()).pathname);
        if (chemin === '/') return route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html>' });
        return route.fulfill({ contentType: TYPES[extname(chemin)], body: readFileSync(join(RACINE, chemin)) });
    });
    vue.on('pageerror', (erreur) => { throw erreur; });
    await vue.goto('http://verif.test/');
    return vue;
}
const pourCent = (u) => `${(100 * u).toFixed(1)} %`;

// Les aspects : de la dernière image à la première, il ne change pas plus de pixels que d'une image à la suivante ; et un pixel de contour sur sept au plus, comme les autres scènes.
const aspects = async (noms) => (await ouvrir()).evaluate(async (scenes) => {
    const { preparer } = await import('/sources/apercus/biomes/variantes.js');
    const mesures = [];
    for (const nom of scenes) {
        const { largeur, hauteur, images, pas, dessiner } = await preparer(nom);
        const ctx = Object.assign(document.createElement('canvas'), { width: largeur, height: hauteur }).getContext('2d', { willReadFrequently: true });
        const vueA = (n) => { ctx.clearRect(0, 0, largeur, hauteur); dessiner(ctx, n * pas); return new Uint32Array(ctx.getImageData(0, 0, largeur, hauteur).data.buffer); };
        const change = (a, b) => { let n = 0; for (let o = 0; o < a.length; o++) if (a[o] !== b[o]) n++; return n / a.length; };
        const debut = vueA(0);
        let [avant, auPlus] = [debut, 0];
        for (let n = 1; n < images; n++) { const ici = vueA(n); auPlus = Math.max(auPlus, change(avant, ici)); avant = ici; }
        const vue = new Uint8ClampedArray(debut.buffer);
        const clarte = (o) => 0.299 * vue[4 * o] + 0.587 * vue[4 * o + 1] + 0.114 * vue[4 * o + 2];
        let contours = 0;
        for (let y = 0; y < hauteur - 1; y++) for (let x = 0; x < largeur - 1; x++) { const o = y * largeur + x; if (Math.hypot(clarte(o + 1) - clarte(o), clarte(o + largeur) - clarte(o)) > 12) contours++; }
        mesures.push({ nom, raccord: change(avant, debut), auPlus, charge: contours / ((largeur - 1) * (hauteur - 1)) });
    }
    return mesures;
}, noms);

// Ce qui se passe dans chaque case d'un effet : pour chacun, où il est à chaque instant et ce qui lui arrive ; et l'état de chaque élément, à la fin.
const effets = (await ouvrir()).evaluate(async () => {
    const { NOMS_DES_SCENES, preparer } = await import('/sources/apercus/biomes/effets.js');
    const { PLAT } = await import('/sources/apercus/biomes/regles.js');
    const vues = {};
    for (const nom of NOMS_DES_SCENES) vues[nom] = (await preparer(nom)).jeu.map(({ elements, images }) => {
        const gens = images.at(-1).gens.map((fin, k) => ({ qui: fin.qui, coups: fin.coups.length, repas: fin.repas.length, mort: fin.mort !== undefined,
            suite: images.map((i) => i.gens[k]).filter((g) => g.vu && g.mort === undefined).map(({ x, y, vx, sol, cap, perdu, elan, haut = 0, etape, forme, tourne, cache, chocs = [], dansTuyau = 0 }) => ({ x, y, vx, sol, cap, perdu: Boolean(perdu), elan: Boolean(elan), haut, etape, forme, tourne, cache: Boolean(cache), chocs, dansTuyau })),
            pres: Math.min(...images.flatMap((i) => elements.map((e, c) => (i.choses[c].brise === undefined && i.choses[c].rentre === undefined && (i.choses[c].feu === undefined || i.choses[c].tronc) && i.gens[k].vu ? Math.hypot(i.gens[k].x - e.x, (i.gens[k].y - e.y) / PLAT) / e.rayon : Infinity)))) }));
        return { gens, choses: images.at(-1).choses, uses: images.some((i) => i.choses.some(({ use }) => use >= 1)), rentres: images.map((i) => i.choses[0]?.rentre !== undefined && i.choses[0].rentre < i.choses[0].revient), plies: images.some((i) => i.choses.some(({ plie }) => plie !== undefined)) };
    });
    // de plus près, une image toutes les 10 ms : le premier recul de chacun, et la chute du Toad
    const pres = async (nom) => (await preparer(nom)).jeu.map(({ rejouer }) => rejouer(10).map(({ gens }) => gens));
    const reculs = (cases) => cases.map((images) => { const lui = images.map(([g]) => g); const k = lui.findIndex(({ elan }) => elan); const fin = lui.findIndex((g, n) => n > k && !g.elan); const elan = lui.slice(k, fin); return { px: Math.hypot(lui[fin].x - lui[k].x, lui[fin].y - lui[k].y), haut: Math.max(...elan.map(({ haut = 0 }) => haut)) }; });
    vues.reculs = { cactus: reculs((await pres('cactus')).slice(0, 2)), rebonds: reculs(await pres('rebonds')) };
    vues.chute = (await pres('surprises'))[0].map((gens) => gens[1]).filter((g) => g.vu && g.tombe).map(({ haut = 0 }) => haut);
    return vues;
});

// Des Mario qui visent Bowser parmi des obstacles semés au hasard, à cet écart au moins : combien n'arrivent jamais.
const coincer = (ecarts) => ouvrir().then((vue) => vue.evaluate(async (liste) => {
    const { PLAT, REGLES, pousser } = await import('/sources/apercus/biomes/regles.js');
    const { tirages } = await import('/sources/apercus/biomes/dessin.js');
    return liste.map((ecart) => {
        const de = tirages(ecart);
        let [coinces, total] = [0, 0];
        for (let essai = 0; essai < 40; essai++) {
            const elements = [];
            for (let k = 0; k < 3000 && elements.length < 60; k++) { const [x, y] = [de(-700, 700), de(-500, 500)]; if (Math.hypot(x, y) > 80 && elements.every((e) => Math.hypot(e.x - x, (e.y - y) / PLAT) > ecart)) elements.push({ x, y, rayon: 25, regle: REGLES.rocher }); }
            for (let m = 0; m < 20; m++, total++) {
                const a = de(0, 2 * Math.PI);
                const g = { forme: 'mario', x: 900 * Math.cos(a), y: 700 * Math.sin(a), vx: 0, vy: 0 };
                let t = 0;
                for (; t < 60 && Math.hypot(g.x, g.y) > 30; t += 0.016) { const loin = Math.hypot(g.x, g.y); let contre = false; pousser(g, [(-64 * g.x) / loin, (-64 * g.y) / loin], null, elements, 16, () => { contre = true; return false; }); if (!contre) g.contre = undefined; }
                if (t >= 60) coinces++;
            }
        }
        return { ecart, coinces, total };
    });
}, ecarts));

// Ce qu'on voit de la vase : loin de tous, d'une image à la suivante, rien n'y bouge, et ce que ses empreintes y changent. La neige qui tombe, à chaque instant. Et la carte du marécage : la part d'eau de chaque zone, d'après son humidité, et de combien l'humidité change d'un pixel au suivant.
const visibles = ouvrir().then((vue) => vue.evaluate(async () => {
    const [effets, scenes, variantes] = await Promise.all(['effets', 'scenes', 'variantes'].map((nom) => import(`/sources/apercus/biomes/${nom}.js`)));
    const pinceau = (width, height) => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
    const { largeur, hauteur, dessiner, jeu } = await effets.preparer('boue');
    const ctx = pinceau(largeur, hauteur);
    const [l, h] = scenes.CASE;
    const caseA = (k, n) => { dessiner(ctx, 80 * n); return new Uint32Array(ctx.getImageData(k * (largeur - l), scenes.TITRE, l, h).data.buffer); };
    const boue = [0, 1].map((k) => {
        const [vide, avant, apres] = [caseA(k, 0), caseA(k, 69), caseA(k, 70)];
        const eux = [69, 70].flatMap((n) => jeu[k].images[n].gens);
        let [traces, bouge] = [0, 0];
        for (let o = 0; o < apres.length; o++) { const [x, y] = [o % l, Math.floor(o / l)]; if (eux.some((g) => Math.abs(x - g.x) < 50 && y > g.y - 80 && y < g.y + 20)) continue; if (apres[o] !== vide[o]) traces++; if (apres[o] !== avant[o]) bouge++; }
        return { traces, bouge };
    });
    const marais = variantes.MELANGES.map((reglages) => {
        const { humide, mouille } = variantes.carteDuMarais(reglages);
        const zones = [0, 1, 2].map(() => [0, 0]);
        let pente = 0;
        for (let k = 0; k < 40000; k++) { const [x, y] = [(k * 7919) % 6000, (k * 104729) % 6100]; const u = humide(x, y); const z = zones[u < 0.25 ? 0 : u > 0.75 ? 2 : 1]; z[0]++; if (mouille(x, y)) z[1]++; pente = Math.max(pente, Math.abs(humide(x + 1, y) - u)); }
        return { parts: zones.map(([n, eau]) => eau / n), tailles: zones.map(([n]) => n / 40000), pente };
    });
    return { boue, marais, neige: [0, 0.1, 0.5, 0.9].map((u) => variantes.averse(u * 12800)) };
}));

const toutes = ['promenade', 'neiges', 'neigeParfois', 'aspectsForet', 'ambiances', 'lande'];
const [moitie, autre, vues, [espaces, colles], { boue, marais, neige }] = await Promise.all([aspects(toutes.filter((_, k) => k % 2 === 0)), aspects(toutes.filter((_, k) => k % 2)), effets, coincer([90, 45]), visibles]);
await navigateur.close();

for (const { nom, raccord, auPlus, charge } of [...moitie, ...autre]) dire(raccord <= 1.05 * auPlus && charge <= 1 / 7, `${nom} : ${pourCent(raccord)} des pixels changent au raccord, ${pourCent(auPlus)} au plus d'une image à la suivante ; ${pourCent(charge)} de contours, pour 14,3 % au plus`);

const bowser = (nom) => vues[nom].map(({ gens }) => gens[0]);
const mario = (nom) => vues[nom].map(({ gens }) => gens.filter(({ qui }) => qui === 'mario'));
const vitesse = (suite) => { const [a, b] = [suite[0], suite.at(-1)]; return (1000 * Math.hypot(b.x - a.x, b.y - a.y)) / (80 * (suite.length - 1)); };
const dans = ({ suite }) => suite.filter(({ sol }) => sol);
dire(bowser('boue').every((g) => Math.abs(vitesse(dans(g)) - 37.5) < 3) && mario('boue').every((m) => m.every((g) => Math.abs(vitesse(dans(g)) - 32) < 4)), `vase : dans les deux, Bowser y fait ${vitesse(dans(bowser('boue')[0])).toFixed(0)} px par seconde au lieu de 75, et les Mario la moitié aussi`);
dire(boue.every(({ traces, bouge }) => traces > 400 && bouge < 0.12 * traces), `vase : loin d'eux, les empreintes couvrent ${boue.map(({ traces }) => traces).join(' et ')} px, et ${boue.map(({ bouge }) => bouge).join(' et ')} changent d'une image à la suivante`);
for (const [k, { parts, tailles, pente }] of marais.entries()) dire(parts[0] < parts[1] && parts[1] < parts[2] && parts[2] - parts[0] > 0.45 && tailles.every((n) => n > 0.12) && pente < 0.02, `marécage ${k + 1} : ${parts.map(pourCent).join(', ')} d'eau dans les zones sèches, entre les deux et mouillées, qui font ${tailles.map(pourCent).join(', ')} du monde ; d'un pixel au suivant, l'humidité change de ${pourCent(pente)} au plus`);
dire(neige[0] === 0 && neige[1] === 0 && neige[2] === 1 && neige[3] === 0, `neige : rien, puis tout, puis rien (${neige.join(', ')})`);
{
    const [une, deux, cote, partout] = vues.cactus;
    const recul = vues.reculs.cactus;
    dire([une, deux].every(({ gens: [g] }) => g.coups === 2) && recul[0].px < 12 && recul[1].px < 22 && recul[0].haut === 0 && recul[1].haut < 6, `cactus : Bowser s'y pique deux fois, et recule de ${recul.map(({ px, haut }) => `${px.toFixed(0)} px, d'un saut de ${haut.toFixed(0)}`).join(' ; ')} (avant : 44 px, un saut de 20)`);
    dire([cote, partout, ...vues.fins].every(({ gens }) => gens.length === 4 && gens.every(({ mort }) => mort)), 'cactus : les quatre Mario s\'y piquent, de chaque côté, dans la chute 1, la chute 2 et les quatre fins');
}
{
    // depuis où la touche a changé : de combien il va encore dans l'ancienne direction, px, et combien de temps, ms
    const trop = bowser('glace').slice(0, 2).map(({ suite }) => { const { tourne } = suite.at(-1); const apres = suite.slice(suite.findIndex((g) => g.tourne !== undefined)); return { loin: Math.max(...apres.map(({ x }) => x)) - tourne, ms: 80 * apres.findIndex(({ vx }) => vx < 0) }; });
    dire(Math.round(trop[0].loin) === 55 && Math.round(trop[1].loin) === 50 && vues.glace[3].gens.every(({ suite, mort }) => !mort && suite.some(({ sol }) => sol === 'glace')), `glace : au demi-tour, ${trop.map(({ loin, ms }) => `${loin.toFixed(0)} px en ${(ms / 1000).toFixed(1)} s`).join(', et en boule ')} : ce qu'il a choisi`);
}
{
    const chocs = vues.rebonds.map(({ gens: [{ suite }] }) => suite.at(-1).chocs.length);
    const recul = vues.reculs.rebonds.map(({ px }) => px);
    dire(chocs.every((n) => n === 2) && vues.rebonds.every(({ gens: [{ pres, suite }] }) => pres > 1 && suite.at(-1).x > 497) && recul[1] > recul[0] && recul[3] < 8, `boule : deux chocs dans les quatre, sans jamais traverser un arbre ; elle recule de ${recul.map((r) => r.toFixed(0)).join(', ')} px`);
}
{
    const [toad, etoile, fantome, rien] = vues.surprises;
    dire(vues.surprises.every(({ gens: [{ suite, pres }] }) => suite.at(-1).chocs.length === 1 && pres > 1) && toad.gens[0].repas === 1 && toad.gens[1].mort && etoile.gens[1].mort && etoile.gens[0].suite.at(-1).forme === 'boule' && fantome.gens[1].mort && rien.gens.length === 1, "arbre : la boule y bute sans le traverser ; Bowser mange le Toad, l'étoile le remet en boule, il prend le fantôme");
    const chute = vues.chute.slice(vues.chute.findIndex((h) => h > 0 && h < 92)); // depuis qu'il se décroche
    const sol = chute.findIndex((h, k) => k && h > chute[k - 1]);
    const saut = Math.max(...chute.slice(sol));
    dire(Math.abs(10 * sol - 430) < 40 && saut > 10 && saut < 16 && chute.at(-1) === 0, `arbre : le Toad tombe de 92 px en ${(10 * sol / 1000).toFixed(2)} s, rebondit de ${saut.toFixed(0)} px, puis ne bouge plus`);
}
{
    const [couchees, fouille, pres, score] = vues.limiteDesFougeres;
    const cache = (c) => (c.gens[0].suite.filter((g) => g.cache).length * 80) / 1000;
    const touches = (c) => c.gens[0].coups;
    dire(cache(couchees) < cache(score) - 1 && couchees.uses && !score.uses, `fougères 1 : elles se couchent, et il n'est caché que ${cache(couchees).toFixed(1)} s, au lieu de ${cache(score).toFixed(1)}`);
    dire(touches(score) === 0 && touches(fouille) >= 1 && touches(pres) >= 1 && cache(score) > 4, `fougères 2 et 3 : les Mario l'y trouvent, ${touches(fouille)} et ${touches(pres)} fois ; en 4, jamais, mais le score s'arrête ${cache(score).toFixed(1)} s`);
    const [suivent, rentre] = vues.limiteDesTuyaux;
    dire(suivent.gens.every(({ suite }) => suite.some(({ dansTuyau }) => dansTuyau === 1)), 'tuyaux 1 : les deux Mario passent par le tuyau après lui');
    dire(rentre.rentres.some(Boolean) && !rentre.rentres.at(-1) && rentre.gens.slice(1).every(({ suite }) => suite.every(({ dansTuyau }) => !dansTuyau)) && rentre.gens[0].suite.filter((g, k, tous) => k && g.dansTuyau === 1 && tous[k - 1].dansTuyau !== 1).length === 1, 'tuyaux 2 : il y passe une fois, le tuyau rentre dans le sol, puis ressort');
}
{
    const [aPied, enBoule, auFeu, eux] = vues.fougeres;
    dire(aPied.gens.slice(1).every(({ suite }) => suite.some(({ perdu }) => perdu)) && enBoule.plies && !aPied.plies && enBoule.choses.every(({ feu }) => feu === undefined) && auFeu.choses.every(({ feu }) => feu !== undefined) && eux.gens.slice(1).every(({ pres }) => pres < 1), `fougères : on s'y cache, la boule les couche, les ${auFeu.choses.length} touffes brûlent, et les Mario y passent`);
    const [un, deux, trois, quatre] = vues.tuyaux;
    dire([un, deux].every(({ gens }) => gens[0].suite.some(({ dansTuyau }) => dansTuyau === 1)) && [trois, quatre].every(({ gens, choses }) => gens.every(({ suite, pres }) => suite.every(({ dansTuyau }) => !dansTuyau) && pres > 1) && choses.every(({ feu }) => feu === undefined)), 'tuyau : Bowser et la boule y passent, il ne brûle pas, et les Mario le contournent');
}
{
    const perdus = mario('cachette').map((m) => m.reduce((s, { suite }) => s + suite.filter(({ perdu }) => perdu).length, 0));
    dire(perdus.slice(0, 3).every((n) => n === 0) && perdus[3] > 40, `cachette : en 4 seulement, les Mario le perdent de vue, ${((80 * perdus[3]) / 2000).toFixed(1)} s chacun`);
}
{
    const brules = vues.feu.map(({ choses }) => choses.filter(({ feu }) => feu !== undefined).length);
    dire(brules.join() === '1,1,3,0' && bowser('feu')[1].pres > 1 && vues.feu[1].choses[0].tronc, `feu : ${brules.join(', ')} arbre(s) brûlé(s) sur trois ; en 2, il contourne encore le tronc`);
}
dire(vues.tombe.map(({ choses: [e] }) => e.brise !== undefined).join() === 'false,true,false,false' && vues.tombe[2].choses[0].feu === undefined && [0, 3].every((k) => vues.tombe[k].gens.every(({ pres }) => pres > 1)), 'tombe : on la contourne, la boule la brise, le feu ne lui fait rien');
dire(espaces.coinces === 0 && colles.coinces > 0, `obstacles espacés de ${espaces.ecart} px : ${espaces.coinces} Mario coincé sur ${espaces.total} ; de ${colles.ecart} px seulement : ${colles.coinces}`);
console.log(rates ? `${rates} vérification(s) ratée(s)` : 'tout est bon');
process.exit(rates ? 1 : 0);
