// Vérifie les aperçus des biomes, en moins d'une minute : les sols se répètent sans couture, chaque scène boucle sans saut et reste calme, les limites du passage ne sont ni droites ni floues, et chaque élément fait ce que la page en dit, à pied, en boule, au feu et aux Mario. Chaque mesure se fait aussi sur un cas faux, qu'elle doit refuser.
// Les variantes ont leur script, verifierVariantes.mjs. Avec un dossier, celui où apercus.py a écrit, elle lit aussi les GIF (taille, durée, boucle, poids) et la page.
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
        // sa charge : la part des pixels où la clarté saute, contour ou détail
        const vue = new Uint8ClampedArray(debut.buffer);
        const clarte = (o) => 0.299 * vue[4 * o] + 0.587 * vue[4 * o + 1] + 0.114 * vue[4 * o + 2];
        const large = largeur - 1;
        let contours = 0;
        for (let y = 0; y < hauteur - 1; y++) for (let x = 0; x < large; x++) { const o = y * largeur + x; if (Math.hypot(clarte(o + 1) - clarte(o), clarte(o + largeur) - clarte(o)) > 12) contours++; }
        mesures.push({ charge: contours / (large * (hauteur - 1)), nom, images, pas, raccord: change(avant, debut), auPlus, coupee, teintes: new Set(debut).size });
    }
    return mesures;
}, noms);
// Les interactions et la prairie ne bouclent pas : elles se jugent plus bas, par ce qui s'y passe.
const INTERACTIONS = ['rocher', 'arbre', 'cactus', 'joncs', 'vase', 'glace'];
const toutes = await une.evaluate(async () => (await import('/sources/apercus/biomes/scenes.js')).NOMS_DES_SCENES);
const noms = toutes.filter((nom) => ![...INTERACTIONS, 'prairie'].includes(nom));
const scenes = (await Promise.all([mesurer(une, noms.filter((_, k) => k % 2 === 0)), mesurer(autre, noms.filter((_, k) => k % 2))])).flat();
const pourCent = (u) => `${(100 * u).toFixed(1)} %`;
for (const { nom, raccord, auPlus, coupee } of scenes) dire(raccord <= 1.05 * auPlus && coupee > 1.05 * auPlus, `scène ${nom} : ${pourCent(raccord)} des pixels changent au raccord, ${pourCent(auPlus)} au plus d'une image à la suivante (boucle coupée au tiers : ${pourCent(coupee)})`);

// Le calme : un pixel de contour sur sept au plus. Le cas faux : le sol du jeu d'aujourd'hui, près d'un sur trois.
const LE_PLUS_CHARGE = 1 / 7;
const charges = await une.evaluate(async () => {
    const { preparer } = await import('/sources/apercus/biomes/scenes.js');
    const charge = (ctx, largeur, hauteur) => {
        const { data } = ctx.getImageData(0, 0, largeur, hauteur);
        const clarte = (o) => 0.299 * data[4 * o] + 0.587 * data[4 * o + 1] + 0.114 * data[4 * o + 2];
        let contours = 0;
        for (let y = 0; y < hauteur - 1; y++) for (let x = 0; x < largeur - 1; x++) { const o = y * largeur + x; if (Math.hypot(clarte(o + 1) - clarte(o), clarte(o + largeur) - clarte(o)) > 12) contours++; }
        return contours / ((largeur - 1) * (hauteur - 1));
    };
    const pinceau = (width, height) => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
    const { largeur, hauteur, dessiner } = await preparer('prairie');
    const ctx = pinceau(largeur, hauteur);
    dessiner(ctx, 0);
    const image = Object.assign(new Image(), { src: '/assets/ground.jpeg' });
    await image.decode();
    const sol = pinceau(Math.round(0.8 * image.width), Math.round(0.8 * image.height)); // à l'échelle du jeu
    sol.drawImage(image, 0, 0, sol.canvas.width, sol.canvas.height);
    return [{ nom: 'prairie', charge: charge(ctx, largeur, hauteur) }, { nom: 'aujourdhui', charge: charge(sol, sol.canvas.width, sol.canvas.height) }];
});
for (const { nom, charge } of [...scenes, ...charges]) dire(nom === 'aujourdhui' ? charge > LE_PLUS_CHARGE : charge <= LE_PLUS_CHARGE, `${nom === 'aujourdhui' ? "le sol d'aujourd'hui, refusé" : `scène ${nom}`} : ${pourCent(charge)} de contours, pour ${pourCent(LE_PLUS_CHARGE)} au plus`);

