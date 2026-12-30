// Vérifie les aperçus des biomes, en moins d'une minute : les sols se répètent sans couture, chaque scène boucle sans saut et reste calme, et les limites du passage ne sont ni droites ni floues. Chaque mesure se fait aussi sur un cas faux, qu'elle doit refuser.
// Avec un dossier, celui où apercus.py a écrit, elle lit aussi les GIF (taille, durée, boucle, poids) et la page.
//   node sources/apercus/biomes/verifier.mjs [dossier des GIF]
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(import.meta.dirname, '..', '..', '..');
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpeg': 'image/jpeg' };
const dossier = process.argv[2];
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
const [une, autre] = await Promise.all([ouvrir(), ouvrir()]);

// Les sols : d'un bord de la tuile à l'autre, les pixels ne changent pas plus que d'une ligne à sa voisine, au milieu. Le cas faux : la même tuile, coupée.
for (const { nom, x, y, coupee } of await une.evaluate(async () => {
    const { COTE, NOMS_DES_SOLS, creerSol } = await import('/sources/apercus/biomes/sols.js');
    return NOMS_DES_SOLS.map((nom) => {
        const { data } = creerSol(nom).getContext('2d').getImageData(0, 0, COTE, COTE);
        const ecart = (o, q) => (Math.abs(data[o] - data[q]) + Math.abs(data[o + 1] - data[q + 1]) + Math.abs(data[o + 2] - data[q + 2]) > 0 ? 1 : 0);
        const change = (debout, a, b) => { let n = 0; for (let k = 0; k < COTE; k++) n += debout ? ecart(4 * (k * COTE + a), 4 * (k * COTE + b)) : ecart(4 * (a * COTE + k), 4 * (b * COTE + k)); return n; };
        const auPlus = (debout) => Math.max(...Array.from({ length: 200 }, (_, k) => change(debout, 5 * k + 7, 5 * k + 8)));
        return { nom, x: change(true, COTE - 1, 0) / auPlus(true), y: change(false, COTE - 1, 0) / auPlus(false), coupee: change(true, COTE - 150, 0) / auPlus(true) };
    });
})) dire(x <= 1 && y <= 1 && coupee > 1, `sol ${nom} : au raccord, ${x.toFixed(2)} et ${y.toFixed(2)} fois ce qui change au plus entre deux lignes voisines (coupé de travers : ${coupee.toFixed(2)})`);

// Les scènes : de la dernière image à la première, il ne change pas plus de pixels que d'une image à la suivante. Le cas faux : la boucle coupée au tiers.
const mesurer = (vue, noms) => vue.evaluate(async (scenes) => {
    const { preparer } = await import('/sources/apercus/biomes/scenes.js');
    const mesures = [];
    for (const nom of scenes) {
        const { largeur, hauteur, images, pas, dessiner } = await preparer(nom);
        const ctx = Object.assign(document.createElement('canvas'), { width: largeur, height: hauteur }).getContext('2d', { willReadFrequently: true });
        const vueA = (n) => { ctx.clearRect(0, 0, largeur, hauteur); dessiner(ctx, n * pas); return new Uint32Array(ctx.getImageData(0, 0, largeur, hauteur).data.buffer); };
        const change = (a, b) => { let n = 0; for (let o = 0; o < a.length; o++) if (a[o] !== b[o]) n++; return n / a.length; };
        const debut = vueA(0);
        let [avant, auPlus, coupee] = [debut, 0, 0];
        for (let n = 1; n < images; n++) { const ici = vueA(n); auPlus = Math.max(auPlus, change(avant, ici)); if (n === Math.floor(images / 3)) coupee = change(ici, debut); avant = ici; }
        // sa charge : la part des pixels où la clarté saute, contour ou détail ; du sol d'aujourd'hui, à gauche dans `prairies`, seulement
        const vue = new Uint8ClampedArray(debut.buffer);
        const clarte = (o) => 0.299 * vue[4 * o] + 0.587 * vue[4 * o + 1] + 0.114 * vue[4 * o + 2];
        const large = nom === 'prairies' ? largeur / 2 - 4 : largeur - 1;
        let contours = 0;
        for (let y = 0; y < hauteur - 1; y++) for (let x = 0; x < large; x++) { const o = y * largeur + x; if (Math.hypot(clarte(o + 1) - clarte(o), clarte(o + largeur) - clarte(o)) > 12) contours++; }
        mesures.push({ charge: contours / (large * (hauteur - 1)), nom, images, pas, raccord: change(avant, debut), auPlus, coupee, teintes: new Set(debut).size });
    }
    return mesures;
}, noms);
const noms = await une.evaluate(async () => (await import('/sources/apercus/biomes/scenes.js')).NOMS_DES_SCENES);
const scenes = (await Promise.all([mesurer(une, noms.filter((_, k) => k % 2 === 0)), mesurer(autre, noms.filter((_, k) => k % 2))])).flat();
const pourCent = (u) => `${(100 * u).toFixed(1)} %`;
for (const { nom, raccord, auPlus, coupee } of scenes) dire(raccord <= 1.05 * auPlus && coupee > 1.05 * auPlus, `scène ${nom} : ${pourCent(raccord)} des pixels changent au raccord, ${pourCent(auPlus)} au plus d'une image à la suivante (boucle coupée au tiers : ${pourCent(coupee)})`);

