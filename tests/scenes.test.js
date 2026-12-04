// Les scènes d'animations (B-0036) : scenes/ suit assets/ et settings.js.
// Chaque scène a son GIF, que la page scenes/README.md montre ; le manifeste
// scenes/scenes.json garde l'empreinte des animations qu'elle emploie, que ce
// test recalcule sur assets/ : une animation changée depuis la scène demande
// de relancer `python3 outils/scenes.py`. Les valeurs que outils/scenes.py
// reprend de settings.js (la chenille, l'attaque du magikoopa) doivent y
// rester égales.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { getSettings } from '../settings.js';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(RACINE, 'assets');
const SCENES = join(RACINE, 'scenes');
const RELANCER = 'relancer `python3 outils/scenes.py`';

// L'empreinte des frames d'une animation, comme la calculent outils/scenes.py
// et outils/galerie.py : chaque fichier, par ordre de nom, son nom, un octet
// nul, puis ses octets.
function empreinte(dossier) {
    const h = createHash('sha256');
    for (const nom of readdirSync(dossier).sort()) {
        h.update(Buffer.concat([Buffer.from(nom), Buffer.from([0])]));
        h.update(readFileSync(join(dossier, nom)));
    }
    return h.digest('hex');
}

// Les durées des images d'un GIF, en ms : chaque image porte la sienne dans
// l'extension de contrôle graphique (0x21 0xF9) qui la précède, en centièmes
// de seconde. Le fichier se lit bloc par bloc, pour ne rien prendre dans les
// données compressées des images.
function durees(octets) {
    const table = (paquet) => (paquet & 0x80 ? 3 * 2 ** ((paquet & 7) + 1) : 0);
    let i = 13 + table(octets[10]);
    const sauterSousBlocs = () => {
        while (octets[i] !== 0) i += octets[i] + 1;
        i += 1;
    };
    const resultat = [];
    let duree = null;
    while (octets[i] !== 0x3b) {
        if (octets[i] === 0x21) {
            if (octets[i + 1] === 0xf9) duree = octets.readUInt16LE(i + 4) * 10;
            i += 2;
            sauterSousBlocs();
        } else if (octets[i] === 0x2c) {
            i += 10 + table(octets[i + 9]) + 1;
            sauterSousBlocs();
            resultat.push(duree);
            duree = null;
        } else {
            throw new Error(`bloc GIF inattendu (${octets[i]}) à l’octet ${i}`);
        }
    }
    return resultat;
}

const manifeste = JSON.parse(readFileSync(join(SCENES, 'scenes.json'), 'utf8'));
const page = readFileSync(join(SCENES, 'README.md'), 'utf8');
const script = readFileSync(join(RACINE, 'outils', 'scenes.py'), 'utf8');
// Une constante Python du script, lue comme JSON : `NOM = [1, 2]` ou `NOM = 280`.
const constante = (nom) => JSON.parse(script.match(new RegExp(`^${nom} = (.+)$`, 'm'))[1].replace(/\(/g, '[').replace(/\)/g, ']'));

