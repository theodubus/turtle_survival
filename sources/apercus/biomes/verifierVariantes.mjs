// Vérifie les variantes des biomes, en moins d'une minute : chaque aspect boucle sans saut et reste calme, et chaque règle fait ce que dit le titre de sa case, en la comparant aux trois autres. Puis la réponse donnée à l'humain : des obstacles assez espacés ne coincent aucun Mario, et des obstacles collés, si.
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
        const gens = images.at(-1).gens.map((fin, k) => ({ qui: fin.qui, coups: fin.coups.length, gains: fin.gains.length, mort: fin.mort !== undefined,
            suite: images.map((i) => i.gens[k]).filter((g) => g.vu && g.mort === undefined).map(({ x, y, vx, sol, cap, perdu, elan, haut = 0, etape }) => ({ x, y, vx, sol, cap, perdu: Boolean(perdu), elan: Boolean(elan), haut, etape })),
            pres: Math.min(...images.flatMap((i) => elements.map((e, c) => (i.choses[c].brise === undefined && i.choses[c].couche === undefined && (i.choses[c].feu === undefined || i.choses[c].tronc) && i.gens[k].vu ? Math.hypot(i.gens[k].x - e.x, (i.gens[k].y - e.y) / PLAT) / e.rayon : Infinity)))) }));
        return { gens, choses: images.at(-1).choses };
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

const toutes = ['aspectsMarais', 'aspectsPlage', 'aspectsDesert', 'aspectsNeige', 'aspectsVolcan', 'aspectsForet', 'prairies', 'chateau', 'champignons', 'lande'];
const [moitie, autre, vues, [espaces, colles]] = await Promise.all([aspects(toutes.filter((_, k) => k % 2 === 0)), aspects(toutes.filter((_, k) => k % 2)), effets, coincer([90, 45])]);
await navigateur.close();

for (const { nom, raccord, auPlus, charge } of [...moitie, ...autre]) dire(raccord <= 1.05 * auPlus && charge <= 1 / 7, `${nom} : ${pourCent(raccord)} des pixels changent au raccord, ${pourCent(auPlus)} au plus d'une image à la suivante ; ${pourCent(charge)} de contours, pour 14,3 % au plus`);

