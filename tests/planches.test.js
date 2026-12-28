// L'outil d'extraction des planches (outils/planches.js, ADR-0002). Les
// sommes de pixels attendues ont été mesurées par Pillow, un autre lecteur de
// PNG, sur les planches du dépôt : elles couvrent les cinq filtres du format.
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { lireGif } from '../outils/defauts.js';
import { getSettings } from '../settings.js';
import {
    boite,
    caler,
    calerParAppui,
    cellules,
    couleurDeFond,
    creerImage,
    decouper,
    deriverAnimation,
    deriverRecette,
    detourer,
    ecrirePng,
    extraireAnimation,
    extrairePlanche,
    extraireRecette,
    lirePng,
    nomsDesFrames,
    animationsDeLaRecette,
    creerRecette,
} from '../outils/planches.js';
import { creer } from '../outils/creations/magikoopa.js';
import { creer as creerKoopa } from '../outils/creations/koopa.js';
import { CASSES, DEVIENT_VIDE, G, POSE, SANS_HERBE, SAUT, creer as creerBlocs, sansHerbe, vol } from '../outils/creations/blocs.js';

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

describe('les animations dérivées (T-0039)', () => {
    const JAUNE = [255, 213, 0, 255];
    const ORANGE = [222, 156, 0, 255];
    const NOIR = [0, 0, 0, 255];
    const palettes = { rouge: { ffd500: 'd52000' } };

    it('deriverAnimation recolore par la palette, sauf au-dessus de garderAuDessus, et garde les noms', () => {
        const source = [{ nom: 'b_1.png', image: image(2, 3, JAUNE, [[0, 0, ORANGE], [1, 2, VIDE]]) }];
        const [frame] = deriverAnimation(
            { nom: 'rouge', depuis: 'jaune', palette: 'rouge', garderAuDessus: 1 },
            new Map([['jaune', source]]),
            palettes,
        );
        expect(frame.nom).toBe('b_1.png');
        expect(pixel(frame.image, 1, 0)).toEqual(JAUNE); // au-dessus de la ligne 1 : gardé
        expect(pixel(frame.image, 0, 0)).toEqual(ORANGE);
        expect(pixel(frame.image, 0, 1)).toEqual([213, 32, 0, 255]);
        expect(pixel(frame.image, 1, 2)).toEqual(VIDE);
        expect(pixel(source[0].image, 0, 1)).toEqual(JAUNE); // la source ne change pas
    });

    it('deriverAnimation prend une série telle quelle dans une autre animation, au même numéro', () => {
        const extraites = new Map([
            ['jaune', [{ nom: 'd_1.png', image: image(1, 1, JAUNE) }, { nom: 'd_2.png', image: image(1, 1, JAUNE) }]],
            ['vraie', [{ nom: 'tete_1.png', image: image(1, 1, NOIR) }, { nom: 'tete_2.png', image: image(1, 1, ORANGE) }]],
        ]);
        const frames = deriverAnimation(
            { nom: 'rouge', depuis: 'jaune', palette: 'rouge', remplacer: { d: { depuis: 'vraie', serie: 'tete' } } },
            extraites,
            palettes,
        );
        expect(frames.map((f) => [f.nom, pixel(f.image, 0, 0)])).toEqual([
            ['d_1.png', NOIR],
            ['d_2.png', ORANGE],
        ]);
        expect(() => deriverAnimation({ nom: 'r', depuis: 'jaune', remplacer: { d: { depuis: 'vraie', serie: 'x' } } }, extraites)).toThrow(
            /pas de frame x_1/,
        );
    });

    it('deriverAnimation pose les motifs à leur décalage, sans peindre le transparent', () => {
        const source = [1, 2].map((n) => ({ nom: `b_${n}.png`, image: image(3, 4, JAUNE, [[2, 1, VIDE]]) }));
        const motif = { decalages: [0, 1], couleurs: { '#': '000000' }, poses: [{ x: 1, y: 0, lignes: ['#.#'.slice(0, 2), '##'] }] };
        const [f1, f2] = deriverAnimation({ nom: 'r', depuis: 'j', motifs: { b: motif } }, new Map([['j', source]]));
        expect([pixel(f1.image, 1, 0), pixel(f1.image, 2, 0), pixel(f1.image, 1, 1), pixel(f1.image, 2, 1)]).toEqual([NOIR, JAUNE, NOIR, VIDE]);
        expect([pixel(f2.image, 1, 0), pixel(f2.image, 1, 1), pixel(f2.image, 1, 2), pixel(f2.image, 2, 2)]).toEqual([JAUNE, NOIR, NOIR, NOIR]);
        const hors = { ...motif, poses: [{ x: 2, y: 3, lignes: ['##'] }] };
        expect(() => deriverAnimation({ nom: 'r', depuis: 'j', motifs: { b: hors } }, new Map([['j', source]]))).toThrow(/sort du cadre/);
        const sansCouleur = { ...motif, poses: [{ x: 0, y: 0, lignes: ['?'] }] };
        expect(() => deriverAnimation({ nom: 'r', depuis: 'j', motifs: { b: sansCouleur } }, new Map([['j', source]]))).toThrow(/sans couleur/);
        expect(() => deriverAnimation({ nom: 'r', depuis: 'j', palette: 'bleu' }, new Map([['j', source]]), palettes)).toThrow(/palette bleu/);
        expect(() => deriverAnimation({ nom: 'r', depuis: 'absente' }, new Map())).toThrow(/absente de la recette/);
    });

    it('la palette rouge de la recette est celle de la planche : elle redonne les anneaux rouges de la rangée 9 depuis les jaunes', () => {
        const recette = JSON.parse(planche('wiggler.json'));
        const extraites = extraireRecette(recette, (f) => lirePng(planche(f)));
        const parNom = new Map(extraites.map(({ animation, frames }) => [animation.nom, frames]));
        const contour = [];
        for (const k of [1, 2, 3, 4]) {
            const recolores = deriverAnimation({ nom: 'essai', depuis: `wiggler_anneau_${k}`, palette: 'rouge' }, parNom, recette.palettes);
            for (const vrai of parNom.get(`wiggler_anneau_colere_${k}`)) {
                const recolore = recolores.find((f) => f.nom === vrai.nom).image;
                for (let y = 0; y < vrai.image.hauteur; y++) {
                    for (let x = 0; x < vrai.image.largeur; x++) {
                        const [a, b] = [pixel(recolore, x, y), pixel(vrai.image, x, y)];
                        // là où les deux dessinent, la palette donne exactement le rouge de la planche
                        if (a[3] && b[3]) expect(a, `anneau ${k}, ${vrai.nom} (${x}, ${y})`).toEqual(b);
                        else if (a[3] !== b[3]) contour.push(`${k}/${vrai.nom} (${x}, ${y})`);
                    }
                }
            }
        }
        // la planche dessine un seul pixel de contour en plus sur l'anneau rouge 3
        expect(contour).toEqual(['3/g_3.png (20, 33)']);
    });

    it('la chenille rouge dérivée : les vraies têtes en colère de profil, aucun jaune du corps ailleurs, la fleur intacte, un visage fâché de face', () => {
        const recette = JSON.parse(planche('wiggler.json'));
        const extraites = extraireRecette(recette, (f) => lirePng(planche(f)));
        const derivees = deriverRecette(recette, extraites);
        const huit = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];
        expect(derivees.map(({ animation, frames }) => [animation.nom, frames.length])).toEqual([
            ...[1, 2, 3, 4].map((k) => [`wiggler_anneau_rouge_${k}`, 64]),
            ['wiggler_tete_rouge', 64],
        ]);
        const parNom = new Map([...extraites, ...derivees].map(({ animation, frames }) => [animation.nom, frames]));
        const tete = parNom.get('wiggler_tete_rouge');
        const frame = (anim, nom) => parNom.get(anim).find((f) => f.nom === nom).image;
        for (let n = 1; n <= 8; n++) {
            expect(Buffer.from(frame('wiggler_tete_rouge', `d_${n}.png`).pixels).equals(Buffer.from(frame('wiggler_colere', `tete_${n}.png`).pixels))).toBe(true);
            expect(Buffer.from(frame('wiggler_tete_rouge', `g_${n}.png`).pixels).equals(Buffer.from(frame('wiggler_tete_colere', `g_${n}.png`).pixels))).toBe(true);
        }
        const couleur = (im, x, y) => pixel(im, x, y).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('');
        const couleurs = (frames, depuis = 0) => {
            const vues = new Set();
            for (const { image: im } of frames) {
                for (let y = depuis; y < im.hauteur; y++) for (let x = 0; x < im.largeur; x++) if (pixel(im, x, y)[3]) vues.add(couleur(im, x, y));
            }
            return vues;
        };
        // les anneaux construits n'emploient que les couleurs des vrais anneaux rouges
        const rouges = couleurs([1, 2, 3, 4].flatMap((k) => parNom.get(`wiggler_anneau_colere_${k}`)));
        const construits = couleurs([1, 2, 3, 4].flatMap((k) => parNom.get(`wiggler_anneau_rouge_${k}`)));
        expect([...construits].filter((c) => !rouges.has(c))).toEqual([]);
        // sous la fleur, la tête ne garde aucun jaune du corps
        for (const c of ['ffd500', 'de9c00', 'ac6200']) expect(couleurs(tete, 16).has(c), c).toBe(false);
        for (const dir of huit) {
            for (let n = 1; n <= 8; n++) {
                const rouge = frame('wiggler_tete_rouge', `${dir}_${n}.png`);
                const jaune = frame('wiggler_tete', `${dir}_${n}.png`);
                if (dir !== 'd' && dir !== 'g') {
                    // la fleur, au-dessus de la ligne 16, ne change pas
                    expect(Buffer.from(rouge.pixels.subarray(0, 16 * 60 * 4)).equals(Buffer.from(jaune.pixels.subarray(0, 16 * 60 * 4))), `${dir}_${n}`).toBe(true);
                }
                let blancs = 0;
                for (let y = 16; y < 51; y++) for (let x = 0; x < 60; x++) if (couleur(rouge, x, y) === 'ffffff' && pixel(rouge, x, y)[3]) blancs++;
                // les yeux blancs et les dents : seulement là où le visage se voit
                if (['bd', 'b', 'bg'].includes(dir)) expect(blancs, `${dir}_${n}`).toBeGreaterThanOrEqual(10);
                if (['h', 'hd', 'hg'].includes(dir)) expect(blancs, `${dir}_${n}`).toBe(0);
            }
        }
    });

    it('la recette de la chenille redonne, à l’octet, ses frames extraites et dérivées versées dans assets', () => {
        const recette = JSON.parse(planche('wiggler.json'));
        const ASSETS = join(PLANCHES, '..', '..', 'assets');
        const extraites = extraireRecette(recette, (f) => lirePng(planche(f)));
        for (const { animation, frames } of [...extraites, ...deriverRecette(recette, extraites)]) {
            expect(readdirSync(join(ASSETS, animation.nom)).sort()).toEqual(frames.map((f) => f.nom).sort());
            for (const { nom, image: im } of frames) {
                expect(ecrirePng(im).equals(readFileSync(join(ASSETS, animation.nom, nom))), `${animation.nom}/${nom}`).toBe(true);
            }
        }
    });
});

