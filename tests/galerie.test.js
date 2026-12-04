// La galerie des versions finales des animations (B-0034, D-0085) : galerie/
// suit assets/. Chaque animation de assets/ y a son GIF, que la page
// galerie/README.md montre ; le manifeste galerie/galerie.json garde
// l'empreinte de ses frames quand le GIF a été fait, et ce test la recalcule
// sur assets/ : une animation absente, en trop ou changée depuis son GIF
// demande de relancer `python3 outils/galerie.py`.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(RACINE, 'assets');
const GALERIE = join(RACINE, 'galerie');
const RELANCER = 'relancer `python3 outils/galerie.py`';

// L'empreinte des frames d'une animation, comme la calcule outils/galerie.py :
// chaque fichier, par ordre de nom, son nom, un octet nul, puis ses octets.
function empreinte(dossier) {
    const h = createHash('sha256');
    for (const nom of readdirSync(dossier).sort()) {
        h.update(Buffer.concat([Buffer.from(nom), Buffer.from([0])]));
        h.update(readFileSync(join(dossier, nom)));
    }
    return h.digest('hex');
}

const entrees = readdirSync(ASSETS).sort();
const animations = entrees.filter((n) => statSync(join(ASSETS, n)).isDirectory());
const images = entrees.filter((n) => statSync(join(ASSETS, n)).isFile());
const manifeste = JSON.parse(readFileSync(join(GALERIE, 'galerie.json'), 'utf8'));
const page = readFileSync(join(GALERIE, 'README.md'), 'utf8');

describe('la galerie des versions finales (B-0034)', () => {
    it('a une animation par dossier de assets/, ni plus ni moins, et chacune son GIF', () => {
        const absentes = animations.filter((n) => !(n in manifeste.animations));
        const enTrop = Object.keys(manifeste.animations).filter((n) => !animations.includes(n));
        expect(absentes, `animations de assets/ absentes de la galerie : ${RELANCER}`).toEqual([]);
        expect(enTrop, `animations de la galerie qui ne sont plus dans assets/ : ${RELANCER}`).toEqual([]);
        const gifs = readdirSync(GALERIE).filter((f) => f.endsWith('.gif')).sort();
        expect(gifs, `les GIF de galerie/ : ${RELANCER}`).toEqual(animations.map((n) => `${n}.gif`));
        expect(readdirSync(GALERIE).filter((f) => !f.endsWith('.gif')).sort()).toEqual(['README.md', 'galerie.json']);
    });

    it('a été faite sur les frames actuelles de chaque animation', () => {
        const changees = animations.filter((n) => manifeste.animations[n] !== empreinte(join(ASSETS, n)));
        expect(changees, `animations changées depuis leur GIF : ${RELANCER}`).toEqual([]);
    });

    it('range chaque animation chez son personnage, et ne dit retournées que les directions que le jeu retourne', () => {
        // chaque animation a son personnage, aucune n'en manque
        expect(Object.keys(manifeste.personnages).sort()).toEqual(animations);
        expect(animations.filter((n) => manifeste.personnages[n] === 'Les autres')).toEqual([]);
        // les animations que player.js charge sont à la tortue ; les projectiles du magikoopa, à lui
        for (const nom of ['player', 'player_up', 'player_death', 'player_fantome', 'eat_food', 'boule']) {
            expect(manifeste.personnages[nom], nom).toBe('La tortue');
        }
        for (const nom of ['boule_de_feu', 'formes_magiques']) expect(manifeste.personnages[nom], nom).toBe('Le magikoopa');
        expect(manifeste.personnages.bouffee).toBe('Les goombas');
        // retournées : le koopa (ADR-0008, D-0078) et la montée sur le balai (ADR-0008), rien
        // d'autre ; le wiggler stocke ses huit directions (ADR-0007)
        const koopa = ['vert', 'rouge', 'bleu'].flatMap((c) => [`koopa_${c}`, `koopa_${c}_rentre`]);
        expect(manifeste.retournees).toEqual({
            ...Object.fromEntries(koopa.map((n) => [n, ['hg', 'g', 'bg']])),
            magikoopa_monte_balai: ['hg', 'd', 'bg'],
        });
        for (const nom of animations) {
            const section = page.slice(page.indexOf(`### \`${nom}\``), page.indexOf(`![${nom}](${nom}.gif)`));
            expect(section.includes('retourn'), nom).toBe(nom in manifeste.retournees);
        }
    });

    it('montre chaque animation sur sa page, puis les images fixes de assets/', () => {
        for (const nom of animations) expect(page.includes(`![${nom}](${nom}.gif)`), nom).toBe(true);
        expect(manifeste.images).toEqual(images);
        for (const nom of images) {
            expect(page.includes(`src="../assets/${nom}"`), nom).toBe(true);
            expect(existsSync(join(ASSETS, nom)), nom).toBe(true);
        }
    });
});
