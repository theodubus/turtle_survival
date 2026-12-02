// L'outil d'extraction des planches (outils/planches.js, ADR-0002). Les
// sommes de pixels attendues ont été mesurées par Pillow, un autre lecteur de
// PNG, sur les planches du dépôt : elles couvrent les cinq filtres du format.
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
    boite,
    caler,
    calerParAppui,
    cellules,
    couleurDeFond,
    creerImage,
    decouper,
    detourer,
    ecrirePng,
    extraireAnimation,
    extrairePlanche,
    extraireRecette,
    lirePng,
    nomsDesFrames,
} from '../outils/planches.js';

const PLANCHES = join(dirname(fileURLToPath(import.meta.url)), '..', 'sources', 'planches');
const planche = (nom) => readFileSync(join(PLANCHES, nom));
const somme = (image) => image.pixels.reduce((s, v) => s + v, 0);

// Une image dont chaque pixel vaut `couleur`, sauf ceux que `points` donne.
function image(largeur, hauteur, couleur, points = []) {
    const im = creerImage(largeur, hauteur);
    for (let o = 0; o < im.pixels.length; o += 4) im.pixels.set(couleur, o);
    for (const [x, y, c] of points) im.pixels.set(c, (y * largeur + x) * 4);
    return im;
}
const pixel = (im, x, y) => Array.from(im.pixels.subarray((y * im.largeur + x) * 4, (y * im.largeur + x) * 4 + 4));

const BLEU = [0, 162, 232, 255];
const ROUGE = [200, 30, 30, 255];
const VIDE = [0, 0, 0, 0];

describe('lirePng et ecrirePng', () => {
    it('lirePng lit les planches comme Pillow, en RGB comme en RGBA, quels que soient leurs filtres', () => {
        const blocs = lirePng(planche('blocks.png'));
        expect([blocs.largeur, blocs.hauteur, somme(blocs)]).toEqual([547, 709, 298413144]);
        const koopas = lirePng(planche('koopa-corps.png'));
        expect([koopas.largeur, koopas.hauteur, somme(koopas)]).toEqual([492, 325, 99566573]);
        const goombas = lirePng(planche('goombas.png'));
        expect([goombas.largeur, goombas.hauteur, somme(goombas)]).toEqual([1143, 535, 344454164]);
        expect(pixel(goombas, 100, 50)).toEqual([74, 74, 74, 255]);
    });

    it('ecrirePng écrit un PNG que lirePng relit à l’identique', () => {
        const im = creerImage(7, 5);
        im.pixels.forEach((_, i) => (im.pixels[i] = (i * 37) % 256));
        const relu = lirePng(ecrirePng(im));
        expect([relu.largeur, relu.hauteur]).toEqual([7, 5]);
        expect(Array.from(relu.pixels)).toEqual(Array.from(im.pixels));
    });

    it('lirePng refuse ce qui n’est pas un PNG, et un PNG qu’il ne sait pas lire', () => {
        expect(() => lirePng(Buffer.from('pas une image'))).toThrow("n'est pas un PNG");
        const seizeBits = Buffer.from(ecrirePng(creerImage(2, 2)));
        seizeBits[24] = 16; // la profondeur, dans l'en-tête
        expect(() => lirePng(seizeBits)).toThrow('non pris en charge');
    });
});

describe('le détourage', () => {
    it('couleurDeFond prend le pixel en haut à gauche', () => {
        expect(couleurDeFond(image(3, 3, BLEU, [[1, 1, ROUGE]]))).toEqual(BLEU);
    });

    it('detourer rend transparente la couleur du fond, et elle seule', () => {
        const presque = [0, 162, 233, 255];
        const im = image(3, 1, BLEU, [[1, 0, ROUGE], [2, 0, presque]]);
        const detoure = detourer(im, BLEU);
        expect([pixel(detoure, 0, 0), pixel(detoure, 1, 0), pixel(detoure, 2, 0)]).toEqual([VIDE, ROUGE, presque]);
        expect(pixel(im, 0, 0)).toEqual(BLEU); // l'image reçue n'est pas touchée
    });

    it('detourer, sur un fond déjà transparent, vide tout pixel d’alpha nul', () => {
        const im = image(2, 1, [9, 9, 9, 0], [[1, 0, ROUGE]]);
        const detoure = detourer(im, couleurDeFond(im));
        expect([pixel(detoure, 0, 0), pixel(detoure, 1, 0)]).toEqual([VIDE, ROUGE]);
    });
});

