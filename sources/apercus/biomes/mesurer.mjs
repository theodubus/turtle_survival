// Mesure ce que chaque biome demande au processeur, dans Chromium : préparer une fois son sol, puis toute la scène (sol, eau, éléments), et dessiner une image. Une page neuve par scène, une scène à la fois : rien n'est déjà calculé, rien ne se gêne.
//   node sources/apercus/biomes/mesurer.mjs [ralenti, 1 par défaut ; 4 : un téléphone, à peu près] [scène…]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(import.meta.dirname, '..', '..', '..');
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpeg': 'image/jpeg' };
const [, , ralenti = '1', ...voulues] = process.argv;
const navigateur = await chromium.launch();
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
        await preparer('prairies'); // les images du jeu se chargent hors du compte, et le motif de l'eau, commun à tous, aussi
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