describe('l’assemblage de la chenille (ADR-0007)', () => {
    const { wiggler } = getSettings().entities;
    const ASSETS = join(PLANCHES, '..', '..', 'assets');
    const frame = (anim, nom) => lirePng(readFileSync(join(ASSETS, anim, nom)));
    const hex = (im, x, y) => pixel(im, x, y).slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('');
    // les lignes et colonnes où une frame emploie l'une des couleurs données
    const ou = (im, couleurs) => {
        const pts = [];
        for (let y = 0; y < im.hauteur; y++) for (let x = 0; x < im.largeur; x++) if (pixel(im, x, y)[3] && couleurs.has(hex(im, x, y))) pts.push([x, y]);
        return pts;
    };
    const CORPS = new Set(['ffd500', 'de9c00', 'ac6200', 'cd4100', 'ff7b08', 'f64a00']);
    const CHAUSSURES = new Set(['730031', 'b4004a']);

    it('les animations nommées sont dans assets, en huit directions de huit frames, dans le cadre dont l’appui est donné', () => {
        const { calme, colere } = wiggler.animations;
        for (const nom of [calme.tete, ...calme.anneaux, colere.tete, ...colere.anneaux]) {
            expect(readdirSync(join(ASSETS, nom)).sort(), nom).toEqual(nomsDesFrames(64, ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg']).sort());
            const im = frame(nom, 'd_1.png');
            expect([im.largeur / 2, im.hauteur - 1], nom).toEqual(wiggler.appui);
        }
        expect(wiggler.ecarts).toHaveLength(calme.anneaux.length);
        expect(wiggler.retard).toHaveLength(calme.anneaux.length + 1);
    });

    it('la tête relevée de leveeTete pose son bas au niveau du bas des boules, à quelques pixels au-dessus', () => {
        const basDuCorps = (im) => Math.max(...ou(im, CORPS).map(([, y]) => y));
        const tete = basDuCorps(frame('wiggler_tete', 'd_1.png')) - wiggler.leveeTete;
        const boule = basDuCorps(frame('wiggler_anneau_1', 'd_1.png'));
        expect(boule - tete).toBeGreaterThanOrEqual(0);
        expect(boule - tete).toBeLessThanOrEqual(5);
    });

    it('les anneaux, à 18 px l’un de l’autre, se recouvrent, et le premier entre dans la nuque sans cacher la tête (D-0057)', () => {
        const xs = (anim) => ou(frame(anim, 'd_1.png'), CORPS).map(([x]) => x);
        const nuque = wiggler.appui[0] - Math.min(...xs('wiggler_tete')); // la tête, de profil vers la droite
        const boule = Math.max(...xs('wiggler_anneau_1')) - Math.min(...xs('wiggler_anneau_1')) + 1;
        const pas = wiggler.ecarts.slice(1).map((e, k) => e - wiggler.ecarts[k]);
        expect(new Set(pas)).toEqual(new Set([18]));
        expect(pas[0]).toBeLessThan(boule);
        expect(wiggler.ecarts[0]).toBeGreaterThan(nuque);
        expect(wiggler.ecarts[0]).toBeLessThan(nuque + boule / 2);
    });

    it('le pas est la foulée : en deux images, le pied posé recule de deux pas', () => {
        const gauche = (nom) => Math.min(...ou(frame('wiggler_anneau_1', nom), CHAUSSURES).map(([x]) => x));
        expect(gauche('d_1.png') - gauche('d_3.png')).toBe(2 * wiggler.pas);
    });

    it('l’onde suit le rebond que les frames dessinent : période de quatre images, la tête opposée au premier anneau, une image de retard par anneau', () => {
        const haut = (nom) => Math.min(...ou(frame('wiggler_anneau_1', nom), CORPS).map(([, y]) => y));
        const hauts = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => haut(`d_${n}.png`));
        hauts.forEach((h, i) => expect(h, `d_${i + 1}`).toBe(hauts[(i + 4) % 8]));
        const enHaut = Math.min(...hauts);
        const enBas = Math.max(...hauts);
        hauts.forEach((h, i) => {
            if (h === enHaut) expect(wiggler.leveeAnneaux[i]).toBe(Math.max(...wiggler.leveeAnneaux));
            if (h === enBas) expect(wiggler.leveeAnneaux[i]).toBe(0);
        });
        expect(wiggler.retard[1] - wiggler.retard[0]).toBe(2);
        for (let k = 1; k + 1 < wiggler.retard.length; k++) expect(wiggler.retard[k + 1] - wiggler.retard[k]).toBe(1);
    });

    it('le saut de rage part du sol et y revient, et la marche en colère va plus vite que la marche calme', () => {
        const { saut } = wiggler.colere;
        expect(saut.hauteurs[0]).toBe(0);
        expect(saut.hauteurs.at(-1)).toBe(0);
        expect(wiggler.cadence.colere).toBeLessThan(wiggler.cadence.calme);
    });
});

// Le magikoopa des planches 3 et 6 (L-0022, L-0023, ADR-0008) : extrait par
// la recette, ses directions manquantes créées par l'outil, validé par
// l'humain (D-0074).
describe('le magikoopa', () => {
    const HUIT = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];
    const recette = JSON.parse(planche('magikoopa.json'));
    const lire = (f) => lirePng(planche(f));
    let cache;
    const toutes = () => (cache ??= new Map(animationsDeLaRecette(recette, lire).map(({ animation, frames }) => [animation.nom, frames])));
    const extraites = () => {
        const parNom = new Map();
        for (const { animation, frames } of extraireRecette(recette, lire)) parNom.set(animation.nom, [...(parNom.get(animation.nom) ?? []), ...frames]);
        return parNom;
    };
    const parDirection = (frames) => {
        const n = {};
        for (const { nom } of frames) {
            const s = nom.slice(0, nom.lastIndexOf('_'));
            n[s] = (n[s] ?? 0) + 1;
        }
        return n;
    };
    const frame = (frames, nom) => frames.find((f) => f.nom === nom).image;
    const miroir = (im) => {
        const m = creerImage(im.largeur, im.hauteur);
        for (let y = 0; y < im.hauteur; y++) {
            for (let x = 0; x < im.largeur; x++) m.pixels.set(pixel(im, x, y), (y * im.largeur + im.largeur - 1 - x) * 4);
        }
        return m;
    };
    const { magikoopa } = getSettings().entities;

    it('la recette donne la marche en huit directions de 8 frames, le vol de 3 et le vol sur place de 1, dans le cadre magikoopa, l’appui au milieu', () => {
        const parNom = toutes();
        expect(parDirection(parNom.get('magikoopa'))).toEqual(Object.fromEntries(HUIT.map((s) => [s, 8])));
        expect(parDirection(parNom.get('magikoopa_vol'))).toEqual(Object.fromEntries(HUIT.map((s) => [s, 3])));
        expect(parDirection(parNom.get('magikoopa_vol_arret'))).toEqual(Object.fromEntries(HUIT.map((s) => [s, 1])));
        for (const nom of ['magikoopa', 'magikoopa_vol', 'magikoopa_vol_arret', 'magikoopa_monte_balai', 'magikoopa_attaque_feu', 'magikoopa_attaque_magie']) {
            for (const { image: im } of parNom.get(nom)) expect([im.largeur, im.hauteur], nom).toEqual([74, 65]);
        }
        expect(magikoopa.appui[0]).toBe(74 / 2);
    });

    it('aucune cellule de la recette ne coupe un sprite : un sprite peut toucher son bord, pas le passer', () => {
        for (const animation of recette.animations) {
            const sa = lirePng(planche(animation.planche ?? recette.planche));
            const fond = animation.fond ?? couleurDeFond(sa);
            const estFond = (x, y) => x < 0 || y < 0 || x >= sa.largeur || y >= sa.hauteur || pixel(sa, x, y).every((v, i) => v === fond[i]);
            for (const { x: x0, y: y0, largeur, hauteur } of animation.grilles.flatMap(cellules)) {
                // chaque pixel du bord de la cellule, et son voisin juste dehors
                const paires = [];
                for (let x = x0; x < x0 + largeur; x++) paires.push([x, y0, x, y0 - 1], [x, y0 + hauteur - 1, x, y0 + hauteur]);
                for (let y = y0; y < y0 + hauteur; y++) paires.push([x0, y, x0 - 1, y], [x0 + largeur - 1, y, x0 + largeur, y]);
                for (const [x, y, dx, dy] of paires) {
                    expect(estFond(x, y) || estFond(dx, dy), `${animation.nom} (${x}, ${y})`).toBe(true);
                }
            }
        }
    });

    it('les attaques ont leurs huit directions : bg retournée de la planche 6, g de la planche 3, les autres créées par l’outil depuis la marche', () => {
        const parNom = toutes();
        const brutes = extraites();
        for (const [nom, n, n6] of [['magikoopa_attaque_feu', 19, 12], ['magikoopa_attaque_magie', 18, 13]]) {
            const frames = parNom.get(nom);
            expect(parDirection(frames), nom).toEqual({ h: n, hd: n, d: n, bd: n, b: n, bg: n6, g: n, hg: n });
            for (let i = 1; i <= n; i++) expect(frame(frames, `g_${i}.png`).pixels).toEqual(frame(brutes.get(nom), `g_${i}.png`).pixels);
            for (let i = 1; i <= n6; i++) expect(frame(frames, `bg_${i}.png`).pixels).toEqual(miroir(frame(brutes.get(nom), `bd_${i}.png`)).pixels);
            // une attaque créée part de la marche de sa direction, et ses frames diffèrent l’une de l’autre
            for (const s of ['h', 'hd', 'd', 'bd', 'b', 'hg']) {
                expect(frame(frames, `${s}_1.png`).pixels, `${nom} ${s}`).toEqual(frame(brutes.get('magikoopa'), `${s}_1.png`).pixels);
                expect(frame(frames, `${s}_${n}.png`).pixels, `${nom} ${s}`).not.toEqual(frame(frames, `${s}_1.png`).pixels);
            }
        }
        expect(parNom.get('boule_de_feu').map((f) => f.nom)).toEqual(nomsDesFrames(10));
        expect(parNom.get('formes_magiques').map((f) => f.nom)).toEqual(nomsDesFrames(24));
    });

    it('la montée sur le balai a la direction de la planche, g, et quatre créées, h, hd, bd, b, de 16 frames : de la marche au vol sur place', () => {
        const montee = toutes().get('magikoopa_monte_balai');
        const brutes = extraites();
        expect(parDirection(montee)).toEqual({ h: 16, hd: 16, bd: 16, b: 16, g: 16 });
        for (let i = 1; i <= 16; i++) expect(frame(montee, `g_${i}.png`).pixels).toEqual(frame(brutes.get('magikoopa_monte_balai'), `g_${i}.png`).pixels);
        for (const s of ['h', 'hd', 'bd', 'b']) {
            expect(frame(montee, `${s}_1.png`).pixels, s).toEqual(frame(brutes.get('magikoopa'), `${s}_1.png`).pixels);
            for (const i of [13, 14, 15, 16]) expect(frame(montee, `${s}_${i}.png`).pixels, `${s}_${i}`).toEqual(frame(brutes.get('magikoopa_vol_arret'), `${s}_1.png`).pixels);
        }
    });

    it('la recette du magikoopa redonne, à l’octet, les frames versées dans assets', () => {
        const ASSETS = join(PLANCHES, '..', '..', 'assets');
        for (const [nom, frames] of toutes()) {
            expect(readdirSync(join(ASSETS, nom)).sort(), nom).toEqual(frames.map((f) => f.nom).sort());
            for (const { nom: f, image: im } of frames) {
                expect(ecrirePng(im).equals(readFileSync(join(ASSETS, nom, f))), `${nom}/${f}`).toBe(true);
            }
        }
    });

    it('une attaque tire au même instant et dure autant dans toutes ses directions', () => {
        const parNom = toutes();
        for (const attaque of Object.values(magikoopa.attaques)) {
            const n = parDirection(parNom.get(attaque.animation));
            const durees = new Set();
            for (const s of HUIT) {
                const tir = attaque.tir[s];
                // avant le tir, assez de frames pour la préparation (et, au feu, celle du coup)
                expect(tir, `${attaque.animation} ${s}`).toBeGreaterThan(attaque.coup ? 2 : 1);
                expect(tir, `${attaque.animation} ${s}`).toBeLessThanOrEqual(n[s]);
                durees.add(attaque.preparation + (n[s] - tir + 1) * attaque.apres);
            }
            expect([...durees], attaque.animation).toEqual([attaque.preparation + 4 * attaque.apres]);
        }
        expect(magikoopa.attaques.feu.preparation).toBe(magikoopa.attaques.magie.preparation);
    });

    it('creerRecette appelle le module de création que nomme la recette, et refuse un module inconnu ; creer demande la marche', () => {
        expect(creerRecette({ animations: [] }, [])).toEqual([]);
        expect(() => creerRecette({ creation: 'inconnue', animations: [] }, [])).toThrow('n’est pas dans outils/creations'.replace('’', "'"));
        expect(() => creer(new Map())).toThrow('marche');
        const noms = animationsDeLaRecette(recette, lire).map(({ animation }) => animation.nom);
        expect(new Set(noms).size).toBe(noms.length);
    });
});