const bowser = (nom) => vues[nom].map(({ gens }) => gens[0]);
const mario = (nom) => vues[nom].map(({ gens }) => gens.filter(({ qui }) => qui === 'mario'));
const vitesse = (suite) => { const [a, b] = [suite[0], suite.at(-1)]; return (1000 * Math.hypot(b.x - a.x, b.y - a.y)) / (80 * (suite.length - 1)); };
const dans = ({ suite }) => suite.filter(({ sol }) => sol);
{
    const [un, deux, trois, quatre] = bowser('vase');
    const lents = mario('vase').map(([m]) => vitesse(dans(m)));
    dire(Math.abs(vitesse(dans(un)) - 37.5) < 3 && Math.abs(lents[0] - 32) < 4, `vase 1 : Bowser y fait ${vitesse(dans(un)).toFixed(0)} px par seconde, un Mario ${lents[0].toFixed(0)}`);
    const [debut, fin] = [dans(deux).slice(0, 8), dans(deux).slice(-8)].map(vitesse);
    dire(debut > 1.8 * fin, `vase 2 : ${debut.toFixed(0)} px par seconde en y entrant, ${fin.toFixed(0)} à la fin`);
    const sorti = trois.suite.slice(trois.suite.findLastIndex(({ sol }) => sol) + 2);
    dire(vitesse(sorti.slice(0, 28)) < 40 && vitesse(un.suite.slice(un.suite.findLastIndex(({ sol }) => sol) + 2).slice(0, 10)) > 70, `vase 3 : ${vitesse(sorti.slice(0, 28)).toFixed(0)} px par seconde encore après en être sorti`);
    dire(dans(quatre).length === 0 && Math.abs(lents[3] - 32) < 4, 'vase 4 : elle ne retient que les Mario');
}
{
    const large = bowser('vague').map(({ suite }) => suite.reduce((s, { x, y }) => s + (x - 300) * 0.9 + (y - 135) * 0.44, 0) / suite.length);
    dire(large[1] < large[0] - 3 && large[2] > large[0] + 3 && large[3] === large[0], `vagues : Bowser est en moyenne ${(large[0] - large[1]).toFixed(0)} px plus haut sur le sable avec la 2, ${(large[2] - large[0]).toFixed(0)} px plus au large avec la 3, et au même endroit avec la 4`);
    dire(mario('vague').map((m) => m.filter(({ mort }) => mort).length).join() === '0,0,0,2', 'vagues : la 4 seule emporte les Mario');
}
dire(bowser('cactus').map(({ coups }) => Math.min(1, coups)).join() === '1,0,1,0' && bowser('cactus').map(({ gains }) => gains).join() === '0,0,0,1' && mario('cactus').map((m) => m.some(({ mort }) => mort)).join() === 'false,false,true,false', `cactus : il pique en 1 et 3, rend un point en 4, et ${mario('cactus')[2].filter(({ mort }) => mort).length} Mario y disparaissent en 3`);
{
    const derape = ({ suite }) => suite.filter(({ cap, vx, sol }) => sol && cap === 'b' && vx > 12).length * 80;
    const [un, deux, trois, quatre] = bowser('glace');
    const droit = dans(deux).map((g, k, l) => (k ? Math.atan2(g.y - l[k - 1].y, g.x - l[k - 1].x) : 0)).slice(2);
    dire(derape(un) >= 400, `glace 1 : tourné vers le bas, il glisse encore de côté ${derape(un)} ms`);
    dire(droit.every((a) => Math.abs(a - droit[0]) < 0.02), 'glace 2 : il file tout droit');
    dire(Math.abs(vitesse(dans(trois).slice(0, 10)) - 135) < 6 && derape(trois) === 0, `glace 3 : ${vitesse(dans(trois).slice(0, 10)).toFixed(0)} px par seconde au lieu de 75, sans déraper`);
    dire(derape(quatre) === 0 && dans(quatre).length === 0 && mario('glace')[3].every((m) => dans(m).length > 0), 'glace 4 : seuls les Mario la sentent');
}
{
    const [un, deux, trois, quatre] = bowser('lave');
    const morts = mario('lave').map((m) => m.filter(({ mort }) => mort).length);
    dire(un.coups >= 1 && morts[0] === 3, `lave 1 : ${un.coups} point(s) de moins, et les trois Mario y disparaissent`);
    dire(!dans(deux).length && !deux.coups && !morts[1] && mario('lave')[1].every((m) => !dans(m).length), 'lave 2 : personne n\'y entre');
    dire(trois.coups === 1 && Math.max(...trois.suite.map(({ haut }) => haut)) > 40 && !morts[2] && trois.suite.at(-1).x > 497, 'lave 3 : un bond, un point de moins, et tous arrivent de l\'autre côté');
    dire(quatre.coups === 0 && morts[3] === 3, 'lave 4 : rien pour Bowser, et les trois Mario y disparaissent');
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
dire(vues.rebond.slice(0, 2).every(({ gens }) => gens[0].suite.some(({ elan }) => elan)) && mario('rebond')[3].some(({ suite }) => suite.some(({ elan }) => elan)) && vues.rebond[2].choses[0].feu !== undefined && vues.rebond.every(({ gens }) => gens.every(({ suite }) => suite.at(-1).x < 0 || suite.at(-1).x > 497)), 'champignon : il renvoie Bowser, la boule et les Mario, brûle, et personne n\'y reste');
dire(vues.pierres.map(({ choses: [e] }) => e.brise !== undefined).join() === 'false,true,false,true' && [0, 2].every((k) => vues.pierres[k].gens.every(({ pres }) => pres > 1)), 'colonne et tombe : on les contourne, et la boule les brise');
dire(espaces.coinces === 0 && colles.coinces > 0, `obstacles espacés de ${espaces.ecart} px : ${espaces.coinces} Mario coincé sur ${espaces.total} ; de ${colles.ecart} px seulement : ${colles.coinces}`);
console.log(rates ? `${rates} vérification(s) ratée(s)` : 'tout est bon');
process.exit(rates ? 1 : 0);
