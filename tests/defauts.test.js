// Le chercheur de défauts des aperçus (T-0071) : outils/defauts.js, sur des GIF que le test encode, dont il connaît les
// défauts, et sur les aperçus de la planche 9.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { extraireRecette, lirePng } from '../outils/planches.js';
import { SEUILS, casesDuGif, chercherDefauts, defautsDeLaCase, imagesDeLaCase, lireGif, mesurer, tour } from '../outils/defauts.js';

const APERCUS = join(dirname(fileURLToPath(import.meta.url)), '..', 'sources', 'apercus');
const PALETTE = [[236, 232, 222], [226, 221, 209], [40, 40, 40], [200, 60, 60], [60, 160, 60], [70, 90, 200], [250, 240, 120], [120, 60, 160]];
const [LARGEUR, HAUTEUR, CASE] = [520, 270, 120];

// Un GIF sans compression : des codes de 4 bits, la table vidée avant qu'ils n'en demandent 5.
function ecrireGif(images) {
    const mot = (n) => [n & 255, n >> 8];
    const octets = [...Buffer.from('GIF89a'), ...mot(LARGEUR), ...mot(HAUTEUR), 0x82, 0, 0, ...PALETTE.flat()];
    for (const { pixels, duree } of images) {
        octets.push(0x21, 0xf9, 4, 0, ...mot(duree / 10), 0, 0, 0x2c, 0, 0, 0, 0, ...mot(LARGEUR), ...mot(HAUTEUR), 0, 3);
        const codes = [];
        pixels.forEach((p, i) => (i % 6 ? codes.push(p) : codes.push(8, p)));
        codes.push(9);
        if (codes.length % 2) codes.push(0);
        const donnees = [];
        for (let i = 0; i < codes.length; i += 2) donnees.push(codes[i] | (codes[i + 1] << 4));
        for (let i = 0; i < donnees.length; i += 255) {
            const bloc = donnees.slice(i, i + 255);
            octets.push(bloc.length, ...bloc);
        }
        octets.push(0);
    }
    return Uint8Array.from([...octets, 0x3b]);
}

// Une image de l'aperçu : une case par personnage, quatre par rangée, chacun décalé de (dx, dy) pixels de la planche, le bras
// levé de bras ; une graine change tout son dessin.
function image(personnages, duree = 80) {
    const pixels = new Array(LARGEUR * HAUTEUR).fill(0);
    const poser = (x, y, c) => {
        pixels[y * LARGEUR + x] = c;
    };
    personnages.forEach(({ dx = 0, dy = 0, bras = 0, graine = 0 }, k) => {
        const x0 = 5 + (k % 4) * (CASE + 10);
        const y0 = 10 + (k >> 2) * (CASE + 10);
        for (let y = y0; y < y0 + CASE; y++) for (let x = x0; x < x0 + CASE; x++) poser(x, y, 1);
        const dessin = (x, y, l, h, c) => {
            for (let j = 0; j < 2 * h; j++) for (let i = 0; i < 2 * l; i++) poser(x0 + 60 + 2 * (x + dx) + i, y0 + 116 + 2 * (y + dy) + j, 2 + ((c(i >> 1, j >> 1) - 2 + graine * (1 + (i >> 1) + (j >> 1))) % 6));
        };
        dessin(-10, -40, 20, 32, (i, j) => 2 + ((i * 3 + j * 5 + ((i * j) >> 2)) % 6));
        dessin(-8, -8, 6, 8, (i, j) => 2 + ((i + 2 * j) % 5));
        dessin(2, -8, 6, 8, (i, j) => 2 + ((2 * i + j) % 5));
        dessin(10, -30 - bras, 4, 6, () => 6);
        dessin(-14, -30 - bras, 4, 6, () => 6);
    });
    return { pixels, duree };
}

const genres = (gif) => chercherDefauts(gif).map((d) => `${d.genre} ${d.case}`);

