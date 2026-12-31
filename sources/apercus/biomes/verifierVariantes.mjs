// Vérifie les variantes des biomes, en moins d'une minute : chaque aspect boucle sans saut et reste calme, et chaque règle fait ce que dit le titre de sa case, en la comparant aux autres ; la boule roule dans la vase sans à-coups, le marécage va peu à peu de la terre à l'eau, la promenade va à l'allure du jeu, il neige puis il ne neige plus. Puis la réponse donnée à l'humain : des obstacles assez espacés ne coincent aucun Mario, et des obstacles collés, si.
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
            suite: images.map((i) => i.gens[k]).filter((g) => g.vu && g.mort === undefined).map(({ x, y, vx, sol, perdu, elan, haut = 0, forme, tourne, cache, chocs = [], dansTuyau = 0, profond, etourdi, avale }) => ({ x, y, vx, sol, perdu: Boolean(perdu), elan: Boolean(elan), haut, forme, tourne, cache: Boolean(cache), chocs, dansTuyau, profond, etourdi: etourdi !== undefined, avale: avale !== undefined })),
            pres: Math.min(...images.flatMap((i) => elements.map((e, c) => (i.choses[c].brise === undefined && i.choses[c].rentre === undefined && i.choses[c].feu === undefined && i.gens[k].vu ? Math.hypot(i.gens[k].x - e.x, (i.gens[k].y - e.y) / PLAT) / e.rayon : Infinity)))) }));
        return { gens, choses: images.at(-1).choses, massifs: images.at(-1).fourres, spores: images.filter((i, n) => n && i.fourres.some((m, k) => m.spores !== undefined && images[n - 1].fourres[k].spores === undefined)).length, rentres: images.map((i) => i.choses[0]?.rentre !== undefined && i.choses[0].rentre < i.choses[0].revient) };
    });
    // de plus près, une image toutes les 10 ms : le premier recul de chacun, et la chute du Toad
    const pres = async (nom) => (await preparer(nom)).jeu.map(({ rejouer }) => rejouer(10).map(({ gens }) => gens));
    const reculs = (cases) => cases.map((images) => { const lui = images.map(([g]) => g); const k = lui.findIndex(({ elan }) => elan); const fin = lui.findIndex((g, n) => n > k && !g.elan); const elan = lui.slice(k, fin); return { px: Math.hypot(lui[fin].x - lui[k].x, lui[fin].y - lui[k].y), haut: Math.max(...elan.map(({ haut = 0 }) => haut)) }; });
    vues.reculs = { cactus: reculs((await pres('cactus')).slice(0, 1)), rebonds: reculs(await pres('rebonds')) };
    const { trou } = await import('/sources/apercus/biomes/effets.js');
    const { jouer } = await import('/sources/apercus/biomes/regles.js');
    vues.toutDroit = jouer({ ...trou(false), acteurs: [{ qui: 'bowser', chemin: [[60, 146], [440, 146]] }], duree: 11200 }).map(({ gens: [g] }) => g);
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