describe('les scènes (B-0036)', () => {
    it('sont les quatre que l’humain a décrites, chacune son GIF sur la page, et rien d’autre dans scenes/', () => {
        expect(Object.keys(manifeste)).toEqual(['cage', 'magikoopa', 'chenille', 'koopa']);
        for (const nom of Object.keys(manifeste)) {
            expect(existsSync(join(SCENES, `${nom}.gif`)), nom).toBe(true);
            expect(page.includes(`(${nom}.gif)`), nom).toBe(true);
        }
        expect(readdirSync(SCENES).sort()).toEqual([...Object.keys(manifeste).map((n) => `${n}.gif`), 'README.md', 'scenes.json'].sort());
    });

    it('ne posent aucune image plus courte que IMAGE_MIN, que les visionneuses ralentiraient (D-0089)', () => {
        // Une image de 10 ms, les visionneuses la tiennent 100 ms : la scène
        // saccade. IMAGE_MIN, la plus courte que le script pose, n’en est pas.
        const minimum = constante('IMAGE_MIN');
        expect(minimum).toBeGreaterThanOrEqual(20);
        for (const nom of Object.keys(manifeste)) {
            const images = durees(readFileSync(join(SCENES, `${nom}.gif`)));
            expect(images.length, nom).toBeGreaterThan(1);
            const courtes = images.filter((d) => d === null || d < minimum);
            expect(courtes, `${nom} : des images de moins de ${minimum} ms, ${RELANCER}`).toEqual([]);
        }
    });

    it('n’emploient que des animations de assets/, telles qu’elles sont aujourd’hui', () => {
        for (const [scene, animations] of Object.entries(manifeste)) {
            for (const [nom, attendue] of Object.entries(animations)) {
                expect(existsSync(join(ASSETS, nom)), `${scene} : ${nom} absente de assets/`).toBe(true);
                expect(empreinte(join(ASSETS, nom)), `${scene} : ${nom} a changé depuis la scène, ${RELANCER}`).toBe(attendue);
            }
        }
    });

    it('enchaînent les animations que chaque scène raconte', () => {
        const emploie = (scene) => Object.keys(manifeste[scene]);
        expect(emploie('cage')).toEqual(expect.arrayContaining(['goomba_cage', 'goomba']));
        expect(emploie('magikoopa')).toEqual(
            expect.arrayContaining(['magikoopa', 'magikoopa_attaque_feu', 'boule_de_feu', 'goomba', 'goomba_feu', 'goomba_feu_envol',
                'goomba_feu_monte', 'goomba_feu_tombe', 'bouffee', 'magikoopa_monte_balai', 'magikoopa_vol']),
        );
        const morceaux = (couleur) => [`wiggler_tete${couleur}`, ...[1, 2, 3, 4].map((k) => `wiggler_anneau${couleur}_${k}`)];
        expect(emploie('chenille').sort()).toEqual([...morceaux(''), ...morceaux('_rouge')].sort());
        expect(emploie('koopa')).toEqual(
            expect.arrayContaining(['koopa_vert', 'koopa_vert_rentre', 'koopa_vert_carapace', 'koopa_vert_carapace_vite', 'goomba', 'bouffee']),
        );
    });

    it('posent la chenille et l’attaque du magikoopa avec les valeurs de settings.js', () => {
        const { wiggler, magikoopa } = getSettings().entities;
        expect(constante('W_ECARTS')).toEqual(wiggler.ecarts);
        expect(constante('W_LEVEE_TETE')).toBe(wiggler.leveeTete);
        expect(constante('W_CADENCE')).toEqual(wiggler.cadence);
        expect(constante('W_PAS')).toBe(wiggler.pas);
        expect(constante('W_PAS_COLERE')).toBe(wiggler.colere.pas);
        expect(constante('W_RETARD')).toEqual(wiggler.retard);
        expect(constante('W_LEVEE_ANNEAUX')).toEqual(wiggler.leveeAnneaux);
        expect(constante('W_ORDRE')).toBe(wiggler.ordre);
        expect(constante('W_ARRET')).toBe(wiggler.colere.arret);
        const { duree, rouge, tremblement } = wiggler.colere.clignotement;
        expect(constante('W_CLIGNO')).toEqual([duree, rouge, tremblement]);
        expect(constante('W_SAUT')).toEqual([wiggler.colere.saut.duree, wiggler.colere.saut.hauteurs]);
        const feu = magikoopa.attaques.feu;
        expect(constante('M_FEU')).toEqual({
            preparation: feu.preparation,
            coup: feu.coup,
            apres: feu.apres,
            tir: feu.tir.d,
            vitesse: feu.projectile.vitesse,
            image: feu.projectile.image,
        });
    });
});