// Les interactions, telles que regles.js les joue. Par élément et par case (à pied, en boule, au feu, les Mario) : ce qui arrive à chacun, et à l'élément.
const jeux = Object.fromEntries(await autre.evaluate(async (elements) => {
    const { preparer } = await import('/sources/apercus/biomes/scenes.js');
    const { PLAT } = await import('/sources/apercus/biomes/regles.js');
    return Promise.all(elements.map(async (nom) => [nom, (await preparer(nom)).jeu.map(({ elements: choses, images }) => {
        const fin = images.at(-1);
        return {
            brule: fin.choses.filter(({ feu }) => feu !== undefined).length, casse: fin.choses.filter(({ brise }) => brise !== undefined).length,
            gens: fin.gens.map((g, k) => {
                const vus = images.map((i) => i.gens[k]).filter((v) => v.vu && v.mort === undefined);
                const dans = vus.filter((v) => v.sol);
                // au plus près d'un élément encore debout, en parts de son rayon
                const pres = Math.min(...images.flatMap((i) => i.choses.flatMap(({ feu, brise }, c) => (feu === undefined && brise === undefined && i.gens[k].vu ? [Math.hypot(i.gens[k].x - choses[c].x, (i.gens[k].y - choses[c].y) / PLAT) / choses[c].rayon] : []))));
                // combien de temps il va de côté quand il regarde ailleurs : il dérape
                const derape = vus.filter((v) => v.cap === 'b' && v.vx > 12).length * 80;
                return { qui: g.qui, coups: g.coups.length, mort: g.mort !== undefined, sorti: g.x < 0 || g.x > 497, pres, derape, dans: dans.length * 80, large: dans.length ? Math.max(...dans.map((v) => v.x)) - Math.min(...dans.map((v) => v.x)) : 0 };
            }),
        };
    })]));
}, INTERACTIONS));
const [aPied, enBoule, auFeu, lesMario] = [0, 1, 2, 3].map((k) => (nom) => jeux[nom][k]);
const mario = (nom) => lesMario(nom).gens.filter(({ qui }) => qui === 'mario');
for (const nom of INTERACTIONS) dire(jeux[nom].every(({ gens }) => gens.every(({ sorti, mort }) => sorti || mort)), `${nom} : personne ne reste coincé, chacun finit hors de sa case`);
for (const nom of ['rocher', 'arbre', 'cactus']) {
    dire(aPied(nom).gens[0].pres > 1 && mario(nom).every(({ pres }) => pres > 1), `${nom} : à pied, Bowser et les Mario le contournent (au plus près, ${aPied(nom).gens[0].pres.toFixed(2)} fois son rayon)`);
    const [casse, brule] = nom === 'rocher' ? [0, 0] : [1, 1];
    dire(enBoule(nom).casse === casse && enBoule(nom).gens[0].coups === 0, `${nom} : la boule ${casse ? 'le casse' : 'le contourne'}`);
    dire(auFeu(nom).brule === brule, `${nom} : ${brule ? 'il brûle' : 'il ne brûle pas'}`);
}
dire(aPied('cactus').gens[0].coups >= 1 && ['arbre', 'rocher', 'joncs', 'vase', 'glace'].every((nom) => aPied(nom).gens[0].coups === 0), `cactus : lui seul pique Bowser, ${aPied('cactus').gens[0].coups} point(s)`);
dire(mario('cactus').some(({ mort }) => mort) && ['arbre', 'rocher', 'joncs', 'vase', 'glace'].every((nom) => mario(nom).every(({ mort }) => !mort)), `cactus : lui seul pique les Mario, ${mario('cactus').filter(({ mort }) => mort).length} sur trois`);
dire(aPied('joncs').gens[0].pres < 1 && mario('joncs').some(({ pres }) => pres < 1) && enBoule('joncs').casse === 0 && auFeu('joncs').brule > 0, 'joncs : on passe au travers, la boule aussi, et ils brûlent');
const vitesse = ({ large, dans }) => (1000 * large) / dans;
dire(Math.abs(vitesse(aPied('vase').gens[0]) - 37.5) < 4 && Math.abs(vitesse(mario('vase')[0]) - 32) < 4, `vase : Bowser y fait ${vitesse(aPied('vase').gens[0]).toFixed(0)} px par seconde au lieu de 75, un Mario ${vitesse(mario('vase')[0]).toFixed(0)} au lieu de 64`);
dire(aPied('glace').gens[0].derape >= 400 && enBoule('glace').gens[0].derape >= 400, `glace : tourné vers le bas, il glisse encore de côté ${aPied('glace').gens[0].derape} ms, la boule ${enBoule('glace').gens[0].derape}`);