// La boule dans la vase : d'une image à la suivante, de combien elle avance, tourne et s'enfonce. La neige qui tombe, à chaque instant. La carte du marécage : la part d'eau de chaque zone, d'après son humidité, et de combien l'humidité change d'un pixel au suivant. La promenade : son allure, sur la terre et dans l'eau, et si la seconde partie reprend où la première finit. Et les poses allongées de Mario.
const visibles = ouvrir().then((vue) => vue.evaluate(async () => {
    const [effets, scenes, variantes, boue] = await Promise.all(['effets', 'scenes', 'variantes', 'boue'].map((nom) => import(`/sources/apercus/biomes/${nom}.js`)));
    const { jeu } = await scenes.preparer('vase');
    const dansLaVase = scenes.genreDuSol(scenes.etaler((await import('/sources/apercus/biomes/sols.js')).creerSol('marais', { graine: 5 }), ...scenes.VASE, ...scenes.CASE), 'vase', ['vase', 'seche']);
    const profondeur = boue.profondeurDe(...scenes.CASE, (x, y) => dansLaVase(x, y) === 'vase');
    const suite = jeu[1].images.map(({ gens: [g] }) => g).filter((g) => g.vu);
    const paires = suite.slice(1).map((g, k) => [suite[k], g]).filter(([a, b]) => a.cap === b.cap && [a, b].every(({ x }) => x > 0 && x < scenes.CASE[0]));
    const boule = { tourne: paires.map(([a, b]) => b.marche - a.marche), chute: Math.max(...paires.map(([a, b]) => Math.abs((b.sol === 'vase' ? profondeur(b.x, b.y) : 0) - (a.sol === 'vase' ? profondeur(a.x, a.y) : 0)))) };
    const { humide, mouille } = variantes.carteDuMarais();
    const zones = [0, 1, 2].map(() => [0, 0]);
    let pente = 0;
    for (let k = 0; k < 40000; k++) { const [x, y] = [(k * 7919) % 6000, (k * 104729) % 6100]; const u = humide(x, y); const z = zones[u < 0.25 ? 0 : u > 0.75 ? 2 : 1]; z[0]++; if (mouille(x, y)) z[1]++; pente = Math.max(pente, Math.abs(humide(x + 1, y) - u)); }
    const marais = { parts: zones.map(([n, eau]) => eau / n), tailles: zones.map(([n]) => n / 40000), pente };
    const droit = variantes.marcher([[0, 0], [300, 0], [600, 0]], (x) => (x < 300 ? 1 : 62 / 75));
    const [un, deux] = [await variantes.preparer('promenade1'), await variantes.preparer('promenade2')];
    const pinceau = Object.assign(document.createElement('canvas'), { width: un.largeur, height: un.hauteur }).getContext('2d', { willReadFrequently: true });
    const image = ({ dessiner }, t) => { dessiner(pinceau, t); return new Uint32Array(pinceau.getImageData(0, 0, un.largeur, un.hauteur).data.buffer); };
    const [fin, reprise] = [image(un, un.images * un.pas), image(deux, 0)];
    const { mario } = await scenes.chargerLieux();
    const hauteDe = (canvas) => { const { width, height } = canvas; const { data } = canvas.getContext('2d').getImageData(0, 0, width, height); const lignes = Array.from({ length: height }, (_, y) => data.subarray(4 * y * width, 4 * (y + 1) * width).some((v, k) => k % 4 === 3 && v > 0)); return lignes.filter(Boolean).length; };
    return { boule, marais, neige: [0, 0.1, 0.5, 0.9].map((u) => variantes.averse(u * 12800)), allonge: ['h', 'b', 'd'].map((cap) => hauteDe(effets.coucher(mario, cap).image)),
        promenade: { terre: droit.ou(2000)[0] / 2, eau: (droit.ou(6000)[0] - droit.ou(5000)[0]), suite: fin.every((v, o) => v === reprise[o]), fini: deux.trajet.duree - 2000 - 2 * 6400 } };
}));

const toutes = ['neiges', 'neigeParfois', 'aspectsForet', 'ambiances', 'lande'];
const [moitie, autre, vues, [espaces, colles], { boule, marais, neige, allonge, promenade }] = await Promise.all([aspects(toutes.filter((_, k) => k % 2 === 0)), aspects(toutes.filter((_, k) => k % 2)), effets, coincer([90, 45]), visibles]);
await navigateur.close();

for (const { nom, raccord, auPlus, charge } of [...moitie, ...autre]) dire(raccord <= 1.05 * auPlus && charge <= 1 / 7, `${nom} : ${pourCent(raccord)} des pixels changent au raccord, ${pourCent(auPlus)} au plus d'une image à la suivante ; ${pourCent(charge)} de contours, pour 14,3 % au plus`);