describe('le koopa (L-0024)', () => {
    const recette = JSON.parse(planche('koopa.json'));
    const lire = (f) => lirePng(planche(f));
    let cache;
    const toutes = () => (cache ??= new Map(animationsDeLaRecette(recette, lire).map(({ animation, frames }) => [animation.nom, frames])));
    const frame = (anim, nom) => toutes().get(anim).find((f) => f.nom === nom).image;
    const CINQ = ['h', 'hd', 'd', 'bd', 'b'];
    const COULEURS = { koopa_vert: 0, koopa_rouge: 218, koopa_bleu: 436 };
    // Le sprite d'une cellule de planche, détouré et serré sur sa boîte ;
    // `miroir` le retourne de gauche à droite.
    const sprite = (sa, cellule, miroir = false) => {
        const im = detourer(decouper(sa, cellule), couleurDeFond(sa));
        const b = boite(im);
        const serre = decouper(im, b);
        if (!miroir) return serre;
        const m = creerImage(serre.largeur, serre.hauteur);
        for (let y = 0; y < serre.hauteur; y++) {
            for (let x = 0; x < serre.largeur; x++) m.pixels.set(pixel(serre, x, y), (y * serre.largeur + serre.largeur - 1 - x) * 4);
        }
        return m;
    };
    const bas = (im) => {
        const b = boite(im);
        return b.y + b.hauteur - 1;
    };

    it('la recette donne la marche en trois couleurs, cinq directions de 8 frames, la rentrée en bd de 5 frames et la carapace de 12, dans le cadre koopa', () => {
        const parNom = toutes();
        expect([...parNom.keys()]).toEqual([
            'koopa_vert',
            'koopa_rouge',
            'koopa_bleu',
            'koopa_vert_carapace',
            'koopa_vert_carapace_vite',
            'koopa_rouge_carapace',
            'koopa_rouge_carapace_vite',
            'koopa_bleu_carapace',
            'koopa_bleu_carapace_vite',
            'koopa_vert_rentre',
            'koopa_rouge_rentre',
            'koopa_bleu_rentre',
        ]);
        for (const nom of Object.keys(COULEURS)) expect(parNom.get(nom).map((f) => f.nom), nom).toEqual(nomsDesFrames(40, CINQ));
        expect(parNom.get('koopa_vert_rentre').map((f) => f.nom)).toEqual(nomsDesFrames(25, CINQ));
        expect(parNom.get('koopa_vert_carapace').map((f) => f.nom)).toEqual(nomsDesFrames(12));
        const tailles = [...parNom.values()].flat().map(({ image: im }) => `${im.largeur}×${im.hauteur}`);
        expect(new Set(tailles)).toEqual(new Set(['30×37']));
    });

    it('la carapace tourne aussi vite, en 6 frames ; la rentrée et les deux carapaces existent en rouge et en bleu, aux mêmes frames que la verte', () => {
        const parNom = toutes();
        expect(parNom.get('koopa_vert_carapace_vite').map((f) => f.nom)).toEqual(nomsDesFrames(6));
        for (const couleur of ['rouge', 'bleu']) {
            for (const suite of ['rentre', 'carapace', 'carapace_vite']) {
                const noms = parNom.get(`koopa_${couleur}_${suite}`).map((f) => f.nom);
                expect(noms, `${couleur} ${suite}`).toEqual(parNom.get(`koopa_vert_${suite}`).map((f) => f.nom));
            }
        }
    });

    it('les palettes rouge et bleue de la recette sont celles de la planche 2 : sur la marche verte, elles redonnent la rouge et la bleue', () => {
        const parNom = toutes();
        for (const couleur of ['rouge', 'bleu']) {
            const [derivee] = deriverRecette(
                { palettes: recette.palettes, derivees: [{ nom: 'essai', depuis: 'koopa_vert', palette: couleur }] },
                [{ animation: { nom: 'koopa_vert' }, frames: parNom.get('koopa_vert') }],
            ).map(({ frames }) => frames);
            const planche2 = parNom.get(`koopa_${couleur}`);
            expect(derivee.map((f) => f.nom)).toEqual(planche2.map((f) => f.nom));
            derivee.forEach(({ nom, image: im }, i) => expect(im.pixels, `${couleur} ${nom}`).toEqual(planche2[i].image.pixels));
        }
    });

    it('la rentrée et les carapaces rouges et bleues sont les vertes recolorées : plus aucun vert, le reste intact', () => {
        const parNom = toutes();
        const verts = new Set(Object.keys(recette.palettes.rouge));
        const hex = (p, o) => [p[o], p[o + 1], p[o + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
        for (const couleur of ['rouge', 'bleu']) {
            for (const suite of ['rentre', 'carapace', 'carapace_vite']) {
                const source = parNom.get(`koopa_vert_${suite}`);
                parNom.get(`koopa_${couleur}_${suite}`).forEach(({ nom, image: im }, i) => {
                    const avant = source[i].image.pixels;
                    let recolores = 0;
                    for (let o = 0; o < im.pixels.length; o += 4) {
                        expect(im.pixels[o + 3]).toBe(avant[o + 3]);
                        if (avant[o + 3] === 0) continue;
                        const vert = verts.has(hex(avant, o));
                        expect(verts.has(hex(im.pixels, o)), `${couleur} ${suite} ${nom}`).toBe(false);
                        if (vert) recolores++;
                        else expect(hex(im.pixels, o)).toBe(hex(avant, o));
                    }
                    expect(recolores, `${couleur} ${suite} ${nom}`).toBeGreaterThan(0);
                });
            }
        }
    });

    it('aucune cellule de la recette ne coupe un sprite : un sprite peut toucher son bord, pas le passer', () => {
        for (const animation of recette.animations) {
            const sa = lire(animation.planche ?? recette.planche);
            const fond = couleurDeFond(sa);
            const estFond = (x, y) => x < 0 || y < 0 || x >= sa.largeur || y >= sa.hauteur || pixel(sa, x, y).every((v, i) => v === fond[i]);
            for (const { x: x0, y: y0, largeur, hauteur } of animation.grilles.flatMap(cellules)) {
                const paires = [];
                for (let x = x0; x < x0 + largeur; x++) paires.push([x, y0, x, y0 - 1], [x, y0 + hauteur - 1, x, y0 + hauteur]);
                for (let y = y0; y < y0 + hauteur; y++) paires.push([x0, y, x0 - 1, y], [x0 + largeur - 1, y, x0 + largeur, y]);
                for (const [x, y, dx, dy] of paires) {
                    expect(estFond(x, y) || estFond(dx, dy), `${animation.nom} (${x}, ${y})`).toBe(true);
                }
            }
        }
    });

    it('les directions bg, g et hg de la planche 2 sont, frame à frame, les retournements de bd, d et hd : elles ne se stockent pas (ADR-0008)', () => {
        const sa = lire('koopa-troopa.png');
        const rangee = { hd: 1, d: 2, bd: 3, bg: 5, g: 6, hg: 7 };
        for (const x0 of Object.values(COULEURS)) {
            for (const [s, miroir] of [['bd', 'bg'], ['d', 'g'], ['hd', 'hg']]) {
                for (let k = 0; k < 8; k++) {
                    const cellule = (r) => ({ x: x0 + k * 27, y: r * 40, largeur: 27, hauteur: 40 });
                    expect(sprite(sa, cellule(rangee[miroir])), `${x0} ${miroir} ${k + 1}`).toEqual(sprite(sa, cellule(rangee[s]), true));
                }
            }
        }
    });

    it('la rangée de la rentrée tient sa dernière frame : les six cellules qui suivent la redisent, et ne se prennent pas', () => {
        const sa = lire('koopa-corps.png');
        const cellule = (k) => ({ x: k * 41, y: 158, largeur: 41, hauteur: 42 });
        for (let k = 5; k < 11; k++) expect(sprite(sa, cellule(k)), `cellule ${k + 1}`).toEqual(sprite(sa, cellule(4)));
        expect(sprite(sa, cellule(3))).not.toEqual(sprite(sa, cellule(4)));
    });

    it('la marche, la rentrée et la carapace s’enchaînent sans saut : même cadre, le sol sur la même ligne, la rentrée finit sur la carapace', () => {
        const parNom = toutes();
        // le sol : la ligne la plus basse de chaque frame, la même partout
        for (const [nom, frames] of parNom) {
            for (const { nom: f, image: im } of frames) expect(bas(im), `${nom}/${f}`).toBeGreaterThanOrEqual(34);
            expect(Math.max(...frames.map(({ image: im }) => bas(im))), nom).toBe(36);
        }
        // le koopa debout qui commence la rentrée est où était le koopa qui marche en bd
        const debout = boite(frame('koopa_vert', 'bd_1.png'));
        const rentre = boite(frame('koopa_vert_rentre', 'bd_1.png'));
        expect(Math.abs(rentre.x - debout.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(rentre.x + rentre.largeur - (debout.x + debout.largeur))).toBeLessThanOrEqual(2);
        // la rentrée finit sur la carapace, au pixel près, à sa place
        expect(frame('koopa_vert_rentre', 'bd_5.png').pixels).toEqual(frame('koopa_vert_carapace', '12.png').pixels);
    });

    // La rentrée dans les huit directions (T-0050, D-0078) : créée par
    // outils/creations/koopa.js, que la recette nomme depuis que l'humain l'a
    // validée (D-0083, D-0084). `sansCreation` : la recette sans elle, la
    // rentrée de la planche 5 en bd seulement.
    const avecCreation = { ...recette, creation: 'koopa' };
    const sansCreation = { ...recette, creation: undefined };
    let cacheCree;
    const creees = () => (cacheCree ??= new Map(animationsDeLaRecette(avecCreation, lire).map(({ animation, frames }) => [animation.nom, frames])));
    const cree = (anim, nom) => creees().get(anim).find((f) => f.nom === nom).image;
    // la frame de la carapace qui tourne où finit la rentrée de chaque direction
    const CARAPACE = { h: 7, hd: 8, d: 10, bd: 12, b: 1 };

    it('la recette, avec la création du koopa, donne la rentrée en h, hd, d, bd, b, de 5 frames chacune, dans le cadre koopa, en vert, rouge et bleu, bd inchangée', () => {
        const parNom = creees();
        expect([...parNom.keys()].sort()).toEqual([...toutes().keys()].sort());
        for (const couleur of ['vert', 'rouge', 'bleu']) {
            const nom = `koopa_${couleur}_rentre`;
            const rentre = parNom.get(nom);
            expect(rentre.map((f) => f.nom), couleur).toEqual(nomsDesFrames(25, CINQ));
            for (const { nom: f, image: im } of rentre) {
                expect(`${im.largeur}×${im.hauteur}`, `${nom}/${f}`).toBe('30×37');
                expect(bas(im), `${nom}/${f}`).toBeGreaterThanOrEqual(34);
                expect(bas(im), `${nom}/${f}`).toBeLessThanOrEqual(36);
            }
            // bd : les cinq frames de la planche 5, telles que la recette les extrait
            for (const { nom: f, image: im } of toutes().get(nom)) expect(cree(nom, f).pixels, `${nom}/${f}`).toEqual(im.pixels);
        }
        // les autres animations ne changent pas
        for (const [nom, frames] of toutes()) {
            if (nom.endsWith('_rentre')) continue;
            frames.forEach(({ nom: f, image: im }, i) => expect(parNom.get(nom)[i].image.pixels, `${nom}/${f}`).toEqual(im.pixels));
        }
    });

    it('la création garde la rentrée en bd de la planche 5 et ne touche à rien d’autre : sans elle, la recette donne les mêmes animations, la rentrée en bd seulement', () => {
        const sans = new Map(animationsDeLaRecette(sansCreation, lire).map(({ animation, frames }) => [animation.nom, frames]));
        expect([...sans.keys()].sort()).toEqual([...toutes().keys()].sort());
        for (const [nom, frames] of sans) {
            const avec = toutes().get(nom);
            if (nom.endsWith('_rentre')) {
                expect(frames.map((f) => f.nom), nom).toEqual(nomsDesFrames(5, ['bd']));
                for (const { nom: f, image: im } of frames) expect(avec.find((g) => g.nom === f).image.pixels, `${nom}/${f}`).toEqual(im.pixels);
                expect(avec.length, nom).toBe(25);
                continue;
            }
            expect(avec.map((f) => f.nom), nom).toEqual(frames.map((f) => f.nom));
            frames.forEach(({ nom: f, image: im }, i) => expect(avec[i].image.pixels, `${nom}/${f}`).toEqual(im.pixels));
        }
        // la rentrée créée n'emploie que les couleurs de la marche, de la rentrée en bd et de la carapace
        const couleurs = (liste) => new Set(liste.flatMap(({ image: im }) => {
            const vues = [];
            for (let o = 0; o < im.pixels.length; o += 4) if (im.pixels[o + 3]) vues.push(Array.from(im.pixels.subarray(o, o + 4)).join(','));
            return vues;
        }));
        for (const couleur of ['vert', 'rouge', 'bleu']) {
            const sources = couleurs(['', '_rentre', '_carapace'].flatMap((suite) => sans.get(`koopa_${couleur}${suite}`)));
            for (const c of couleurs(toutes().get(`koopa_${couleur}_rentre`))) expect(sources.has(c), `${couleur} : ${c}`).toBe(true);
        }
    });

    it('chaque direction de la rentrée part de la marche de sa direction et finit sur la carapace qui regarde dans cette direction', () => {
        for (const couleur of ['vert', 'rouge', 'bleu']) {
            const rentre = `koopa_${couleur}_rentre`;
            for (const s of CINQ) {
                const fin = cree(rentre, `${s}_5.png`).pixels;
                expect(fin, `${couleur} ${s}`).toEqual(frame(`koopa_${couleur}_carapace`, `${CARAPACE[s]}.png`).pixels);
                if (s === 'bd') continue;
                // il s'accroupit : ses pieds restent ceux de la frame 1 de sa marche, le reste descend
                const debout = frame(`koopa_${couleur}`, `${s}_1.png`);
                for (const k of [1, 2]) {
                    const im = cree(rentre, `${s}_${k}.png`);
                    const lignes = (i, y0, y1) => i.pixels.subarray(y0 * i.largeur * 4, y1 * i.largeur * 4);
                    expect(lignes(im, 30, 37), `${couleur} ${s}_${k}`).toEqual(lignes(debout, 30, 37));
                    expect(boite(im).y, `${couleur} ${s}_${k}`).toBeGreaterThan(boite(debout).y);
                }
                // il plonge : les frames 3 et 4 sont la carapace de la fin, avec des pièces en plus
                for (const k of [3, 4]) expect(cree(rentre, `${s}_${k}.png`).pixels, `${couleur} ${s}_${k}`).not.toEqual(fin);
            }
            expect(new Set(Object.values(CARAPACE)).size).toBe(CINQ.length);
        }
    });

    it('quand il plonge (D-0080) : de face et de dos, ses yeux étirés sont au milieu ; de dos, ce sont ses chaussures qu’on voit rentrer, sans peau jaune', () => {
        const rgb = (im, x, y) => pixel(im, x, y).slice(0, 3).join(',');
        const PEAU = new Set(['255,238,0', '238,180,0', '213,115,0', '123,49,16']);
        for (const couleur of ['vert', 'rouge', 'bleu']) {
            const rentre = `koopa_${couleur}_rentre`;
            // les yeux : les pixels blancs que la frame ajoute à la carapace fermée
            const yeux = (s, k) => {
                const [im, fin] = [cree(rentre, `${s}_${k}.png`), cree(rentre, `${s}_5.png`)];
                const xs = [];
                for (let y = 0; y < im.hauteur; y++) {
                    for (let x = 0; x < im.largeur; x++) {
                        if (pixel(im, x, y)[3] && rgb(im, x, y) === '255,255,255' && rgb(im, x, y) !== rgb(fin, x, y)) xs.push(x);
                    }
                }
                return xs;
            };
            for (const k of [3, 4]) {
                for (const s of ['h', 'b']) {
                    // de dos, à la frame 4, la tête est déjà derrière la carapace : ses yeux ne dépassent plus
                    const xs = yeux(s, k);
                    if (s === 'h' && k === 4) {
                        expect(xs, `${couleur} h_4`).toEqual([]);
                        continue;
                    }
                    expect(xs.length, `${couleur} ${s}_${k}`).toBeGreaterThan(0);
                    expect(Math.abs(Math.min(...xs) + Math.max(...xs) - 29), `${couleur} ${s}_${k}`).toBeLessThanOrEqual(1);
                }
                // en bd, de trois quarts, ils sont à droite
                expect(Math.min(...yeux('bd', k)), `${couleur} bd_${k}`).toBeGreaterThan(15);
                // de dos, les chaussures de la marche montent dans la carapace (D-0082) :
                // de 2 pixels à la frame 3, de 4 à la frame 4 ; elles ne touchent plus le sol ;
                // en hd, elles se décalent de 2 pixels à gauche, vers le trou de la jambe (D-0084)
                for (const s of ['h', 'hd']) {
                    const [im, fin] = [cree(rentre, `${s}_${k}.png`), cree(rentre, `${s}_5.png`)];
                    const debout = frame(`koopa_${couleur}`, `${s}_1.png`);
                    const montee = { 3: 2, 4: 4 }[k];
                    const decale = { h: 0, hd: 2 }[s];
                    let vus = 0;
                    for (let y = 30; y < im.hauteur; y++) {
                        for (let x = 0; x < im.largeur; x++) {
                            if (!pixel(im, x, y)[3] || pixel(im, x, y).join() === pixel(fin, x, y).join()) continue;
                            expect(PEAU.has(rgb(im, x, y)), `${couleur} ${s}_${k} (${x}, ${y})`).toBe(false);
                            expect(pixel(im, x, y), `${couleur} ${s}_${k} (${x}, ${y})`).toEqual(pixel(debout, x + decale, y + montee));
                            vus++;
                        }
                    }
                    expect(vus, `${couleur} ${s}_${k}`).toBeGreaterThan(0);
                    for (let x = 0; x < im.largeur; x++) expect(pixel(im, x, 36), `${couleur} ${s}_${k} (${x}, 36)`).toEqual(pixel(fin, x, 36));
                }
            }
        }
    });

    it('la rentrée créée n’ajoute aucune couleur : la rouge et la bleue sont la verte recolorée par les palettes de la recette', () => {
        const parNom = creees();
        const couleurs = (frames) => {
            const vues = new Set();
            for (const { image: im } of frames) {
                for (let o = 0; o < im.pixels.length; o += 4) if (im.pixels[o + 3]) vues.add(Array.from(im.pixels.subarray(o, o + 4)).join(','));
            }
            return vues;
        };
        for (const couleur of ['vert', 'rouge', 'bleu']) {
            const sources = couleurs(['', '_rentre', '_carapace'].flatMap((suite) => toutes().get(`koopa_${couleur}${suite}`)));
            for (const c of couleurs(parNom.get(`koopa_${couleur}_rentre`))) expect(sources.has(c), `${couleur} : ${c}`).toBe(true);
        }
        for (const couleur of ['rouge', 'bleu']) {
            const [derivee] = deriverRecette(
                { palettes: recette.palettes, derivees: [{ nom: 'essai', depuis: 'koopa_vert_rentre', palette: couleur }] },
                [{ animation: { nom: 'koopa_vert_rentre' }, frames: parNom.get('koopa_vert_rentre') }],
            ).map(({ frames }) => frames);
            const cible = parNom.get(`koopa_${couleur}_rentre`);
            expect(derivee.map((f) => f.nom)).toEqual(cible.map((f) => f.nom));
            derivee.forEach(({ nom, image: im }, i) => expect(im.pixels, `${couleur} ${nom}`).toEqual(cible[i].image.pixels));
        }
    });

    it('la création du koopa refuse une recette sans la marche, la rentrée en bd ou la carapace d’une couleur', () => {
        const parNom = new Map(creees());
        expect(creerKoopa(parNom).map(({ nom }) => nom)).toEqual(['koopa_vert_rentre', 'koopa_rouge_rentre', 'koopa_bleu_rentre']);
        for (const manque of ['koopa_vert', 'koopa_rouge_rentre', 'koopa_bleu_carapace']) {
            const sans = new Map([...parNom].filter(([nom]) => nom !== manque));
            expect(() => creerKoopa(sans), manque).toThrow(manque);
        }
    });

    it('la recette du koopa redonne, à l’octet, les frames versées dans assets (D-0078)', () => {
        const ASSETS = join(PLANCHES, '..', '..', 'assets');
        const versees = readdirSync(ASSETS).filter((d) => d.startsWith('koopa_'));
        expect(versees.sort()).toEqual([...toutes().keys()].sort());
        for (const [nom, frames] of toutes()) {
            expect(readdirSync(join(ASSETS, nom)).sort(), nom).toEqual(frames.map((f) => f.nom).sort());
            for (const { nom: f, image: im } of frames) {
                expect(ecrirePng(im).equals(readFileSync(join(ASSETS, nom, f))), `${nom}/${f}`).toBe(true);
            }
        }
    });
});

describe('les blocs (planche 7, L-0030)', () => {
    const recette = JSON.parse(planche('blocks.json'));
    const sa = lirePng(planche('blocks.png'));
    const lire = (f) => lirePng(planche(f));
    let cache;
    const toutes = () => (cache ??= new Map(animationsDeLaRecette(recette, lire).map(({ animation, frames }) => [animation.nom, frames])));
    const ELEMENTS = {
        bloc_brique_gros: [64, 83],
        bloc_brique_gros_eclat: [16, 16],
        bloc_brique_gros_morceau: [24, 32],
        bloc_brique_petit: [34, 46],
        bloc_brique_petit_eclat: [14, 14],
        bloc_brique_petit_morceau: [24, 30],
        bloc_question: [22, 30],
        bloc_vide: [22, 30],
    };

    it('la recette donne les huit éléments, une frame chacun, à leur taille sur la planche', () => {
        const parNom = toutes();
        for (const [nom, taille] of Object.entries(ELEMENTS)) {
            const frames = parNom.get(nom);
            expect(frames.map((f) => f.nom), nom).toEqual(['1.png']);
            expect([frames[0].image.largeur, frames[0].image.hauteur], nom).toEqual(taille);
            expect(boite(frames[0].image), nom).toEqual({ x: 0, y: 0, largeur: taille[0], hauteur: taille[1] });
        }
    });

    it('aucune cellule de la recette ne coupe un sprite : un sprite peut toucher son bord, pas le passer', () => {
        const fond = couleurDeFond(sa);
        const estFond = (x, y) => x < 0 || y < 0 || x >= sa.largeur || y >= sa.hauteur || pixel(sa, x, y).every((v, i) => v === fond[i]);
        for (const animation of recette.animations) {
            for (const { x: x0, y: y0, largeur, hauteur } of animation.grilles.flatMap(cellules)) {
                const paires = [];
                for (let x = x0; x < x0 + largeur; x++) paires.push([x, y0, x, y0 - 1], [x, y0 + hauteur - 1, x, y0 + hauteur]);
                for (let y = y0; y < y0 + hauteur; y++) paires.push([x0, y, x0 - 1, y], [x0 + largeur - 1, y, x0 + largeur, y]);
                for (const [x, y, dx, dy] of paires) expect(estFond(x, y) || estFond(dx, dy), `${animation.nom} (${x}, ${y})`).toBe(true);
            }
        }
    });

    it('le bloc marron est la version vide du « ? » : ses boulons aux mêmes places, que les blocs marron des autres colonnes n’ont pas', () => {
        const question = toutes().get('bloc_question')[0].image;
        const vide = toutes().get('bloc_vide')[0].image;
        const BOULONS = [[2, 13], [18, 13], [2, 27], [18, 27]];
        for (const [x, y] of BOULONS) {
            expect(pixel(question, x, y), `? (${x}, ${y})`).toEqual([176, 96, 0, 255]);
            expect(pixel(vide, x, y), `vide (${x}, ${y})`).toEqual([72, 40, 0, 255]);
        }
        for (const x0 of [61, 86]) {
            const autre = detourer(decouper(sa, { x: x0, y: 65, largeur: 22, hauteur: 30 }), couleurDeFond(sa));
            for (const [x, y] of BOULONS) expect(pixel(autre, x, y), `x = ${x0} (${x}, ${y})`).not.toEqual([72, 40, 0, 255]);
        }
    });

    // Les pixels opaques d'une image, et leurs couleurs.
    const opaques = (im) => {
        const liste = [];
        for (let y = 0; y < im.hauteur; y++) for (let x = 0; x < im.largeur; x++) if (pixel(im, x, y)[3]) liste.push([x, y, pixel(im, x, y).join(',')]);
        return liste;
    };
    const couleurs = (...images) => new Set(images.flatMap((im) => opaques(im).map(([, , c]) => c)));
    // L'image `petite` est-elle posée telle quelle en (ox, oy) de `grande`, seule ?
    const seule = (grande, petite, ox, oy) => {
        const attendue = creerImage(grande.largeur, grande.hauteur);
        for (const [x, y] of opaques(petite)) attendue.pixels.set(pixel(petite, x, y), ((y + oy) * grande.largeur + x + ox) * 4);
        return Buffer.from(attendue.pixels).equals(Buffer.from(grande.pixels));
    };

    it('la grosse brique sans herbe garde ses lignes au-dessus de l’herbe, refait sa dernière rangée et ferme son bas par son bord du haut, retourné', () => {
        const avec = toutes().get('bloc_brique_gros')[0].image;
        const sans = toutes().get('bloc_brique_gros_sans_herbe')[0].image;
        const { garde, copie, bord } = SANS_HERBE;
        expect([sans.largeur, sans.hauteur]).toEqual([64, 81]);
        expect(sansHerbe(avec).pixels).toEqual(sans.pixels);
        expect(boite(sans)).toEqual({ x: 0, y: 0, largeur: 64, hauteur: 81 });
        const ligne = (im, y) => Array.from(im.pixels.subarray(y * im.largeur * 4, (y + 1) * im.largeur * 4));
        for (let y = 0; y < garde; y++) expect(ligne(sans, y), `ligne ${y}`).toEqual(ligne(avec, y));
        // la rangée refaite : celle de même appareil, deux rangées plus haut, hors de ses coins
        for (let k = 0; k < copie[1] - copie[0]; k++) {
            expect(ligne(sans, garde + k).slice(bord * 4, (64 - bord) * 4), `ligne ${garde + k}`).toEqual(ligne(avec, copie[0] + k).slice(bord * 4, (64 - bord) * 4));
        }
        expect(ligne(sans, 80)).toEqual(ligne(avec, 0));
        expect([pixel(sans, 0, 79), pixel(sans, 1, 79), pixel(sans, 63, 79)]).toEqual([pixel(avec, 0, 1), pixel(avec, 1, 1), pixel(avec, 63, 1)]);
        // plus un pixel d'herbe : aucun vert
        for (const [x, y] of opaques(sans)) {
            const [r, g] = pixel(sans, x, y);
            expect(g < r, `(${x}, ${y})`).toBe(true);
        }
    });

    it('la casse de chaque bloc part du bloc entier, au milieu du cadre, puis le fait trembler', () => {
        for (const casse of CASSES) {
            const frames = toutes().get(casse.nom).map((f) => f.image);
            const bloc = toutes().get(casse.bloc)[0].image;
            const b = boite(frames[0]);
            expect([b.largeur, b.hauteur], casse.nom).toEqual([bloc.largeur, bloc.hauteur]);
            expect(b.x + bloc.largeur / 2, casse.nom).toBe(frames[0].largeur / 2);
            expect(seule(frames[0], bloc, b.x, b.y), casse.nom).toBe(true);
            casse.tremble.forEach((dx, i) => expect(seule(frames[i + 1], bloc, b.x + dx, b.y), `${casse.nom} ${i + 2}`).toBe(true));
            for (const { image: im } of toutes().get(casse.nom)) expect([im.largeur, im.hauteur]).toEqual([frames[0].largeur, frames[0].hauteur]);
        }
    });

    it('après le tremblement, la casse ne pose que les pixels de ses débris, et de l’herbe du gros bloc ; elle finit sans brique', () => {
        for (const casse of CASSES) {
            const frames = toutes().get(casse.nom).map((f) => f.image);
            const bloc = toutes().get(casse.bloc)[0].image;
            const { x: ox, y: oy } = boite(frames[0]);
            // l'herbe : les pixels verts du bloc sous sa ligne, à la place du bloc
            const herbe = creerImage(bloc.largeur, bloc.hauteur);
            if (casse.herbe !== null) {
                for (const [x, y] of opaques(bloc)) {
                    const [r, g] = pixel(bloc, x, y);
                    if (y >= casse.herbe && g >= r) herbe.pixels.set(pixel(bloc, x, y), (y * bloc.largeur + x) * 4);
                }
            }
            const permises = couleurs(toutes().get(casse.eclat)[0].image, toutes().get(casse.morceau)[0].image, herbe);
            const apres = frames.slice(1 + casse.tremble.length);
            expect(apres.length, casse.nom).toBeGreaterThan(10);
            for (const [i, im] of apres.entries()) {
                for (const c of couleurs(im)) expect(permises.has(c), `${casse.nom} frame ${i + 2 + casse.tremble.length} : ${c}`).toBe(true);
            }
            const derniere = apres.at(-1);
            expect(seule(derniere, herbe, ox, oy), casse.nom).toBe(true);
            expect(opaques(derniere).length > 0, casse.nom).toBe(casse.herbe !== null);
        }
    });

    it('un débris part de sa place, monte, retombe sur son sol, rebondit une fois moins haut, se pose, puis s’efface', () => {
        for (const casse of CASSES) {
            for (const d of casse.debris) {
                const sprite = toutes().get(d.sorte === 'eclat' ? casse.eclat : casse.morceau)[0].image;
                const [l, h] = [sprite.largeur, sprite.hauteur];
                const poses = [];
                for (let t = 0; ; t++) {
                    const p = vol(d, l, h, t);
                    if (!p) break;
                    poses.push(p);
                }
                const nom = `${casse.nom} (${d.x}, ${d.y})`;
                expect(poses[0], nom).toEqual({ x: Math.round(d.x - l / 2), y: Math.round(d.y - h / 2) });
                const bas = poses.map((p) => p.y + h);
                // les hauts et les bas du vol : il monte, descend jusqu'au sol, remonte moins, redescend
                const sommets = [];
                for (let i = 1; i < bas.length - 1; i++) if (bas[i] < bas[i - 1] && bas[i] <= bas[i + 1]) sommets.push(bas[i]);
                expect(Math.min(...bas), nom).toBeLessThan(bas[0]);
                expect(Math.max(...bas), nom).toBe(d.sol);
                expect(bas.at(-1), nom).toBe(d.sol);
                // posé, il reste à sa place POSE images, sans clignoter, puis s'efface
                expect(poses.slice(-POSE).every((p) => p.x === poses.at(-1).x && p.y === poses.at(-1).y), nom).toBe(true);
                expect(sommets.length, nom).toBe(2);
                expect(sommets[1], nom).toBeGreaterThan(sommets[0]);
                expect(sommets[1], nom).toBeLessThan(d.sol);
                expect(Math.sign(poses.at(-1).x - poses[0].x), nom).toBe(Math.sign(d.vx));
            }
        }
        expect(() => vol({ x: 0, y: 50, sol: 40, vx: 0, vz: 1 }, 16, 16, 0)).toThrow('sous son sol');
        expect(G).toBeGreaterThan(0);
    });

    it('après le tremblement, chaque frame de la casse est exactement ses débris aux places que donne leur vol, rien d’autre, et la dernière est vide (D-0095)', () => {
        const miroirH = (im) => {
            const m = creerImage(im.largeur, im.hauteur);
            for (let y = 0; y < im.hauteur; y++) {
                for (let x = 0; x < im.largeur; x++) m.pixels.set(pixel(im, x, y), (y * im.largeur + im.largeur - 1 - x) * 4);
            }
            return m;
        };
        for (const casse of CASSES) {
            expect(casse.herbe, casse.nom).toBeNull();
            const frames = toutes().get(casse.nom).map((f) => f.image);
            const { x: ox, y: oy } = boite(frames[0]);
            const sprites = casse.debris.map((d) => {
                const im = toutes().get(d.sorte === 'eclat' ? casse.eclat : casse.morceau)[0].image;
                return d.miroir ? miroirH(im) : im;
            });
            // ceux de derrière d'abord, ceux de devant par-dessus
            const ordre = casse.debris.map((d, i) => i).sort((a, b) => casse.debris[a].sol - casse.debris[b].sol || a - b);
            const apres = frames.slice(1 + casse.tremble.length);
            apres.forEach((im, t) => {
                const attendue = creerImage(im.largeur, im.hauteur);
                for (const i of ordre) {
                    const p = vol(casse.debris[i], sprites[i].largeur, sprites[i].hauteur, t);
                    if (!p) continue;
                    for (const [x, y] of opaques(sprites[i])) attendue.pixels.set(pixel(sprites[i], x, y), ((y + p.y + oy) * im.largeur + x + p.x + ox) * 4);
                }
                expect(Buffer.from(im.pixels).equals(Buffer.from(attendue.pixels)), `${casse.nom} frame ${t + 2 + casse.tremble.length}`).toBe(true);
            });
            // la dernière frame : tous les débris effacés ; l'avant-dernière, au moins un encore là
            const t = apres.length - 1;
            for (const [i, d] of casse.debris.entries()) expect(vol(d, sprites[i].largeur, sprites[i].hauteur, t), casse.nom).toBeNull();
            expect(casse.debris.some((d, i) => vol(d, sprites[i].largeur, sprites[i].hauteur, t - 1)), casse.nom).toBe(true);
        }
    });

    it('les débris sont peu nombreux et en désordre : ni alignés, ni en miroir l’un de l’autre (D-0095, D-0097)', () => {
        for (const casse of CASSES) {
            const n = casse.debris.length;
            expect(n, casse.nom).toBeGreaterThanOrEqual(4);
            expect(n, casse.nom).toBeLessThanOrEqual(5);
            for (const champ of ['y', 'sol', 'vz']) expect(new Set(casse.debris.map((d) => d[champ])).size, `${casse.nom} ${champ}`).toBe(n);
            expect(new Set(casse.debris.map((d) => Math.abs(d.vx))).size, casse.nom).toBe(n);
            expect(casse.debris.some((d) => d.vx < 0) && casse.debris.some((d) => d.vx > 0), casse.nom).toBe(true);
        }
    });

    it('l’activation part du « ? » et finit sur le bloc marron, à sa place : entre les deux, il ne fait que monter puis redescendre', () => {
        const frames = toutes().get('bloc_question_active').map((f) => f.image);
        const question = toutes().get('bloc_question')[0].image;
        const marron = toutes().get('bloc_vide')[0].image;
        expect(frames.length).toBe(SAUT.length);
        const hauts = frames.map((im, i) => {
            const b = boite(im);
            expect([b.x, b.largeur, b.hauteur], `frame ${i + 1}`).toEqual([0, question.largeur, question.hauteur]);
            expect(seule(im, i < DEVIENT_VIDE ? question : marron, 0, b.y), `frame ${i + 1}`).toBe(true);
            return b.y;
        });
        const bas = frames[0].hauteur - question.hauteur;
        expect(hauts[0]).toBe(bas);
        expect(hauts.at(-1)).toBe(bas);
        const sommet = hauts.indexOf(Math.min(...hauts));
        for (let i = 1; i <= sommet; i++) expect(hauts[i]).toBeLessThanOrEqual(hauts[i - 1]);
        for (let i = sommet + 1; i < hauts.length; i++) expect(hauts[i]).toBeGreaterThanOrEqual(hauts[i - 1]);
        expect(DEVIENT_VIDE).toBe(sommet);
    });

    it('la création des blocs refuse une recette sans un bloc ou un débris', () => {
        const extraites = new Map(extraireRecette(recette, lire).map(({ animation, frames }) => [animation.nom, frames]));
        expect(creerBlocs(extraites).map(({ nom }) => nom)).toEqual(['bloc_brique_gros_sans_herbe', 'bloc_brique_gros_casse', 'bloc_brique_gros_sans_herbe_casse', 'bloc_brique_petit_casse', 'bloc_question_active']);
        for (const manque of ['bloc_brique_gros_eclat', 'bloc_brique_petit', 'bloc_vide']) {
            const sans = new Map([...extraites].filter(([nom]) => nom !== manque));
            expect(() => creerBlocs(sans), manque).toThrow(manque);
        }
    });

    it('la recette des blocs redonne, à l’octet, les frames versées dans assets (D-0099)', () => {
        const ASSETS = join(PLANCHES, '..', '..', 'assets');
        const versees = readdirSync(ASSETS).filter((d) => d.startsWith('bloc_'));
        expect(versees.sort()).toEqual([...toutes().keys()].sort());
        for (const [nom, frames] of toutes()) {
            expect(readdirSync(join(ASSETS, nom)).sort(), nom).toEqual(frames.map((f) => f.nom).sort());
            for (const { nom: f, image: im } of frames) {
                expect(ecrirePng(im).equals(readFileSync(join(ASSETS, nom, f))), `${nom}/${f}`).toBe(true);
            }
        }
    });
});

describe('Dark Bowser (planche 9, L-0031)', () => {
    // La recette refait l'extraction d'où vient l'ancien `player_fantome`
    // (T-0061) : les huit premières rangées, quatre frames chacune, sur la
    // grille de la planche elle-même, 82 × 78, chaque sprite posé par le bout
    // de sa traîne sur le bas de sa cellule.
    const recette = JSON.parse(planche('dark-bowser.json'));
    const sa = lirePng(planche('dark-bowser.png'));

    it('la recette de la planche 9 donne Dark Bowser qui flotte, en huit directions de quatre frames, toutes de 78 × 76', () => {
        const frames = extraireAnimation(sa, recette.animations[0]);
        expect(recette.animations.map((a) => a.nom)).toEqual(['player_fantome']);
        expect(frames.map((f) => f.nom)).toEqual(nomsDesFrames(32, ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg']));
        expect(new Set(frames.map((f) => `${f.image.largeur}×${f.image.hauteur}`))).toEqual(new Set(['78×76']));
    });

    it('les cellules de la planche 9 ne coupent aucun sprite, et chaque pixel des huit rangées tombe dans une seule', () => {
        const fond = couleurDeFond(sa);
        const plein = (x, y) => pixel(sa, x, y).some((v, i) => v !== fond[i]);
        const [grille] = recette.animations[0].grilles;
        const liste = cellules(grille);
        const couverture = new Uint8Array(sa.largeur * sa.hauteur);
        for (const c of liste) {
            for (let x = c.x; x < c.x + c.largeur; x++) {
                for (const y of [c.y, c.y + c.hauteur - 1]) expect(plein(x, y), `(${x}, ${y})`).toBe(false);
                for (let y = c.y; y < c.y + c.hauteur; y++) couverture[y * sa.largeur + x] += 1;
            }
            for (const x of [c.x, c.x + c.largeur - 1]) {
                for (let y = c.y; y < c.y + c.hauteur; y++) expect(plein(x, y), `(${x}, ${y})`).toBe(false);
            }
        }
        // Les huit rangées occupent la planche de y 0 à 623, sur 330 pixels de large.
        let hors = 0;
        let deux = 0;
        for (let y = 0; y < 624; y++) {
            for (let x = 0; x < 330; x++) {
                if (!plein(x, y)) continue;
                const n = couverture[y * sa.largeur + x];
                if (n === 0) hors += 1;
                if (n > 1) deux += 1;
            }
        }
        expect([hors, deux]).toEqual([0, 0]);
    });

    it('la recette de la planche 9 redonne, à l’octet, le player_fantome versé dans assets (D-0101)', () => {
        const ASSETS = join(PLANCHES, '..', '..', 'assets');
        for (const animation of recette.animations) {
            const frames = extraireAnimation(sa, animation);
            expect(readdirSync(join(ASSETS, animation.nom)).sort()).toEqual(frames.map((f) => f.nom).sort());
            for (const { nom, image: im } of frames) {
                expect(ecrirePng(im).equals(readFileSync(join(ASSETS, animation.nom, nom))), `${animation.nom}/${nom}`).toBe(true);
            }
        }
    });

    it('les rangées 9 à 16 de la planche 9 redisent les rangées 1 à 8, pixel pour pixel : la recette ne les prend pas', () => {
        const haut = decouper(sa, { x: 0, y: 0, largeur: 330, hauteur: 624 });
        const bas = decouper(sa, { x: 0, y: 624, largeur: 330, hauteur: 624 });
        expect(Buffer.from(bas.pixels).equals(Buffer.from(haut.pixels))).toBe(true);
    });

    // La recette d'aperçu (T-0064) : une animation par rangée de chaque groupe, hors de assets/,
    // pour montrer toute la planche en mouvement avant que l'humain choisisse quoi extraire.
    const APERCU = join(PLANCHES, '..', 'apercus', 'dark-bowser', 'possibilites.json');
    const apercu = JSON.parse(readFileSync(APERCU, 'utf8'));

    it('la recette d’aperçu de la planche 9 donne ses 60 rangées, 519 frames : toute la planche, hors du doublon', () => {
        const animations = extraireRecette(apercu, () => sa);
        expect(animations).toHaveLength(60);
        expect(animations.reduce((n, a) => n + a.frames.length, 0)).toBe(519);
        expect(animations[0].frames.map((f) => f.nom)).toEqual(nomsDesFrames(32, ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg']));
    });

    it('les rangées en miroir de la tête qui se lève sont découpées au pas de la planche : chaque frame est au miroir de l’autre, à sa place dans la case (D-0161)', () => {
        // au pas de 103 px au lieu de 102, celles de gauche dérivaient d'un pixel par image, et 08 sautait de 5 px en recommençant
        const frames = (nom) => extraireRecette({ ...apercu, animations: apercu.animations.filter((a) => a.nom === nom) }, () => sa)[0].frames.map((f) => f.image);
        const miroirs = frames('g16a');
        frames('g15a').forEach(({ largeur, hauteur, pixels }, k) => {
            const autre = miroirs[k];
            expect([largeur, hauteur], `image ${k + 1}`).toEqual([autre.largeur, autre.hauteur]);
            let ecarts = 0;
            for (let i = 0; i < largeur * hauteur; i++) {
                const j = (Math.floor(i / largeur) + 1) * largeur - 1 - (i % largeur);
                if (pixels[4 * i + 3] !== autre.pixels[4 * j + 3] || (pixels[4 * i + 3] && [0, 1, 2].some((c) => pixels[4 * i + c] !== autre.pixels[4 * j + c]))) ecarts += 1;
            }
            expect(ecarts, `image ${k + 1}`).toBe(0);
        });
        // et le pas est le même dans les six rangées du geste : deux dérives opposées se répondraient aussi en miroir
        const pas = apercu.animations.filter((a) => /^g1[56][abc]$/.test(a.nom)).map((a) => a.grilles[0].largeur);
        expect(pas).toEqual(Array(6).fill(102));
    });

    it('les cellules de l’aperçu ne coupent aucun sprite, et chaque pixel de la planche tombe dans une seule, hors du doublon', () => {
        const p = sa.pixels;
        const fond = couleurDeFond(sa);
        const plein = (x, y) => {
            const o = (y * sa.largeur + x) * 4;
            return p[o] !== fond[0] || p[o + 1] !== fond[1] || p[o + 2] !== fond[2] || p[o + 3] !== fond[3];
        };
        const couverture = new Uint8Array(sa.largeur * sa.hauteur);
        const touche = [];
        for (const animation of apercu.animations) {
            // Les sept frames du groupe 9 se touchent sur la planche, au pas exact de leurs cellules.
            const jointive = animation.nom === 'g09';
            for (const grille of animation.grilles) {
                for (const c of cellules(grille)) {
                    for (let x = c.x; x < c.x + c.largeur; x++) {
                        if (plein(x, c.y) || plein(x, c.y + c.hauteur - 1)) touche.push(`${animation.nom} (${c.x}, ${c.y}) en haut ou en bas`);
                        for (let y = c.y; y < c.y + c.hauteur; y++) couverture[y * sa.largeur + x] += 1;
                    }
                    if (jointive) continue;
                    for (const x of [c.x, c.x + c.largeur - 1]) {
                        for (let y = c.y; y < c.y + c.hauteur; y++) {
                            if (plein(x, y)) touche.push(`${animation.nom} (${c.x}, ${c.y}) sur un côté`);
                        }
                    }
                }
            }
        }
        expect([...new Set(touche)]).toEqual([]);
        // Le doublon du groupe 2 : y 624 à 1247, sur 330 pixels de large.
        const doublon = (x, y) => x < 330 && y >= 624 && y < 1248;
        let hors = 0;
        let deux = 0;
        for (let y = 0; y < sa.hauteur; y++) {
            for (let x = 0; x < sa.largeur; x++) {
                if (doublon(x, y) || !plein(x, y)) continue;
                const n = couverture[y * sa.largeur + x];
                if (n === 0) hors += 1;
                if (n > 1) deux += 1;
            }
        }
        expect([hors, deux]).toEqual([0, 0]);
    });
});

// Où sont les Bowser d'une image sans flammes, de haut en bas puis de gauche à droite : les grandes taches d'une autre couleur que le fond.
function corpsDebout(pixels, largeur) {
    const compte = new Map();
    for (const p of pixels) compte.set(p, (compte.get(p) ?? 0) + 1);
    const fond = [...compte].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
    const vus = new Uint8Array(pixels.length);
    const corps = [];
    for (let depart = 0; depart < pixels.length; depart++) {
        if (vus[depart] || pixels[depart] === fond) continue;
        const tache = { n: 0, x0: Infinity, y0: Infinity, x1: 0, y1: 0 };
        const pile = [depart];
        vus[depart] = 1;
        while (pile.length) {
            const k = pile.pop();
            const [x, y] = [k % largeur, Math.floor(k / largeur)];
            tache.n += 1;
            Object.assign(tache, { x0: Math.min(tache.x0, x), y0: Math.min(tache.y0, y), x1: Math.max(tache.x1, x), y1: Math.max(tache.y1, y) });
            for (const v of [x > 0 && k - 1, x + 1 < largeur && k + 1, k - largeur, k + largeur]) {
                if (v !== false && v >= 0 && v < pixels.length && !vus[v] && pixels[v] !== fond) {
                    vus[v] = 1;
                    pile.push(v);
                }
            }
        }
        // ni une lettre, ni le tour de la page, qui touche le bord
        if (tache.n > 800 && tache.x0 > 0) corps.push(tache);
    }
    const rangee = (t) => Math.round((t.y0 + t.y1) / 80);
    return corps.sort((a, b) => rangee(a) - rangee(b) || a.x0 - b.x0);
}

// L'image d'un GIF à chaque pose, 80 ms. Pillow réunit les images pareilles qui se suivent : une pose se lit à son heure, pas à son rang. À 30 ms de chaque
// tranche de 80 : au rythme de Bowser, selon la direction, une pose y change à 0, 40 ou 60 ms (18), et l'image du GIF suit de 20 ms au plus.
function posesDuGif({ images }) {
    const poses = [];
    let fin = 0;
    for (const { pixels, duree } of images) {
        fin += duree;
        while (poses.length * 80 + 30 < fin) poses.push(pixels);
    }
    return poses;
}

// Combien de poses de suite reviennent à l'identique quatre poses plus tard, sur la moitié du corps que les flammes ne touchent pas : tant qu'il
// tient la gueule grande ouverte. Les quatre dernières n'en ont pas de suivante : il la tient quatre poses de plus.
function tenue(poses, largeur, { x0, y0, x1, y1 }, direction) {
    const [mx, my] = [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2)];
    const [gauche, droite] = [direction.endsWith('g') ? mx : x0, direction.endsWith('d') ? mx : x1];
    const [haut, bas] = [direction === 'h' ? my : y0, direction === 'b' ? my : y1];
    const vues = poses.map((pixels) => {
        const lignes = [];
        for (let y = haut; y <= bas; y++) lignes.push(pixels.subarray(y * largeur + gauche, y * largeur + droite + 1).join());
        return lignes.join();
    });
    let [tenu, plusLong] = [0, 0];
    for (let n = 0; n + 4 < vues.length; n++) {
        tenu = vues[n] === vues[n + 4] && vues[n] !== vues[n + 1] ? tenu + 1 : 0;
        plusLong = Math.max(plusLong, tenu);
    }
    return plusLong;
}

describe('les flammes de Dark Bowser (planche de combat, L-0035)', () => {
    const DOSSIER = join(PLANCHES, '..', 'apercus', 'dark-bowser-combat');
    const recette = JSON.parse(readFileSync(join(DOSSIER, 'possibilites.json'), 'utf8'));
    const animations = extraireRecette(recette, () => lirePng(planche('dark-bowser-combat.png')));

    it('la recette découpe la boule de feu, le rocher en feu, les flammes couchées, le rocher et la lumière, chacun entier et seul dans ses cases', () => {
        expect(animations.map((a) => [a.animation.nom, a.frames.length])).toEqual([['boule', 4], ['rocher_en_feu', 6], ['feu_couche', 6], ['rocher', 12], ['lumiere', 12]]);
        // la taille de chaque effet, mesurée sur la planche hors de la recette : une case mal posée en couperait un bout, ou prendrait du voisin
        const tailles = Object.fromEntries(animations.map((a) => [a.animation.nom, a.frames.map(({ image }) => {
            const { largeur, hauteur } = boite(image);
            return [largeur, hauteur];
        })]));
        expect(tailles.boule).toEqual([[48, 51], [48, 51], [48, 51], [56, 56]]);
        expect(tailles.rocher_en_feu).toEqual([[36, 56], [34, 56], [32, 56], [31, 56], [34, 56], [36, 56]]);
        expect(tailles.feu_couche).toEqual([[56, 34], [56, 34], [56, 35], [56, 36], [56, 37], [56, 37]]);
        expect(tailles.rocher).toEqual([[90, 90], [28, 29], [14, 14], [10, 11], [6, 6], [6, 6], [6, 6], [5, 5], [5, 5], [4, 4], [4, 4], [3, 3]]);
        expect(tailles.lumiere).toEqual([...Array(8).fill([61, 61]), [30, 30], [30, 30], [14, 14], [14, 14]]);
    });

    it('la page montre tous les aperçus du dossier, et aucun qui n’y soit pas (C-0025)', () => {
        const gifs = readdirSync(DOSSIER).filter((f) => f.endsWith('.gif')).sort();
        const montres = [...readFileSync(join(DOSSIER, 'explications.md'), 'utf8').matchAll(/\]\(([^)]+\.gif)\)/g)].map((m) => m[1]);
        expect(gifs).toHaveLength(6);
        expect(montres).toEqual(gifs);
        // validés, ils sont sortis de la page, qui renvoie à eux (C-0022, D-0188)
        const page = readFileSync(join(DOSSIER, 'README.md'), 'utf8');
        expect(page).not.toMatch(/\.gif/);
        expect(page).toContain('](explications.md)');
    });

    it('la page des flammes montre toutes ses variantes, puis tous les aperçus du vrai jeu (C-0025)', () => {
        const FLAMMES = join(DOSSIER, '..', 'flammes');
        const gifs = (dossier) => readdirSync(dossier).filter((f) => f.endsWith('.gif')).sort();
        const montres = [...readFileSync(join(FLAMMES, 'explications.md'), 'utf8').matchAll(/\]\(([^)]+\.gif)\)/g)].map((m) => m[1]);
        expect(gifs(FLAMMES)).not.toEqual([]);
        expect(montres).toEqual([...gifs(FLAMMES), ...gifs(DOSSIER).map((f) => `../dark-bowser-combat/${f}`)]);
        // validés, ils sont sortis de la page, qui renvoie à eux (C-0022, D-0188)
        const page = readFileSync(join(FLAMMES, 'README.md'), 'utf8');
        expect(page).not.toMatch(/\.gif/);
        expect(page).toContain('](explications.md)');
    });

    // « il ouvre puis ferme puis ouvre la bouche au lieu de la garder ouverte tout le long du crachat de feu » (D-0175) : une image où elle s'ouvre
    // encore revenait à chaque tour de la boucle. Ici, chaque Bowser est regardé une fois par pose, 80 ms, sur la moitié de son corps que ses
    // flammes ne touchent pas : tant qu'il souffle, les mêmes poses reviennent toutes les quatre, sans qu'une autre s'y mêle.
    const ROSE = ['hg', 'h', 'hd', 'g', 'd', 'bg', 'b', 'bd'];
    it.each([
        ['dark-bowser-combat/02-bowser-crache-du-feu', ROSE],
        ['dark-bowser-combat/03-dark-bowser-crache-du-feu', ROSE],
        ['flammes/07-bowser-de-pres', ['d']],
        ['flammes/08-dark-bowser-de-pres', ['d']],
        ['flammes/09-bowser-huit-directions', ROSE],
        ['flammes/10-dark-bowser-huit-directions', ROSE],
        ['flammes/11-dark-bowser-aspire-puis-crache', ['g']],
        ['flammes/12-le-duel', ['b', 'h']],
        ['flammes/14-extrait-dark-bowser', ROSE],
        ['flammes/16-dark-bowser-sur-ses-jambes-de-pres', ['d']],
        ['flammes/17-dark-bowser-sur-ses-jambes-huit-directions', ROSE],
    ])('%s : la gueule reste grande ouverte tout le long du souffle', (nom, directions) => {
        const gif = lireGif(readFileSync(join(DOSSIER, '..', `${nom}.gif`)));
        const poses = posesDuGif(gif);
        const bowsers = corpsDebout(poses[0], gif.largeur);
        expect(bowsers).toHaveLength(directions.length);
        directions.forEach((direction, rang) => {
            const plusLong = tenue(poses, gif.largeur, bowsers[rang], direction);
            // 24 poses, 1,9 s ; de profil, la crête de Dark Bowser n'a son rythme qu'à la troisième
            expect(plusLong + 4, `vers ${direction}`).toBeGreaterThanOrEqual(22);
        });
    }, 30_000);

    // Le test d'avant regarde le corps ; celui-ci, le feu (T-0087) : à chaque pose où il en sort, du feu neuf juste devant la gueule, elle est
    // grande ouverte, et elle le reste aussi longtemps. gueules : où elles sont, en px de la planche, depuis le coin de chaque corps à la première image.
    it.each([
        ['07-bowser-de-pres', [[67, 43]], 'd', [16, 40]],
        ['08-dark-bowser-de-pres', [[67, 49]], 'd', [16, 40]],
        ['11-dark-bowser-aspire-puis-crache', [[-3, 43]], 'g', [66, 98]],
        ['16-dark-bowser-sur-ses-jambes-de-pres', [[67, 51]], 'd', [16, 40]],
    ])('%s : le feu ne sort que de la gueule grande ouverte, du début à la fin', (nom, gueules, direction, [ouvre, ferme]) => {
        const gif = lireGif(readFileSync(join(DOSSIER, '..', 'flammes', `${nom}.gif`)));
        const poses = posesDuGif(gif);
        const fond = poses[0][Math.floor(gif.hauteur / 4) * gif.largeur + 20];
        const sens = direction === 'd' ? 1 : -1;
        corpsDebout(poses[0], gif.largeur).forEach((corps, rang) => {
            const { x0, y0 } = corps;
            // à deux poses près, comme plus haut : la crête de Dark Bowser n'a son rythme qu'à la troisième
            expect(tenue(poses, gif.largeur, corps, direction) + 4, `${rang}`).toBeGreaterThanOrEqual(ferme - ouvre - 2);
            const [gx, gy] = [x0 + 2 * gueules[rang][0], y0 + 2 * gueules[rang][1]];
            const feu = poses.flatMap((pixels, n) => {
                let pleins = 0;
                for (let y = gy - 8; y <= gy + 8; y++) for (let k = 8; k < 28; k++) pleins += pixels[y * gif.largeur + gx + sens * k] !== fond;
                return pleins > 20 ? [n] : [];
            });
            // une boule crachée à la dernière image de la pose se voit encore à la suivante
            expect([feu[0], feu.at(-1) - ferme <= 0, feu.at(-1) >= ferme - 1, feu.length >= ferme - ouvre], `${rang} : ${feu}`).toEqual([ouvre, true, true, true]);
        });
    });

    // « l'entre deux (aussi bien pour bowser que dark bowser) » (D-0180) : le lance-flammes, « fumée remplacée par du bleu nuit », ou par de la braise. On regarde
    // loin devant la gueule, à 90 px d'elle au moins, où rien n'est plus de Bowser.
    it.each([
        // la fumée est grise chez l'un, d'un gris violet chez l'autre, un peu plus rouge que verte, quand le bleu nuit est plus vert que rouge
        ['07-bowser-de-pres', 'de la braise', ([r, v, b]) => r > 130 && r < 235 && v < 50 && b < 30, ([r, v, b]) => r < 130 && r - b < 40],
        ['08-dark-bowser-de-pres', 'du bleu nuit', ([r, v, b]) => b > 60 && b < 130 && r < 0.45 * b && v < 0.6 * b, ([r, v, b]) => b < 110 && r - v >= 6 && b < 1.55 * r],
    ])('%s : la flamme finit avec %s, et sans la fumée du lance-flammes (D-0180, D-0182)', (nom, _, bout, fumee) => {
        const gif = lireGif(readFileSync(join(DOSSIER, '..', 'flammes', `${nom}.gif`)));
        const bowsers = corpsDebout(gif.images[0].pixels, gif.largeur);
        const vus = bowsers.map(({ x0, y1 }) => {
            const compte = [0, 0];
            for (const { pixels } of gif.images) {
                for (let y = y1 - 110; y < y1; y++) {
                    for (let x = x0 + 2 * (67 + 90); x < gif.largeur - 20; x++) {
                        const p = pixels[y * gif.largeur + x];
                        const couleur = [p >> 16, (p >> 8) & 255, p & 255];
                        compte[0] += bout(couleur);
                        compte[1] += fumee(couleur);
                    }
                }
            }
            return compte;
        });
        expect(vus).toHaveLength(1);
        // à la palette du GIF près ; le lance-flammes, à la même place, avait plus de 20 000 pixels de fumée
        const [[teinte, reste]] = vus;
        expect([teinte > 1000, reste < 1000], `${vus}`).toEqual([true, true]);
    });

    // Quand chaque Bowser des aperçus extraits crache, par direction : [direction, Bowser, Dark Bowser], chacun [début, fin] en ms
    const souffles = () => {
        // la première et la dernière image où il y a du feu juste devant un Bowser, à 12 px de lui au moins, 40 au plus ; k : l'agrandissement
        const souffle = ({ images, largeur }, { x0, y0, x1, y1 }, direction, k) => {
            const [h, b, g, d] = ['h', 'b', 'g', 'd'].map((c) => direction.includes(c));
            const [gauche, droite] = d ? [x1 + 12 * k, x1 + 40 * k] : g ? [x0 - 40 * k, x0 - 12 * k] : [x0, x1];
            const [haut, bas] = h ? [y0 - 40 * k, y0 - (d || g ? 0 : 12 * k)] : b ? [y1 + (d || g ? 0 : 12 * k), y1 + 40 * k] : [y0, y1];
            const avec = [];
            let t = 0;
            for (const { pixels, duree } of images) {
                let pleins = 0;
                for (let y = haut; y < bas; y++) for (let x = gauche; x < droite; x++) pleins += pixels[y * largeur + x] !== images[0].pixels[y * largeur + x];
                if (pleins > 20 * k * k) avec.push(t);
                t += duree;
            }
            return [avec[0], avec.at(-1)];
        };
        const lus = Object.fromEntries(['13-extrait-bowser', '14-extrait-dark-bowser'].map((nom) => {
            const gif = lireGif(readFileSync(join(DOSSIER, '..', 'flammes', `${nom}.gif`)));
            // en rose des vents, trois rangées et trois colonnes
            const corps = corpsDebout(gif.images[0].pixels, gif.largeur).map((c) => ({ ...c, x: c.x0 + c.x1, y: c.y0 + c.y1 }));
            const rang = (cle) => (c) => Math.round((2 * (c[cle] - Math.min(...corps.map((q) => q[cle])))) / Math.max(1, ...corps.map((q) => q[cle] - Math.min(...corps.map((r) => r[cle])))));
            return [nom.slice(0, 2), { gif, corps: corps.sort((a, b) => rang('y')(a) - rang('y')(b) || a.x - b.x) }];
        }));
        return ROSE.map((d, n) => [d, ...['13', '14'].map((nom) => souffle(lus[nom].gif, lus[nom].corps[n], d, 1))]);
    };

    // « Sur la 17 dark bowser commence a cracher avant » (D-0180) : il ouvrait la gueule à 1 280 ms, et Bowser de 1 240 à 1 420 ms, selon la direction
    it('extraits, les deux Bowser commencent et finissent de cracher aux mêmes images, dans chaque direction (D-0180)', () => {
        const paires = souffles();
        for (const [d, bowser, dark] of paires) {
            expect(bowser[1] - bowser[0], d).toBeGreaterThan(1500);
            // à une image du GIF près, 30 ms, au début ; deux à la fin, que le hasard des boules change
            expect([Math.abs(dark[0] - bowser[0]) <= 30, Math.abs(dark[1] - bowser[1]) <= 60], `${d} : ${bowser} et ${dark} ms`).toEqual([true, true]);
        }
    });

    // « le crachat flamme "bas" part avant les autres » (D-0186) : la gueule s'y ouvrait 100 à 180 ms avant les autres directions
    it('extraits, chaque Bowser commence à cracher au même instant dans les huit directions (D-0186)', () => {
        const paires = souffles();
        for (const qui of [1, 2]) {
            const debuts = paires.map((paire) => paire[qui][0]);
            // à deux images du GIF près, 60 ms : le feu a plus ou moins de chemin à faire pour sortir du corps
            expect(Math.max(...debuts) - Math.min(...debuts), `${debuts} ms`).toBeLessThanOrEqual(60);
        }
    });

    // « le fait qu'au bout ça passe rose/violet pétant, pas tres fou comme effet […] mais on garde l'idee du changement de couleur » (D-0176)
    // la flamme gardée (D-0182) a les teintes du mélange 5, et le lance-flammes pour le reste
    it('le mélange 5 de Dark Bowser change de couleur, du violet au bleu nuit, sans rose ni pourpre', () => {
        const gif = lireGif(readFileSync(join(DOSSIER, '..', 'flammes', '10-dark-bowser-huit-directions.gif')));
        const couleurs = new Set(gif.images.flatMap(({ pixels }) => [...new Set(pixels)]));
        const teintes = [...couleurs].map((c) => [c >> 16, (c >> 8) & 255, c & 255]);
        expect(teintes.filter(([r, v, b]) => r > 0.75 * b && r - v > 60 && b - v > 60)).toEqual([]);
        expect(teintes.some(([r, v, b]) => b > 200 && r > 100 && r < 0.7 * b && v < 0.5 * b), 'du violet').toBe(true);
        expect(teintes.some(([r, v, b]) => b > 60 && b < 130 && r < 0.4 * b && v < 0.5 * b), 'du bleu nuit').toBe(true);
    });
});

describe('les gestes de combat de Dark Bowser (planche 12, L-0037)', () => {
    const DOSSIER = join(PLANCHES, '..', 'apercus', 'dark-bowser-gestes');
    const recette = JSON.parse(readFileSync(join(DOSSIER, 'possibilites.json'), 'utf8'));
    const sa = lirePng(planche('dark-bowser-combat.png'));

    it('la recette d’aperçu donne les 49 rangées de poses de la planche, 401 images', () => {
        const animations = extraireRecette(recette, () => sa);
        expect(animations.map((a) => a.animation.nom)).toEqual(Array.from({ length: 49 }, (_, k) => `p${String(k + 1).padStart(2, '0')}`));
        expect(animations.reduce((n, a) => n + a.frames.length, 0)).toBe(401);
    });

    it('ses cases ne coupent aucun sprite, et chaque pixel des poses tombe dans une seule', () => {
        const p = sa.pixels;
        const fond = couleurDeFond(sa);
        // lu sans créer de tableau : quinze millions de pixels
        const plein = (x, y) => {
            const o = (y * sa.largeur + x) * 4;
            return p[o] !== fond[0] || p[o + 1] !== fond[1] || p[o + 2] !== fond[2] || p[o + 3] !== fond[3];
        };
        const couverture = new Uint8Array(sa.largeur * sa.hauteur);
        const touche = new Set();
        for (const { nom, grilles } of recette.animations) {
            for (const c of grilles.flatMap(cellules)) {
                for (let x = c.x; x < c.x + c.largeur; x++) {
                    if (plein(x, c.y) || plein(x, c.y + c.hauteur - 1)) touche.add(`${nom} (${c.x}, ${c.y})`);
                    for (let y = c.y; y < c.y + c.hauteur; y++) couverture[y * sa.largeur + x] += 1;
                }
                for (let y = c.y; y < c.y + c.hauteur; y++) if (plein(c.x, y) || plein(c.x + c.largeur - 1, y)) touche.add(`${nom} (${c.x}, ${c.y})`);
            }
        }
        expect([...touche]).toEqual([]);
        // les effets, en bas à droite, sont sur la page des flammes
        let hors = 0;
        let deux = 0;
        for (let y = 0; y < sa.hauteur; y++) {
            for (let x = 0; x < sa.largeur; x++) {
                if ((x >= 1400 && y >= 2700) || !plein(x, y)) continue;
                const n = couverture[y * sa.largeur + x];
                if (n === 0) hors += 1;
                if (n > 1) deux += 1;
            }
        }
        expect([hors, deux]).toEqual([0, 0]);
    });

    it('la page montre tous ses aperçus, une fois, dans l’ordre, puis les effets ; aucun plus large que sa colonne (C-0025, D-0114)', () => {
        const gifs = readdirSync(DOSSIER).filter((f) => f.endsWith('.gif')).sort();
        const montres = [...readFileSync(join(DOSSIER, 'README.md'), 'utf8').matchAll(/\]\(([^)]+\.gif)\)/g)].map((m) => m[1]);
        expect(gifs).not.toEqual([]);
        expect(montres).toEqual([...gifs, '../dark-bowser-combat/06-les-autres-effets.gif']);
        expect(gifs.filter((f) => readFileSync(join(DOSSIER, f)).readUInt16LE(6) > 720)).toEqual([]);
    });
});