describe('le chercheur de défauts des aperçus', () => {
    it('lit un GIF : ses images entières, leurs durées, ses cases', () => {
        const attendues = [image([{}, {}]), image([{ bras: 2 }, {}], 120)];
        const gif = lireGif(ecrireGif(attendues));
        expect([gif.largeur, gif.hauteur, gif.images.map((i) => i.duree)]).toEqual([LARGEUR, HAUTEUR, [80, 120]]);
        gif.images.forEach(({ pixels }, k) => {
            expect([...pixels]).toEqual(attendues[k].pixels.map((p) => (PALETTE[p][0] << 16) | (PALETTE[p][1] << 8) | PALETTE[p][2]));
        });
        expect(casesDuGif(gif)).toEqual([5, 135].map((x) => ({ x, y: 10, largeur: CASE, hauteur: CASE })));
        // la seconde case ne change pas : ses deux images n'en font qu'une, de leur durée ensemble
        expect(casesDuGif(gif).map((c) => imagesDeLaCase(gif, c).map((i) => i.duree))).toEqual([[80, 120], [200]]);
    });

    it('ne dit rien d’un personnage centré qui bouge les bras', () => {
        expect(chercherDefauts(ecrireGif([0, 1, 2, 3, 2, 1].map((bras) => image([{ bras }, { bras: 3 - bras }]))))).toEqual([]);
    });

    it('trouve le personnage décentré, et dit de combien', () => {
        const gif = ecrireGif([0, 1, 2].map((bras) => image([{ bras }, { bras, dx: 6 }])));
        const defauts = chercherDefauts(gif);
        expect(defauts.map((d) => `${d.genre} ${d.case}`)).toEqual(['décentré 2']);
        expect(defauts[0].mesure).toBeCloseTo(6, 0);
        expect(defauts[0].texte).toContain('à droite');
    });

    it('trouve celui dont les pieds glissent, et l’image où regarder', () => {
        const pas = [0, 0, 1, 2, 3, 4, 5];
        const images = pas.map((dx, i) => image([{ bras: i % 3 }, { bras: i % 3, dx }], i === pas.length - 1 ? 600 : 80));
        const defauts = chercherDefauts(ecrireGif(images));
        expect(defauts.map((d) => `${d.genre} ${d.case}`)).toEqual(['glisse 2']);
        expect([defauts[0].mesure, defauts[0].image]).toEqual([5, 7]);
        // sous le seuil, rien : la planche elle-même bouge d'un ou deux pixels
        const petits = pas.map((_, i) => image([{ bras: i % 3 }, { bras: i % 3, dx: Math.min(i, SEUILS.pieds - 1) }], i === pas.length - 1 ? 600 : 80));
        expect(genres(ecrireGif(petits))).toEqual([]);
    });

    it('trouve la boule qui se déplace en tournant sur elle-même', () => {
        // un dessin tout autre à chaque image, comme une carapace qui culbute
        const boule = (tours) => tours.map(([graine, dx]) => ({ graine, dx }));
        expect(genres(ecrireGif(boule([[1, 0], [2, 0], [3, 0], [4, 0]]).map((b) => image([b, {}]))))).toEqual([]);
        expect(genres(ecrireGif(boule([[1, 0], [2, 3], [3, 6], [4, 3]]).map((b) => image([{ graine: b.graine }, b]))))).toEqual(['décentré 2', 'glisse 2']);
    });

    it('trouve, entre huit directions, celle qui finit son tour avant les autres', () => {
        const tours = (court) => Array.from({ length: 4 }, (_, i) => image(Array.from({ length: 8 }, (_, k) => ({ bras: k === 2 ? i % court : i }))));
        expect(genres(ecrireGif(tours(4)))).toEqual([]);
        const [defaut, ...reste] = chercherDefauts(ecrireGif(tours(2)));
        expect(reste).toEqual([]);
        expect([defaut.genre, defaut.case, defaut.mesure]).toEqual(['rythme', 3, 2]);
        expect(defaut.texte).toBe('un tour en 160 ms, 320 en case 1, 2, 4, 5, 6, 7, 8');
    });

    it('mesure le déplacement d’une image à la suivante, et le tour d’une boucle', () => {
        const gif = lireGif(ecrireGif([image([{}, {}]), image([{ dx: 2, dy: -1 }, { bras: 1 }]), image([{}, {}]), image([{ dx: 2, dy: -1 }, { bras: 1 }])]));
        const [gauche, droite] = casesDuGif(gif).map((c) => imagesDeLaCase(gif, c));
        const { passages } = mesurer(gauche, true);
        expect(passages.map((p) => [p.dx, p.dy].map((v) => v + 0))).toEqual([[-2, 1], [2, -1], [-2, 1], [2, -1]]);
        expect(passages[0].part).toBeLessThan(0.05);
        expect([tour(gauche), tour(droite)]).toEqual([160, 160]);
        expect(defautsDeLaCase(mesurer(droite, true), true)).toEqual([]);
    });

    it('sur la planche 9, ne trouve plus ni aperçu décentré ni glissement au-delà de ceux qu’on a regardés', () => {
        const dossier = join(APERCUS, 'dark-bowser');
        const trouves = readdirSync(dossier).filter((f) => f.endsWith('.gif')).sort()
            .flatMap((f) => chercherDefauts(readFileSync(join(dossier, f))).map((d) => `${f.split('-')[0]} ${d.genre} ${d.case}`));
        // 02 commence par quelques particules, à côté du corps qu'elles font ; en 06 et 07, le corps pivote et les jambes ou la pointe
        // de brume avec lui, comme dans le coup de poing validé du classique, et la planche le fait reculer quand il arme, avancer
        // quand il frappe ; la marche, comme celle du classique (D-0150, D-0152) ; en 09 et 16, de trois quarts dos, sa queue ou sa brume,
        // comme dans le souffle de feu validé du classique (D-0163)
        expect(trouves).toEqual(['02 décentré 1', '02 décentré 2', '06 glisse 5', '06 glisse 7', '09 glisse 1', '09 glisse 3', '16 glisse 1', '16 glisse 3', 'essai glisse 7', 'essai glisse 9']);
    }, 30_000);   // il lit tous les GIF : plus de 5 s dans la CI

    // Un aperçu de la planche 9 et ses cases, lu une fois : 06 et ses huit directions en prennent une seconde.
    const lus = new Map();
    const lire = (fichier) => {
        if (!lus.has(fichier)) {
            const gif = lireGif(readFileSync(join(APERCUS, 'dark-bowser', fichier)));
            lus.set(fichier, { gif, cases: casesDuGif(gif) });
        }
        return lus.get(fichier);
    };
    // Une de ses cases, comptée depuis 1, en rangées, de gauche à droite.
    const caseDe = (fichier, k) => {
        const { gif, cases } = lire(fichier);
        return imagesDeLaCase(gif, cases[k - 1]);
    };

    // La case d'une direction de 06, en rose des vents : il en avait quatre, il en a huit (D-0155).
    const en06 = (direction) => {
        const { cases } = lire('06-coup-de-poing-en-flottant.gif');
        return 1 + (cases.length === 4 ? ['h', 'g', 'd', 'b'] : ['hg', 'h', 'hd', 'g', 'd', 'bg', 'b', 'bd']).indexOf(direction);
    };

    it('en 06, les trois poings sortent, restent tendus et rentrent aux mêmes images (D-0142)', () => {
        // de quand à quand, en ms, la case garde à peu près la pose qu'elle a à l'instant donné
        const tenue = (suite, instant) => {
            let t = 0;
            const debuts = suite.map(({ duree }) => (t += duree) - duree);
            const pose = suite[debuts.findLastIndex((d) => d <= instant)];
            const pareilles = suite.map((im, i) => i).filter((i) => mesurer([suite[i], pose], false).passages[0].part < 0.45);
            return [debuts[pareilles[0]], debuts[pareilles.at(-1)] + suite[pareilles.at(-1)].duree];
        };
        const [h, g, d, b] = ['h', 'g', 'd', 'b'].map((k) => tenue(caseDe('06-coup-de-poing-en-flottant.gif', en06(k)), 1360));
        expect(d).toEqual(g);
        expect(b).toEqual(g);
        expect(h).toEqual(g);
        expect(g).toEqual([1040, 1760]);
    });

    it('la marche recolorée garde le museau et le menton de Dark Bowser debout, sans trait ni pixel de plus autour (D-0142)', () => {
        // le bord droit de la tête, rangée par rangée, compté depuis la pointe de la crinière
        const bord = ({ l, h, pixels }, rangees) => {
            const droite = (y) => {
                for (let x = l - 1; x >= 0; x--) if (pixels[y * l + x] >= 0) return x;
                return -1;
            };
            let haut = 0;
            while (haut < h && droite(haut) < 0) haut++;
            return Array.from({ length: rangees }, (_, y) => droite(haut + y) - droite(haut));
        };
        const marche = 'essai-marche-recoloree.gif';
        // de profil, jusqu'au bas du museau ; plus bas, le poing passe devant
        const profil = bord(caseDe('05-debout.gif', 5)[0], 37);
        for (const im of caseDe(marche, 6)) expect(bord(im, 37)).toEqual(profil);
        // de trois quarts, jusqu'à la gueule ; et jusqu'au bas du menton sur les images 3 à 8, où le bras du fond est derrière lui
        const quart = bord(caseDe('05-debout.gif', 8)[0], 42);
        const images = caseDe(marche, 9);
        for (const im of images) expect(bord(im, 38)).toEqual(quart.slice(0, 38));
        for (const im of images.slice(2, 8)) {
            expect(bord(im, 42)).toEqual(quart);
            expect(Math.max(...bord(im, 46).slice(42))).toBeLessThanOrEqual(quart[41]);
        }
    });

    // le bord d'un dessin, rangée par rangée, depuis son premier pixel plein : [gauche, droite], ou null
    const bords = ({ l, h, pixels }) => Array.from({ length: h }, (_, y) => {
        const pleins = Array.from({ length: l }, (_, x) => x).filter((x) => pixels[y * l + x] >= 0);
        return pleins.length ? [pleins[0], pleins.at(-1)] : null;
    });
    const depuisLeHaut = (rangees) => rangees.slice(rangees.findIndex(Boolean));

    it('en 06, les trois poings quittent la pose armée à la même image (D-0144)', () => {
        const depart = (k) => {
            const suite = caseDe('06-coup-de-poing-en-flottant.gif', en06(['h', 'g', 'd', 'b'][k - 1]));
            let t = 0;
            const fins = suite.map(({ duree }) => (t += duree));
            // la première image qui change plus que lui qui flotte le poing armé, une fois que les trois l'ont armé
            const i = suite.findIndex((im, n) => fins[n] > 640 && mesurer([im, suite[n + 1]], false).passages[0].part > 0.5);
            return fins[i];
        };
        expect([1, 2, 3].map(depart)).toEqual([960, 960, 960]);
        expect(depart(4)).toBe(960);
    });

    // les pixels d'une couleur, au milieu : [x, y], ou null
    const milieu = ({ l, pixels }, choisir) => {
        const vus = [...pixels].flatMap((p, i) => (p >= 0 && choisir(p >> 16, (p >> 8) & 255, p & 255) ? [[i % l, Math.floor(i / l)]] : []));
        return vus.length ? [0, 1].map((k) => vus.reduce((t, v) => t + v[k], 0) / vus.length) : null;
    };

    it('en 06, de profil, la tête revient d’où elle a frappé, puis se relève, comme sur la planche (D-0146)', () => {
        const suite = caseDe('06-coup-de-poing-en-flottant.gif', en06('d'));
        const vus = suite.map((im) => milieu(im, (r, v, b) => r > 200 && v < 40 && b < 40));
        const [avant, apres] = [vus.indexOf(null) - 1, vus.lastIndexOf(null) + 1];   // le corps la cache tant que le poing est tendu
        const fin = [vus[avant], ...vus.slice(apres)];
        // vers la droite : sur la planche 9, l'œil est à 33, 33, 35 et 37 px du bord de son pas de 104 ; vers la gauche, c'est un
        // autre coup, créé, où l'on voit son visage (D-0150)
        expect(fin.map(([x, y]) => [Math.round(x - fin[0][0]), Math.round(y - fin[0][1])])).toEqual([[0, 0], [0, -2], [-2, -3], [-4, -4], [-1, -4]]);
    });

    it('de dos, en 03 et en 06, il flotte : le corps de debout, sans jambes, sur la pointe de brume (D-0146)', () => {
        const largeurs = (im) => depuisLeHaut(bords(im)).map((b) => (b ? b[1] - b[0] + 1 : 0));
        const debout = largeurs(caseDe('05-debout.gif', 2)[0]);
        const flotte = caseDe('03-flotte.gif', 2);
        expect(largeurs(flotte[0]).slice(0, 50)).toEqual(debout.slice(0, 50));
        for (const im of [...flotte, ...caseDe('06-coup-de-poing-en-flottant.gif', en06('h'))]) {
            const l = largeurs(im);
            // sous la carapace, la pointe seule : debout, les jambes y font 41 px de large
            expect(Math.max(...l.slice(62))).toBeLessThanOrEqual(16);
            expect(l.length).toBeGreaterThan(64);
        }
        expect(Math.max(...debout.slice(62))).toBe(41);
        // rien ne reste de la queue sur le rebord blanc, ni d'une jambe sous la carapace quand le bras droit est levé
        let t = 0;
        for (const im of caseDe('06-coup-de-poing-en-flottant.gif', en06('h'))) {
            const haut = bords(im).findIndex(Boolean);
            const bruns = [...im.pixels].filter((p, i) => i >= (haut + 58) * im.l && p >= 0 && (p >> 16) > (p & 255) + 5);
            expect(bruns.length, `à ${t} ms`).toBe(0);
            if (t >= 320 && t < 960) {
                const gauche = bords(im).slice(haut + 47, haut + 61).map((b) => b[0]);
                expect(gauche, `à ${t} ms`).toEqual([...gauche].sort((u, v) => u - v));
            }
            t += im.duree;
        }
    });

    it('de dos, la crête de la marche recolorée est aussi fine que la vraie (D-0144)', () => {
        const largeurs = (im) => depuisLeHaut(bords(im)).slice(0, 8).map(([g, d]) => d - g + 1);
        const vraie = largeurs(caseDe('05-debout.gif', 2)[0]);
        expect(vraie).toEqual([1, 1, 1, 3, 3, 3, 3, 3]);   // plus bas, les cornes
        for (const im of caseDe('essai-marche-recoloree.gif', 2)) expect(largeurs(im)).toEqual(vraie);
    });

    it('de dos, au pied de la crête, la marche recolorée n’a que les piques de la vraie (D-0144)', () => {
        const marche = 'essai-marche-recoloree.gif';
        // les pixels bruns, à 9 px de côté et 16 px au plus sous la pointe de la crête, comptés depuis elle
        const bruns = ({ l, h, pixels }) => {
            const pointe = pixels.findIndex((p) => p >= 0);
            const [x0, y0] = [pointe % l, Math.floor(pointe / l)];
            const vus = [];
            for (let y = y0; y <= Math.min(h - 1, y0 + 16); y++) {
                for (let x = x0 - 9; x <= x0 + 9; x++) {
                    const p = pixels[y * l + x];
                    if (p >= 0 && (p >> 16) > (p & 255) + 5) vus.push([x - x0, y - y0]);
                }
            }
            return vus;
        };
        const [faite, vraie] = [2, 5].map((k) => caseDe(marche, k).map(bruns));
        expect([faite.length, vraie.length]).toEqual([16, 16]);
        // la planche 9 range les images 12 et 13 dans l'ordre inverse
        [vraie[11], vraie[12]] = [vraie[12], vraie[11]];
        faite.forEach((image, i) => {
            const loin = image.filter(([x, y]) => !vraie[i].some(([u, v]) => Math.max(Math.abs(x - u), Math.abs(y - v)) <= 2));
            expect(loin.length).toBeLessThanOrEqual(2);
        });
    });

    it('de trois quarts face, rien ne dépasse de la mâchoire de la marche recolorée, hors le poing levé (D-0144)', () => {
        const droite = (im) => {
            const rangees = depuisLeHaut(bords(im));
            return rangees.map((b) => b && b[1] - rangees[0][1]);
        };
        const debout = droite(caseDe('05-debout.gif', 8)[0]);
        const machoire = Math.max(...debout.slice(38, 42));
        caseDe('essai-marche-recoloree.gif', 9).forEach((im, i) => {
            const bord = droite(im);
            expect(bord.slice(0, 41)).toEqual(debout.slice(0, 41));
            // les images 11 à 15, le poing du fond est levé contre le menton
            if (i < 10 || i > 14) expect(Math.max(...bord.slice(41, 46))).toBeLessThanOrEqual(machoire);
        });
    });

    it('de trois quarts face, le fond ne passe pas entre la mâchoire et le poing, ni par un trou d’un pixel (D-0146)', () => {
        for (const im of caseDe('essai-marche-recoloree.gif', 9)) {
            const { l, pixels } = im;
            const vide = (i) => pixels[i] < 0;
            expect(pixels.filter((_, i) => i > l && i % l && vide(i) && ![i - 1, i + 1, i - l, i + l].some(vide)).length).toBe(0);
            // les trois rangées sous le menton, 45 à 47 px sous la pointe de la crinière, sont pleines du ventre au poing
            const haut = bords(im).findIndex(Boolean);
            for (const y of [45, 46, 47].map((d) => haut + d)) {
                const [g, d] = bords(im)[y];
                expect(pixels.slice(y * l + g, y * l + d + 1).filter((p) => p < 0).length).toBe(0);
            }
        }
    });

    it('de face, le ventre de la marche recolorée bouge comme celui du classique, ses raies toutes les trois rangées (D-0146)', () => {
        const raies = (k, couleur) => caseDe('essai-ventre-de-face.gif', k).map(({ l, h, pixels }) => {
            const x = milieu({ l, h, pixels }, () => true)[0] | 0;
            const bas = bords({ l, h, pixels }).findLastIndex(Boolean);
            return Array.from({ length: h }, (_, y) => y).filter((y) => pixels[y * l + x] === couleur).map((y) => y - bas);
        });
        const [classique, creee] = [raies(1, 0x9c6210), raies(2, 0x6a5241)];
        expect(classique.length).toBe(16);
        classique.forEach((lignes, i) => {
            const ventre = creee[i];
            for (const y of lignes) expect(ventre).toContain(y);
            for (const [a, b] of ventre.slice(1).map((y, n) => [ventre[n], y])) expect(b - a).toBe(3);
        });
    });

    // Les aperçus refaits pour D-0148, à leur place depuis D-0150.
    const refait = caseDe;
    const oeil = (im) => milieu(im, (r, v, b) => r > 140 && v < 40 && b < 40);

    // les pixels pleins d'une image, leur nombre et leur boîte
    const etendue = (im) => {
        const pleins = [...im.pixels].flatMap((p, i) => (p >= 0 ? [[i % im.l, Math.floor(i / im.l)]] : []));
        const [x, y] = [0, 1].map((k) => pleins.map((q) => q[k]));
        return { nombre: pleins.length, gauche: Math.min(...x), droite: Math.max(...x), haut: Math.min(...y), bas: Math.max(...y) };
    };

    it('en 02, il se forme pendant que ses morceaux viennent de tous les côtés vers le centre (D-0148)', () => {
        for (const k of [1, 2]) {
            const suite = refait('02-se-forme-en-s-assemblant.gif', k).map(etendue);
            const entier = suite.findIndex((e) => e.nombre > 2300);
            const formes = suite.slice(0, entier);
            expect(formes.length).toBe(16);
            // de plus en plus de particules, de moins en moins éparpillées
            expect(formes[0].nombre).toBeLessThan(100);
            formes.slice(1).forEach((b, i) => {
                const a = formes[i];
                expect(b.nombre).toBeGreaterThan(a.nombre * 0.8);
                // un dessin plus plein que celui d'avant déborde un peu plus
                expect(b.droite - b.gauche + b.bas - b.haut).toBeLessThanOrEqual(a.droite - a.gauche + a.bas - a.haut + 8);
            });
            // les premières sont hors de lui, à gauche, à droite et en bas ; juste avant qu'il soit entier, plus aucune
            const lui = suite[entier];
            const dehors = (e) => [lui.gauche - e.gauche, e.droite - lui.droite, e.bas - lui.bas];
            expect(Math.min(...dehors(formes[0]))).toBeGreaterThanOrEqual(4);
            expect(Math.max(...dehors(formes.at(-1)))).toBeLessThanOrEqual(4);
        }
    });

    it('en 03, il respire au même rythme dans les quatre directions (D-0148)', () => {
        for (const k of [1, 2, 3, 4]) expect(caseDe('03-flotte.gif', k).map((im) => im.duree)).toEqual(Array(7).fill(80));
    });

    it('en 06, les deux profils frappent du bras droit : on voit son dos vers la droite, son visage vers la gauche (D-0148)', () => {
        // les images où le poing est tendu, de 1040 à 1760 ms
        const tendu = (k) => {
            let t = 0;
            return refait('06-coup-de-poing-en-flottant.gif', en06(k)).filter(({ duree }) => (t += duree) > 1040 && t <= 1760);
        };
        const [gauche, droite] = [tendu('g'), tendu('d')];
        expect(gauche.length).toBe(9);
        for (const im of gauche) expect(oeil(im)[0]).toBeLessThan(im.l / 2);
        expect(droite.slice(1).some(oeil)).toBe(false);
    });

    it('en 06, au retour du poing, la gueule ne se rouvre pas : à demi ouverte, puis presque fermée, les têtes de 03 (D-0148)', () => {
        const visage = (im) => {
            const [x, y] = oeil(im).map(Math.round);
            return Array.from({ length: 18 * 21 }, (_, i) => im.pixels[(y + 2 + Math.floor(i / 21)) * im.l + x - 8 + (i % 21)]);
        };
        const [fermee, demi] = caseDe('03-flotte.gif', 5).map(visage);
        const pareils = (im, tete) => visage(im).filter((p, i) => p === tete[i]).length / tete.length;
        let t = 0;
        const retour = refait('06-coup-de-poing-en-flottant.gif', en06('d')).map((im) => ({ im, fin: (t += im.duree) })).filter(({ fin }) => fin > 1760);
        expect(retour.length).toBeGreaterThan(3);
        for (const { im, fin } of retour) {
            expect(pareils(im, fin <= 1920 ? demi : fermee), `à ${fin} ms`).toBeGreaterThan(0.75);
            // et rien du fond ne passe par un trou, entre le menton et la main
            const vide = (i) => im.pixels[i] < 0;
            const vus = new Set([0]);
            for (const i of vus) for (const v of [i - 1, i + 1, i - im.l, i + im.l]) if (v >= 0 && v < im.pixels.length && Math.abs((v % im.l) - (i % im.l)) < 2 && vide(v)) vus.add(v);
            expect(im.pixels.filter((p, i) => p < 0 && !vus.has(i)).length, `à ${fin} ms`).toBe(0);
        }
    });

    it('en 06, vers la gauche, rien d’une jambe ne reste au-dessus de la pointe de brume (D-0148)', () => {
        refait('06-coup-de-poing-en-flottant.gif', en06('g')).forEach(({ l, h, pixels }, n) => {
            const bas = Math.floor(pixels.findLastIndex((p) => p >= 0) / l);
            const dernieres = [...pixels].flatMap((p, i) => (p >= 0 && i >= (bas - 5) * l ? [i % l] : []));
            const pointe = Math.round(dernieres.reduce((a, b) => a + b, 0) / dernieres.length);
            const peau = [];
            for (let y = bas - 11; y <= bas - 7; y++) for (let x = pointe - 7; x <= pointe + 7; x++) if ([0x4162bd, 0x627bc5].includes(pixels[y * l + x])) peau.push([x - pointe, y - bas]);
            expect(peau, `image ${n}`).toEqual([]);
        });
    });

    it('en 07, le coup de poing dans les huit directions, sans rien des couleurs du classique (D-0148)', () => {
        const siennes = new Set([0xffe608, 0xf6b408, 0xd58b00, 0x189441, 0x086a20, 0xf63100, 0xc52900, 0x831800]);   // son jaune, son vert, sa crinière
        // les cases, en rose des vents
        ['hg', 'h', 'hd', 'g', 'd', 'bg', 'b', 'bd'].forEach((direction, n) => {
            const suite = refait('07-coup-de-poing-debout.gif', n + 1);
            expect(suite.some((im) => im.pixels.some((p) => siennes.has(p))), direction).toBe(false);
            // le rouge de ses yeux, quand on voit son visage
            if (!direction.startsWith('h')) expect(suite.filter(oeil).length, direction).toBeGreaterThan(suite.length / 2);
        });
    });

    it('en 07, de dos, ce sont les images de la planche 9, au pixel près (D-0148)', () => {
        const recette = JSON.parse(readFileSync(join(APERCUS, 'dark-bowser', 'possibilites.json'), 'utf8'));
        const voulues = recette.animations.filter(({ nom }) => ['g23', 'g24b', 'g24c', 'g24d'].includes(nom));
        const planche = lirePng(readFileSync(join(APERCUS, '..', 'planches', 'dark-bowser.png')));
        const [debout, arme, frappe, revient] = extraireRecette({ ...recette, animations: voulues }, () => planche).map((a) => a.frames);
        // un sprite rogné : ses pixels pleins, depuis son coin
        const sprite = (l, couleurs) => {
            const pleins = couleurs.flatMap((c, i) => (c >= 0 ? [[i % l, Math.floor(i / l), c]] : []));
            const [x0, y0] = [0, 1].map((k) => Math.min(...pleins.map((q) => q[k])));
            return pleins.map(([x, y, c]) => `${x - x0},${y - y0},${c}`).join(' ');
        };
        const dePlanche = ({ largeur, pixels: p }) => sprite(largeur, Array.from({ length: p.length / 4 }, (_, i) => (p[4 * i + 3] ? (p[4 * i] << 16) | (p[4 * i + 1] << 8) | p[4 * i + 2] : -1)));
        const attendues = [debout[0], ...arme, ...frappe, ...revient, debout[0]].map((f) => dePlanche(f.image ?? f));
        expect(refait('07-coup-de-poing-debout.gif', 2).map((im) => sprite(im.l, [...im.pixels]) === attendues.shift())).toEqual(Array(17).fill(true));
    });

    it('de trois quarts face, l’avant-bras du fond n’a pas de point gris sous la mâchoire (D-0148)', () => {
        caseDe('essai-marche-recoloree.gif', 9).forEach((im, i) => {
            const { l, pixels } = im;
            const haut = bords(im).findIndex(Boolean);
            const pointe = pixels.findIndex((p) => p >= 0) % l;
            const gris = [];
            // à droite du menton, de son bas au poing ; un coin du trait, contre le vide de deux côtés, est gris partout
            for (let y = haut + 43; y < haut + 47; y++) {
                for (let x = pointe + 8; x < l - 1; x++) {
                    const n = y * l + x;
                    if (pixels[n] === 0x4a4a4a && [n - 1, n + 1, n - l, n + l].filter((k) => pixels[k] < 0).length < 2) gris.push([x - pointe, y - haut]);
                }
            }
            expect(gris, `image ${i + 1}`).toEqual([]);
        });
    });

    const enTexte = (im) => im.pixels.join();

    it('en 02, il se disperse comme il s’est formé, les mêmes images à l’envers (D-0151)', () => {
        for (const k of [1, 2]) {
            const suite = refait('02-se-forme-en-s-assemblant.gif', k);
            const pleines = suite.map((im) => etendue(im).nombre > 2300);
            const [formation, dispersion] = [suite.slice(0, pleines.indexOf(true)), suite.slice(pleines.lastIndexOf(true) + 1)];
            expect(formation.length).toBe(16);
            expect(dispersion.reverse().map(enTexte)).toEqual(formation.map(enTexte));
        }
    });

    it('en 03, de dos, la carapace monte d’un pixel puis descend de deux, comme celle du classique qui respire (D-0151)', () => {
        // le bas de son rebord blanc, au milieu
        const bas = ({ l, pixels }) => Math.max(...[...pixels].flatMap((p, i) => (p === 0xffffff || p === 0xe6e6e6 ? [Math.floor(i / l)] : [])));
        const suite = caseDe('03-flotte.gif', 2).map(bas);
        expect(suite.map((y) => y - suite[0])).toEqual([0, -1, 0, 1, 0, -1, 0]);
    });

    // les images où le poing est tendu, en 06, et les gouttes de brume qui ne touchent pas le corps : leurs pixels, [x, y]
    const tendus = (k) => {
        let t = 0;
        return caseDe('06-coup-de-poing-en-flottant.gif', en06(k)).filter(({ duree }) => (t += duree) > 1040 && t <= 1760);
    };
    const detaches = ({ l, pixels }) => {
        const reste = new Set([...pixels].flatMap((p, i) => (p >= 0 ? [i] : [])));
        const groupes = [];
        for (const depart of reste) {
            const groupe = [depart];
            reste.delete(depart);
            for (const i of groupe) for (const v of [-l - 1, -l, 1 - l, -1, 1, l - 1, l, l + 1].map((d) => i + d)) if (reste.delete(v)) groupe.push(v);
            groupes.push(groupe);
        }
        return groupes.sort((a, b) => b.length - a.length).slice(1).flat().map((i) => [i % l, Math.floor(i / l)]);
    };

    it('en 06, de profil, le poing tendu, des gouttes de brume restent derrière lui, à l’opposé du coup (D-0151)', () => {
        for (const [k, sens] of [['g', 1], ['d', -1]]) {
            const images = tendus(k);
            const vues = images.map(detaches).filter((g) => g.length);
            expect(vues.length, `case ${k}`).toBeGreaterThanOrEqual(5);
            // de l'autre côté de son milieu que le poing, à plus de 10 px
            images.forEach((im) => detaches(im).forEach(([x]) => expect(sens * (x - milieu(im, () => true)[0]), `case ${k}`).toBeGreaterThan(10)));
        }
    });

    it('en 06, vers la droite, le bras rentré ne repart pas en arrière : c’est déjà la pose neutre, qui avance de 3 px (D-0151)', () => {
        const suite = caseDe('06-coup-de-poing-en-flottant.gif', en06('d'));
        const [avant, fin] = suite.slice(-2);
        const decale = fin.pixels.map((_, i) => (i % fin.l < fin.l - 3 ? fin.pixels[i + 3] : -1));
        expect(avant.pixels.join()).toBe(decale.join());
    });

    it('en 07, les huit poings partent, sont tendus, rentrent et s’arrêtent aux mêmes instants (D-0151)', () => {
        // par direction, en rose des vents, la place dans la suite des images de l'élan, du poing tendu, et du poing rentré
        const places = { hg: [8, 9, 13], h: [8, 9, 12], hd: [8, 9, 12], g: [6, 7, 9], d: [8, 9, 13], bg: [6, 7, 10], b: [7, 8, 12], bd: [7, 8, 12] };
        Object.entries(places).forEach(([direction, [elan, tendu, rentre]], n) => {
            let t = 0;
            const debuts = refait('07-coup-de-poing-debout.gif', n + 1).map(({ duree }) => (t += duree) - duree);
            expect([debuts[1], debuts[elan], debuts[tendu], debuts[rentre], debuts.at(-1)], direction).toEqual([320, 880, 1000, 1600, 1840]);
        });
    });

    it('de trois quarts face, l’avant-bras du fond est un bras bleu, et non un bloc sombre sous la mâchoire (D-0151)', () => {
        for (const k of [7, 9]) {
            caseDe('essai-marche-recoloree.gif', k).forEach((im, i) => {
                const { l, pixels } = im;
                const haut = bords(im).findIndex(Boolean);
                const pointe = pixels.findIndex((p) => p >= 0) % l;
                const blocs = [];
                // un carré tout sombre, plus épais que deux traits, sous le bout du menton
                for (let y = haut + 43; y < haut + 49; y++) {
                    for (let x = 1; x < l - 3; x++) {
                        const loin = k === 9 ? x - pointe : pointe - x - 2;
                        const carre = [0, 1, 2].flatMap((dy) => [0, 1, 2].map((dx) => pixels[(y + dy) * l + x + dx]));
                        if (loin >= 8 && carre.every((p) => p === 0x292929)) blocs.push([x - pointe, y - haut]);
                    }
                }
                expect(blocs, `case ${k}, image ${i + 1}`).toEqual([]);
            });
        }
    });

    // les taches d'un masque de pixels, qui se touchent par un côté, de la plus grande à la plus petite
    const taches = (l, indices) => {
        const reste = new Set(indices);
        const groupes = [];
        for (const depart of reste) {
            const groupe = [depart];
            reste.delete(depart);
            for (const i of groupe) for (const v of [i - l, i - 1, i + 1, i + l]) if (reste.delete(v)) groupe.push(v);
            groupes.push(groupe);
        }
        return groupes.sort((a, b) => b.length - a.length);
    };
    // un dessin rogné, tel quel ou en miroir : ses pixels pleins, depuis son coin
    // les n premières rangées d'une image, depuis son premier pixel plein, la pointe de la crête
    const haut = ({ l, pixels }, n) => {
        const pointe = pixels.findIndex((p) => p >= 0);
        const [x0, y0] = [pointe % l, Math.floor(pointe / l)];
        return [...pixels].flatMap((p, i) => (p >= 0 && Math.floor(i / l) < y0 + n ? [`${(i % l) - x0},${Math.floor(i / l) - y0},${p}`] : [])).join(' ');
    };
    const dessin = ({ l, pixels }, sens = 1) => {
        const pleins = [...pixels].flatMap((p, i) => (p >= 0 ? [[sens * (i % l), Math.floor(i / l), p]] : []));
        const [x0, y0] = [0, 1].map((c) => Math.min(...pleins.map((q) => q[c])));
        return pleins.map(([x, y, p]) => `${x - x0},${y - y0},${p}`).sort().join(' ');
    };

    it('en 03, de trois quarts, il flotte sans jambes sur sa brume, et ouvre puis ferme la gueule de face ; la gauche en miroir (D-0154)', () => {
        const [hg, , hd, , , bg, , bd] = [1, 2, 3, 4, 5, 6, 7, 8].map((k) => caseDe('03-flotte.gif', k));
        for (const suite of [hg, hd, bg, bd]) expect(suite.map((im) => im.duree)).toEqual(Array(7).fill(80));
        for (const [gauche, droite] of [[hg, hd], [bg, bd]]) expect(gauche.map((im, i) => dessin(im) === dessin(droite[i], -1))).toEqual(Array(7).fill(true));
        for (const [suite, large] of [[hd, 41], [bd, 41]]) {
            for (const im of suite) {
                // debout, ses jambes font plus de 40 px de large jusqu'à ses pieds ; ici, sous les mains, il n'y a plus que la pointe de brume
                const rangees = depuisLeHaut(bords(im)).map((b) => (b ? b[1] - b[0] + 1 : 0));
                expect(Math.max(...rangees)).toBeGreaterThan(large);
                expect(Math.max(...rangees.slice(70))).toBeLessThanOrEqual(16);
            }
        }
        // ce qu'il a de presque noir, 0x202020, dans la gueule : rien quand elle est presque fermée, le plus au milieu du souffle
        const gueule = bd.map((im) => {
            const [x, y] = oeil(im).map(Math.round);
            return im.pixels.filter((p, i) => p === 0x202020 && Math.floor(i / im.l) > y + 8 && Math.floor(i / im.l) < y + 24 && i % im.l > x - 8).length;
        });
        expect(gueule.indexOf(Math.max(...gueule))).toBe(3);
        expect([gueule[0], gueule[6]]).toEqual([0, 0]);
    });

    it('en 06, de profil, les mêmes gouttes des deux côtés, en miroir, et plus d’une à la fois (D-0154)', () => {
        const gouttes = (k, sens) => tendus(k).map((im) => {
            const vues = detaches(im).map(([x, y]) => [sens * x, y]);
            const [x0, y0] = [0, 1].map((c) => Math.min(...vues.map((v) => v[c])));
            return vues.map(([x, y]) => `${x - x0},${y - y0}`).sort();
        });
        const [gauche, droite] = [gouttes('g', 1), gouttes('d', -1)];
        expect(gauche.length).toBe(9);
        expect(droite).toEqual(gauche);
        // une seule image de la planche, quand il flotte, en a sept pixels au plus
        for (const image of gauche) expect(image.length).toBeGreaterThanOrEqual(12);
    });

    it('en 06, vers la gauche, le poing tendu, la traîne file derrière lui au lieu de tomber (D-0154)', () => {
        // de combien le bout de la traîne, le bas du corps hors des gouttes, est derrière son milieu, en px ; tombante, elle y était à 24 au plus
        for (const im of tendus('g')) {
            const seules = new Set(detaches(im).map(([x, y]) => y * im.l + x));
            const corps = [...im.pixels].flatMap((p, i) => (p >= 0 && !seules.has(i) ? [i] : []));
            const bas = Math.floor(corps.at(-1) / im.l);
            const bout = Math.max(...corps.filter((i) => Math.floor(i / im.l) >= bas - 5).map((i) => i % im.l));
            expect(bout - corps.reduce((a, i) => a + (i % im.l), 0) / corps.length).toBeGreaterThan(28);
        }
    });

    it('en 07, la jambe du fond ne passe pas au bleu nuit : jamais plus de 12 pixels d’un seul tenant, comme sur la planche 9 (D-0154)', () => {
        for (let k = 1; k <= 8; k++) {
            caseDe('07-coup-de-poing-debout.gif', k).forEach(({ l, pixels }, n) => {
                const bas = Math.floor(pixels.findLastIndex((p) => p >= 0) / l);
                const nuit = [...pixels].flatMap((p, i) => (p === 0x183152 && i >= (bas - 20) * l ? [i] : []));
                expect(taches(l, nuit)[0]?.length ?? 0, `case ${k}, image ${n + 1}`).toBeLessThanOrEqual(12);
            });
        }
    });

    it('de trois quarts face, le trait de la mâchoire de la marche recolorée est noir partout, de deux pixels sous la joue (D-0154)', () => {
        const beige = (p) => p >= 0 && (p >> 16) > (p & 255) + 10;
        caseDe('essai-marche-recoloree.gif', 9).forEach(({ l, h, pixels }, i) => {
            const haut = bords({ l, h, pixels }).findIndex(Boolean);
            const pointe = pixels.findIndex((p) => p >= 0) % l;
            // la mâchoire : ce que le bas de son museau, sous l'œil, a de beige d'un seul tenant
            const chair = taches(l, [...pixels].flatMap((p, n) => (beige(p) && n >= (haut + 28) * l && n < (haut + 45) * l && n % l > pointe - 14 ? [n] : [])));
            const machoire = new Set(chair[0]);
            for (let y = haut + 33; y < haut + 45; y++) {
                const x = Math.min(...[...machoire].filter((n) => Math.floor(n / l) === y).map((n) => n % l));
                expect([1, 2].map((d) => pixels[y * l + x - d]), `image ${i + 1}, rangée ${y - haut}`).toEqual([0x292929, 0x292929]);
            }
        });
    });

    it('de trois quarts face, rien de sombre ni de gris ne pend de la mâchoire, entre le ventre et le poing (D-0154)', () => {
        for (const [k, sens] of [[7, -1], [9, 1]]) {
            caseDe('essai-marche-recoloree.gif', k).forEach((im, i) => {
                const { l, pixels } = im;
                const haut = bords(im).findIndex(Boolean);
                const pointe = pixels.findIndex((p) => p >= 0) % l;
                const sombre = (x, y) => [0x292929, 0x4a4a4a].includes(pixels[(haut + y) * l + pointe + sens * x]);
                const vus = [];
                // sous le menton, trois pixels sombres de large sur deux de haut : plus que deux traits côte à côte
                for (let y = 46; y < 49; y++) for (let x = 1; x < 6; x++) if ([0, 1, 2].every((d) => sombre(x + d, y) && sombre(x + d, y + 1))) vus.push([x, y]);
                expect(vus, `case ${k}, image ${i + 1}`).toEqual([]);
            });
        }
    });

    // 06 et 07, refaits pour D-0155, attendent dans a-valider la réponse de l'humain à D-0156 ; ensuite, ils sont à leur place.
    const HUIT = ['hg', 'h', 'hd', 'g', 'd', 'bg', 'b', 'bd'];
    // un aperçu par son nom, sans son numéro : quand un autre s'en va, les suivants se renumérotent (C-0021)
    const nomme = (nom) => readdirSync(join(APERCUS, 'dark-bowser')).find((f) => f.replace(/^\d+-/, '') === nom);
    const attend = (fichier, direction) => caseDe(existsSync(join(APERCUS, 'dark-bowser', 'a-valider', fichier)) ? join('a-valider', fichier) : fichier, 1 + HUIT.indexOf(direction));

    it('debout, en 05 et au départ de 07, le milieu de son corps est au milieu de la case, de face comme ailleurs (D-0155)', () => {
        for (const direction of HUIT) {
            for (const im of [caseDe('05-debout.gif', 1 + HUIT.indexOf(direction))[0], attend('07-coup-de-poing-debout.gif', direction)[0]]) {
                expect(Math.abs(milieu(im, () => true)[1] + 0.5 - im.h / 2), direction).toBeLessThanOrEqual(1);
            }
        }
    });

    it('en 07, de face et de trois quarts vers la droite, le pied d’appui reste posé tout le coup (D-0155)', () => {
        // ses griffes, ce qu'il a de clair et de gris dans les six dernières rangées de ses pieds, là où elles sont debout
        for (const [direction, sens, ecart] of [['b', 1, 0.6], ['bd', -1, 2]]) {
            const suite = attend('07-coup-de-poing-debout.gif', direction);
            const sol = Math.floor(suite[0].pixels.findLastIndex((p) => p >= 0) / suite[0].l);
            const vues = suite.map(({ l, pixels }) => {
                const griffes = [...pixels].flatMap((p, i) => {
                    const [x, y, [v, w, b]] = [(i % l) - l / 2, Math.floor(i / l), [p >> 16, (p >> 8) & 255, p & 255]];
                    return p >= 0 && y > sol - 6 && y <= sol && sens * x > 3 && sens * x < 25 && Math.min(v, w, b) > 90 && Math.max(v, w, b) - Math.min(v, w, b) < 40 ? [[x, y]] : [];
                });
                return [griffes.reduce((t, [x]) => t + x, 0) / griffes.length, Math.max(...griffes.map(([, y]) => y))];
            });
            expect(new Set(vues.map(([, y]) => y)).size, `${direction}, en hauteur`).toBe(1);
            for (const [x] of vues) expect(Math.abs(x - vues[0][0]), direction).toBeLessThanOrEqual(ecart);
        }
    });

    it('en 06, dans les huit directions, le poing tendu aux mêmes instants, sa brume et ses gouttes restent à l’opposé du coup, sauf de face (D-0155)', () => {
        const fichier = '06-coup-de-poing-en-flottant.gif';
        // de quel côté du milieu de son corps, en x et en y, tombent les gouttes : [côté, au-dessous]
        const cotes = { hg: [1, true], h: [1, true], hd: [-1, true], g: [1, false], d: [-1, false], bg: [1, false], bd: [-1, false] };
        for (const [direction, [cote, dessous]] of Object.entries(cotes)) {
            let t = 0;
            const suite = attend(fichier, direction).map((im) => ({ ...im, debut: (t += im.duree) - im.duree }));
            const tendues = suite.filter(({ debut }) => debut >= 1040 && debut < 1760);
            expect(tendues[0].debut, direction).toBe(1040);
            for (const im of tendues) {
                const [x0, y0] = milieu(im, () => true);
                const vues = detaches(im);
                expect(vues.length, `${direction}, à ${im.debut} ms`).toBeGreaterThanOrEqual(8);
                for (const [x, y] of vues) {
                    expect(cote * (x - x0), `${direction}, à ${im.debut} ms`).toBeGreaterThan(0);
                    if (dessous) expect(y - y0, `${direction}, à ${im.debut} ms`).toBeGreaterThan(25);
                }
            }
            // l'image d'avant, l'élan, est une tout autre pose
            expect(mesurer([suite[suite.indexOf(tendues[0]) - 1], tendues[0]], false).passages[0].part, direction).toBeGreaterThan(0.3);
        }
    });

    it('en 06, de trois quarts, il n’a ni jambes ni queue, ni rien des couleurs du classique (D-0155)', () => {
        const siennes = new Set([0xffe608, 0xf6b408, 0xd58b00, 0x189441, 0x086a20, 0xf63100, 0xc52900, 0x831800]);
        for (const direction of ['hg', 'hd', 'bg', 'bd']) {
            const suite = attend('06-coup-de-poing-en-flottant.gif', direction);
            suite.forEach((im, i) => {
                expect(im.pixels.some((p) => siennes.has(p)), `${direction}, image ${i}`).toBe(false);
                // 52 px sous le haut de sa tête, debout, ses jambes et sa queue tiennent 40 px de large ; ici, la pointe seule, ou une main
                const seules = new Set(detaches(im).map(([x, y]) => y * im.l + x));
                const corps = { ...im, pixels: im.pixels.map((p, n) => (seules.has(n) ? -1 : p)) };
                const l = depuisLeHaut(bords(corps)).map((b) => (b ? b[1] - b[0] + 1 : 0));
                expect(Math.max(...l.slice(72), 0), `${direction}, image ${i}`).toBeLessThanOrEqual(24);
            });
        }
    });

    it('la boule à pics qui roule et la culbute sont deux aperçus : la planche n’a rien de l’une à l’autre (D-0155)', () => {
        const images = (fichier) => lire(fichier).cases.map((_, k) => refait(fichier, k + 1));
        const boule = images(nomme('boule-a-pics.gif'));
        expect(boule.map((suite) => suite.length)).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
        // ni visage ni ventre dans la boule ; la culbute montre l'un, puis l'autre
        expect(boule.flat().some(oeil)).toBe(false);
        const culbute = attend(nomme('culbute.gif'), 'b');   // celle de la planche, parmi ses huit directions (D-0159)
        expect(culbute.length).toBe(4);
        expect([culbute[0], ...culbute.slice(2)].map((im) => Boolean(oeil(im)))).toEqual([true, false, false]);   // de face, puis de dos et sur le dos
    });

    // les images d'une direction de 06 qui finissent après debut et au plus tard à fin, en ms, chacune avec l'heure où elle finit
    const entre = (direction, debut, fin) => {
        let t = 0;
        return attend('06-coup-de-poing-en-flottant.gif', direction).map((im) => ({ ...im, t: (t += im.duree) })).filter((im) => im.t > debut && im.t <= fin);
    };

    it('en 06, vers le haut, la traînée et ses gouttes tombent droit, et non en diagonale (D-0157)', () => {
        for (const im of entre('h', 1040, 1760)) {
            const vues = detaches(im);
            const [haut, bas] = [Math.min(...vues.map(([, y]) => y)), Math.max(...vues.map(([, y]) => y))];
            expect(bas - haut).toBeGreaterThan(12);
            const moyenne = (choisir) => vues.filter(choisir).reduce((a, [x], _, { length }) => a + x / length, 0);
            // la moitié du bas est sous celle du haut
            const milieuY = (haut + bas) / 2;
            expect(Math.abs(moyenne(([, y]) => y > milieuY) - moyenne(([, y]) => y <= milieuY)), `à ${im.t} ms`).toBeLessThanOrEqual(1);
        }
    });

    it('en 06, de trois quarts dos, son flanc est là, entre la carapace et le bras (D-0157)', () => {
        const rebord = new Set([0xffffff, 0xe6e6e6, 0xbdc5cd]);
        // le bras levé vers la droite, armé ; vers la gauche, le poing tendu
        for (const [direction, sens, debut, fin] of [['hd', 1, 480, 880], ['hg', -1, 1200, 1760]]) {
            for (const { l, pixels, t } of entre(direction, debut, fin)) {
                const blancs = (y) => Array.from({ length: l }, (_, x) => x).filter((x) => rebord.has(pixels[y * l + x]));
                const bas = Array.from({ length: pixels.length / l }, (_, y) => y).findLast((y) => blancs(y).length > 6);
                // dans les rangées où le rebord remonte vers le bras, ce qui le touche, à 5 px de lui
                for (let y = bas - 10; y <= bas - 4; y++) {
                    const x = sens > 0 ? Math.max(...blancs(y)) : Math.min(...blancs(y));
                    expect(pixels[y * l + x + sens * 5], `${direction}, à ${t} ms, ${bas - y} rangées au-dessus du bas`).toBeGreaterThanOrEqual(0);
                }
            }
        }
    });

    it('en 06, de trois quarts face, rien d’une jambe ne sort du ventre ni ne pend sous le poing qui se lève (D-0157)', () => {
        const [peau, ventre] = [new Set([0x4162bd, 0x627bc5]), (p) => p >= 0 && (p >> 16) > (p & 255) + 10];
        for (const [direction, sens] of [['bg', -1], ['bd', 1]]) {
            // il arme, puis revient ; le poing tendu, le ventre passe derrière le bras
            for (const im of [...entre(direction, 240, 1040), ...entre(direction, 1760, 2000)]) {
                const { l, pixels, t } = im;
                const [, y0] = oeil(im).map(Math.round);
                const bleus = [];
                // les rangées du ventre, sous la gueule : de son bord au vide, il n’y a que son trait et l’ombre du corps, jamais de peau claire
                for (let y = y0 + 27; y < y0 + 32; y++) {
                    const beiges = Array.from({ length: l }, (_, x) => x).filter((x) => ventre(pixels[y * l + x]) && Math.abs(x - l / 2) < 18);
                    if (!beiges.length) continue;
                    for (let x = (sens > 0 ? Math.max(...beiges) : Math.min(...beiges)) + sens; x >= 0 && x < l && pixels[y * l + x] >= 0; x += sens) if (peau.has(pixels[y * l + x])) bleus.push([x, y - y0]);
                }
                expect(bleus, `${direction}, à ${t} ms`).toEqual([]);
                // en bd, c'est le poing proche qui se lève : dessous, le haut d'une cuisse, éclairé, contre l'ombre du bas du corps
                if (direction !== 'bd') continue;
                const ombre = new Set([0x294173, 0x183152]);
                const cuisse = [...pixels].flatMap((p, n) => (p === 0x627bc5 && n >= (y0 + 27) * l && [n - 1, n + 1, n + l].some((v) => ombre.has(pixels[v])) ? [[n % l, Math.floor(n / l) - y0]] : []));
                expect(cuisse, `${direction}, à ${t} ms, sous le poing`).toEqual([]);
            }
        }
    });

    it('en 06, de trois quarts face, la traînée part derrière lui, qui la cache en partie, et non sur le côté (D-0157)', () => {
        for (const [direction, cote] of [['bg', 1], ['bd', -1]]) {
            for (const im of entre(direction, 1040, 1760)) {
                const vues = detaches(im).sort(([a], [b]) => cote * (a - b));
                const [, y0] = milieu(im, () => true);
                // de la plus proche de lui à la plus loin, les gouttes montent ; toutes sont plus haut que le bas de son corps
                expect(vues[0][1] - vues.at(-1)[1], `${direction}, à ${im.t} ms`).toBeGreaterThanOrEqual(4);
                for (const [, y] of vues) expect(y - y0, `${direction}, à ${im.t} ms`).toBeLessThanOrEqual(8);
            }
        }
    });

    it('la boule à pics roule dans les huit directions : celles de la planche au pixel près, et celles de trois quarts sans rien des couleurs du classique (D-0157)', () => {
        const recette = JSON.parse(readFileSync(join(APERCUS, 'dark-bowser', 'possibilites.json'), 'utf8'));
        const planche = lirePng(readFileSync(join(APERCUS, '..', 'planches', 'dark-bowser.png')));
        const [boule] = extraireRecette({ ...recette, animations: recette.animations.filter(({ nom }) => nom === 'g19a') }, () => planche).map((a) => a.frames);
        const dePlanche = boule.map((f) => f.image ?? f).map(({ largeur, pixels: p }) => dessin({ l: largeur, pixels: Array.from({ length: p.length / 4 }, (_, i) => (p[4 * i + 3] ? (p[4 * i] << 16) | (p[4 * i + 1] << 8) | p[4 * i + 2] : -1)) }));
        const suites = Object.fromEntries(HUIT.map((direction) => [direction, attend(nomme('boule-a-pics.gif'), direction).map((im) => dessin(im))]));
        for (const [direction, debut] of [['h', 0], ['d', 3], ['b', 6], ['g', 9]]) expect(suites[direction].map((im, i) => im === dePlanche[debut + i]), direction).toEqual([true, true, true]);
        const siennes = new Set(dePlanche.flatMap((im) => im.split(' ').map((q) => q.split(',')[2])));
        for (const [direction, envers] of [['hd', 'bg'], ['bd', 'hg']]) {
            expect(new Set([...suites[direction], ...dePlanche]).size, direction).toBe(new Set(dePlanche).size + 3);
            expect(suites[direction].flatMap((im) => im.split(' ').map((q) => q.split(',')[2])).filter((c) => !siennes.has(c)), direction).toEqual([]);
            // vers l'opposé, les mêmes images à l'envers
            expect(suites[envers], envers).toEqual([0, 2, 1].map((i) => suites[direction][i]));
        }
    });

    it('en 06, de trois quarts dos, son flanc est fin et dans l’ombre, et non un gros ventre bleu (D-0159)', () => {
        const [rebord, clairs] = [new Set([0xffffff, 0xe6e6e6, 0xbdc5cd]), new Set([0x4162bd, 0x627bc5])];
        for (const [direction, sens, debut, fin] of [['hd', 1, 480, 880], ['hg', -1, 1200, 1760]]) {
            for (const { l, pixels, t } of entre(direction, debut, fin)) {
                const blancs = (y) => Array.from({ length: l }, (_, x) => x).filter((x) => rebord.has(pixels[y * l + x]));
                const bas = Array.from({ length: pixels.length / l }, (_, y) => y).findLast((y) => blancs(y).length > 6);
                // du rebord de la carapace au vide, sous le bras
                for (let y = bas - 3; y <= bas; y++) {
                    const x = sens > 0 ? Math.max(...blancs(y)) : Math.min(...blancs(y));
                    const flanc = [];
                    for (let u = x + sens; pixels[y * l + u] >= 0; u += sens) flanc.push(pixels[y * l + u]);
                    const ou = `${direction}, à ${t} ms, ${bas - y} rangées au-dessus du bas`;
                    expect(flanc.length, ou).toBeLessThanOrEqual(17);
                    expect(flanc.filter((p) => clairs.has(p)), ou).toEqual([]);
                }
            }
        }
    });

    it('en 06, de trois quarts face, aucun pixel bleu ne se glisse dans la joue ni la mâchoire (D-0159)', () => {
        const bleus = new Set([0x101831, 0x183152, 0x294173, 0x31529c, 0x4162bd, 0x627bc5]);
        const beige = (p) => p >= 0 && (p >> 16) > (p & 255) + 10 && (p >> 16) < 0xe0 && ((p >> 8) & 255) > 0x30;
        for (const direction of ['bg', 'bd']) {
            for (const { l, pixels, t } of entre(direction, 0, 2040)) {
                const [x0, y0] = oeil({ l, pixels }).map(Math.round);
                const vus = [...pixels].flatMap((p, i) => {
                    const [x, y] = [i % l, Math.floor(i / l)];
                    if (!bleus.has(p) || y < y0 + 6 || y > y0 + 21 || Math.abs(x - x0) > 24) return [];
                    // la joue des deux côtés, ou au-dessus et au-dessous : il est dedans
                    return (beige(pixels[i - 1]) && beige(pixels[i + 1])) || (beige(pixels[i - l]) && beige(pixels[i + l])) ? [[x - x0, y - y0]] : [];
                });
                expect(vus, `${direction}, à ${t} ms`).toEqual([]);
            }
        }
    });

    it('en 06, de trois quarts face, le poing qui ne frappe pas reste entier, son trait tout autour (D-0159)', () => {
        const peau = new Set([0x31529c, 0x4162bd, 0x627bc5]);
        for (const direction of ['bg', 'bd']) {
            for (const { l, pixels, t } of [...entre(direction, 0, 1040), ...entre(direction, 1760, 2040)]) {
                const [, y0] = oeil({ l, pixels }).map(Math.round);
                const nus = [...pixels].flatMap((p, i) => {
                    const y = Math.floor(i / l);
                    return peau.has(p) && y > y0 + 15 && y < y0 + 34 && [i - 1, i + 1, i - l, i + l].some((v) => pixels[v] < 0) ? [[i % l - l / 2, y - y0]] : [];
                });
                // les gouttes qui finissent de tomber sont loin de lui, d'un côté
                const seules = new Set(detaches({ l, pixels }).map(([x, y]) => `${x - l / 2},${y - y0}`));
                expect(nus.filter((q) => !seules.has(q.join())), `${direction}, à ${t} ms`).toEqual([]);
            }
        }
    });

    it('en 06, vers le bas-gauche, le bracelet du poing qui ne frappe pas garde son clou et son bord à chaque image (D-0159)', () => {
        // il arme, puis revient, le bras levé (à 1840 ms) à part : le clou est au bord droit, et le noir du bracelet continue après lui
        for (const { l, pixels, t } of [...entre('bg', 240, 960), ...entre('bg', 1840, 2000)]) {
            const [x0, y0] = oeil({ l, pixels }).map(Math.round);
            const clous = [...pixels].flatMap((p, i) => {
                const [x, y] = [(i % l) - x0, Math.floor(i / l) - y0];
                return p === 0x627b83 && x > 28 && x < 38 && y > 20 && y < 30 ? [[0, 1, 2].map((d) => pixels[i + d * l + 1])] : [];
            });
            expect(clous, `à ${t} ms`).toEqual([[0x292929, 0x292929, 0x292929]]);
        }
    });

    it('la culbute se fait dans les huit directions : de face, la planche au pixel près ; ailleurs, aucune couleur du classique (D-0159)', () => {
        const recette = JSON.parse(readFileSync(join(APERCUS, 'dark-bowser', 'possibilites.json'), 'utf8'));
        const planche = lirePng(readFileSync(join(APERCUS, '..', 'planches', 'dark-bowser.png')));
        const [face] = extraireRecette({ ...recette, animations: recette.animations.filter(({ nom }) => nom === 'g17b') }, () => planche).map((a) => a.frames.map((f) => f.image ?? f))
            .map((frames) => frames.map(({ largeur, pixels: p }) => ({ l: largeur, pixels: Array.from({ length: p.length / 4 }, (_, i) => (p[4 * i + 3] ? (p[4 * i] << 16) | (p[4 * i + 1] << 8) | p[4 * i + 2] : -1)) })));
        // une image tournée d'un quart de tour, et retournée de haut en bas
        const quart = ({ l, pixels }) => {
            const h = pixels.length / l;
            return { l: h, pixels: Array.from({ length: pixels.length }, (_, i) => pixels[(h - 1 - (i % h)) * l + Math.floor(i / h)]) };
        };
        const retourner = ({ l, pixels }) => ({ l, pixels: Array.from({ length: pixels.length }, (_, i) => pixels[(pixels.length / l - 1 - Math.floor(i / l)) * l + (i % l)]) });
        const suites = Object.fromEntries(HUIT.map((direction) => [direction, attend(nomme('culbute.gif'), direction)]));
        expect(HUIT.map((direction) => suites[direction].length)).toEqual(Array(8).fill(4));
        expect(suites.b.map((im) => dessin(im))).toEqual(face.map((im) => dessin(im)));
        expect(suites.h.map((im) => dessin(im))).toEqual([2, 3, 0, 1].map((k) => dessin(retourner(face[k]))));
        const siennes = new Set(face.flatMap(({ pixels }) => [...pixels]).concat(0xff0000, 0xc50000));
        for (const direction of HUIT) expect(suites[direction].flatMap(({ pixels }) => [...pixels]).filter((p) => p >= 0 && !siennes.has(p)), direction).toEqual([]);
        // de profil, un seul dessin, un quart de tour à chaque image ; à gauche, à droite, en miroir
        suites.d.forEach((im, k) => expect(dessin(suites.d[(k + 1) % 4]), `d, image ${k + 1}`).toBe(dessin(quart(im))));
        for (const [gauche, droite] of [['g', 'd'], ['hg', 'hd'], ['bg', 'bd']]) expect(suites[gauche].map((im) => dessin(im, -1)), gauche).toEqual(suites[droite].map((im) => dessin(im)));
    });

    // les frames d'une rangée de la planche 9, par la recette d'aperçu : { l, pixels }, -1 où rien n'est dessiné
    const dePlanche = (...noms) => {
        const recette = JSON.parse(readFileSync(join(APERCUS, 'dark-bowser', 'possibilites.json'), 'utf8'));
        const planche = lirePng(readFileSync(join(APERCUS, '..', 'planches', 'dark-bowser.png')));
        const animations = extraireRecette({ ...recette, animations: recette.animations.filter(({ nom }) => noms.includes(nom)) }, () => planche);
        return animations.map((a) => a.frames.map((f) => f.image ?? f)
            .map(({ largeur, pixels: p }) => ({ l: largeur, pixels: Array.from({ length: p.length / 4 }, (_, i) => (p[4 * i + 3] ? (p[4 * i] << 16) | (p[4 * i + 1] << 8) | p[4 * i + 2] : -1)) })));
    };
    const TRAITS = new Set([0x292929, 0x4a4a4a, 0x313131, 0x202020]);
    // le vide entre le bras du fond et le corps, du côté où il regarde : du vide qui a du plein à gauche, à droite et au-dessus, le plus grand creux du bas
    const creux = ({ l, pixels }, direction) => {
        const h = pixels.length / l;
        const vide = [];
        const dessus = new Uint8Array(l);
        for (let y = 0; y < h; y++) {
            const pleins = Array.from({ length: l }, (_, x) => x).filter((x) => pixels[y * l + x] >= 0);
            for (let x = pleins[0]; x < pleins.at(-1); x++) if (pixels[y * l + x] < 0 && dessus[x] && (direction[1] === 'd') === (x > l / 2)) vide.push(y * l + x);
            for (const x of pleins) dessus[x] = 1;
        }
        const bas = Math.floor(pixels.findLastIndex((p) => p >= 0) / l);
        return taches(l, vide).find((t) => Math.max(...t) / l > bas - 34) ?? [];
    };

    it('en 03, de trois quarts, le vide entre le bras et le corps garde sa forme quand il respire, sans un pixel de plus (D-0160)', () => {
        for (const direction of ['hd', 'hg', 'bd', 'bg']) {
            // ses huit premières rangées, depuis la plus haute : plus bas, la brume bouge ; le bras est un pixel plus bas de la deuxième image à la sixième
            const formes = attend('03-flotte.gif', direction).map((im) => {
                const vide = creux(im, direction);
                const haut = Math.floor(Math.min(...vide) / im.l);
                return vide.map((i) => [i % im.l, Math.floor(i / im.l) - haut]).filter(([, y]) => y < 8).map(String).sort().join(' ');
            });
            expect(formes[0].length, direction).toBeGreaterThan(40);
            expect(new Set(formes.slice(1, 6)).size, `${direction}, le bras plus bas`).toBe(1);
            expect(formes[6], direction).toBe(formes[0]);
        }
    });

    it('en 06, vers le haut-droite, le poing armé est entier à chaque image, sans creux dans son contour (D-0160)', () => {
        const suite = entre('hd', 240, 1040);
        expect(suite.length).toBeGreaterThanOrEqual(8);
        for (const { l, pixels, t } of suite) {
            const h = pixels.length / l;
            const bas = Array.from({ length: l }, (_, x) => Array.from({ length: h }, (_, y) => y).findLast((y) => pixels[y * l + x] >= 0) ?? -1);
            const droite = bas.findLastIndex((y) => y >= 0);
            // le dessous du poing, quatorze colonnes : il descend, puis remonte, et ne redescend pas
            const profil = bas.slice(droite - 13, droite + 1);
            const fond = profil.indexOf(Math.max(...profil));
            const monte = profil.slice(1, fond + 1).every((y, i) => y >= profil[i]) && profil.slice(fond + 1).every((y, i) => y <= profil[fond + i]);
            expect(monte, `à ${t} ms : ${profil}`).toBe(true);
        }
    });

    it('en 06, de trois quarts face, rien ne traîne dans le vide entre le bras et le corps : ni point bleu, ni bout de trait (D-0160)', () => {
        const bleus = new Set([0x101831, 0x183152, 0x294173, 0x31529c, 0x4162bd, 0x627bc5]);
        const gris = new Set([0xe6e6e6, 0xbdc5cd, 0x94a4ac, 0x627b83]);   // les clous d'un bracelet
        for (const direction of ['bg', 'bd']) {
            for (const im of entre(direction, 0, 2040)) {
                const { l, pixels, t } = im;
                const voisins = (i, n) => Array.from({ length: (2 * n + 1) ** 2 }, (_, k) => i + (Math.floor(k / (2 * n + 1)) - n) * l + (k % (2 * n + 1)) - n);
                const ici = new Set(creux(im, direction).flatMap((i) => voisins(i, 2)).filter((i) => pixels[i] >= 0));
                const points = new Set(taches(l, [...pixels].flatMap((p, i) => (bleus.has(p) && p !== 0x101831 ? [i] : []))).filter((q) => q.length <= 6).flat());
                const sombre = (i) => TRAITS.has(pixels[i]) || pixels[i] === 0x101831;
                const couleur = (i) => pixels[i] >= 0 && !sombre(i) && !points.has(i);
                const noir = (i) => sombre(i) || gris.has(pixels[i]);
                const epais = (i) => voisins(i, 1).some((c) => voisins(c, 1).every(noir));   // d'un bracelet
                const tenu = (i) => [i - 1, i + 1, i - l, i + l].filter((v) => pixels[v] >= 0).length;   // trois côtés : au fond du vide, entre le bras et le ventre
                // une saillie : un pixel seul qui sort d'un trait droit, et non le coin arrondi d'une main
                const saillie = (i) => tenu(i) === 1 && [1, -1, l, -l].some((d) => [0, d === l || d === -l ? 1 : l, d === l || d === -l ? -1 : -l].every((e) => pixels[i + d + e] >= 0));
                const restes = [...ici].filter((i) => points.has(i) || (sombre(i) && saillie(i)) || (sombre(i) && !epais(i) && tenu(i) < 3 && !voisins(i, pixels[i] === 0x4a4a4a ? 2 : 1).some(couleur)));
                expect(restes.map((i) => [i % l, Math.floor(i / l)]), `${direction}, à ${t} ms`).toEqual([]);
            }
        }
    });

    it('il aspire, retient son souffle et souffle le ventre et les pics beiges, d’un bout à l’autre ; le reste est au pixel celui de la planche (D-0160)', () => {
        const [clairs, beiges] = [new Set([0xe6e6e6, 0xbdc5cd, 0x94a4ac, 0x627b83]), new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52, 0x6a5241])];
        const suites = ['g', 'd'].map((_, k) => caseDe(nomme('aspire-et-souffle.gif'), k + 1));
        suites.forEach((suite, k) => suite.forEach(({ l, pixels }, n) => {
            // un pic a de 7 à 19 pixels, un clou et une griffe moins, le rebord de la carapace plus ; et le ventre n'a que les deux gris les plus sombres
            const grises = taches(l, [...pixels].flatMap((p, i) => (clairs.has(p) ? [i] : []))).filter((q) => q.length > 6 && !q.some((i) => [i - 1, i + 1, i - l, i + l].some((v) => pixels[v] === 0xffffff)));
            expect(grises.filter((q) => q.length < 20 || q.every((i) => pixels[i] === 0x94a4ac || pixels[i] === 0x627b83)).map((q) => [q.length, q[0] % l, Math.floor(q[0] / l)]), `case ${k + 1}, image ${n + 1}`).toEqual([]);
        }));
        // ses pixels pleins, comptés depuis son œil, qui ne change pas ; sa crête, noire, n'est plus celle de la planche (D-0169) : elle est au-dessus de BAS
        const BAS = 16;
        const pleins = (im) => {
            const rouges = [...im.pixels].flatMap((p, i) => ([0xff0000, 0xc50000, 0x940000].includes(p) ? [[i % im.l, Math.floor(i / im.l)]] : []));
            const [x0, y0] = [0, 1].map((c) => Math.min(...rouges.map((q) => q[c])));
            return [...im.pixels].flatMap((p, i) => (p >= 0 ? [[(i % im.l) - x0, Math.floor(i / im.l) - y0, p]] : []));
        };
        const forme = (vus) => vus.filter(([, y]) => y >= BAS).map(([x, y]) => `${x},${y}`).join(' ');
        const jouees = new Map(suites[0].map((im) => pleins(im)).map((vus) => [forme(vus), new Map(vus.map(([x, y, p]) => [`${x},${y}`, p]))]));
        for (const entiere of dePlanche('g22a', 'g22b', 'g22c').flat().map(pleins)) {
            const jouee = jouees.get(forme(entiere));
            expect(jouee, 'chaque image de la planche est jouée').toBeDefined();
            const vers = ([x, y]) => jouee.get(`${x},${y}`);
            // hors la crête : ni la sienne sur la planche, ni ce que celle de l'aperçu couvre
            const grise = entiere.filter(([x, y, p]) => y >= BAS || !(TRAITS.has(p) || TRAITS.has(vers([x, y]))));
            expect(grise.filter((q) => vers(q) === undefined)).toEqual([]);
            const change = grise.flatMap(([x, y, p]) => (p === vers([x, y]) ? [] : [[x, y, p, vers([x, y])]]));
            // un gris devient beige ; le tour d'un pic et la raie du ventre, ce que la planche leur donne à côté du beige
            const permis = ([, , de, a]) => (clairs.has(de) ? beiges.has(a) : [0x292929, 0x313131, 0x4a4a4a, 0x294173, 0x101831].includes(de) && (TRAITS.has(a) || a === 0x6a5241 || a === 0x5a4139));
            expect(change.length).toBeGreaterThan(60);
            expect(change.filter((q) => !permis(q))).toEqual([]);
            // une griffe ou un clou, six gris au plus dont un clair, reste gris : une griffe passait au beige une image sur deux, mains levées ; la pointe
            // d'un pic, que la crête coupe, est à deux pixels de lui au plus
            const ou = new Map(grise.map(([x, y, p]) => [(y + 50) * 200 + x + 50, [p, vers([x, y])]]));
            const claires = taches(200, [...ou].flatMap(([i, [p]]) => (clairs.has(p) ? [i] : []))).filter((q) => q.some((i) => [0xe6e6e6, 0xbdc5cd].includes(ou.get(i)[0])));
            const pics = claires.filter((q) => q.length > 6 && q.every((i) => beiges.has(ou.get(i)[1]))).flat();
            expect(pics.length).toBeGreaterThan(40);
            const pres = (i) => pics.some((j) => Math.abs((i % 200) - (j % 200)) <= 2 && Math.abs(Math.floor(i / 200) - Math.floor(j / 200)) <= 2);
            const petites = claires.filter((q) => q.length <= 6 && !q.some(pres));
            expect(petites.length).toBeGreaterThan(5);
            expect(petites.flat().filter((i) => ou.get(i)[0] !== ou.get(i)[1]).map((i) => [i % 200, Math.floor(i / 200)])).toEqual([]);
        }
        // vers la droite, les mêmes images en miroir
        expect(suites[1].map((im) => dessin(im, -1))).toEqual(suites[0].map((im) => dessin(im)));
    });

    it('la petite boule à pics est une seule animation : trois images de la planche, à gauche et à droite, en miroir, sans bouger de sa place (D-0160)', () => {
        const [droites, penchees] = dePlanche('g19b', 'g19c').map((frames) => frames.map((im) => dessin(im)));
        const [gauche, droite] = [4, 5].map((k) => caseDe(nomme('petite-boule-a-pics.gif'), k));   // deux des huit directions (D-0163)
        expect(lire(nomme('petite-boule-a-pics.gif')).cases.length).toBe(8);
        expect(gauche.map((im) => dessin(im))).toEqual([droites[1], penchees[0], penchees[1]]);
        expect(droite.map((im) => dessin(im))).toEqual([droites[3], penchees[2], penchees[3]]);
        expect(droite.map((im) => dessin(im, -1))).toEqual(gauche.map((im) => dessin(im)));
        // elle roule comme la grosse : la même image droite, puis les deux penchées du même côté l'une après l'autre ; et son milieu reste en place
        for (const suite of [gauche, droite]) {
            const milieux = suite.map(({ l, pixels }) => [...pixels].flatMap((p, i) => (p >= 0 ? [i] : [])).reduce(([x, y], i, _, { length }) => [x + (i % l) / length, y + Math.floor(i / l) / length], [0, 0]));
            for (const [x, y] of milieux) expect(Math.max(Math.abs(x - milieux[0][0]), Math.abs(y - milieux[0][1]))).toBeLessThanOrEqual(1);
        }
    });

    it('en 06, vers le bas-droite, rien ne traîne sous le poing pendant le coup : ni liseré bleu, ni dent sous la traînée (D-0161)', () => {
        const bleus = new Set([0x183152, 0x294173, 0x31529c, 0x4162bd, 0x627bc5]);
        for (const im of entre('bd', 920, 1840)) {
            const { l, pixels, t } = im;
            const bas = Math.max(...[...pixels].flatMap((p, i) => (TRAITS.has(p) ? [Math.floor(i / l)] : [])));
            const ou = (i) => [i % l, Math.floor(i / l)];
            // le poing : la plus grande tache des bleus les plus clairs dans la moitié droite du bas
            const poing = taches(l, [...pixels].flatMap((p, i) => (bleus.has(p) && p !== 0x183152 && ou(i)[1] > bas - 24 && ou(i)[0] > l / 2 ? [i] : [])))
                .sort((a, b) => b.filter((i) => pixels[i] === 0x627bc5).length - a.filter((i) => pixels[i] === 0x627bc5).length)[0];
            const milieuDuPoing = poing.reduce((s, i) => s + ou(i)[1], 0) / poing.length;
            const pres = (i) => poing.some((j) => Math.abs(ou(i)[0] - ou(j)[0]) <= 5 && Math.abs(ou(i)[1] - ou(j)[1]) <= 5);
            const liseres = taches(l, [...pixels].flatMap((p, i) => (bleus.has(p) ? [i] : []))).filter((q) => q.length <= 12 && q.some((i) => ou(i)[1] > milieuDuPoing && pres(i)));
            expect(liseres.map((q) => ou(q[0])), `à ${t} ms, un liseré`).toEqual([]);
            if (t <= 1040 || t > 1760) continue;
            // le dessous, colonne par colonne, du bout de la traînée au bord du bracelet, où un bout de cuisse revenait une image sur deux : il
            // descend, puis remonte, sans une dent ni un ressaut
            const dessous = Array.from({ length: l }, (_, x) => Array.from({ length: bas + 1 }, (_, y) => y).findLast((y) => TRAITS.has(pixels[y * l + x])) ?? -1);
            const trainee = dessous.slice(Math.floor(l / 2) - 16, Math.min(...poing.map((i) => ou(i)[0])) - 8);
            const plusBas = trainee.lastIndexOf(Math.max(...trainee));
            expect(trainee.slice(1, plusBas + 1).every((y, i) => y >= trainee[i]) && trainee.slice(plusBas + 1).every((y, i) => y <= trainee[plusBas + i]), `à ${t} ms : ${trainee}`).toBe(true);
        }
    });

    it('en 08, sa crête se relève peu à peu quand il a soufflé, et il se remet à flotter sans se figer ni sauter (D-0161)', () => {
        for (const [k, sens] of [[1, 1], [2, -1]]) {
            const suite = caseDe(nomme('aspire-et-souffle.gif'), k);
            // de combien la crête penche en arrière : sa pointe, le pixel sombre le plus haut, comptée depuis l'œil
            const penche = suite.map((im) => {
                const i = im.pixels.findIndex((p) => TRAITS.has(p));
                return sens * ((i % im.l) - oeil(im)[0]);
            });
            // l'ancien 09 et 08 d'avant passaient de 19 px à 8 d'une image à la suivante, à la fin ; elle finit de se redresser au début de la boucle
            const fin = [...penche.slice(-6), ...penche.slice(0, 2)];
            for (const [i, p] of fin.slice(1).entries()) expect(fin[i] - p, `case ${k} : ${fin}`).toBeLessThanOrEqual(5);
            expect(fin[0] - fin.at(-1)).toBeGreaterThan(10);
            // il ne se fige pas : aucune image ne se tient plus de deux temps
            expect(Math.max(...suite.map((im) => im.duree))).toBeLessThanOrEqual(160);
            // il part de lui qui flotte, et y revient : sous l'œil, la première et la dernière image sont deux des siennes, l'une après l'autre
            const sousOeil = (im, s) => {
                const y = oeil(im)[1] + 4;
                return dessin({ l: im.l, pixels: im.pixels.map((p, i) => (Math.floor(i / im.l) > y ? p : -1)) }, s);
            };
            const flotte = dePlanche('g08b')[0].map((im) => sousOeil(im));
            const [premiere, derniere] = [suite[0], suite.at(-1)].map((im) => flotte.indexOf(sousOeil(im, sens)));
            expect([derniere, premiere]).toEqual([3, 4]);
            // et de la dernière à la première, son œil ne bouge que comme en 03
            const [a, b] = [oeil(suite.at(-1)), oeil(suite[0])];
            expect(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))).toBeLessThanOrEqual(2);
        }
    });

    it('en 15, toutes les images de 11 puis celles de 10, reliées par deux images créées, les pieds posés au même endroit (D-0161)', () => {
        const suite = caseDe(nomme('se-pose-puis-rugit.gif'), 1);
        const vues = suite.map((im) => dessin(im));
        const [pose, cri] = ['se-pose-sur-ses-jambes.gif', 'rugit-debout.gif'].map((nom) => caseDe(nomme(nom), 1).map((im) => dessin(im)));
        const debut = vues.indexOf(pose[0]);
        expect(vues.slice(debut, debut + pose.length)).toEqual(pose);
        const rugit = vues.indexOf(cri[0]);
        for (const tour of [0, 1, 2]) expect(vues.slice(rugit + tour * cri.length, rugit + (tour + 1) * cri.length)).toEqual(cri);
        // les deux images créées avant le cri, puis les mêmes après, à l'envers ; aucune n'est sur la planche, aucune n'a une couleur du classique
        const liens = vues.slice(rugit - 2, rugit);
        expect(vues.slice(-3, -1)).toEqual([...liens].reverse());
        const connues = new Set([...pose, ...cri, ...caseDe('05-debout.gif', 7).map((im) => dessin(im))].flatMap((im) => im.split(' ').map((q) => q.split(',')[2])));
        for (const lien of liens) {
            expect([...pose, ...cri]).not.toContain(lien);
            expect(lien.split(' ').map((q) => q.split(',')[2]).filter((c) => !connues.has(c))).toEqual([]);
        }
        // les bras s'écartent à chaque pas, et les pieds ne bougent pas, de la pose à la fin
        const boites = suite.map(etendue);
        const large = (n) => boites[n].droite - boites[n].gauche;
        expect(large(rugit - 3)).toBeLessThan(large(rugit - 2));
        expect(large(rugit - 2)).toBeLessThan(large(rugit - 1));
        expect(large(rugit - 1)).toBeLessThan(large(rugit));
        const poses = boites.slice(debut + pose.length - 1);
        expect(new Set(poses.map((b) => b.bas)).size).toBe(1);
        for (const b of poses) expect(Math.abs(b.gauche + b.droite - poses[0].gauche - poses[0].droite)).toBeLessThanOrEqual(2);
    });

    it('en 15, une fois qu’il a rugi, ses mains se ferment, puis descendent, sans griffe ni détour par le bas (D-0162)', () => {
        const suite = caseDe(nomme('se-pose-puis-rugit.gif'), 1).slice(-4);   // la dernière où il rugit, les deux créées, debout
        const griffes = new Set([0xffffff, 0xe6e6e6, 0xbdc5cd, 0x94a4ac]);
        // sa main de gauche : ce qu'il a dans les dix premières colonnes, sous l'œil
        const mains = suite.map((im) => {
            const [y0, x0] = [oeil(im)[1] + 12, etendue(im).gauche];
            const main = [...im.pixels].flatMap((p, i) => (p >= 0 && i % im.l < x0 + 10 && Math.floor(i / im.l) > y0 ? [[Math.floor(i / im.l), p]] : []));
            const bas = Math.max(...main.map(([y]) => y));
            return { bas, claires: main.filter(([y, p]) => y > bas - 6 && griffes.has(p)).length };
        });
        // avant, le bras du classique la descendait 5 px plus bas que le poing de la pose debout, griffes en bas, avant qu'elle y remonte
        for (const main of mains.slice(1, 3)) expect(main.claires).toBe(0);
        expect(Math.max(...mains.slice(1, 3).map((m) => m.bas))).toBeLessThanOrEqual(mains[3].bas);
    });

    // L'aperçu de ce nom : dans a-valider/, sa version qui attend l'accord de l'humain, ou à sa place
    const recent = (nom) => {
        const attente = join(APERCUS, 'dark-bowser', 'a-valider');
        const fichier = existsSync(attente) && readdirSync(attente).find((f) => f.replace(/^\d+-/, '') === nom);
        return fichier ? join('a-valider', fichier) : nomme(nom);
    };
    // Une case dans cette direction, une image par 80 ms ; la dernière, tenue 600 ms, une fois
    const instants = (nom, direction) => caseDe(recent(nom), 1 + HUIT.indexOf(direction)).flatMap((im) => Array(im.duree >= 600 ? 1 + (im.duree - 600) / 80 : im.duree / 80).fill(im));
    const VARIANTES = ['rugit-en-flottant.gif', 'rugit-sur-ses-jambes.gif'];

    it('en 09 et 16, il rugit dans les huit directions, aux mêmes instants, la gauche en miroir, sans une couleur que la planche 9 n’a pas (D-0162)', () => {
        const { pixels: p } = lirePng(readFileSync(join(APERCUS, '..', 'planches', 'dark-bowser.png')));
        const siennes = new Set(Array.from({ length: p.length / 4 }, (_, i) => (p[4 * i] << 16) | (p[4 * i + 1] << 8) | p[4 * i + 2]));
        for (const nom of VARIANTES) {
            const suites = Object.fromEntries(HUIT.map((d) => [d, instants(nom, d)]));
            for (const d of HUIT) {
                const vues = suites[d].map((im) => dessin(im));
                expect(vues.length, `${nom}, ${d}`).toBe(31);
                // la gueule grande ouverte, deux images à tour de rôle, de la 17e à la 24e, et pas avant ; en flottant, la brume bouge en plus
                const tetes = suites[d].map((im) => haut(im, 30));
                // de profil, sa crête, en retard, finit de se redresser pendant les deux premières (D-0169)
                for (let t = 'gd'.includes(d) ? 18 : 16; t < 22; t++) expect(tetes[t + 2], `${nom}, ${d}, image ${t + 1}`).toBe(tetes[t]);
                expect(tetes[15]).not.toBe(tetes[17]);
                expect(tetes[24]).not.toBe(tetes[22]);
                expect([...new Set(suites[d].flatMap((im) => [...new Set(im.pixels)]))].filter((c) => c >= 0 && !siennes.has(c))).toEqual([]);
            }
            for (const [g, d] of [['hg', 'hd'], ['g', 'd'], ['bg', 'bd']]) expect(suites[g].map((im) => dessin(im)), `${nom}, ${g}`).toEqual(suites[d].map((im) => dessin(im, -1)));
        }
    }, 30_000);   // il lit 09 et 16 le premier, seize cases : 4 s seul, et plus de 5 quand toute la suite tourne

    it('09 et 16 sont le même geste : de la crête aux épaules, la même image ; 16 a des pieds, qui ne bougent pas, 09 n’en a pas (D-0162)', () => {
        const clairs = new Set([0xffffff, 0xe6e6e6, 0xbdc5cd]);   // les griffes de ses pieds
        const dessous = (im) => {
            const { bas } = etendue(im);
            return [...im.pixels].filter((p, i) => clairs.has(p) && Math.floor(i / im.l) > bas - 5).length;
        };
        for (const d of HUIT) {
            const [vol, debout] = VARIANTES.map((nom) => instants(nom, d));
            for (let t = 3; t < 28; t++) expect(haut(vol[t], 30), `${d}, image ${t + 1}`).toBe(haut(debout[t], 30));
            if (d[0] === 'h') continue;   // de dos, sa queue, qui bouge, descend plus bas que ses pieds
            expect(new Set(debout.map((im) => etendue(im).bas)).size, d).toBe(1);
            expect(Math.min(...debout.map(dessous)), d).toBeGreaterThan(5);
            if (d !== 'b') expect(Math.max(...vol.map(dessous)), d).toBeLessThanOrEqual(5);   // une dent ou une griffe de la main ; de face, ses images sont comparées plus bas à celles de la planche
        }
        // de face, 09 joue toujours les images de la planche, dans l'ordre : au pixel près, sauf les sept où son ventre gonflait (D-0166), qui en gardent tout ce
        // qui est au-dessus de la mâchoire, hors les flancs, qui s'arrondissaient avec lui, à côté d'elle
        const [a, b, c] = dePlanche('g14a', 'g14b', 'g14c');
        const gonflees = [3, 4, 5, 6, 7, 8, 9];
        const tete = (im) => {
            const x = Math.round(oeil(im)[0]);
            const colonne = Array.from({ length: im.pixels.length / im.l }, (_, y) => im.pixels[y * im.l + x]);
            const ventre = (p) => [0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52, 0x6a5241, 0x5a4139].includes(p);
            const trait = colonne.findLastIndex((p, y) => TRAITS.has(p) && colonne.slice(y + 1, y + 6).filter(ventre).length >= 3);   // sous sa mâchoire
            const haut = etendue(im).haut;
            return [...im.pixels].flatMap((p, i) => {
                const [u, v] = [(i % im.l) - x, Math.floor(i / im.l)];
                return p >= 0 && v < trait - (Math.abs(u) > 12 ? 7 : 1) ? [`${u},${v - haut},${p}`] : [];
            });
        };
        const jouees = instants(VARIANTES[0], 'b').slice(3, 28);
        for (const [t, im] of [...a, ...b, ...b, ...b, ...b, ...c].entries()) {
            const vue = gonflees.includes(t + 1) ? tete : dessin;
            expect(vue(jouees[t]), `de face, image ${t + 4}`).toEqual(vue(im));
            if (vue === tete) expect(tete(im).length).toBeGreaterThan(900);
        }
    });

    it('en 15 et 16, de face, aucun bleu ne touche le vide, à chaque image : un bras ou une cuisse mis à nu a son trait (D-0162)', () => {
        const bleus = new Set([0x101831, 0x183152, 0x294173, 0x31529c, 0x4162bd, 0x627bc5]);
        const nus = ({ l, pixels }) => [...pixels].filter((p, i) => bleus.has(p) && [i - 1, i + 1, i - l, i + l].some((v) => pixels[v] === -1)).length;
        const fin = caseDe(nomme('se-pose-puis-rugit.gif'), 1).slice(-30);
        for (const [nom, suite] of [['15', fin], ['16', instants(VARIANTES[1], 'b')]]) expect(suite.map(nus), nom).toEqual(suite.map(() => 0));
    });

    it('en 09 et 16, de dos, la crête monte et descend avec la tête, sans saut ; de profil, la brume de 09 ne disparaît jamais (D-0162)', () => {
        for (const nom of VARIANTES) {
            const hauts = instants(nom, 'h').map((im) => etendue(im).haut);
            // d'une image à la suivante, 2 px au plus, comme ses cornes ; choisie image par image, elle descendait de 4 pendant qu'elles montaient
            expect(Math.max(...hauts.slice(1).map((y, i) => Math.abs(y - hauts[i]))), nom).toBeLessThanOrEqual(2);
        }
        for (const im of instants(VARIANTES[0], 'd')) {
            const { bas } = etendue(im);
            expect([...im.pixels].filter((p, i) => p === 0x183152 && Math.floor(i / im.l) > bas - 22).length).toBeGreaterThanOrEqual(15);
        }
    });

    it('en 09 et 16, ni point bleu dans un pic, entre les dents ou dans la gueule, ni point beige dans un poing (D-0162)', () => {
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52, 0x6a5241, 0x5a4139]);
        const bleus = new Set([0x294173, 0x31529c, 0x4162bd, 0x627bc5]);
        const autour = (i, l) => [-l - 1, -l, -l + 1, -1, 1, l - 1, l, l + 1].map((d) => i + d);
        for (const nom of VARIANTES) {
            for (const d of ['h', 'd', 'bd']) {
                instants(nom, d).forEach(({ l, pixels }, t) => {
                    if (t < 3 || t > 29) return;   // la pose neutre, celle de la planche
                    const points = (de, dans, n) => taches(l, [...pixels].flatMap((p, i) => (de.has(p) ? [i] : [])))
                        .filter((q) => q.length <= 2 && new Set(q.flatMap((i) => autour(i, l)).filter((v) => dans.has(pixels[v]))).size >= n);
                    expect([...points(bleus, beiges, 5), ...points(beiges, bleus, 7)].map((q) => [q[0] % l, Math.floor(q[0] / l)]), `${nom}, ${d}, image ${t + 1}`).toEqual([]);
                });
            }
        }
    });

    it('la petite boule à pics roule dans les huit directions : trois images chacune, de ses seules couleurs, sans bouger de sa place (D-0162)', () => {
        const suites = Object.fromEntries(HUIT.map((d) => [d, instants('petite-boule-a-pics.gif', d)]));
        const [droites, penchees] = dePlanche('g19b', 'g19c');
        const siennes = new Set([...droites, ...penchees].flatMap((im) => [...im.pixels]));
        const vues = Object.fromEntries(HUIT.map((d) => [d, suites[d].map((im) => dessin(im))]));
        expect(vues.g).toEqual([droites[1], penchees[0], penchees[1]].map((im) => dessin(im)));
        expect(vues.d).toEqual([droites[3], penchees[2], penchees[3]].map((im) => dessin(im)));
        for (const d of HUIT) {
            expect(new Set(vues[d]).size, d).toBe(3);
            expect(suites[d].flatMap((im) => [...im.pixels]).filter((p) => p >= 0 && !siennes.has(p)), d).toEqual([]);
            const milieux = suites[d].map((im) => milieu(im, () => true));
            for (const [x, y] of milieux) expect(Math.max(Math.abs(x - milieux[0][0]), Math.abs(y - milieux[0][1])), d).toBeLessThanOrEqual(1);
        }
        // comme la grosse (12) : vers l'opposé, les mêmes images dans l'autre sens
        for (const [d, oppose] of [['h', 'b'], ['hd', 'bg'], ['bd', 'hg']]) expect(vues[oppose]).toEqual([vues[d][0], vues[d][2], vues[d][1]]);
    });

    // Une image de Bowser classique qui crache du feu, validée (D-0140), de la table du jeu
    const souffleClassique = (direction) => {
        const table = JSON.parse(readFileSync(join(APERCUS, '..', '..', 'assets', 'bowser', 'animations.json'), 'utf8'));
        const { largeur, pixels: p } = lirePng(readFileSync(join(APERCUS, '..', '..', 'assets', 'bowser', 'images.png')));
        return table.animations.souffle_de_feu.series[direction].poses.map(([n]) => {
            const [x, y, l, h] = table.images[n];
            const pixels = Array.from({ length: l * h }, (_, i) => 4 * ((y + Math.floor(i / l)) * largeur + x + (i % l))).map((k) => (p[k + 3] ? (p[k] << 16) | (p[k + 1] << 8) | p[k + 2] : -1));
            return { l, h, pixels };
        });
    };

    it('en 09 et 16, de profil et de trois quarts face, le museau est celui du classique, entier, et l’œil aussi, au-dessus de lui (D-0165)', () => {
        const clair = 0xf6e6ac;   // le clair du museau du classique
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52]);
        const tons = new Set([clair, 0xe6bd6a, 0xcd9439]);
        const plusGrande = ({ l, pixels }, tons) => taches(l, [...pixels].flatMap((p, i) => (tons.has(p) ? [i] : []))).sort((a, b) => b.length - a.length)[0];
        const coin = (l, tache) => [Math.max(...tache.map((i) => i % l)), Math.min(...tache.map((i) => Math.floor(i / l)))];
        for (const d of ['d', 'bd']) {
            // les museaux du classique, chacun une fois : ses pixels clairs, comptés depuis son bout
            const museaux = [...new Map(souffleClassique(d).map((im) => {
                const m = plusGrande(im, tons);
                const [x, y] = coin(im.l, m);
                return m.filter((i) => im.pixels[i] === clair).map((i) => [(i % im.l) - x, Math.floor(i / im.l) - y]);
            }).map((m) => [JSON.stringify(m), m])).values()];
            for (const nom of VARIANTES) {
                instants(nom, d).slice(3, 28).forEach((im, t) => {
                    const [x, y] = coin(im.l, plusGrande(im, beiges));
                    const part = (m, dx, dy) => m.filter(([u, v]) => beiges.has(im.pixels[(y + dy + v) * im.l + x + dx + u])).length / m.length;
                    // l'œil et la crête de la pose debout en couvraient jusqu'au quart
                    const mieux = Math.max(...museaux.flatMap((m) => [-2, -1, 0, 1, 2].flatMap((dx) => [-3, -2, -1, 0, 1, 2, 3].map((dy) => part(m, dx, dy)))));
                    expect(mieux, `${nom}, ${d}, image ${t + 4}`).toBe(1);
                    expect([...im.pixels].filter((p) => p === 0xff0000 || p === 0xc50000 || p === 0x940000).length, `${nom}, ${d}, image ${t + 4}, l’œil`).toBeGreaterThanOrEqual(7);
                });
            }
        }
    });

    it('en 09 et 16, de profil, l’œil est celui de la pose debout à toutes les images, dans le creux entre la joue et le nez (D-0165, D-0167)', () => {
        const rouges = new Set([0xff0000, 0xc50000, 0x940000]);
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52]);
        const rouge = ({ l, pixels }) => [...pixels].flatMap((p, i) => (rouges.has(p) ? [[i % l, Math.floor(i / l), p]] : []));
        const forme = (im) => {
            const ou = rouge(im);
            const [x, y] = [Math.min(...ou.map((q) => q[0])), Math.min(...ou.map((q) => q[1]))];
            return ou.map(([u, v, p]) => [u - x, v - y, p].join()).join(' ');
        };
        // de combien de pixels sombres son coin bas droit est séparé du museau, dessous, puis du nez, devant
        const jour = (im) => {
            const [x, y] = rouge(im).at(-1);
            const loin = (dx, dy) => {
                let n = 1;
                while (TRAITS.has(im.pixels[(y + n * dy) * im.l + x + n * dx])) n++;
                return beiges.has(im.pixels[(y + n * dy) * im.l + x + n * dx]) ? n - 1 : Infinity;
            };
            return [loin(0, 1), loin(1, 1)];
        };
        const trouver = (rangee, k) => dePlanche(rangee)[0][k - 1];
        const debout = trouver('g23', 3);
        for (const nom of VARIANTES) {
            const suite = instants(nom, 'd');
            for (const [t, im] of suite.slice(3, 28).entries()) {
                const quoi = `${nom}, image ${t + 4}`;
                // la planche l'écrase en un trait rouge sombre quand il lève la tête : sur ce museau, il flottait dans du noir (« ses yeux sont bizarres »)
                expect(forme(im), quoi).toBe(forme(debout));
                expect(Math.max(...jour(im)), quoi).toBeLessThanOrEqual(2);
            }
        }
    });

    // « un problème au niveau du chevauchement des cheveux avec carapace en crachant du feu et ça je suis sûr » (D-0180) : la mèche du fond du classique,
    // repeinte en noir, mordait la carapace
    it('en 09 et 16, la crête et la carapace ne se mordent plus : de profil, aucun pavé noir entre elles ; de trois quarts face, un trait et pas plus entre la corne et la carapace ; de dos, un trait aussi (D-0180)', () => {
        const rouges = new Set([0xff0000, 0xc50000, 0x940000]);
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52]);
        const bruns = new Set([0x312018, 0x5a4139, 0x6a5241, 0x8b6a52]);
        // le coin de son œil, le plus en arrière, et sa dernière rangée
        const regard = ({ l, pixels }) => {
            const ou = [...pixels].flatMap((p, i) => (rouges.has(p) ? [[i % l, Math.floor(i / l)]] : []));
            const x = Math.min(...ou.map((q) => q[0]));
            const rangees = ou.filter((q) => q[0] < x + 6).map((q) => q[1]);
            return [x, Math.min(...rangees), Math.max(...rangees)];
        };
        for (const nom of VARIANTES) {
            instants(nom, 'd').slice(3, 28).forEach((im, t) => {
                const { l, pixels } = im;
                const [x0, y0, y1] = regard(im);
                // les pixels du pavé : ceux que huit autres traits entourent, derrière la corne, à la hauteur de l'œil. Il y en avait de 8 à 19
                let paves = 0;
                for (let y = y0; y <= y1 + 2; y++) {
                    for (let x = x0 - 26; x < x0 - 2; x++) paves += [-1, 0, 1].every((j) => [-1, 0, 1].every((i) => TRAITS.has(pixels[(y + j) * l + x + i])));
                }
                expect(paves, `${nom}, d, image ${t + 4}`).toBeLessThanOrEqual(4);
                // quand il rugit, le rebord gris de la carapace remonte contre le trait de la crête, sur au moins huit rangées ; il n'y en avait qu'une
                if (t < 13 || t > 20) return;
                const rangees = Array.from({ length: y1 - y0 + 11 }, (_, j) => y0 - 8 + j)
                    .filter((y) => Array.from({ length: 24 }, (_, i) => y * l + x0 - 26 + i).some((i) => pixels[i] === 0x627b83 && TRAITS.has(pixels[i + 1])));
                expect(rangees.length, `${nom}, d, image ${t + 4}, le rebord`).toBeGreaterThanOrEqual(8);
            });
            // quand il rugit, la gueule grande ouverte
            instants(nom, 'bd').slice(15, 24).forEach((im, t) => {
                const { l, pixels } = im;
                const [x0, y0] = regard(im);
                const milieuDe = (tache) => [tache.reduce((n, i) => n + (i % l), 0) / tache.length - x0, tache.reduce((n, i) => n + Math.floor(i / l), 0) / tache.length - y0];
                const corne = taches(l, [...pixels].flatMap((p, i) => (beiges.has(p) ? [i] : []))).filter((q) => q.length >= 12)
                    .find((q) => { const [u, v] = milieuDe(q); return u > -14 && u < -3 && v > -9 && v < 3; });
                const haut = Math.min(...corne.map((i) => Math.floor(i / l)));
                const noirs = [4, 5, 6].map((v) => {
                    let i = Math.min(...corne.filter((q) => Math.floor(q / l) === haut + v)) - 1;
                    let ombre = 0;
                    while (bruns.has(pixels[i])) ombre += pixels[i--] === 0x312018;
                    let n = 0;
                    while (TRAITS.has(pixels[i - n])) n++;
                    return [n, n + ombre];
                });
                expect(Math.max(...noirs.map(([n]) => n)), `${nom}, bd, image ${t + 16} : ${noirs}`).toBeLessThanOrEqual(1);   // de 3 à 5 pixels de noir
                expect(Math.min(...noirs.map(([, trait]) => trait)), `${nom}, bd, image ${t + 16}, le trait, noir ou du brun le plus sombre de la corne`).toBeGreaterThanOrEqual(1);
            });
            // de dos et de trois quarts dos, un trait entre le noir de la crête et ce que la carapace a de clair, ses pics et son rebord ; et rien de gris au pied de la
            // crête, où il restait jusqu'à cinq points quand il se cabre
            const clairs = new Set([0x627b83, 0x94a4ac, 0xbdc5cd, 0xe6e6e6, 0xffffff, ...beiges]);
            for (const d of ['h', 'hd']) {
                instants(nom, d).slice(3, 28).forEach(({ l, pixels }, t) => {
                    const pointe = pixels.findIndex((p) => p >= 0);
                    const [px, py] = [pointe % l, Math.floor(pointe / l)];
                    let [colles, gris] = [0, 0];
                    for (let y = py + 1; y < py + 26; y++) {
                        for (let x = Math.max(1, px - 18); x < Math.min(l - 1, px + 18); x++) {
                            const i = y * l + x;
                            colles += pixels[i] === 0x202020 && [i - 1, i + 1, i + l].some((v) => clairs.has(pixels[v]));
                            gris += pixels[i] === 0x4a4a4a && [-1, 0, 1].every((j) => [-1, 0, 1].every((k) => TRAITS.has(pixels[i + j * l + k])));
                        }
                    }
                    // de dos, la crête de la planche touche une fois la pique du milieu, à trois pixels
                    expect(colles, `${nom}, ${d}, image ${t + 4}`).toBeLessThanOrEqual(d === 'h' ? 3 : 0);
                    if (d === 'hd') expect(gris, `${nom}, ${d}, image ${t + 4}, des points gris`).toBeLessThanOrEqual(1);
                });
            }
        }
    });

    // « une petite déformation au niveau du nez en crachant du feu » (D-0180) : de profil, la narine et le bord du nez avaient de 2 à 9 pixels noirs, gris ou trop clairs,
    // pas aux mêmes places d'une image à l'autre
    it('en 09 et 16, de profil et de trois quarts face, chaque pixel du nez du classique a sa couleur chez Dark Bowser, narine et bord compris (D-0180)', () => {
        const tons = new Map([[0xf6e6ac, [0xcdbdac]], [0xe6bd6a, [0xb49c8b]], [0xcd9439, [0xa4836a]], [0x9c6210, [0x8b6a52, 0x6a5241]]]);
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52]);
        const bout = ({ l, pixels }, couleurs) => {
            const tache = taches(l, [...pixels].flatMap((p, i) => (couleurs.has(p) ? [i] : []))).sort((a, b) => b.length - a.length)[0];
            return [tache, Math.max(...tache.map((i) => i % l)), Math.min(...tache.map((i) => Math.floor(i / l)))];
        };
        for (const d of ['d', 'bd']) {
            const nez = souffleClassique(d).map((im) => {
                const [tache, x, y] = bout(im, new Set(tons.keys()));
                // et la narine, le plus sombre de ses bruns, au milieu des autres : noire tant qu'il crachait
                const brun = (i) => im.pixels[i] === 0x734100;
                const narine = [...im.pixels.keys()].filter((i) => brun(i) && [i - 1, i + 1, i - im.l, i + im.l].every((v) => tons.has(im.pixels[v]) || brun(v)));
                return [...tache.map((i) => [i, tons.get(im.pixels[i])]), ...narine.map((i) => [i, [0x6a5241, 0x5a4139]])]
                    .map(([i, permises]) => [(i % im.l) - x, Math.floor(i / im.l) - y, permises]).filter(([u, v]) => u > -12 && v < 12);
            });
            for (const nom of VARIANTES) {
                instants(nom, d).slice(3, 28).forEach((im, t) => {
                    const [, x, y] = bout(im, beiges);
                    const faux = (n, dx, dy) => n.filter(([u, v, permises]) => !permises.includes(im.pixels[(y + dy + v) * im.l + x + dx + u])).length;
                    expect(Math.min(...nez.flatMap((n) => [-1, 0, 1].flatMap((dx) => [-2, -1, 0, 1, 2].map((dy) => faux(n, dx, dy))))), `${nom}, ${d}, image ${t + 4}`).toBe(0);
                });
            }
        }
    });

    // « un petit truc gigote a l'arrière de la tete quand il crache du feu » (D-0182) : deux images alternent, d'un bloc, un pixel plus haut l'une que l'autre ; dix-huit
    // pixels y changeaient de dessin, là où la crinière du classique, qui bouge, cachait la carapace
    it('en 09 et 16, tant qu’il crache, rien ne change de dessin derrière sa tête, d’une image à l’autre (D-0182)', () => {
        const rouges = new Set([0xff0000, 0xc50000, 0x940000]);
        for (const nom of VARIANTES) {
            for (const [d, sens] of [['d', 1], ['g', -1], ['bd', 1], ['bg', -1]]) {
                const suite = instants(nom, d).slice(16, 24);
                // de trente pixels derrière le coin de son œil jusqu'à deux, sur trente rangées
                const nuques = suite.map(({ l, pixels }) => {
                    const ou = [...pixels].flatMap((p, i) => (rouges.has(p) ? [[sens * (i % l), Math.floor(i / l)]] : []));
                    const [x, y] = [Math.min(...ou.map((q) => q[0])), Math.min(...ou.map((q) => q[1]))];
                    return Array.from({ length: 30 * 28 }, (_, i) => pixels[(y - 18 + Math.floor(i / 28)) * l + sens * (x - 30 + (i % 28))]);
                });
                const changent = nuques.slice(1).map((n, t) => n.filter((p, i) => p !== nuques[t][i]).length);
                // la crête finit de rattraper la tête aux deux premières (D-0169)
                expect(changent.slice(2), `${nom}, ${d} : ${changent}`).toEqual([0, 0, 0, 0, 0]);
            }
            // de trois quarts dos, on ne voit pas ses yeux : depuis la pointe de sa crête, elle et le haut de la carapace, d'un bloc, à quatre pixels du trait d'un pic près, que le classique
            // change aussi. Une image sur deux, elle se déchirait
            for (const [d, sens] of [['hd', 1], ['hg', -1]]) {
                const blocs = instants(nom, d).slice(16, 24).map(({ l, pixels }) => {
                    const pointe = pixels.findIndex((p) => p >= 0);
                    return Array.from({ length: 36 * 34 }, (_, i) => pixels[pointe + Math.floor(i / 34) * l + sens * ((i % 34) - 26)]);
                });
                const changent = blocs.slice(1).map((n, t) => n.filter((p, i) => p !== blocs[t][i]).length);
                expect(Math.max(...changent), `${nom}, ${d} : ${changent}`).toBeLessThanOrEqual(4);
            }
        }
    });

    // « derrière sa corne/oreille y'a des pixels bizarre a certains moments de l'animation en levant la tête » (D-0182)
    it('en 09 et 16, de profil, rien ne traîne derrière sa corne : ni beige, ni bleu plus clair que le cou, à aucune image (D-0182)', () => {
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52, 0x6a5241, 0x5a4139]);
        const clairs = new Set([...beiges, 0x4162bd, 0x31529c, 0x627bc5]);
        const rouges = new Set([0xff0000, 0xc50000, 0x940000]);
        for (const nom of VARIANTES) {
            for (const [d, sens] of [['d', 1], ['g', -1]]) {
                instants(nom, d).slice(3, 28).forEach(({ l, pixels }, t) => {
                    const ou = [...pixels].flatMap((p, i) => (rouges.has(p) ? [[sens * (i % l), Math.floor(i / l)]] : []));
                    const [ox, oy] = [Math.min(...ou.map((q) => q[0])), Math.min(...ou.map((q) => q[1]))];
                    const couleur = (x, y) => pixels[y * l + sens * x];
                    // la corne : la tache beige juste derrière l'œil, à sa hauteur
                    const corne = taches(l, [...pixels].flatMap((p, i) => (beiges.has(p) ? [i] : []))).filter((q) => q.length >= 20 && q.length < 60).find((q) => {
                        const [x, y] = [0, 1].map((c) => q.reduce((n, i) => n + (c ? Math.floor(i / l) : sens * (i % l)), 0) / q.length - (c ? oy : ox));
                        return x > -12 && x < -3 && Math.abs(y) < 6;
                    });
                    const traine = [];
                    for (const y of new Set(corne.map((i) => Math.floor(i / l)))) {
                        const bord = Math.min(...corne.filter((i) => Math.floor(i / l) === y).map((i) => sens * (i % l)));
                        for (let x = bord - 1; x > bord - 7; x--) if (clairs.has(couleur(x, y)) && x > ox - 18) traine.push([x - ox, y - oy, couleur(x, y).toString(16)].join());
                    }
                    expect(traine, `${nom}, ${d}, image ${t + 4}`).toEqual([]);
                });
            }
        }
    });

    // « le bas de son corps glitch et bouge très vite au debut de l'animation » (D-0182) : la pointe de brume partait de onze pixels en arrière, une seule image, puis revenait,
    // et son ventre disparaissait derrière le poing
    it('en 09, de profil, le bas de son corps va de lui qui flotte au geste sans saut : la même goutte sombre, à trois pixels près d’une image à l’autre (D-0182)', () => {
        const sombres = new Set([0x294173, 0x183152]);
        for (const [d, sens] of [['d', 1], ['g', -1]]) {
            const suite = instants(VARIANTES[0], d);
            // le bout de la goutte : le milieu de la dernière rangée qui a six pixels sombres de suite ; et combien elle en a
            const bouts = suite.slice(0, 14).map(({ l, h, pixels }) => {
                for (let y = h - 1; ; y--) {
                    for (let x = 0; x + 6 <= l; x++) {
                        let n = 0;
                        while (sombres.has(pixels[y * l + x + n])) n++;
                        if (n >= 6) {
                            const goutte = taches(l, [...pixels].flatMap((p, i) => (sombres.has(p) ? [i] : []))).find((q) => q.includes(y * l + x));
                            return [sens * (x + (n - 1) / 2), y, goutte.length];
                        }
                        x += n;
                    }
                }
            });
            const quoi = `${d} : ${bouts.map((b) => b.join('/')).join(' ')}`;
            for (const c of [0, 1]) expect(Math.max(...bouts.slice(1).map((b, t) => Math.abs(b[c] - bouts[t][c]))), quoi).toBeLessThanOrEqual(3);
            expect(Math.min(...bouts.map((b) => b[2])), quoi).toBeGreaterThanOrEqual(60);
        }
    });

    const sombre = (p) => p >= 0 && Math.max(p >> 16, (p >> 8) & 255, p & 255) < 0x50;
    // les bouts sombres d'une rangée, de trois pixels au plus, qu'un des pixels de dedans borde de chaque côté, et que garde retient
    const encoches = ({ l, pixels }, dedans, rangees, colonnes, garde) => {
        const vues = [];
        for (const y of rangees) {
            for (let x = colonnes[0]; x < colonnes[1]; x++) {
                let n = 0;
                while (n < 4 && sombre(pixels[y * l + x + n]) && !dedans(y * l + x + n)) n++;
                if (n > 0 && n < 4 && dedans(y * l + x - 1) && dedans(y * l + x + n) && garde(Array.from({ length: n }, (_, k) => y * l + x + k))) vues.push([x, y, n].join());
                x += n;
            }
        }
        return vues;
    };

    // « encore un petit truc noir qui apparaît sous la corne ponctuellement » (D-0184) : l'ombre du cou du classique y devenait un bleu presque noir, en tache ou en barre, selon l'image
    it('en 09 et 16, de profil, rien de noir ni de presque noir entre la tempe, le cou et la joue, sous la corne, à aucune image (D-0184)', () => {
        const [rouges, bleus] = [new Set([0xff0000, 0xc50000, 0x940000]), new Set([0x294173, 0x183152, 0x31529c, 0x4162bd])];
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52, 0x6a5241, 0x5a4139]);
        for (const nom of VARIANTES) {
            for (const [d, sens] of [['d', 1], ['g', -1]]) {
                instants(nom, d).forEach((im, t) => {
                    const { l, pixels } = im;
                    const ou = [...pixels].flatMap((p, i) => (rouges.has(p) ? [[sens * (i % l), Math.floor(i / l)]] : []));
                    const [ox, oy] = [Math.min(...ou.map((q) => q[0])), Math.min(...ou.map((q) => q[1]))];
                    // de la corne au bas du cou, entre la carapace et l'œil
                    const rangees = Array.from({ length: 20 }, (_, y) => oy - 3 + y);
                    const colonnes = sens > 0 ? [ox - 15, ox] : [1 - ox, 16 - ox];
                    const vues = rangees.flatMap((y) => Array.from(pixels.subarray(y * l + colonnes[0], y * l + colonnes[1])));
                    expect(vues.filter((p) => p === 0x101831).length, `${nom}, ${d}, image ${t + 1}`).toBe(0);
                    const cou = new Set(taches(l, rangees.flatMap((y) => Array.from({ length: 15 }, (_, x) => y * l + colonnes[0] + x)).filter((i) => bleus.has(pixels[i])))[0]);
                    expect(cou.size, `${nom}, ${d}, image ${t + 1}, le cou`).toBeGreaterThan(20);
                    // ni un pixel presque noir seul, que le bleu entoure de trois côtés
                    const seuls = rangees.flatMap((y) => Array.from({ length: 15 }, (_, x) => y * l + colonnes[0] + x)).filter((i) => sombre(pixels[i]) && [i - l, i - 1, i + 1, i + l].filter((v) => cou.has(v)).length >= 3);
                    expect(seuls.map((i) => [i % l, Math.floor(i / l)].join()), `${nom}, ${d}, image ${t + 1}`).toEqual([]);
                    // le trait de la corne, lui, la touche
                    const corne = (i) => [-l - 1, -l, -l + 1, -1, 1, l - 1, l, l + 1].some((v) => beiges.has(pixels[i + v]));
                    expect(encoches(im, (i) => cou.has(i), rangees, colonnes, (bout) => !bout.some(corne)), `${nom}, ${d}, image ${t + 1}`).toEqual([]);
                });
            }
        }
    });

    // « Il y a encore le trait noir derrière la corne sur certaines frames » (D-0185) : quand il lève la tête, une bande noire en biais, de la corne à la carapace, coupait la tempe
    // du cou, et une ligne presque noire doublait l'arrière de la corne ; quand il crache, une ligne grise l'y remplaçait. Le test d'avant n'en voyait rien : elles touchaient la corne
    it('en 09 et 16, de profil, rien de noir derrière la corne que le coin du bas, ni entre la tempe et le cou, à aucune image (D-0185)', () => {
        const [rouges, bleus] = [new Set([0xff0000, 0xc50000, 0x940000]), new Set([0x294173, 0x183152])];
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52, 0x6a5241, 0x5a4139]);
        for (const nom of VARIANTES) {
            for (const [d, sens] of [['d', 1], ['g', -1]]) {
                instants(nom, d).slice(3, 28).forEach(({ l, pixels }, t) => {
                    const ou = [...pixels].flatMap((p, i) => (rouges.has(p) ? [[sens * (i % l), Math.floor(i / l)]] : []));
                    const [ox, oy] = [Math.min(...ou.map((q) => q[0])), Math.min(...ou.map((q) => q[1]))];
                    // la corne : la tache beige juste derrière l'œil, à sa hauteur
                    const corne = taches(l, [...pixels].flatMap((p, i) => (beiges.has(p) ? [i] : []))).filter((q) => q.length >= 20 && q.length < 60).map((q) => q.map((i) => [sens * (i % l), Math.floor(i / l)]))
                        .find((q) => Math.abs(q.reduce((n, [x]) => n + x, 0) / q.length - ox + 7.5) < 4.5 && Math.abs(q.reduce((n, [, y]) => n + y, 0) / q.length - oy) < 6);
                    const bas = Math.max(...corne.map(([, y]) => y));
                    const couleur = (x, y) => pixels[y * l + sens * x];
                    // ses cinq dernières rangées, sa pointe étant dans la crête, et deux dessous : de son bord vers la carapace, ce qui n'est pas bleu, puis le bleu
                    const gauche = (y) => Math.min(...corne.filter((q) => q[1] === y).map((q) => q[0]));
                    const rangees = Array.from({ length: 7 }, (_, k) => {
                        const y = bas - 4 + k;
                        let [x, noir, bleu] = [gauche(Math.min(y, bas)) - 1, 0, 0];
                        while (noir < 9 && !bleus.has(couleur(x, y))) [x, noir] = [x - 1, noir + 1];
                        while (bleus.has(couleur(x, y))) [x, bleu] = [x - 1, bleu + 1];
                        return { sous: y > bas, noir, bleu };
                    });
                    const quoi = `${nom}, ${d}, image ${t + 4} : ${JSON.stringify(rangees)}`;
                    expect(Math.max(...rangees.map((r) => r.noir)), quoi).toBeLessThanOrEqual(1);
                    expect(rangees.filter((r) => r.noir).length, quoi).toBeLessThanOrEqual(2);
                    expect(Math.min(...rangees.filter((r) => r.sous).map((r) => r.bleu)), quoi).toBeGreaterThanOrEqual(3);
                });
            }
        }
    });

    // « un mini artefact au niveau de la queue » (D-0184) : le haut de la brume, penchée, dépassait de deux pixels à gauche du corps ; et un bout du ventre du classique faisait une
    // encoche noire sous la carapace
    it('en 09, de profil, le bord arrière du bas de son corps descend sans ergot jusqu’à la brume, et rien de noir n’y mord sous la carapace, à aucune image (D-0184)', () => {
        const goutte = new Set([0x294173, 0x183152]);
        for (const [d, sens] of [['d', 1], ['g', -1]]) {
            instants(VARIANTES[0], d).slice(3, 28).forEach((im, t) => {
                const { l, h, pixels } = im;
                const quoi = `${d}, image ${t + 4}`;
                // la goutte sombre : la plus basse des taches qui ont six pixels de suite, et soixante en tout
                const gouttes = taches(l, [...pixels].flatMap((p, i) => (goutte.has(p) ? [i] : []))).filter((q) => q.length >= 60);
                const lui = new Set(gouttes.sort((a, b) => Math.max(...b) - Math.max(...a)).find((q) => q.some((i) => [1, 2, 3, 4, 5].every((k) => q.includes(i + k)))));
                expect(lui.size, quoi).toBeGreaterThan(0);
                const rangees = [...new Set([...lui].map((i) => Math.floor(i / l)))].sort((a, b) => a - b);
                // de bas en haut, les rangées que son trait borde contre le vide, d'un seul tenant, jusqu'au rebord de la carapace : où est ce trait, compté vers l'avant
                const bords = [];
                for (const y of rangees.toReversed()) {
                    const pleins = Array.from({ length: l }, (_, x) => x).filter((x) => pixels[y * l + x] >= 0);
                    if (sens < 0) pleins.reverse();
                    const n = pleins.findIndex((x) => !TRAITS.has(pixels[y * l + x]));
                    if (n > 0 && n <= 3 && lui.has(y * l + pleins[n]) && Math.abs(pleins[n] - pleins[0]) === n) bords.unshift(sens * pleins[0]);
                    else if (bords.length) break;
                }
                expect(bords.length, quoi).toBeGreaterThanOrEqual(4);
                expect(bords, quoi).toEqual([...bords].sort((a, b) => a - b));
                // une griffe, devant lui, n'a que son trait ; ce qui restait du ventre avait aussi un brun ou un bleu presque noirs
                expect(encoches(im, (i) => lui.has(i), rangees, [1, l - 4], (bout) => bout.some((i) => pixels[i] === 0x101831 || pixels[i] === 0x312018)), quoi).toEqual([]);
            });
        }
    });

    it('en 09 et 16, de face, son ventre ne gonfle plus avant le cri : sa largeur reste celle de la pose neutre, comme chez le classique (D-0165)', () => {
        const ventre = new Set([0xcdbdac, 0xb49c8b, 0xa4836a, 0x8b6a52, 0x6a5241, 0x5a4139]);
        // la plus grande largeur du ventre, d'un seul tenant autour du milieu, sur ses huit dernières rangées, toutes sous la mâchoire
        const large = ({ l, pixels }) => {
            const x = Math.round(oeil({ l, pixels })[0]);
            const rangees = Array.from({ length: pixels.length / l }, (_, y) => y).filter((y) => ventre.has(pixels[y * l + x])).slice(-8);
            return Math.max(...rangees.map((y) => {
                let [g, d] = [x, x];
                while (ventre.has(pixels[y * l + g - 1])) g--;
                while (ventre.has(pixels[y * l + d + 1])) d++;
                return d - g + 1;
            }));
        };
        for (const [nom, suite] of [['09', instants(VARIANTES[0], 'b')], ['16', instants(VARIANTES[1], 'b')]]) {
            // elle allait de 17 px à 23, tant qu'il se cabre ; ensuite la mâchoire descend devant lui
            expect(Math.max(...suite.slice(3, 12).map(large)), nom).toBeLessThanOrEqual(19);
        }
    });

    it('en 16, de face, son ventre et ses jambes sont ceux de 10, à la même place à chaque image, tant qu’il se cabre et quand il revient : rien n’apparaît ni ne repart (D-0167)', () => {
        // les rangées depuis le sol, sur dix-neuf colonnes autour de son milieu : ses pieds, ses cuisses et l'entrejambe, puis, à partir de la 14e, son ventre
        const rangees = (im) => {
            const x = Math.round(oeil(im)[0]);
            const sol = etendue(im).bas;
            return Array.from({ length: 26 }, (_, j) => Array.from({ length: 19 }, (_, i) => im.pixels[(sol - j) * im.l + x - 9 + i]));
        };
        const [dix] = dePlanche('g25').map((frames) => rangees(frames[4]));
        const ventre = new Set([0xb49c8b, 0xa4836a, 0x8b6a52, 0x6a5241]);
        expect(dix.findIndex((r) => ventre.has(r[9]))).toBe(13);
        const suite = instants(VARIANTES[1], 'b');
        // le buste de lui qui flotte, une goutte de brume, pendait devant ses jambes, et s'en allait d'un coup quand il se jette en avant
        for (const t of [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 24, 25, 26, 27]) {
            const vues = rangees(suite[t]);
            // tout ce qui est sous le trait de la mâchoire, qui monte et descend devant son ventre ; à la 25e image, elle le cache en entier
            const trait = vues.findIndex((r, j) => j > 10 && r.filter((p) => TRAITS.has(p)).length >= 12);
            expect(trait, `image ${t + 1}, la mâchoire`).toBeGreaterThanOrEqual(t === 24 ? 11 : 14);
            expect(vues.slice(0, trait), `image ${t + 1}`).toEqual(dix.slice(0, trait));
        }
    });

    it('en 08, 09 et 16, de profil, la crête tourne avec la tête et ne bouge jamais seule ; il se jette en avant ou recule, elle a un peu de retard, et le rattrape (D-0169)', () => {
        const beiges = new Set([0xcdbdac, 0xb49c8b, 0xa4836a]);
        // de combien de px la pointe de la crête, le milieu de sa première rangée, est derrière le bout du museau
        const derriere = ({ l, pixels }, sens) => {
            const museau = Math.max(...[...pixels].flatMap((p, i) => (beiges.has(p) ? [sens * (i % l)] : [])));
            const debut = pixels.findIndex((p) => p >= 0);
            const pointe = [...pixels.slice(debut, (Math.floor(debut / l) + 1) * l)].flatMap((p, i) => (p >= 0 ? [(debut % l) + i] : []));
            return museau - (sens * (pointe[0] + pointe.at(-1))) / 2;
        };
        const pas = (suite) => Math.max(...suite.slice(1).map((x, i) => Math.abs(x - suite[i])));
        // l'aperçu aux cheveux refaits : dans a-valider/ tant que ses tests attendent l'accord de l'humain, puis à sa place
        const neuf = (nom) => (recent(nom.replace('.gif', '-cheveux.gif')) ? nom.replace('.gif', '-cheveux.gif') : nom);
        // en 09 et 16, la tête ne tourne pas : la crête, couchée de 10 px en deux images avant qu'il se cabre, ne quitte plus sa place que de 2 px
        for (const nom of VARIANTES) {
            for (const [d, sens] of [['d', 1], ['g', -1]]) {
                const images = instants(neuf(nom), d);
                const toute = images.map((im) => derriere(im, sens));
                const suite = toute.slice(3, 28);
                const [place, quoi] = [suite.at(-1), `${nom}, ${d} : ${toute}`];
                // 09 flotte la tête penchée, sa crête 7 px plus en avant : elle entre dans le geste, et en sort, en deux images, et non d'un coup
                expect(pas(toute), quoi).toBeLessThanOrEqual(4);
                expect(Math.max(...suite.map((x) => Math.abs(x - place))), quoi).toBeLessThanOrEqual(2);
                expect(pas(suite), quoi).toBeLessThanOrEqual(2);
                expect(suite.slice(3, 7).every((x) => x < place), `il recule, elle reste devant : ${quoi}`).toBe(true);
                expect(suite.slice(11, 15).every((x) => x > place), `il se jette en avant, elle reste derrière : ${quoi}`).toBe(true);
                expect(new Set(suite.slice(15)).size, `il rugit et revient, elle ne bouge plus : ${quoi}`).toBe(1);
                // pendant qu'il rugit, aucun jour ne clignote entre elle et la carapace, une image sur deux
                const jours = images.slice(16, 24).map(({ l, pixels }) => taches(l, [...pixels].flatMap((p, i) => (p < 0 ? [i] : []))).slice(1).filter((q) => q.length <= 8).length);
                expect(jours, `${nom}, ${d}, les jours`).toEqual(jours.map(() => 0));
            }
        }
        // en 08, il lève la tête, et elle tourne avec elle ; la même tête a toujours la même crête, qu'il aspire ou qu'il souffle : quand il souffle, elle ne bouge pas
        for (const [k, sens] of [[1, -1], [2, 1]]) {
            const suite = caseDe(recent(neuf('aspire-et-souffle.gif')), k).flatMap((im) => Array(im.duree / 80).fill(derriere(im, sens)));
            const quoi = `08, case ${k} : ${suite}`;
            expect(suite.length, quoi).toBe(85);
            expect(pas([...suite, suite[0]]), quoi).toBeLessThanOrEqual(5.5);   // elle allait jusqu'à 9
            const [aspire, souffle] = [suite.slice(24, 35), suite.slice(68, 82)];
            expect(new Set([...aspire, ...souffle]).size, quoi).toBe(1);
        }
    }, 30_000);   // il lit trois aperçus le premier

    it('le Bowser classique qui crache du feu est en référence sous 09 et 16 : ses images du jeu, aux mêmes instants qu’eux (D-0167)', () => {
        const reference = join('reference', 'souffle-de-feu-du-classique.gif');
        for (const [d, sens] of [['h', 1], ['hd', 1], ['d', 1], ['bd', 1], ['b', 1], ['bg', -1], ['g', -1], ['hg', -1]]) {
            const siennes = new Set(souffleClassique(sens < 0 ? d.replace('g', 'd') : d).map((im) => dessin(im)));
            const images = caseDe(reference, 1 + HUIT.indexOf(d)).flatMap((im) => Array(im.duree >= 600 ? 1 + (im.duree - 600) / 80 : im.duree / 80).fill(im));
            const suite = images.map((im) => dessin(im, sens));
            expect(suite.length, d).toBe(31);
            expect(suite.filter((im) => !siennes.has(im)), d).toEqual([]);
            // la gueule grande ouverte, deux images à tour de rôle, de la 17e à la 24e, comme en 09 et 16 ; puis il la referme
            for (let t = 16; t < 22; t++) expect(suite[t + 2] === suite[t], `${d}, image ${t + 1}`).toBe(true);
            expect(suite[24] === suite[22], d).toBe(false);
            // et il se cabre avec 16 : au plus haut aux mêmes images
            const hauts = [images, instants(VARIANTES[1], d)].map((ims) => ims.slice(5, 14).map((im) => etendue(im).haut));
            expect(hauts[0].flatMap((y, t) => (y === Math.min(...hauts[0]) ? [t + 6] : [])), d).toEqual(hauts[1].flatMap((y, t) => (y === Math.min(...hauts[1]) ? [t + 6] : [])));
        }
        const page = readFileSync(join(APERCUS, 'dark-bowser', 'explications.md'), 'utf8').split('\n## ');
        const montree = page.filter((section) => section.includes('<img src="reference/souffle-de-feu-du-classique.gif"')).map((section) => section.slice(0, 2));
        expect(montree).toEqual(['09', '16']);
    }, 30_000);

    it('la petite boule, de trois quarts, roule autour d’un pic qui ne bouge pas : le même, au même endroit, aux trois images (D-0165)', () => {
        const clairs = new Set([0xe6e6e6, 0xbdc5cd, 0x94a4ac]);
        for (const d of ['hd', 'hg', 'bd', 'bg']) {
            const pics = instants('petite-boule-a-pics.gif', d).map(({ l, pixels }) => new Set(taches(l, [...pixels].flatMap((p, i) => (clairs.has(p) ? [i] : []))).filter((q) => q.length >= 10)
                .map((q) => q.map((i) => `${i % l},${Math.floor(i / l)},${pixels[i]}`).sort().join(' '))));
            expect([...pics[0]].filter((q) => pics[1].has(q) && pics[2].has(q)).length, d).toBe(1);
        }
    });

    it('aucun aperçu de la planche 9 n’est plus large que la colonne de la page, qui le réduirait (D-0114, D-0154)', () => {
        const dossier = join(APERCUS, 'dark-bowser');
        const larges = readdirSync(dossier).filter((f) => f.endsWith('.gif') && readFileSync(join(dossier, f)).readUInt16LE(6) > 720);
        expect(larges).toEqual([]);
    });

    it('la page de la planche 9 montre chacun de ses aperçus, une fois, dans l’ordre', () => {
        const dossier = join(APERCUS, 'dark-bowser');
        const montres = [...readFileSync(join(dossier, 'explications.md'), 'utf8').matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1]);
        expect(montres).toEqual(readdirSync(dossier).filter((f) => f.endsWith('.gif')).sort((a, b) => a.split('-')[0].localeCompare(b.split('-')[0])));
        // validés, ils sont sortis de la page, qui renvoie à eux (C-0022, D-0188)
        const page = readFileSync(join(dossier, 'README.md'), 'utf8');
        expect(page).not.toMatch(/\.gif/);
        expect(page).toContain('](explications.md)');
    });
});
