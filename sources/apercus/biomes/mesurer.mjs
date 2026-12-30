// Mesure ce que chaque biome demande au processeur, dans Chromium : préparer une fois son sol, puis toute la scène (sol, eau, éléments), et dessiner une image. Une page neuve par scène, une scène à la fois : rien n'est déjà calculé, rien ne se gêne.
//   node sources/apercus/biomes/mesurer.mjs [ralenti, 1 par défaut ; 4 : un téléphone, à peu près] [scène…]
// `regles`, à la place d'une scène : ce que les règles des éléments (regles.js) prennent à chaque image du jeu, pour 70 Mario et 30 éléments, plus qu'un écran n'en aurait.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(import.meta.dirname, '..', '..', '..');
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpeg': 'image/jpeg' };
const [, , ralenti = '1', ...voulues] = process.argv;
const navigateur = await chromium.launch();
if (voulues.includes('regles')) {
    const page = await navigateur.newPage();
    await page.route('**/*', (route) => { const chemin = new URL(route.request().url()).pathname; return route.fulfill(chemin === '/' ? { contentType: 'text/html', body: '<!DOCTYPE html>' } : { contentType: TYPES[extname(chemin)], body: readFileSync(join(RACINE, chemin)) }); });
    await page.goto('http://mesure.test/');
    await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: Number(ralenti) });
    const ms = await page.evaluate(async () => {
        const { REGLES, pousser } = await import('/sources/apercus/biomes/regles.js');
        const elements = Array.from({ length: 30 }, (_, k) => ({ x: 100 + (k % 6) * 160, y: 80 + Math.floor(k / 6) * 110, rayon: 25, regle: REGLES[['arbre', 'rocher', 'cactus'][k % 3]] }));
        const eux = Array.from({ length: 70 }, (_, k) => ({ forme: 'mario', x: (k * 137) % 1000, y: (k * 89) % 600, vx: 0, vy: 0 }));
        const images = 3000;
        const chrono = (avancer) => {
            const debut = performance.now();
            for (let n = 0; n < images; n++) for (const g of eux) { const [dx, dy] = [500 - g.x, 300 - g.y]; const loin = Math.sqrt(dx * dx + dy * dy) || 1; avancer(g, dx / loin, dy / loin, n); if (loin < 30) { g.x = (n * 137) % 1000; g.y = (n * 89) % 600; } }
            return (performance.now() - debut) / images;
        };
        const carte = Uint8Array.from({ length: 1000 * 600 }, (_, o) => (o % 7 ? 0 : 1)); // le genre du sol, un nombre par pixel
        const cas = {
            tout: (g, x, y, n) => pousser(g, [64 * x, 64 * y], n % 3 ? null : 'glace', elements, 16),
            aujourdhui: (g, x, y) => { g.x += x; g.y += y; }, // la formule du jeu : tout droit vers Bowser
            zones: (g, x, y) => pousser(g, [64 * x, 64 * y], carte[Math.floor(g.y) * 1000 + Math.floor(g.x)] ? 'glace' : null, [], 16),
        };
        for (const avancer of Object.values(cas)) chrono(avancer); // une fois pour rien : le navigateur compile
        return Object.fromEntries(Object.entries(cas).map(([nom, avancer]) => [nom, chrono(avancer)]));
    });
    console.log(`regles ${ms.tout.toFixed(3)} ms par image du jeu, processeur ralenti ${ralenti} fois ; les zones seules ${ms.zones.toFixed(3)} ; la formule d'aujourd'hui ${ms.aujourdhui.toFixed(3)}`);
    await navigateur.close();
    process.exit(0);
}
for (const nom of voulues.length ? voulues : ['marais', 'plage', 'desert', 'neige', 'volcan', 'foret', 'passage']) {
    const page = await (await navigateur.newContext()).newPage();
    await page.route('**/*', (route) => {
        const chemin = decodeURIComponent(new URL(route.request().url()).pathname);
        if (chemin === '/') return route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html>' });
        return route.fulfill({ contentType: TYPES[extname(chemin)], body: readFileSync(join(RACINE, chemin)) });
    });
    await page.goto('http://mesure.test/');
    await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: Number(ralenti) });
    const { sol, scene, images } = await page.evaluate(async (n) => {
        const { NOMS_DES_SOLS, creerSol } = await import('/sources/apercus/biomes/sols.js');
        const { preparer } = await import('/sources/apercus/biomes/scenes.js');
        const { motifA } = await import('/sources/apercus/eau/eau.js');
        const chrono = async (faire) => { const debut = performance.now(); const rendu = await faire(); return [performance.now() - debut, rendu]; };
        await preparer('foret'); // les images du jeu se chargent hors du compte, et le motif de l'eau, commun à tous, aussi
        for (let t = 0; t < 3200; t += 80) motifA(t);
        const duSol = NOMS_DES_SOLS.includes(n) ? (await chrono(() => creerSol(n)))[0] : NaN;
        const [deLaScene, { largeur, hauteur, pas, dessiner }] = await chrono(() => preparer(n));
        const ctx = Object.assign(document.createElement('canvas'), { width: largeur, height: hauteur }).getContext('2d');
        const temps = [];
        for (let k = 0; k < 24; k++) temps.push((await chrono(() => { dessiner(ctx, k * pas); ctx.getImageData(0, 0, 1, 1); }))[0]);
        return { sol: duSol, scene: deLaScene, images: temps.slice(4) };
    }, nom);
    console.log(`${nom.padEnd(8)} sol ${Number.isNaN(sol) ? '   —' : sol.toFixed(0).padStart(4)} ms · toute la scène ${scene.toFixed(0).padStart(4)} ms · une image ${images.sort((a, b) => a - b)[images.length >> 1].toFixed(1).padStart(5)} ms, toutes les 80`);
    await page.close();
}
await navigateur.close();