describe('Mario (planche 10, L-0037)', () => {
    const DOSSIER = join(PLANCHES, '..', 'apercus', 'mario');
    const recette = JSON.parse(readFileSync(join(DOSSIER, 'possibilites.json'), 'utf8'));
    const sa = lirePng(planche('mario-overworld.png'));
    // les deux fonds de la planche, le vert et le mauve des images à jouer en boucle, et ses lignes de séparation, jaunes
    const de = (r, v, b) => (r << 16) | (v << 8) | b;
    const [VERT, MAUVE, JAUNE] = [de(0, 174, 0), de(179, 125, 206), de(222, 214, 0)];
    const couleur = (x, y) => { const o = (y * sa.largeur + x) * 4; return de(sa.pixels[o], sa.pixels[o + 1], sa.pixels[o + 2]); };

    it('la recette d’aperçu donne ses 96 séries, 1 463 images, aucune vide', () => {
        const animations = extraireRecette(recette, () => sa);
        expect(animations).toHaveLength(96);
        expect(animations.reduce((n, a) => n + a.frames.length, 0)).toBe(1463);
        expect(animations.find((a) => a.animation.nom === 'marche').frames.map((f) => f.nom)).toEqual(nomsDesFrames(64, ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg']));
    });

    it('chaque case n’a que son fond et Mario : aucune ligne de séparation, aucun autre fond', () => {
        const fautes = [];
        for (const { nom, fond, grilles } of recette.animations) {
            const autre = fond ? VERT : MAUVE;
            for (const c of grilles.flatMap(cellules)) {
                // une ligne de séparation traverse toute la case ; le jaune des boutons de Mario, non
                const ligne = (n, de1) => Array.from({ length: n }, (_, i) => de1(i)).every((v) => v === JAUNE);
                for (let y = c.y; y < c.y + c.hauteur; y++) {
                    if (ligne(c.largeur, (i) => couleur(c.x + i, y))) fautes.push(`${nom} (${c.x}, ${y}) : une ligne`);
                    for (let x = c.x; x < c.x + c.largeur; x++) if (couleur(x, y) === autre) fautes.push(`${nom} (${x}, ${y}) : l’autre fond`);
                }
                for (let x = c.x; x < c.x + c.largeur; x++) if (ligne(c.hauteur, (i) => couleur(x, c.y + i))) fautes.push(`${nom} (${x}, ${c.y}) : une ligne`);
            }
        }
        expect(fautes).toEqual([]);
    });

    it('aucune case ne coupe un sprite : rien ne passe d’une case à sa voisine, hors les gants de s_accroupit, qui se touchent sur la planche', () => {
        const plein = (x, y) => ![VERT, MAUVE, JAUNE].includes(couleur(x, y));
        const coupes = new Set();
        for (const { nom, grilles } of recette.animations) {
            grilles.flatMap(cellules).forEach((c, k) => {
                // un sprite coupé a, de part et d'autre du bord, deux pixels pleins qui se touchent, même en diagonale
                const passe = (dedans, dehors) => dedans.some(([x, y], i) => plein(x, y) && [i - 1, i, i + 1].some((j) => dehors[j] && plein(...dehors[j])));
                const colonne = (x) => Array.from({ length: c.hauteur }, (_, i) => [x, c.y + i]);
                const rang = (y) => Array.from({ length: c.largeur }, (_, i) => [c.x + i, y]);
                const bords = [[colonne(c.x), colonne(c.x - 1)], [colonne(c.x + c.largeur - 1), colonne(c.x + c.largeur)], [rang(c.y), rang(c.y - 1)], [rang(c.y + c.hauteur - 1), rang(c.y + c.hauteur)]];
                if (bords.some(([dedans, dehors]) => passe(dedans, dehors))) coupes.add(`${nom} ${k + 1}`);
            });
        }
        expect([...coupes]).toEqual(['s_accroupit 3', 's_accroupit 4']);
    });

    it('chaque pixel de la planche tombe dans une seule case, hors des lignes et des deux textes', () => {
        const couverture = new Uint8Array(sa.largeur * sa.hauteur);
        for (const c of recette.animations.flatMap((a) => a.grilles.flatMap(cellules))) {
            for (let y = c.y; y < c.y + c.hauteur; y++) for (let x = c.x; x < c.x + c.largeur; x++) couverture[y * sa.largeur + x] += 1;
        }
        // le mode d'emploi des couleurs, en haut, et les crédits, en bas à droite
        const texte = (x, y) => (y < 60 && x >= 380) || (y >= 5890 && x >= 490);
        let hors = 0;
        let deux = 0;
        for (let y = 0; y < sa.hauteur; y++) {
            for (let x = 0; x < sa.largeur; x++) {
                const v = couleur(x, y);
                if (v === VERT || v === MAUVE || texte(x, y)) continue;
                const n = couverture[y * sa.largeur + x];
                if (n === 0 && v !== JAUNE) hors += 1;
                if (n > 1) deux += 1;
            }
        }
        expect([hors, deux]).toEqual([0, 0]);
    });

    it('la page montre tous ses aperçus, une fois, dans l’ordre ; aucun plus large que sa colonne (C-0025, D-0114)', () => {
        const gifs = readdirSync(DOSSIER).filter((f) => f.endsWith('.gif')).sort();
        const montres = [...readFileSync(join(DOSSIER, 'README.md'), 'utf8').matchAll(/\]\(([^)]+\.gif)\)/g)].map((m) => m[1]);
        expect(gifs).not.toEqual([]);
        expect(montres).toEqual(gifs);
        expect(gifs.map((f) => Number(f.slice(0, 2)))).toEqual(gifs.map((_, i) => i + 1));
        expect(gifs.filter((f) => readFileSync(join(DOSSIER, f)).readUInt16LE(6) > 720)).toEqual([]);
    });
});

