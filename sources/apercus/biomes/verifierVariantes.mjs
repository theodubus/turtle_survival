// Vérifie les variantes des biomes, en moins d'une minute : chaque aspect boucle sans saut et reste calme, et chaque règle fait ce que dit le titre de sa case, en la comparant aux trois autres ; la vase se voit, la crue monte et descend, il neige puis il ne neige plus. Puis la réponse donnée à l'humain : des obstacles assez espacés ne coincent aucun Mario, et des obstacles collés, si.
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
            suite: images.map((i) => i.gens[k]).filter((g) => g.vu && g.mort === undefined).map(({ x, y, vx, sol, cap, perdu, elan, haut = 0, etape, forme, tourne, dansTuyau = 0 }) => ({ x, y, vx, sol, cap, perdu: Boolean(perdu), elan: Boolean(elan), haut, etape, forme, tourne, dansTuyau })),
            pres: Math.min(...images.flatMap((i) => elements.map((e, c) => (i.choses[c].brise === undefined && i.choses[c].couche === undefined && (i.choses[c].feu === undefined || i.choses[c].tronc) && i.gens[k].vu ? Math.hypot(i.gens[k].x - e.x, (i.gens[k].y - e.y) / PLAT) / e.rayon : Infinity)))) }));
        return { gens, choses: images.at(-1).choses, plies: images.some((i) => i.choses.some(({ plie }) => plie !== undefined)) };
    });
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

// Ce qu'on voit de la vase : combien de pixels chaque effet change, par rapport à la même scène sans lui, au milieu du passage. Et l'eau de la crue, la neige qui tombe, à chaque instant.
const visibles = ouvrir().then((vue) => vue.evaluate(async () => {
    const [effets, scenes, variantes] = await Promise.all(['effets', 'scenes', 'variantes'].map((nom) => import(`/sources/apercus/biomes/${nom}.js`)));
    const pinceau = (width, height) => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
    const { largeur, hauteur, dessiner } = await effets.preparer('boue');
    const ctx = pinceau(largeur, hauteur);
    dessiner(ctx, 5600);
    const [l, h] = scenes.CASE;
    const cases = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => new Uint32Array(ctx.getImageData(i * (largeur - l), (j * hauteur) / 2 + scenes.TITRE, l, h).data.buffer));
    // sans aucun effet, un pixel est celui de la plupart des quatre cases
    const effetsVus = cases.map((une, k) => une.reduce((n, p, o) => n + (cases.filter((c, q) => q !== k && c[o] === p).length === 0 ? 1 : 0), 0));
    return { effetsVus, crue: [0, 0.15, 0.58, 0.97].map((u) => variantes.niveau(u * 12800)), neige: [0, 0.1, 0.5, 0.9].map((u) => variantes.averse(u * 12800)) };
}));

const toutes = ['melanges', 'aspectsForet', 'entreDeux', 'ambiances', 'lisiere', 'neiges', 'neigeParfois', 'lande'];
const [moitie, autre, vues, [espaces, colles], { effetsVus, crue, neige }] = await Promise.all([aspects(toutes.filter((_, k) => k % 2 === 0)), aspects(toutes.filter((_, k) => k % 2)), effets, coincer([90, 45]), visibles]);
await navigateur.close();

for (const { nom, raccord, auPlus, charge } of [...moitie, ...autre]) dire(raccord <= 1.05 * auPlus && charge <= 1 / 7, `${nom} : ${pourCent(raccord)} des pixels changent au raccord, ${pourCent(auPlus)} au plus d'une image à la suivante ; ${pourCent(charge)} de contours, pour 14,3 % au plus`);

