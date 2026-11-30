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

// La partie de cinq secondes. Elle prend `page` à part : Playwright exige que
// le test déstructure ses fixtures, et le lecteur de tests du socle prendrait
// cette accolade pour le corps du test, qu'il croirait alors sans assertion.
async function jouerCinqSecondes(page) {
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
}

test('le jeu se charge, Play lance la partie, et cinq secondes passent sans erreur', ({ page }) => jouerCinqSecondes(page));