describe('la page des flammes, refaite avec le seul jet retenu (D-0182)', () => {
    const FLAMMES = join(PLANCHES, '..', 'apercus', 'flammes');
    const lire = (nom) => lireGif(readFileSync(join(FLAMMES, `${nom}.gif`)));

    // « bowser disparait a la fin de l'animation pour le jet nourri, et les flammes pour les deux autres (comme un bug, tout se fige 1s) »
    it.each([
        ['07-bowser-de-pres', 1], ['08-dark-bowser-de-pres', 1], ['09-bowser-huit-directions', 8], ['10-dark-bowser-huit-directions', 8],
        ['11-dark-bowser-aspire-puis-crache', 1], ['12-le-duel', 2], ['13-extrait-bowser', 8], ['14-extrait-dark-bowser', 8],
        ['16-dark-bowser-sur-ses-jambes-de-pres', 1], ['17-dark-bowser-sur-ses-jambes-huit-directions', 8],
        ['../dark-bowser-combat/02-bowser-crache-du-feu', 8], ['../dark-bowser-combat/03-dark-bowser-crache-du-feu', 8],
        ['../dark-bowser-combat/04-dark-bowser-aspire-et-souffle', 1],
    ])('%s : à la fin, chaque Bowser est là, plus une flamme, et rien ne s’est figé', (nom, combien) => {
        const { images, largeur } = lire(nom);
        const fond = (pixels) => {
            const compte = new Map();
            for (const p of pixels) compte.set(p, (compte.get(p) ?? 0) + 1);
            return [...compte].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
        };
        const f = fond(images[0].pixels);
        const corps = corpsDebout(images[0].pixels, largeur);
        const canaux = (p) => [p >> 16, (p >> 8) & 255, p & 255];
        // ce qu'il y a de feu loin des corps, à dix pixels d'eux au moins, les légendes à part, que la première image a aussi : en pixels pleins, un pixel presque effacé
        // comptant peu
        const hors = (pixels) => pixels.reduce((n, p, i) => {
            if (p === f || images[0].pixels[i] !== f) return n;
            const [x, y] = [i % largeur, Math.floor(i / largeur)];
            if (corps.some((c) => x >= c.x0 - 10 && x <= c.x1 + 10 && y >= c.y0 - 10 && y <= c.y1 + 10)) return n;
            return n + canaux(p).reduce((s, v, k) => s + Math.abs(v - canaux(f)[k]), 0) / 400;
        }, 0);
        const derniere = images.at(-1);
        expect(corps).toHaveLength(combien);
        expect(corpsDebout(derniere.pixels, largeur)).toHaveLength(combien);
        expect(hors(images[Math.floor(images.length * 0.6)].pixels), 'du feu, au milieu').toBeGreaterThan(1000);
        expect(hors(derniere.pixels), 'du feu, à la fin').toBeLessThan(60);
        // les flammes s'éteignent peu à peu : aucune image n'en perd d'un coup la moitié, même au duel, où elles ne volent que 45 px
        const feu = images.slice(Math.floor(images.length * 0.6)).map(({ pixels }) => Math.round(hors(pixels)));
        expect(Math.max(...feu.slice(1).map((n, i) => feu[i] - n)), `${feu}`).toBeLessThan(Math.max(...feu) / 2);
        // Bowser se tient debout, immobile, en attendant ; Dark Bowser flotte
        expect(derniere.duree).toBeLessThanOrEqual(300);
    }, 30_000);

    // la palette d'un GIF les perdait, quand l'image est grande : ils devenaient bruns
    it.each(['08-dark-bowser-de-pres', '10-dark-bowser-huit-directions', '11-dark-bowser-aspire-puis-crache', '12-le-duel', '14-extrait-dark-bowser',
        '16-dark-bowser-sur-ses-jambes-de-pres', '17-dark-bowser-sur-ses-jambes-huit-directions'])('%s : les yeux de Dark Bowser restent rouges à toutes les images', (nom) => {
        const rouges = lire(nom).images.map(({ pixels }) => pixels.reduce((n, p) => n + (p === 0xff0000 || p === 0xc50000 || p === 0x940000), 0));
        expect(Math.min(...rouges), `${rouges}`).toBeGreaterThanOrEqual(8);
    });

    // « le bas de son corps [...] bouge très vite » : une pose répétée partageait ses 80 ms en deux, et la brume changeait toutes les 30 ou 60 ms
    it('14 : jusqu’au souffle, vers la droite et la gauche, le bas du corps de Dark Bowser ne change jamais plus vite que quand il flotte, à une image du GIF près', () => {
        const { images, largeur } = lire('14-extrait-dark-bowser');
        const { ouverte } = JSON.parse(readFileSync(join(PLANCHES, '..', '..', 'assets', 'flammes', 'animations.json'), 'utf8')).gueules.bowser;
        const corps = corpsDebout(images[0].pixels, largeur);
        for (const rang of [3, 4]) {
            const { x0, x1, y1 } = corps[rang];
            const changements = [];
            let [t, avant] = [0, ''];
            for (const { pixels, duree } of images) {
                let bas = '';
                for (let y = y1 - 16; y < y1 + 8; y++) bas += pixels.subarray(y * largeur + x0 - 4, y * largeur + x1 + 4).join();
                if (bas !== avant) changements.push(t);
                [avant, t] = [bas, t + duree];
            }
            // après, c'est le feu qui passe devant lui
            const debut = changements.filter((c) => c < ouverte[['g', 'd'][rang - 3]][0]);
            expect(debut.length).toBeGreaterThan(12);
            expect(Math.min(...debut.slice(1).map((c, i) => c - debut[i])), `${debut}`).toBeGreaterThanOrEqual(60);
        }
    });

    // « Geyser on garde l'adouci » (D-0184)
    it('15 : le geyser de la page joue le dégradé adouci, moins de rouge et plus d’orange que l’ancien (D-0184)', () => {
        const { images, largeur } = lire('15-geyser');
        const compte = { orange: 0, rouge: 0 };
        // au-dessus de la tête de Bowser qui passe ; le sol n'a ni l'une ni l'autre de ces couleurs
        for (const { pixels } of images) {
            for (const p of pixels.subarray(40 * largeur, 200 * largeur)) {
                const [r, v, b] = [p >> 16, (p >> 8) & 255, p & 255];
                compte.orange += r > 215 && v > 85 && v < 165 && b < 60;
                compte.rouge += r > 150 && v <= 85 && b < 60;
            }
        }
        // l'ancien avait trois fois plus de rouge que d'orange
        expect(compte.orange).toBeGreaterThan(10_000);
        expect(compte.rouge / compte.orange, JSON.stringify(compte)).toBeLessThan(2.4);
    });

    // « poussible de proposer une variante ou on adoucit un peut plus le dégradé blanc/jaune/orange/rouge ? »
    it('16 : les deux geysers crachent au même instant, des mêmes places, et seul l’adouci passe par l’orange', () => {
        // 16 sur la page où l'humain a choisi l'adouci (D-0184) ; gardé tel qu'il l'a vu
        const { images, largeur, hauteur } = lire('reference/geyser-avant-et-adouci');
        const [gauche, droite] = [[60, 360], [360, 660]];   // px : 100 px de scène entre les deux trous, trois fois plus grands
        const repos = images.at(-1).pixels;
        const feux = images.map(({ pixels }) => [gauche, droite].map(([a, b]) => {
            const compte = { feu: 0, orange: 0 };
            for (let y = 60; y < hauteur - 130; y++) {
                for (let x = a; x < b; x++) {
                    const p = pixels[y * largeur + x];
                    if (p === repos[y * largeur + x]) continue;
                    compte.feu++;
                    const [r, v, c] = [p >> 16, (p >> 8) & 255, p & 255];
                    compte.orange += r > 215 && v > 85 && v < 165 && c < 60;
                }
            }
            return compte;
        }));
        const somme = (k, cle) => feux.reduce((n, f) => n + f[k][cle], 0);
        for (const [actuel, adouci] of feux) expect(actuel.feu > 500).toBe(adouci.feu > 500);
        expect(Math.abs(somme(0, 'feu') / somme(1, 'feu') - 1)).toBeLessThan(0.1);
        expect(somme(1, 'orange'), `${somme(0, 'orange')} et ${somme(1, 'orange')}`).toBeGreaterThan(2 * somme(0, 'orange'));
    });
});

