// Filme une scène de scenes.js dans Chromium, comme le jeu la dessinerait. Lancé par apercus.py :
//   node sources/apercus/eau/filmer.mjs <scène> <sortie>
// La sortie reçoit <n>.png, une image par instant, et film.json : { images, pas }.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(import.meta.dirname, '..', '..', '..');
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpeg': 'image/jpeg' };
const [, , nom, sortie] = process.argv;

const navigateur = await chromium.launch();
const page = await navigateur.newPage();
await page.route('**/*', (route) => {
    const chemin = decodeURIComponent(new URL(route.request().url()).pathname);
    if (chemin === '/') return route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><canvas></canvas>' });
    return route.fulfill({ contentType: TYPES[extname(chemin)], body: readFileSync(join(RACINE, chemin)) });
});
page.on('pageerror', (erreur) => { throw erreur; });
await page.goto('http://film.test/');
const { images, pas } = await page.evaluate(async (scene) => {
    const { preparer } = await import('/sources/apercus/eau/scenes.js');
    const { largeur, hauteur, images: total, pas: ms, dessiner } = await preparer(scene);
    const canvas = Object.assign(document.querySelector('canvas'), { width: largeur, height: hauteur });
    const ctx = canvas.getContext('2d');
    return { pas: ms, images: Array.from({ length: total }, (_, i) => {
        ctx.clearRect(0, 0, largeur, hauteur);
        dessiner(ctx, i * ms);
        return canvas.toDataURL('image/png').split(',')[1];
    }) };
}, nom);
await navigateur.close();
mkdirSync(sortie, { recursive: true });
images.forEach((vue, i) => writeFileSync(join(sortie, `${i}.png`), Buffer.from(vue, 'base64')));
writeFileSync(join(sortie, 'film.json'), JSON.stringify({ images: images.length, pas }));
