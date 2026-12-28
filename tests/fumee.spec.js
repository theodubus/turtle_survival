import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

// Le test de fumée (D-0006) : le jeu chargé dans Chromium sans écran, Play
// cliqué, cinq secondes de partie, et un échec sur toute erreur de la console
// ou de la page. Les fichiers du dépôt se servent sans serveur : chaque
// requête du navigateur est interceptée et reçoit le fichier qu'elle nomme.

const RACINE = normalize(join(dirname(fileURLToPath(import.meta.url)), '..'));
const ORIGINE = 'http://turtle-survival.test';
const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.ttf': 'font/ttf',
};

// Sert un fichier du dépôt ; rien hors du dépôt, rien d'une autre origine.
async function servir(route) {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGINE) return route.abort();
    const chemin = normalize(join(RACINE, decodeURIComponent(url.pathname)));
    if (!chemin.startsWith(RACINE + sep)) return route.fulfill({ status: 403 });
    try {
        const corps = await readFile(chemin);
        return route.fulfill({
            status: 200,
            body: corps,
            contentType: TYPES[extname(chemin)] ?? 'application/octet-stream',
        });
    } catch {
        return route.fulfill({ status: 404 });
    }
}

// L'état du jeu, lu dans le module que la page a chargé : un import de la
// même adresse rend le même module.
function etatDuJeu(page) {
    return page.evaluate(async () => {
        const jeu = await import('/game.js');
        return { etape: jeu.getStage(), chrono: jeu.timerTime };
    });
}

test('le jeu se charge, Play lance la partie, et cinq secondes passent sans erreur', async ({ page }) => {
    const erreurs = [];
    page.on('console', (message) => {
        if (message.type() === 'error') erreurs.push(`console : ${message.text()}`);
    });
    page.on('pageerror', (erreur) => erreurs.push(`page : ${erreur.message}`));
    await page.route('**/*', servir);

    await page.goto(`${ORIGINE}/index.html`);
    const canvas = page.locator('#gameCanvas');
    await expect(canvas).toBeVisible();
    await expect.poll(async () => (await etatDuJeu(page)).etape).toBe('menu');

    // Le bouton Play, au centre du rectangle `playRect` de menu.js.
    const { largeur, hauteur } = await canvas.evaluate((c) => ({ largeur: c.width, hauteur: c.height }));
    await canvas.click({ position: { x: largeur / 2, y: (32 * hauteur) / 48 + 35 } });
    await expect.poll(async () => (await etatDuJeu(page)).etape, { timeout: 10_000 }).toBe('game');

    await page.waitForTimeout(5_000);

    const fin = await etatDuJeu(page);
    expect(erreurs).toEqual([]);
    expect(fin.etape).toBe('game');
    expect(fin.chrono).toBeGreaterThan(3);
});

test('la page des animations de Bowser les joue toutes, l’une après l’autre, sans se figer', async ({ page }) => {
    const erreurs = [];
    page.on('console', (message) => {
        if (message.type() === 'error') erreurs.push(`console : ${message.text()}`);
    });
    page.on('pageerror', (erreur) => erreurs.push(`page : ${erreur.message}`));
    await page.route('**/*', servir);
    // un processeur de téléphone : une image se dessine souvent entre le choix et ses cases
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 6 });

    await page.goto(`${ORIGINE}/outils/jouer.html`);
    await expect(page.locator('#series canvas')).toHaveCount(8);
    const noms = await page.locator('#animation option').evaluateAll((options) => options.map((o) => o.value));
    expect(noms.length).toBe(40);
    for (const nom of [...noms, 'marche']) {
        await page.locator('#animation').selectOption(nom);
        await page.waitForTimeout(30);
    }
    // toujours vivante : la marche change encore d'image
    await expect(page.locator('#series canvas')).toHaveCount(8);
    const dessin = () => page.locator('#series canvas').first().evaluate((c) => c.toDataURL());
    const avant = await dessin();
    await expect.poll(dessin).not.toBe(avant);
    // Dark Bowser : la même animation s'ouvre, puis chacune des siennes
    await page.locator('#personnage').selectOption('dark_bowser');
    await expect(page.locator('#animation option')).toHaveCount(19);
    await expect(page.locator('#animation')).toHaveValue('marche');
    await expect.poll(dessin).not.toBe(avant);
    for (const nom of [...await page.locator('#animation option').evaluateAll((options) => options.map((o) => o.value)), 'debout']) {
        await page.locator('#animation').selectOption(nom);
        await page.waitForTimeout(30);
    }
    await expect(page.locator('#series figcaption')).toHaveText(['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg']);
    // Mario : la même animation s'ouvre, puis chacune des siennes
    await page.locator('#personnage').selectOption('mario');
    await expect(page.locator('#animation option')).toHaveCount(38);
    await expect(page.locator('#animation')).toHaveValue('debout');
    for (const nom of [...await page.locator('#animation option').evaluateAll((options) => options.map((o) => o.value)), 'goutte_d_eau']) {
        await page.locator('#animation').selectOption(nom);
        await page.waitForTimeout(30);
    }
    await expect(page.locator('#series figcaption')).toHaveText(['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg', 'eclate']);
    // une adresse ouvre l'animation qu'elle nomme ; l'ancienne forme, celle de Bowser
    await page.goto(`${ORIGINE}/outils/jouer.html#dark_bowser/petite_boule_a_pics`);
    await expect(page.locator('#titre')).toContainText('La petite boule');
    await page.goto(`${ORIGINE}/outils/jouer.html#nage`);
    await expect(page.locator('#personnage')).toHaveValue('bowser');
    await expect(page.locator('#animation')).toHaveValue('nage');
    expect(erreurs).toEqual([]);
});

test('la lance d’eau de Mario se dessine sur un vrai canvas, ses pixels agrandis sans être lissés, et laisse le canvas comme il était', async ({ page }) => {
    await page.route('**/*', servir);
    await page.goto(`${ORIGINE}/outils/jouer.html`);
    const vus = await page.evaluate(async () => {
        const { JETS, dessinerJet } = await import('/jets.js');
        const ctx = Object.assign(document.createElement('canvas'), { width: 400, height: 200 }).getContext('2d');
        const fini = dessinerJet(ctx, 'lance', { serie: 'd', temps: 800, duree: JETS.lance.duree, x: 40, y: 140, echelle: 2, graine: 1 });
        const teintes = {};
        const { data } = ctx.getImageData(0, 0, 400, 200);
        for (let o = 0; o < data.length; o += 4) if (data[o + 3]) teintes[data.slice(o, o + 4).join()] = (teintes[data.slice(o, o + 4).join()] ?? 0) + 1;
        return { fini, teintes, lisse: ctx.imageSmoothingEnabled, bout: [...ctx.getImageData(40 + 2 * (12 + JETS.lance.portee), 140 - 2 * 19, 1, 1).data] };
    });
    // les quatre teintes de l'eau, opaques, et aucune autre : lissée, elle en aurait d'entre-deux ; un pixel en fait quatre, à l'échelle 2
    expect(Object.keys(vus.teintes).sort()).toEqual(['180,255,255,255', '255,255,255,255', '82,197,255,255', '98,246,255,255']);
    expect(Object.values(vus.teintes).filter((n) => n < 200 || n % 4)).toEqual([]);
    expect(vus.bout).toEqual([82, 197, 255, 255]);
    expect([vus.fini, vus.lisse]).toEqual([false, true]);
});