const bowser = (nom) => vues[nom].map(({ gens }) => gens[0]);
const mario = (nom) => vues[nom].map(({ gens }) => gens.filter(({ qui }) => qui === 'mario'));
const vitesse = (suite) => { const [a, b] = [suite[0], suite.at(-1)]; return (1000 * Math.hypot(b.x - a.x, b.y - a.y)) / (80 * (suite.length - 1)); };
const dans = ({ suite }) => suite.filter(({ sol }) => sol);
dire(bowser('boue').every((g) => Math.abs(vitesse(dans(g)) - 37.5) < 3) && mario('boue').every((m) => m.every((g) => Math.abs(vitesse(dans(g)) - 32) < 4)), `vase : dans les quatre, Bowser y fait ${vitesse(dans(bowser('boue')[0])).toFixed(0)} px par seconde au lieu de 75, et les Mario la moitié aussi`);
dire(effetsVus.every((n) => n > 350), `vase : chaque effet se voit, ${effetsVus.join(', ')} px à lui seul`);
dire(crue[0] === 0 && crue[1] === 0 && crue[2] === 1 && crue[3] === 0, `crue : basse, puis haute, puis basse (${crue.join(', ')})`);
dire(neige[0] === 0 && neige[1] === 0 && neige[2] === 1 && neige[3] === 0, `neige : rien, puis tout, puis rien (${neige.join(', ')})`);
dire(bowser('cactus').every(({ coups }) => coups === 1) && mario('cactus').every((m) => m.some(({ mort }) => mort)) && bowser('cactus').map(({ suite }) => suite.some(({ elan }) => elan)).join() === 'false,true,false,true', `cactus : dans les quatre, un point pour Bowser, et ${mario('cactus').map((m) => m.filter(({ mort }) => mort).length).join(', ')} Mario piqués ; il bondit en arrière en B et D`);
{
    // depuis où la touche a changé : de combien il va encore dans l'ancienne direction, px, et combien de temps, ms
    const trop = bowser('demiTour').map(({ suite }) => { const { tourne } = suite.at(-1); const apres = suite.slice(suite.findIndex((g) => g.tourne !== undefined)); return { loin: Math.max(...apres.map(({ x }) => x)) - tourne, ms: 80 * apres.findIndex(({ vx }) => vx < 0) }; });
    dire([18, 36, 55, 50].every((n, k) => Math.round(trop[k].loin) === n) && Math.abs(trop[0].ms - 550) < 90 && Math.abs(trop[1].ms - 1100) < 90, `demi-tour : ${trop.map(({ loin, ms }) => `${loin.toFixed(0)} px en ${(ms / 1000).toFixed(1)} s`).join(' ; ')}`);
}
{
    const [fougeres, tuyau, toad, abattu] = vues.idees;
    const perdu = (gens) => gens.filter(({ qui }) => qui === 'mario').map(({ suite }) => (suite.filter((g) => g.perdu).length * 80) / 1000);
    dire(perdu(fougeres.gens).every((s) => s > 2), `forêt 1 : les Mario le perdent de vue ${perdu(fougeres.gens).map((s) => s.toFixed(1)).join(' et ')} s`);
    dire(tuyau.gens[0].suite.some(({ dansTuyau }) => dansTuyau === 1) && perdu(tuyau.gens).every((s) => s > 0.5) && tuyau.gens.slice(1).every(({ suite }) => suite.every(({ dansTuyau }) => !dansTuyau)), 'forêt 2 : Bowser seul passe par le tuyau, et les Mario le perdent de vue');
    dire(toad.gens[1].mort && toad.gens[0].repas === 1 && toad.gens[0].suite.at(-1).forme === 'bowser', 'forêt 3 : la boule fait tomber un Toad, Bowser le mange');
    dire(abattu.gens.slice(1).every(({ mort }) => mort) && abattu.choses[0].couche !== undefined, `forêt 4 : l'arbre tombe sur les ${abattu.gens.length - 1} Mario`);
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
    const fins = vues.boule.map(({ choses: [e] }) => (e.brise !== undefined ? 'cassé' : e.couche !== undefined ? 'couché' : 'debout'));
    const lancee = bowser('boule').map(({ suite }) => suite.some(({ elan }) => elan));
    dire(fins.join() === 'cassé,debout,debout,couché' && lancee.join() === 'false,true,false,false' && Math.max(...bowser('boule')[1].suite.map(({ x }) => x)) < 250 && bowser('boule')[2].pres < 1, `boule : l'arbre finit ${fins.join(', ')} ; en 2 elle rebondit, en 3 elle passe au travers`);
}
{
    const brules = vues.feu.map(({ choses }) => choses.filter(({ feu }) => feu !== undefined).length);
    dire(brules.join() === '1,1,3,0' && bowser('feu')[1].pres > 1 && vues.feu[1].choses[0].tronc, `feu : ${brules.join(', ')} arbre(s) brûlé(s) sur trois ; en 2, il contourne encore le tronc`);
}
dire(vues.tombe.map(({ choses: [e] }) => e.brise !== undefined).join() === 'false,true,false,false' && vues.tombe[2].choses[0].feu === undefined && [0, 3].every((k) => vues.tombe[k].gens.every(({ pres }) => pres > 1)), 'tombe : on la contourne, la boule la brise, le feu ne lui fait rien');
dire(espaces.coinces === 0 && colles.coinces > 0, `obstacles espacés de ${espaces.ecart} px : ${espaces.coinces} Mario coincé sur ${espaces.total} ; de ${colles.ecart} px seulement : ${colles.coinces}`);
console.log(rates ? `${rates} vérification(s) ratée(s)` : 'tout est bon');
process.exit(rates ? 1 : 0);