describe('le Bowser classique (planche 11, L-0033)', () => {
    // La recette d'aperçu (T-0066) : une animation par rangée de chaque bloc de la planche,
    // `b<bloc>_<rangée>`, hors de assets/, pour la regarder en entier et en montrer les actions
    // avant que l'humain choisisse quoi extraire. Ses rangées en double y sont aussi : chaque
    // pixel plein de la planche tombe dans une cellule.
    const sa = lirePng(planche('bowser-overworld.png'));
    const APERCU = join(PLANCHES, '..', 'apercus', 'bowser-overworld', 'possibilites.json');
    const apercu = JSON.parse(readFileSync(APERCU, 'utf8'));

    it('la recette d’aperçu de la planche 11 donne ses 609 rangées, 5057 frames : toute la planche', () => {
        const animations = extraireRecette(apercu, () => sa);
        expect(animations).toHaveLength(609);
        expect(animations.reduce((n, a) => n + a.frames.length, 0)).toBe(5057);
        // la première, la marche de dos, seize frames de la même taille
        expect(animations[0].animation.nom).toBe('b001_01');
        expect(animations[0].frames).toHaveLength(16);
        expect(new Set(animations[0].frames.map((f) => `${f.image.largeur}×${f.image.hauteur}`)).size).toBe(1);
    });

    it('les cellules de l’aperçu ne coupent aucun sprite, et chaque pixel plein de la planche tombe dans une seule', () => {
        const { largeur: L, hauteur: H, pixels: p } = sa;
        // le fond est transparent : un pixel est plein quand son alpha ne l'est pas
        const plein = (x, y) => x >= 0 && y >= 0 && x < L && y < H && p[(y * L + x) * 4 + 3] !== 0;
        const couverture = new Uint8Array(L * H);
        const coupes = [];
        for (const animation of apercu.animations) {
            for (const grille of animation.grilles) {
                for (const c of cellules(grille)) {
                    for (let y = c.y; y < c.y + c.hauteur; y++) {
                        for (let x = c.x; x < c.x + c.largeur; x++) couverture[y * L + x] += 1;
                    }
                    // un sprite coupé : un pixel plein du bord de la cellule touche un pixel plein du dehors
                    const dehors = (x, y) => x < c.x || y < c.y || x >= c.x + c.largeur || y >= c.y + c.hauteur;
                    const bord = [];
                    for (let x = c.x; x < c.x + c.largeur; x++) bord.push([x, c.y], [x, c.y + c.hauteur - 1]);
                    for (let y = c.y; y < c.y + c.hauteur; y++) bord.push([c.x, y], [c.x + c.largeur - 1, y]);
                    for (const [x, y] of bord) {
                        if (!plein(x, y)) continue;
                        for (let dy = -1; dy <= 1; dy++) {
                            for (let dx = -1; dx <= 1; dx++) {
                                if (dehors(x + dx, y + dy) && plein(x + dx, y + dy)) coupes.push(`${animation.nom} (${c.x}, ${c.y})`);
                            }
                        }
                    }
                }
            }
        }
        expect([...new Set(coupes)]).toEqual([]);
        let hors = 0;
        let deux = 0;
        for (let o = 0; o < L * H; o++) {
            if (p[o * 4 + 3] === 0) continue;
            if (couverture[o] === 0) hors += 1;
            if (couverture[o] > 1) deux += 1;
        }
        expect([hors, deux]).toEqual([0, 0]);
    });
});
