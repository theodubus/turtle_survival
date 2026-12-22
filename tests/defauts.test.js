// Le chercheur de défauts des aperçus (T-0071) : outils/defauts.js, sur des GIF que le test encode, dont il connaît les
// défauts, et sur les aperçus de la planche 9.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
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
        // 02 bis commence par quelques particules, à côté du corps qu'elles font ; en 06 et 07, le corps pivote et les jambes ou
        // la pointe de brume avec lui, comme dans le coup de poing validé du classique ; la marche, comme celle du classique
        expect(trouves).toEqual(['02bis décentré 1', '02bis décentré 2', '02bis décentré 3', '06 glisse 1', '06 glisse 2', '07 glisse 1', 'essai glisse 7', 'essai glisse 9']);
    });

    it('la page de la planche 9 montre chacun de ses aperçus, une fois, dans l’ordre', () => {
        const dossier = join(APERCUS, 'dark-bowser');
        const montres = [...readFileSync(join(dossier, 'README.md'), 'utf8').matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1]);
        expect(montres).toEqual(readdirSync(dossier).filter((f) => f.endsWith('.gif')).sort((a, b) => a.split('-')[0].localeCompare(b.split('-')[0])));
    });
});