describe('la découpe', () => {
    it('cellules parcourt la grille ligne après ligne, au pas donné ou à la taille des cellules', () => {
        expect(cellules({ x: 1, y: 2, largeur: 3, hauteur: 4, colonnes: 2, lignes: 2 })).toEqual([
            { x: 1, y: 2, largeur: 3, hauteur: 4 },
            { x: 4, y: 2, largeur: 3, hauteur: 4 },
            { x: 1, y: 6, largeur: 3, hauteur: 4 },
            { x: 4, y: 6, largeur: 3, hauteur: 4 },
        ]);
        expect(cellules({ x: 5, y: 0, largeur: 3, hauteur: 4, pasX: 10, colonnes: 2, lignes: 1 }).map((c) => c.x)).toEqual([5, 15]);
    });

    it('decouper copie la zone de la cellule, et refuse une cellule qui sort de la planche', () => {
        const im = image(4, 3, BLEU, [[2, 1, ROUGE]]);
        const morceau = decouper(im, { x: 1, y: 1, largeur: 2, hauteur: 2 });
        expect([morceau.largeur, morceau.hauteur]).toEqual([2, 2]);
        expect([pixel(morceau, 0, 0), pixel(morceau, 1, 0)]).toEqual([BLEU, ROUGE]);
        expect(() => decouper(im, { x: 3, y: 0, largeur: 2, hauteur: 1 })).toThrow('sort de la planche');
    });

    it('boite encadre les pixels non transparents, et rend null pour une image vide', () => {
        expect(boite(image(5, 5, VIDE, [[1, 3, ROUGE], [3, 2, ROUGE]]))).toEqual({ x: 1, y: 2, largeur: 3, hauteur: 2 });
        expect(boite(image(2, 2, VIDE))).toBeNull();
    });
});

describe('le calage', () => {
    it('caler pose les frames par le bas et les recadre toutes sur la même boîte', () => {
        // Deux cellules de hauteurs différentes, un pixel au fond de chacune :
        // posés par le bas, ils tombent sur la même ligne.
        const haute = image(3, 4, VIDE, [[0, 3, ROUGE]]);
        const basse = image(3, 2, VIDE, [[2, 1, ROUGE], [2, 0, ROUGE]]);
        const [a, b] = caler([haute, basse]);
        expect([a.largeur, a.hauteur, b.largeur, b.hauteur]).toEqual([3, 2, 3, 2]);
        expect([pixel(a, 0, 1), pixel(a, 2, 1)]).toEqual([ROUGE, VIDE]);
        expect([pixel(b, 0, 1), pixel(b, 2, 1), pixel(b, 2, 0)]).toEqual([VIDE, ROUGE, ROUGE]);
    });

    it('caler refuse une frame vide : la grille ne tombe pas sur les sprites', () => {
        expect(() => caler([image(2, 2, VIDE, [[0, 0, ROUGE]]), image(2, 2, VIDE)])).toThrow('la frame 2 est vide');
    });
});