// Le calme : un pixel de contour sur sept au plus. Le cas faux : le sol du jeu d'aujourd'hui, près d'un sur trois.
const LE_PLUS_CHARGE = 1 / 7;
for (const { nom, charge } of scenes) dire(nom === 'prairies' ? charge > LE_PLUS_CHARGE : charge <= LE_PLUS_CHARGE, `${nom === 'prairies' ? "le sol d'aujourd'hui, refusé" : `scène ${nom}`} : ${pourCent(charge)} de contours, pour ${pourCent(LE_PLUS_CHARGE)} au plus`);

// Le passage : chaque limite, suivie d'un bord du monde à l'autre. Une limite droite se verrait à son plus long bout droit ; un fondu, à ses milliers de teintes.
const { limites, droite } = await une.evaluate(async () => {
    const { LIMITES } = await import('/sources/apercus/biomes/scenes.js');
    const { creerSol } = await import('/sources/apercus/biomes/sols.js');
    const { l, h, herbeEn, plaqueEn } = LIMITES;
    const roche = creerSol('volcan', { large: l, haute: h, graine: 6, garder: (x, y) => plaqueEn(x, y) > 0 }).getContext('2d').getImageData(0, 0, l, h).data;
    const suivre = (la, de, sens) => Array.from({ length: l }, (_, x) => { let k = 0; while (k < h && la(x, (de + sens * k + 2 * h) % h)) k++; return k; }); // du milieu d'un biome à sa fin, colonne par colonne
    const juger = (ys) => {
        let plus = 0; // le plus long bout que l'on peut couvrir d'un trait de 3 px de large de chaque côté
        for (let a = 0; a < ys.length; a += 4) for (let b = a + plus + 1; b < ys.length; b++) {
            let tient = true;
            for (let x = a; x <= b && tient; x++) tient = Math.abs(ys[x] - (ys[a] + ((ys[b] - ys[a]) * (x - a)) / (b - a))) <= 3;
            if (tient) plus = b - a; else if (b - a > plus + 60) break;
        }
        return { bout: plus, hauteur: Math.max(...ys) - Math.min(...ys) };
    };
    const herbe = (x, y) => herbeEn(x, y) > 0;
    const pierre = (x, y) => roche[4 * (y * l + x) + 3] > 0;
    return { droite: juger(Array.from({ length: l }, (_, x) => 100 + 0.1 * x)), limites: { 'prairie et désert': juger(suivre(herbe, 700, 1)), 'désert et roche': juger(suivre(pierre, 420, -1)), 'roche et prairie': juger(suivre(herbe, 700, -1)) } };
});
for (const [nom, { bout, hauteur }] of Object.entries(limites)) dire(bout < 120 && hauteur > 60, `limite entre ${nom} : elle va et vient sur ${hauteur} px, son plus long bout droit en fait ${bout} sur 1 180 (une ligne droite : ${droite.bout})`);
const { teintes } = scenes.find(({ nom }) => nom === 'passage');
dire(teintes <= 256 && droite.bout >= 1100, `passage : ${teintes} teintes en tout dans une image, aucune née d'un fondu`);
await navigateur.close();

if (dossier) {
    for (const fichier of readdirSync(dossier).filter((f) => f.endsWith('.gif')).sort()) {
        const g = readFileSync(join(dossier, fichier));
        const durees = [];
        for (let o = 13 + 768; g[o] !== 0x3b;) { // les blocs, l'un après l'autre
            if (g[o] === 0x21) { if (g[o + 1] === 0xf9) durees.push(10 * g.readUInt16LE(o + 4)); o += 2; } else o += 11;
            while (g[o]) o += g[o] + 1;
            o++;
        }
        const duree = durees.reduce((a, b) => a + b, 0) / 1000;
        const boucle = g.indexOf('NETSCAPE2.0') > 0 && g.readUInt16LE(g.indexOf('NETSCAPE2.0') + 13) === 0;
        dire(boucle && duree >= 3 && duree <= 8 && g.length <= 6e6 && g.readUInt16LE(6) === 1000 && g.readUInt16LE(8) === 634, `${fichier} : ${durees.length} images, ${duree} s, ${(g.length / 1e6).toFixed(2)} Mo, 1000 sur 600 sous son titre, sans fin`);
    }
    const page = existsSync(join(dossier, 'README.md')) ? readFileSync(join(dossier, 'README.md'), 'utf8') : '';
    const images = [...page.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(([, f]) => f);
    dire(page.indexOf('![') > 0 && page.indexOf('![') < 450 && images.every((f) => existsSync(join(dossier, f))), `README.md : ${page.indexOf('![')} caractères avant la première image, ${images.length} images, toutes là`);
}
console.log(rates ? `${rates} vérification(s) ratée(s)` : 'tout est bon');
process.exit(rates ? 1 : 0);