const bowser = (nom) => vues[nom].map(({ gens }) => gens[0]);
const mario = (nom) => vues[nom].map(({ gens }) => gens.filter(({ qui }) => qui === 'mario'));
dire(boule.tourne.every((ms) => ms === 80) && boule.chute < 0.55, `vase : la boule change de pose à chaque image, et s'enfonce d'une image à la suivante de ${pourCent(boule.chute)} de sa profondeur au plus, jamais d'un coup`);
{ const { parts, tailles, pente } = marais; dire(parts[0] < parts[1] && parts[1] < parts[2] && parts[2] - parts[0] > 0.45 && tailles.every((n) => n > 0.12) && pente < 0.02, `marécage : ${parts.map(pourCent).join(', ')} d'eau dans les zones sèches, entre les deux et mouillées, qui font ${tailles.map(pourCent).join(', ')} du monde ; d'un pixel au suivant, l'humidité change de ${pourCent(pente)} au plus`); }
dire(Math.abs(promenade.terre - 75) < 1 && Math.abs(promenade.eau - 62) < 1 && promenade.suite && promenade.fini > 0, `promenade : ${promenade.terre.toFixed(0)} px par seconde sur la terre et ${promenade.eau.toFixed(0)} dans l'eau, comme dans le jeu ; la seconde partie reprend à l'image où la première finit`);
dire(neige[0] === 0 && neige[1] === 0 && neige[2] === 1 && neige[3] === 0, `neige : rien, puis tout, puis rien (${neige.join(', ')})`);
{
    const [aPied, enBoule, auFeu, eux] = vues.cactus;
    const [recul] = vues.reculs.cactus;
    dire(aPied.gens[0].coups === 2 && recul.px > 14 && recul.px < 22 && recul.haut < 6 && enBoule.choses[0].brise !== undefined && enBoule.gens[0].coups === 0 && auFeu.choses[0].feu !== undefined, `cactus : Bowser s'y pique deux fois et recule de ${recul.px.toFixed(0)} px, d'un saut de ${recul.haut.toFixed(0)} ; la boule le casse, et il brûle`);
    dire([eux, ...vues.fins].every(({ gens }) => gens.length === 4 && gens.every(({ mort }) => mort)), 'cactus : les quatre Mario s\'y piquent, de chaque côté, dans les deux fins');
    dire(allonge[0] === allonge[1] && allonge[0] >= 34 && allonge[2] < 24, `Mario allongé : ${allonge[0]} px vers le haut et ${allonge[1]} vers le bas, autant que debout quand il nage ; de côté, il en fait ${allonge[2]} de haut`);
}
{
    const [un, deux, enBoule, eux] = vues.sables;
    const fond = (c) => Math.max(...c.gens[0].suite.map(({ profond }) => profond));
    dire(fond(un) === 44 && un.gens[0].coups >= 1 && un.gens[0].suite.at(-1).x > 440, `sables 1 : arrêté, il s'enfonce jusqu'au cou, y perd ${un.gens[0].coups} point(s), puis en sort`);
    dire(vues.toutDroit.at(-1).coups.length === 0 && vues.toutDroit.at(-1).x > 430, `sables 1 : tout droit, par le milieu, il s'enfonce de ${Math.max(...vues.toutDroit.map(({ profond }) => profond)).toFixed(0)} px sur 44, et en sort sans perdre de point`);
    dire(deux.gens[0].coups === 1 && deux.gens[0].suite.filter(({ avale }, k, s) => avale && !s[k - 1].avale).length === 1 && deux.gens[0].suite.at(-1).x < 150, 'sables 2 : arrêté, il est tiré au milieu, avalé une fois et recraché ; au bord, il traverse');
    dire(fond(enBoule) === 0 && enBoule.gens[0].suite.some(({ sol }) => sol) && eux.gens.slice(1).every(({ mort }) => mort) && eux.gens[0].coups === 0, `sables : la boule ne s'enfonce pas, et les ${eux.gens.length - 1} Mario y disparaissent`);
}
{
    // depuis où la touche a changé : de combien il va encore dans l'ancienne direction, px, et combien de temps, ms
    const trop = bowser('glace').slice(0, 2).map(({ suite }) => { const { tourne } = suite.at(-1); const apres = suite.slice(suite.findIndex((g) => g.tourne !== undefined)); return { loin: Math.max(...apres.map(({ x }) => x)) - tourne, ms: 80 * apres.findIndex(({ vx }) => vx < 0) }; });
    dire(Math.round(trop[0].loin) === 55 && Math.round(trop[1].loin) === 50 && vues.glace[3].gens.every(({ suite, mort }) => !mort && suite.some(({ sol }) => sol === 'glace')), `glace : au demi-tour, ${trop.map(({ loin, ms }) => `${loin.toFixed(0)} px en ${(ms / 1000).toFixed(1)} s`).join(', et en boule ')} : ce qu'il a choisi`);
}
{
    const chocs = vues.rebonds.map(({ gens: [{ suite }] }) => suite.at(-1).chocs.length);
    const recul = vues.reculs.rebonds.map(({ px }) => Math.round(px));
    dire(vues.rebonds.every(({ gens: [{ pres, suite }] }) => pres > 1 && suite.at(-1).x > 497) && chocs.join() === '2,1,1,1' && Math.abs(recul[2] - 30) <= 2 && Math.abs(recul[3] - 75) <= 2 && recul[1] > 1.8 * recul[0], `boule : elle ne traverse jamais l'arbre ; de côté, elle recule de ${recul[0]} et ${recul[1]} px, et bute ${chocs[0]} et ${chocs[1]} fois ; de face, de ${recul[2]} et ${recul[3]} px`);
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
    const [freine, cachent, spores, mord] = vues.fougeres;
    const cache = (c) => (c.gens[0].suite.filter((g) => g.cache).length * 80) / 1000;
    const dedans = ({ x, y }) => ((x - 262) / 90) ** 2 + ((y - 168) / 36) ** 2 < 1;
    const allure = (g) => { const la = g.suite.filter(dedans); return Math.max(...la.slice(1).map((b, k) => 12.5 * Math.hypot(b.x - la[k].x, b.y - la[k].y))); };
    dire(cache(freine) === 0 && freine.gens.slice(1).some((g) => g.suite.some(dedans)) && freine.gens.slice(1).every((g) => allure(g) < 24) && allure(freine.gens[0]) > 70, `fougères 1 : Bowser y va à ${allure(freine.gens[0]).toFixed(0)} px par seconde, les Mario à ${allure(freine.gens[1]).toFixed(0)}, et il n'est jamais caché`);
    dire(cachent.gens[0].repas === 1 && cachent.gens[0].coups === 1 && cache(cachent) === 0, 'fougères 2 : Bowser mange le Toad qui en sort, et le Mario le touche');
    dire(spores.spores === 1 && spores.gens.slice(1).every(({ suite }) => suite.some(({ etourdi }) => etourdi)) && cache(spores) === 0, 'fougères 3 : elles lâchent leurs spores une fois, et les trois Mario en sont étourdis');
    dire(cache(mord) > 1.8 && cache(mord) < 2.5 && mord.gens[0].coups === 1 && mord.gens.slice(1).every(({ suite }) => suite.some(({ perdu }) => perdu)), `fougères 4 : il y est caché ${cache(mord).toFixed(1)} s, puis mordu`);
}
{
    const passages = ({ suite }) => suite.filter(({ dansTuyau }, k) => k && dansTuyau === 1 && suite[k - 1].dansTuyau !== 1).length;
    dire(vues.tuyau.every(({ gens }) => passages(gens[0]) === 2 && gens.slice(1).every((g) => passages(g) === 0)), 'tuyau : Bowser et la boule le prennent deux fois, les Mario jamais');
    const absent = vues.tuyau.map(({ rentres }) => { const de = rentres.indexOf(true); const a = rentres.indexOf(false, de); return [de, a]; });
    dire(absent.every(([de, a]) => de > 0 && a > de && a < 100), `tuyau : il rentre dans le sol, et en ressort ${absent.map(([de, a]) => ((80 * (a - de)) / 1000).toFixed(1)).join(' et ')} s après, bien avant la fin`);
}
{
    const perdus = mario('cachette').map((m) => m.reduce((s, { suite }) => s + suite.filter(({ perdu }) => perdu).length, 0));
    dire(perdus.slice(0, 3).every((n) => n === 0) && perdus[3] > 40, `cachette : en 4 seulement, les Mario le perdent de vue, ${((80 * perdus[3]) / 2000).toFixed(1)} s chacun`);
}
dire(vues.tombe.map(({ choses: [e] }) => e.brise !== undefined).join() === 'false,true,false,false' && vues.tombe[2].choses[0].feu === undefined && [0, 3].every((k) => vues.tombe[k].gens.every(({ pres }) => pres > 1)), 'tombe : on la contourne, la boule la brise, le feu ne lui fait rien');
dire(espaces.coinces === 0 && colles.coinces > 0, `obstacles espacés de ${espaces.ecart} px : ${espaces.coinces} Mario coincé sur ${espaces.total} ; de ${colles.ecart} px seulement : ${colles.coinces}`);
console.log(rates ? `${rates} vérification(s) ratée(s)` : 'tout est bon');
process.exit(rates ? 1 : 0);