describe('le calage par appui (ADR-0004)', () => {
    it('calerParAppui pose chaque frame par son appui dans un cadre commun, centré en largeur sur lui', () => {
        const a = image(3, 4, VIDE, [[0, 2, ROUGE]]);
        const b = image(6, 6, VIDE, [[4, 1, ROUGE], [4, 4, ROUGE]]);
        const { frames, appui } = calerParAppui([[{ image: a, appui: [2, 3] }], [{ image: b, appui: [4, 5] }]]);
        // Le pixel de a, deux colonnes à gauche de son appui, élargit le cadre
        // des deux côtés : l'appui reste au milieu.
        expect(appui).toEqual([2, 4]);
        const [[a2], [b2]] = frames;
        expect([a2.largeur, a2.hauteur, b2.largeur, b2.hauteur]).toEqual([4, 4, 4, 4]);
        expect(boite(a2)).toEqual({ x: 0, y: 3, largeur: 1, hauteur: 1 });
        expect(boite(b2)).toEqual({ x: 2, y: 0, largeur: 1, hauteur: 4 });
        expect([pixel(a2, 0, 3), pixel(b2, 2, 0), pixel(b2, 2, 3)]).toEqual([ROUGE, ROUGE, ROUGE]);
    });

    it('calerParAppui refuse une frame vide', () => {
        expect(() => calerParAppui([[{ image: image(2, 2, VIDE), appui: [1, 2] }]])).toThrow(/vide/);
    });

    it('extraireRecette cale ensemble un cadre, prend la planche de chaque animation, et refuse un cadre sans appui ou un appui sans cadre', () => {
        const VERT = [30, 200, 30, 255];
        const planches = {
            'a.png': image(4, 3, BLEU, [[1, 1, ROUGE], [3, 0, ROUGE], [3, 1, ROUGE], [3, 2, ROUGE]]),
            'b.png': image(2, 2, BLEU, [[1, 1, VERT]]),
        };
        const lus = [];
        const lire = (f) => {
            lus.push(f);
            return planches[f];
        };
        const recette = {
            planche: 'a.png',
            animations: [
                { nom: 'x', cadre: 'c', grilles: [{ x: 0, y: 0, largeur: 2, hauteur: 3, colonnes: 1, lignes: 1, appui: [1, 2] }] },
                { nom: 'y', planche: 'b.png', cadre: 'c', grilles: [{ x: 0, y: 0, largeur: 2, hauteur: 2, colonnes: 1, lignes: 1, appui: [1, 2] }] },
                { nom: 'z', grilles: [{ x: 2, y: 0, largeur: 2, hauteur: 3, colonnes: 1, lignes: 1 }] },
            ],
        };
        const [x, y, z] = extraireRecette(recette, lire);
        expect([x.animation.nom, y.animation.nom, z.animation.nom]).toEqual(['x', 'y', 'z']);
        expect(lus).toContain('b.png');
        // x et y, d'un même cadre, ont la même taille et leurs pixels sur l'appui.
        const [fx] = x.frames.map((f) => f.image);
        const [fy] = y.frames.map((f) => f.image);
        expect([fx.largeur, fx.hauteur, fy.largeur, fy.hauteur]).toEqual([2, 1, 2, 1]);
        expect(pixel(fx, 1, 0)).toEqual(ROUGE);
        expect(pixel(fy, 1, 0)).toEqual(VERT);
        // z, sans cadre, se cale seule : sa colonne rouge, serrée.
        expect([z.frames[0].nom, z.frames[0].image.largeur, z.frames[0].image.hauteur]).toEqual(['1.png', 1, 3]);
        const sansAppui = structuredClone(recette);
        delete sansAppui.animations[1].grilles[0].appui;
        expect(() => extraireRecette(sansAppui, lire)).toThrow(/chaque grille doit donner son appui/);
        const sansCadre = structuredClone(recette);
        delete sansCadre.animations[0].cadre;
        expect(() => extraireRecette(sansCadre, lire)).toThrow(/un appui sans cadre/);
    });
});

