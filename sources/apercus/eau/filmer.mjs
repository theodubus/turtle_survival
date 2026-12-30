// Filme une scène de scenes.js dans Chromium, comme le jeu la dessinerait. Lancé par apercus.py :
//   node sources/apercus/eau/filmer.mjs <scène> <sortie> [module des scènes, depuis la racine du dépôt] [nombre de pages]
// La sortie reçoit <n>.png, une image par instant, et film.json : { images, pas, dits }, dits : ce que l'aperçu écrit à chaque instant.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(import.meta.dirname, '..', '..', '..');
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpeg': 'image/jpeg' };
const [, , nom, sortie, module = '/sources/apercus/eau/scenes.js', pages = '4'] = process.argv;

const PAGES = Number(pages); // les images se partagent entre autant de pages, chacune dans son processus : la rivière se calcule pixel par pixel

async function tourner(navigateur, page) {
    const vue = await (await navigateur.newContext()).newPage();
    await vue.route('**/*', (route) => {
        const chemin = decodeURIComponent(new URL(route.request().url()).pathname);
        if (chemin === '/') return route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><canvas></canvas>' });
        return route.fulfill({ contentType: TYPES[extname(chemin)], body: readFileSync(join(RACINE, chemin)) });
    });
    vue.on('pageerror', (erreur) => { throw erreur; });
    await vue.goto('http://film.test/');
    return vue.evaluate(async ([scene, n, sur, chemin]) => {
        const { preparer } = await import(chemin);
        const { largeur, hauteur, images: total, pas: ms, dessiner, dire = () => '' } = await preparer(scene);
        const canvas = Object.assign(document.querySelector('canvas'), { width: largeur, height: hauteur });
        const ctx = canvas.getContext('2d');
        const images = [];
        for (let i = n; i < total; i += sur) {
            ctx.clearRect(0, 0, largeur, hauteur);
            dessiner(ctx, i * ms);
            images.push([i, canvas.toDataURL('image/png').split(',')[1], dire(i * ms)]);
        }
        return { total, pas: ms, images };
    }, [nom, page, PAGES, module]);
}

const navigateur = await chromium.launch();
const parts = await Promise.all(Array.from({ length: PAGES }, (_, page) => tourner(navigateur, page)));
await navigateur.close();
mkdirSync(sortie, { recursive: true });
const dits = [];
for (const [i, vue, dit] of parts.flatMap(({ images }) => images)) {
    writeFileSync(join(sortie, `${i}.png`), Buffer.from(vue, 'base64'));
    dits[i] = dit;
}
writeFileSync(join(sortie, 'film.json'), JSON.stringify({ images: parts[0].total, pas: parts[0].pas, dits }));