// La prairie : Bowser y passe par tout ce que l'humain voulait voir, et la boule touche des Mario.
const { faits, fonds, touches, bords } = await autre.evaluate(async () => {
    const { deroulerLaPrairie } = await import('/sources/apercus/biomes/scenes.js');
    const { ouEst } = await import('/sources/apercus/eau/scenes.js');
    const { lui, prise, boule, eux, duree } = deroulerLaPrairie();
    const instants = (n) => Array.from({ length: Math.floor(n / 80) }, (_, k) => 80 * k);
    return { faits: [...new Set(instants(lui.duree).map((t) => ouEst(lui, t).fait))], fonds: [...new Set(instants(boule.duree).map((t) => boule.fond(t)))], touches: eux.filter(({ touche }) => touche < duree).length, bords: [lui.avant.ou(0)[0], boule.ou(duree - prise)[0]] };
});
dire(faits.length === 3 && fonds.length === 3 && touches >= 2 && bords.every((x) => x < -540), `prairie : à pied, ${faits.join(', ')} ; en boule, ${fonds.join(', ')} ; ${touches} Mario touchés ; il entre et sort hors de l'image`);

// Le passage : chaque limite, suivie d'un bord du monde à l'autre. Une limite droite se verrait à son plus long bout droit ; un fondu, à ses milliers de teintes.
const { limites, droite } = await une.evaluate(async () => {
    const { LIMITES } = await import('/sources/apercus/biomes/scenes.js');
    const { l, h, herbeEn, neigeEn } = LIMITES;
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
    const neige = (x, y) => neigeEn(x, y) > 0;
    return { droite: juger(Array.from({ length: l }, (_, x) => 100 + 0.1 * x)), limites: { 'prairie et désert': juger(suivre(herbe, 700, 1)), 'désert et neige': juger(suivre(neige, 420, -1)), 'neige et prairie': juger(suivre(herbe, 700, -1)) } };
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
        dire(boucle && duree >= 3 && duree <= (/^05-prairie/.test(fichier) ? 22 : 13) && g.length <= 6e6 && g.readUInt16LE(6) === 1000 && g.readUInt16LE(8) === 634, `${fichier} : ${durees.length} images, ${duree} s, ${(g.length / 1e6).toFixed(2)} Mo, 1000 sur 600 sous son titre, sans fin`);
    }
    const page = existsSync(join(dossier, 'README.md')) ? readFileSync(join(dossier, 'README.md'), 'utf8') : '';
    const images = [...page.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(([, f]) => f);
    dire(page.indexOf('![') > 0 && page.indexOf('![') < 450 && images.every((f) => existsSync(join(dossier, f))), `README.md : ${page.indexOf('![')} caractères avant la première image, ${images.length} images, toutes là`);
}
console.log(rates ? `${rates} vérification(s) ratée(s)` : 'tout est bon');
process.exit(rates ? 1 : 0);