describe('les noms et l’extraction', () => {
    it('nomsDesFrames suit la convention des assets, avec ou sans directions', () => {
        expect(nomsDesFrames(3)).toEqual(['1.png', '2.png', '3.png']);
        expect(nomsDesFrames(4, ['h', 'b'])).toEqual(['h_1.png', 'h_2.png', 'b_1.png', 'b_2.png']);
        expect(() => nomsDesFrames(5, ['h', 'b'])).toThrow('ne se partagent pas');
    });

    it('extraireAnimation nomme les frames par leurs états comme par des directions, et refuse les deux ensemble', () => {
        const im = image(5, 1, BLEU, [[1, 0, ROUGE], [2, 0, ROUGE], [3, 0, ROUGE], [4, 0, ROUGE]]);
        const grilles = [{ x: 1, y: 0, largeur: 1, hauteur: 1, colonnes: 4, lignes: 1 }];
        expect(extraireAnimation(im, { etats: ['fermee', 'cassee'], grilles }).map((f) => f.nom)).toEqual([
            'fermee_1.png',
            'fermee_2.png',
            'cassee_1.png',
            'cassee_2.png',
        ]);
        expect(() => extraireAnimation(im, { nom: 'x', directions: ['g', 'd'], etats: ['a', 'b'], grilles })).toThrow(
            'pas les deux',
        );
    });

    it('extraireAnimation découpe, détoure, cale et nomme les frames d’une recette', () => {
        const im = image(6, 2, BLEU, [[1, 1, ROUGE], [4, 0, ROUGE]]);
        const frames = extraireAnimation(im, {
            directions: ['g', 'd'],
            grilles: [{ x: 0, y: 0, largeur: 3, hauteur: 2, colonnes: 2, lignes: 1 }],
        });
        expect(frames.map((f) => f.nom)).toEqual(['g_1.png', 'd_1.png']);
        expect(frames.map((f) => [f.image.largeur, f.image.hauteur])).toEqual([[1, 2], [1, 2]]);
        expect([pixel(frames[0].image, 0, 1), pixel(frames[1].image, 0, 0)]).toEqual([ROUGE, ROUGE]);
        expect(pixel(frames[0].image, 0, 0)).toEqual(VIDE);
    });

    it('extrairePlanche écrit chaque animation dans son dossier, et refuse d’écraser sans remplacer', () => {
        const dossier = mkdtempSync(join(tmpdir(), 'planche-'));
        writeFileSync(join(dossier, 'p.png'), ecrirePng(image(4, 1, BLEU, [[1, 0, ROUGE], [3, 0, ROUGE]])));
        const recette = join(dossier, 'p.json');
        writeFileSync(
            recette,
            JSON.stringify({
                planche: 'p.png',
                animations: [{ nom: 'essai', grilles: [{ x: 0, y: 0, largeur: 2, hauteur: 1, colonnes: 2, lignes: 1 }] }],
            }),
        );
        const sortie = join(dossier, 'sortie');
        expect(extrairePlanche(recette, sortie)).toHaveLength(2);
        expect(readdirSync(join(sortie, 'essai')).sort()).toEqual(['1.png', '2.png']);
        expect(pixel(lirePng(readFileSync(join(sortie, 'essai', '2.png'))), 0, 0)).toEqual(ROUGE);
        expect(() => extrairePlanche(recette, sortie)).toThrow('existe déjà');
        expect(extrairePlanche(recette, sortie, { remplacer: true })).toHaveLength(2);
    });

    it('la recette des goombas donne la marche en huit directions et la cage qui se casse', () => {
        const recette = JSON.parse(planche('goombas.json'));
        const goombas = lirePng(planche('goombas.png'));
        const [marche, cage] = recette.animations.map((a) => extraireAnimation(goombas, a));
        expect(marche).toHaveLength(64);
        expect(marche.slice(0, 8).map((f) => f.nom)).toEqual(nomsDesFrames(8, ['h']));
        expect(new Set(marche.map((f) => `${f.image.largeur}×${f.image.hauteur}`))).toEqual(new Set(['22×24']));
        expect(cage).toHaveLength(56);
        expect([cage[0].nom, cage[13].nom, cage[14].nom, cage[41].nom]).toEqual([
            'fermee_1.png',
            'fermee_14.png',
            'tordue_1.png',
            'cassee_14.png',
        ]);
        expect(new Set(cage.map((f) => `${f.image.largeur}×${f.image.hauteur}`))).toEqual(new Set(['63×64']));
    });

    it('les goombas de l’état libre tombent, frame par frame, sur ceux de la cage fermée', () => {
        const recette = JSON.parse(planche('goombas.json'));
        const cage = extraireAnimation(lirePng(planche('goombas.png')), recette.animations[1]);
        const frame = (nom) => cage.find((f) => f.nom === nom).image;
        expect(cage.slice(42).map((f) => f.nom)).toEqual(nomsDesFrames(14, ['libre']));
        // Les pixels du groupe libre, décalé de (dx, dy), égaux à ceux de la
        // cage fermée : sans décalage, il y en a plus que pour tout autre.
        const egaux = (libre, fermee, dx, dy) => {
            let n = 0;
            for (let y = 0; y < libre.hauteur; y++) {
                for (let x = 0; x < libre.largeur; x++) {
                    const xx = x + dx;
                    const yy = y + dy;
                    if (xx < 0 || yy < 0 || xx >= fermee.largeur || yy >= fermee.hauteur) continue;
                    const a = pixel(libre, x, y);
                    if (a[3] !== 0 && a.join() === pixel(fermee, xx, yy).join()) n++;
                }
            }
            return n;
        };
        for (let n = 1; n <= 14; n++) {
            const libre = frame(`libre_${n}.png`);
            const fermee = frame(`fermee_${n}.png`);
            const cale = egaux(libre, fermee, 0, 0);
            for (const [dx, dy] of [[-2, 0], [-1, 0], [1, 0], [2, 0], [0, -2], [0, -1], [0, 1], [0, 2]]) {
                expect(egaux(libre, fermee, dx, dy), `libre_${n} décalé de (${dx}, ${dy})`).toBeLessThan(cale);
            }
        }
    });

    it('la recette de la tempête de goombas donne six animations de goombas en feu, une par rangée', () => {
        const recette = JSON.parse(planche('goomba-storm.json'));
        const tempete = lirePng(planche('goomba-storm.png'));
        const animations = recette.animations
            .filter((a) => a.nom.startsWith('goomba_feu'))
            .map((a) => extraireAnimation(tempete, a));
        expect(animations.map((frames) => frames.length)).toEqual([6, 3, 6, 6, 6, 6]);
        for (const frames of animations) {
            expect(frames.map((f) => f.nom)).toEqual(nomsDesFrames(frames.length));
            expect(new Set(frames.map((f) => `${f.image.largeur}×${f.image.hauteur}`)).size).toBe(1);
        }
        // Aucune cellule ne coupe un sprite : leur bord n'a que le fond, sur la
        // planche de son animation.
        for (const animation of recette.animations) {
            const sa = lirePng(planche(animation.planche ?? recette.planche));
            const fond = couleurDeFond(sa);
            for (const cellule of animation.grilles.flatMap(cellules)) {
                const im = decouper(sa, cellule);
                for (let x = 0; x < im.largeur; x++) {
                    for (const y of [0, im.hauteur - 1]) expect(pixel(im, x, y), `${animation.nom} (${cellule.x}, ${cellule.y})`).toEqual(fond);
                }
                for (let y = 0; y < im.hauteur; y++) {
                    for (const x of [0, im.largeur - 1]) expect(pixel(im, x, y), `${animation.nom} (${cellule.x}, ${cellule.y})`).toEqual(fond);
                }
            }
        }
    });

    it('la recette de la tempête de goombas donne aussi la bouffée blanche, six frames de 30 × 30', () => {
        const recette = JSON.parse(planche('goomba-storm.json'));
        const bouffee = recette.animations.find((a) => a.nom === 'bouffee');
        const frames = extraireAnimation(lirePng(planche('goomba-storm.png')), bouffee);
        expect(frames.map((f) => f.nom)).toEqual(nomsDesFrames(6));
        expect(new Set(frames.map((f) => `${f.image.largeur}×${f.image.hauteur}`))).toEqual(new Set(['30×30']));
    });

    it('la famille du goomba en feu se cale dans un même cadre, les pieds du goomba au même point', () => {
        const recette = JSON.parse(planche('goomba-storm.json'));
        const animations = extraireRecette(recette, (f) => lirePng(planche(f)));
        const famille = animations.filter(({ animation }) => animation.cadre === 'goomba_feu');
        expect(famille.map(({ animation }) => animation.nom)).toEqual([
            'goomba_feu',
            'goomba_feu_envol',
            'goomba_feu_monte',
            'goomba_feu_tombe',
            'goomba_feu_bascule',
            'goomba_feu_renverse',
            'bouffee',
            'goomba_face',
        ]);
        const tailles = new Set(famille.flatMap(({ frames }) => frames.map((f) => `${f.image.largeur}×${f.image.hauteur}`)));
        expect(tailles.size).toBe(1);
        const face = famille.find(({ animation }) => animation.nom === 'goomba_face').frames;
        expect(face.map((f) => f.nom)).toEqual(nomsDesFrames(9, ['fermee', 'entrouverte', 'ouverte']));
        // Le corps du goomba, ses pixels sombres : son milieu et le bas de ses
        // pieds, au même point debout, en feu, qui monte, qui tombe, et normal ;
        // le milieu au milieu du cadre, que le retournement garde en place.
        const pieds = (im) => {
            let x0 = Infinity;
            let x1 = -1;
            let y1 = -1;
            for (let y = 0; y < im.hauteur; y++) {
                for (let x = 0; x < im.largeur; x++) {
                    const [r, g, b, a] = pixel(im, x, y);
                    if (a !== 0 && r < 190 && g < 120 && b < 100) {
                        x0 = Math.min(x0, x);
                        x1 = Math.max(x1, x);
                        y1 = Math.max(y1, y);
                    }
                }
            }
            return [(x0 + x1 + 1) / 2, y1 + 1];
        };
        const premiere = (nom, frame = '1.png') =>
            famille.find(({ animation }) => animation.nom === nom).frames.find((f) => f.nom === frame).image;
        const debout = premiere('goomba_feu');
        expect(debout.largeur % 2).toBe(0);
        const [mx, bas] = pieds(debout);
        expect(mx).toBe(debout.largeur / 2);
        for (const im of [premiere('goomba_feu_monte'), premiere('goomba_feu_tombe'), premiere('goomba_face', 'fermee_2.png')]) {
            const [x, y] = pieds(im);
            expect(Math.abs(x - mx)).toBeLessThanOrEqual(1);
            expect(Math.abs(y - bas)).toBeLessThanOrEqual(1);
        }
    });

    it('la recette de la tempête de goombas redonne, à l’octet, les frames versées dans assets', () => {
        const recette = JSON.parse(planche('goomba-storm.json'));
        const ASSETS = join(PLANCHES, '..', '..', 'assets');
        for (const { animation, frames } of extraireRecette(recette, (f) => lirePng(planche(f)))) {
            expect(readdirSync(join(ASSETS, animation.nom)).sort()).toEqual(frames.map((f) => f.nom).sort());
            for (const { nom, image: im } of frames) {
                expect(ecrirePng(im).equals(readFileSync(join(ASSETS, animation.nom, nom))), `${animation.nom}/${nom}`).toBe(true);
            }
        }
    });

    it('la recette des goombas redonne, à l’octet, les frames versées dans assets', () => {
        const recette = JSON.parse(planche('goombas.json'));
        const goombas = lirePng(planche('goombas.png'));
        const ASSETS = join(PLANCHES, '..', '..', 'assets');
        for (const animation of recette.animations) {
            const frames = extraireAnimation(goombas, animation);
            expect(readdirSync(join(ASSETS, animation.nom)).sort()).toEqual(frames.map((f) => f.nom).sort());
            for (const { nom, image: im } of frames) {
                expect(ecrirePng(im).equals(readFileSync(join(ASSETS, animation.nom, nom))), `${animation.nom}/${nom}`).toBe(true);
            }
        }
    });

    it('la recette de la chenille donne sa tête et ses quatre anneaux en huit directions, leurs versions rouges et la chenille de profil, dans un même cadre', () => {
        const recette = JSON.parse(planche('wiggler.json'));
        const animations = extraireRecette(recette, (f) => lirePng(planche(f)));
        const huit = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];
        const etats = ['tete', 'anneau1', 'anneau2', 'anneau3', 'anneau4'];
        const attendu = [
            ['wiggler_tete', nomsDesFrames(64, huit)],
            ['wiggler_tete_colere', nomsDesFrames(8, ['g'])],
            ...[1, 2, 3, 4].map((k) => [`wiggler_anneau_${k}`, nomsDesFrames(64, huit)]),
            ...[1, 2, 3, 4].map((k) => [`wiggler_anneau_colere_${k}`, nomsDesFrames(8, ['g'])]),
            ['wiggler_colere', nomsDesFrames(40, etats)],
            ['wiggler_profil_colere', nomsDesFrames(80, etats)],
            ['wiggler_profil', nomsDesFrames(40, etats)],
            ['wiggler_profil_pose', nomsDesFrames(5, etats)],
        ];
        expect(animations.map(({ animation, frames }) => [animation.nom, frames.map((f) => f.nom)])).toEqual(attendu);
        const toutes = animations.flatMap(({ frames }) => frames);
        expect(new Set(toutes.map((f) => `${f.image.largeur}×${f.image.hauteur}`))).toEqual(new Set(['60×51']));
        // Le cadre commun pose l'appui en (30, 50) : la tête et les anneaux ont
        // le sol sur la même ligne, la plus basse de leurs frames en médiane.
        for (const { animation, frames } of animations) {
            const bas = frames.map(({ image: im }) => {
                const b = boite(im);
                return b.y + b.hauteur - 1;
            });
            bas.sort((a, b) => a - b);
            expect(bas[Math.floor(bas.length / 2)], animation.nom).toBe(49);
        }
    });

    it('les cellules de la chenille ne coupent aucun sprite, et chaque pixel de la planche tombe dans une seule, hors des deux rangées de têtes en double', () => {
        const recette = JSON.parse(planche('wiggler.json'));
        const sa = lirePng(planche('wiggler.png'));
        const fond = couleurDeFond(sa);
        const plein = (x, y) => pixel(sa, x, y).some((v, i) => v !== fond[i]);
        const couverture = new Uint8Array(sa.largeur * sa.hauteur);
        for (const animation of recette.animations) {
            animation.grilles.forEach((grille, g) => {
                // Les têtes de profil se touchent, nez contre nuque, au pas exact
                // de leurs cellules : la rangée les remplit d'un bord à l'autre.
                const jointive = animation.etats && g === 0 && grille.colonnes > 1;
                const liste = cellules(grille);
                for (const c of liste) {
                    for (let x = c.x; x < c.x + c.largeur; x++) {
                        for (const y of [c.y, c.y + c.hauteur - 1]) expect(plein(x, y), `${animation.nom} (${c.x}, ${c.y})`).toBe(false);
                        for (let y = c.y; y < c.y + c.hauteur; y++) couverture[y * sa.largeur + x] += 1;
                    }
                    for (const x of [c.x, c.x + c.largeur - 1]) {
                        // une cellule posée contre le bord de la planche y touche le sprite
                        if (jointive || x === 0) continue;
                        for (let y = c.y; y < c.y + c.hauteur; y++) expect(plein(x, y), `${animation.nom} (${c.x}, ${c.y})`).toBe(false);
                    }
                }
                if (jointive) {
                    const avant = liste[0].x - 1;
                    const apres = liste.at(-1).x + grille.largeur;
                    for (let y = grille.y; y < grille.y + grille.hauteur; y++) {
                        expect(plein(avant, y) || plein(apres, y), `${animation.nom} : la rangée déborde`).toBe(false);
                    }
                }
            });
        }
        // Les rangées 10 et 11 des têtes (y 506 à 612) redisent les rangées 7 et 8,
        // à une centaine de pixels près : elles ne sont pas prises.
        const enDouble = (x, y) => x < 445 && y >= 506 && y <= 612;
        let hors = 0;
        let deux = 0;
        for (let y = 0; y < sa.hauteur; y++) {
            for (let x = 0; x < sa.largeur; x++) {
                if (!plein(x, y)) continue;
                const n = couverture[y * sa.largeur + x];
                if (n === 0 && !enDouble(x, y)) hors += 1;
                if (n > 1) deux += 1;
            }
        }
        expect([hors, deux]).toEqual([0, 0]);
    });
});
