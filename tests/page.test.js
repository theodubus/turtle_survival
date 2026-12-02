import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { page } from './page.js';

// L'en-tête de la page (B-0011, points f et g ; T-0027).

// La page est publiée sous un sous-chemin (`/turtle_survival/` sur GitHub
// Pages) : une icône qu'elle ne déclare pas, le navigateur la cherche à la
// racine du domaine, où elle n'est pas.
const PUBLIEE = 'https://theodubus.github.io/turtle_survival/';
const racine = join(dirname(fileURLToPath(import.meta.url)), '..');

test("l'onglet du navigateur s'intitule Turtle Survival", () => {
    expect(page.title).toBe('Turtle Survival');
});

test('la page déclare son icône par un chemin relatif, vers un fichier du dépôt', () => {
    const icones = [...page.querySelectorAll('link[rel~="icon"]')].map((lien) => lien.getAttribute('href'));
    expect(icones).toHaveLength(1);
    const [href] = icones;

    // Relatif : ni schéma, ni hôte, ni chemin depuis la racine du domaine.
    expect(href).not.toMatch(/^([a-z][a-z0-9+.-]*:|\/)/i);
    const adresse = new URL(href, PUBLIEE);
    expect(adresse.href.startsWith(PUBLIEE)).toBe(true);
    const chemin = decodeURIComponent(adresse.pathname.slice(new URL(PUBLIEE).pathname.length));
    expect(existsSync(join(racine, chemin))).toBe(true);
});
