// Filme le feu tel que le jeu le dessinera (T-0086, T-0091) : flammes.js et animations.js, sur le canvas de Chromium. Lancé par extraites.py :
//   node sources/apercus/flammes/filmer.mjs <scène.json> <sortie>
// La scène : { flammes, largeur, hauteur, echelle, images, pas, bowsers }, `flammes` étant le dossier de leur feuille et de leur table ; chaque Bowser { dossier, animation,
// suite, souffle, serie, x, y, duree, graine } : `dossier`, celui de sa feuille et de sa table (chargerPersonnage) ; `animation`, son corps qui souffle ; `suite`, s'il en a une,
// la boucle qu'il joue après, dès sa deuxième pose, la première étant celle où il finit de souffler. Face à Mario (T-0118), un Bowser a aussi `portees`, où son feu
// s'arrête à chaque image, et `enfin`, { animation, serie, quand, depuis } : à `quand` ms, il quitte tout pour cette animation, prise à `depuis` ms. Celle du geyser a aussi `sol`, l'échelle du sol
// du jeu, qu'elle a pour fond ; `geysers`, [{ nom, x, y, premier, graine }], `premier` étant l'instant où il crache ; et `marcheurs`, [{ dossier,
// animation, serie, x, y, vitesse }], en px par seconde. La sortie reçoit <n>.png, sur fond transparent s'il n'y a pas de sol, une image toutes
// les `pas` ms.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(import.meta.dirname, '..', '..', '..');
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpeg': 'image/jpeg' };
const [, , fichier, sortie] = process.argv;
const scene = { geysers: [], marcheurs: [], ...JSON.parse(readFileSync(fichier, 'utf8')) };
const dossiers = [...new Set([...scene.bowsers, ...scene.marcheurs].map((b) => b.dossier))];

const navigateur = await chromium.launch();
const page = await navigateur.newPage();
await page.route('**/*', (route) => {
    const chemin = decodeURIComponent(new URL(route.request().url()).pathname);
    if (chemin === '/') return route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><canvas></canvas>' });
    const [, personnage] = chemin.match(/^\/personnage(\d+)\//) ?? [];
    if (chemin.startsWith('/flammes/')) return route.fulfill({ contentType: TYPES[extname(chemin)], body: readFileSync(join(scene.flammes, chemin.split('/').pop())) });
    const ou = personnage === undefined ? join(RACINE, chemin) : join(dossiers[personnage], chemin.split('/').pop());
    return route.fulfill({ contentType: TYPES[extname(ou)], body: readFileSync(ou) });
});
page.on('pageerror', (erreur) => { throw erreur; });
await page.goto('http://film.test/');
const images = await page.evaluate(async ({ largeur, hauteur, echelle, images: total, pas, sol, bowsers, geysers, marcheurs, rangs }) => {
    const { chargerPersonnage, dessinerAnimation, serieDe } = await import('/animations.js');
    const { dessinerGeyser, dessinerSouffles, dessinerTrou, gueuleDe, momentDuSouffle } = await import('/flammes.js');
    const flammes = await chargerPersonnage('/flammes');
    const personnages = await Promise.all(rangs.map((k) => chargerPersonnage(`/personnage${k}`)));
    const canvas = Object.assign(document.querySelector('canvas'), { width: largeur * echelle, height: hauteur * echelle });
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const herbe = new Image();
    if (sol) await new Promise((ok, echec) => { Object.assign(herbe, { onload: ok, onerror: echec, src: '/assets/ground.jpeg' }); });
    return Array.from({ length: total }, (_, i) => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (sol) {
            ctx.imageSmoothingEnabled = true;
            ctx.drawImage(herbe, 0, 0, herbe.width * sol * echelle, herbe.height * sol * echelle);
            ctx.imageSmoothingEnabled = false;
        }
        const place = ({ x, y }) => ({ x: x * echelle, y: y * echelle, echelle });
        for (const g of geysers) dessinerTrou(ctx, flammes, g.nom, place(g));
        for (const g of geysers) dessinerGeyser(ctx, flammes, g.nom, { temps: i * pas - g.premier, graine: g.graine, ...place(g) });
        for (const { personnage, animation, serie, x, y, vitesse } of marcheurs) {
            dessinerAnimation(ctx, personnages[personnage], animation, { serie, temps: i * pas, ...place({ x: x + (vitesse * i * pas) / 1000, y }) });
        }
        for (const { personnage, animation, suite, souffle: nom, serie, x, y, duree, graine, portees, enfin } of bowsers) {
            const { corps, feu } = momentDuSouffle(flammes, nom, { serie, temps: i * pas, duree });
            const ou = { x: x * echelle, y: y * echelle, echelle };
            const qui = personnages[personnage];
            const apres = corps - serieDe(qui, animation, serie).duree;
            const [geste, temps] = suite && apres >= 0 ? [suite, apres + serieDe(qui, suite, serie).poses[0][3]] : [animation, corps];
            const lui = () => (enfin && i * pas >= enfin.quand
                ? dessinerAnimation(ctx, qui, enfin.animation, { serie: enfin.serie, temps: i * pas - enfin.quand + enfin.depuis, ...ou })
                : dessinerAnimation(ctx, qui, geste, { serie, temps, ...ou }));
            const flamme = () => dessinerSouffles(ctx, flammes, [{ nom, serie, temps: feu, duree, graine, portee: portees?.[i], ...ou }]);
            for (const dessiner of gueuleDe(flammes, nom, serie).derriere ? [flamme, lui] : [lui, flamme]) dessiner();
        }
        return canvas.toDataURL('image/png').split(',')[1];
    });
}, { ...scene, ...Object.fromEntries(['bowsers', 'marcheurs'].map((cle) => [cle, scene[cle].map((b) => ({ ...b, personnage: dossiers.indexOf(b.dossier) }))])), rangs: dossiers.map((_, k) => k) });
await navigateur.close();
mkdirSync(sortie, { recursive: true });
images.forEach((image, i) => writeFileSync(join(sortie, `${i}.png`), Buffer.from(image, 'base64')));
