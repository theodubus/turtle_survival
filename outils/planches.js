// Extraction des frames d'une planche de sprites, hors du jeu (B-0028,
// ADR-0002). Une recette JSON, posée à côté de la planche, dit où sont les
// frames de chaque animation ; l'outil les découpe, rend le fond
// transparent, cale les frames d'une animation sur un même cadre, et les
// écrit sous `<sortie>/<animation>/`, selon la convention des assets du jeu.
// Lecture et écriture des PNG par le zlib de Node, sans dépendance.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import * as blocs from './creations/blocs.js';
import * as koopa from './creations/koopa.js';
import * as magikoopa from './creations/magikoopa.js';
import { feuilleDeLaRecette } from './feuille.js';

// Les modules de création que nomment les recettes (`creation`, ADR-0008).
const CREATIONS = { blocs, koopa, magikoopa };

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

// Une image : { largeur, hauteur, pixels }, les pixels en RGBA, ligne à ligne.
export function creerImage(largeur, hauteur) {
    return { largeur, hauteur, pixels: new Uint8Array(largeur * hauteur * 4) };
}

function paeth(a, b, c) {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    return pb <= pc ? b : c;
}

// Lit un PNG 8 bits par canal, RGB ou RGBA, non entrelacé : le format des
// planches reçues. Tout autre format est refusé, plutôt que mal lu.
export function lirePng(octets) {
    if (!Buffer.from(octets.subarray(0, 8)).equals(SIGNATURE)) {
        throw new Error("ce fichier n'est pas un PNG");
    }
    let largeur = 0;
    let hauteur = 0;
    let canaux = 0;
    const donnees = [];
    for (let i = 8; i < octets.length; ) {
        const longueur = octets.readUInt32BE(i);
        const type = octets.toString('latin1', i + 4, i + 8);
        const contenu = octets.subarray(i + 8, i + 8 + longueur);
        if (type === 'IHDR') {
            largeur = contenu.readUInt32BE(0);
            hauteur = contenu.readUInt32BE(4);
            const [profondeur, couleur, , , entrelacement] = contenu.subarray(8, 13);
            if (profondeur !== 8 || (couleur !== 2 && couleur !== 6) || entrelacement !== 0) {
                throw new Error(
                    `PNG non pris en charge (profondeur ${profondeur}, couleur ${couleur}, ` +
                        `entrelacement ${entrelacement}) : 8 bits, RGB ou RGBA, non entrelacé seulement`,
                );
            }
            canaux = couleur === 6 ? 4 : 3;
        } else if (type === 'IDAT') {
            donnees.push(contenu);
        } else if (type === 'IEND') {
            break;
        }
        i += 12 + longueur;
    }
    const brut = inflateSync(Buffer.concat(donnees));
    const pas = largeur * canaux;
    if (brut.length < hauteur * (pas + 1)) throw new Error('PNG tronqué');
    const image = creerImage(largeur, hauteur);
    let precedente = new Uint8Array(pas);
    for (let y = 0; y < hauteur; y++) {
        const filtre = brut[y * (pas + 1)];
        const ligne = Uint8Array.from(brut.subarray(y * (pas + 1) + 1, (y + 1) * (pas + 1)));
        for (let x = 0; x < pas; x++) {
            const a = x >= canaux ? ligne[x - canaux] : 0;
            const b = precedente[x];
            const c = x >= canaux ? precedente[x - canaux] : 0;
            if (filtre === 1) ligne[x] += a;
            else if (filtre === 2) ligne[x] += b;
            else if (filtre === 3) ligne[x] += (a + b) >> 1;
            else if (filtre === 4) ligne[x] += paeth(a, b, c);
            else if (filtre !== 0) throw new Error(`filtre PNG inconnu : ${filtre}`);
        }
        for (let x = 0; x < largeur; x++) {
            const o = (y * largeur + x) * 4;
            image.pixels[o] = ligne[x * canaux];
            image.pixels[o + 1] = ligne[x * canaux + 1];
            image.pixels[o + 2] = ligne[x * canaux + 2];
            image.pixels[o + 3] = canaux === 4 ? ligne[x * canaux + 3] : 255;
        }
        precedente = ligne;
    }
    return image;
}

function bloc(type, contenu) {
    const tete = Buffer.alloc(8);
    tete.writeUInt32BE(contenu.length, 0);
    tete.write(type, 4, 'latin1');
    const somme = Buffer.alloc(4);
    somme.writeUInt32BE(crc32(Buffer.concat([tete.subarray(4), contenu])), 0);
    return Buffer.concat([tete, contenu, somme]);
}

// Écrit une image en PNG RGBA 8 bits, sans filtre.
export function ecrirePng(image) {
    const entete = Buffer.alloc(13);
    entete.writeUInt32BE(image.largeur, 0);
    entete.writeUInt32BE(image.hauteur, 4);
    entete.set([8, 6, 0, 0, 0], 8);
    const pas = image.largeur * 4;
    const brut = Buffer.alloc(image.hauteur * (pas + 1));
    for (let y = 0; y < image.hauteur; y++) {
        brut.set(image.pixels.subarray(y * pas, (y + 1) * pas), y * (pas + 1) + 1);
    }
    return Buffer.concat([
        SIGNATURE,
        bloc('IHDR', entete),
        bloc('IDAT', deflateSync(brut, { level: 9 })),
        bloc('IEND', Buffer.alloc(0)),
    ]);
}

// La couleur du fond : celle du pixel en haut à gauche, que les planches
// laissent toujours vide.
export function couleurDeFond(image) {
    return Array.from(image.pixels.subarray(0, 4));
}

// Rend transparents les pixels de la couleur du fond ; un fond déjà
// transparent l'est pour tout pixel d'alpha nul.
export function detourer(image, fond) {
    const sortie = { ...image, pixels: Uint8Array.from(image.pixels) };
    const p = sortie.pixels;
    for (let o = 0; o < p.length; o += 4) {
        const estFond =
            fond[3] === 0
                ? p[o + 3] === 0
                : p[o] === fond[0] && p[o + 1] === fond[1] && p[o + 2] === fond[2] && p[o + 3] === fond[3];
        if (estFond) p.fill(0, o, o + 4);
    }
    return sortie;
}

// Les cellules d'une grille, ligne après ligne, de gauche à droite. `pasX` et
// `pasY`, l'écart d'une cellule à la suivante, valent sa taille par défaut.
export function cellules(grille) {
    const { x, y, largeur, hauteur, colonnes, lignes } = grille;
    const pasX = grille.pasX ?? largeur;
    const pasY = grille.pasY ?? hauteur;
    const liste = [];
    for (let l = 0; l < lignes; l++) {
        for (let c = 0; c < colonnes; c++) {
            liste.push({ x: x + c * pasX, y: y + l * pasY, largeur, hauteur });
        }
    }
    return liste;
}

// Copie la zone d'une cellule, qui doit tenir dans l'image.
export function decouper(image, cellule) {
    const { x, y, largeur, hauteur } = cellule;
    if (x < 0 || y < 0 || x + largeur > image.largeur || y + hauteur > image.hauteur) {
        throw new Error(
            `la cellule ${largeur}×${hauteur} en (${x}, ${y}) sort de la planche ` +
                `(${image.largeur}×${image.hauteur})`,
        );
    }
    const sortie = creerImage(largeur, hauteur);
    for (let l = 0; l < hauteur; l++) {
        const debut = ((y + l) * image.largeur + x) * 4;
        sortie.pixels.set(image.pixels.subarray(debut, debut + largeur * 4), l * largeur * 4);
    }
    return sortie;
}

// La boîte des pixels non transparents, ou null pour une image vide.
export function boite(image) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < image.hauteur; y++) {
        for (let x = 0; x < image.largeur; x++) {
            if (image.pixels[(y * image.largeur + x) * 4 + 3] !== 0) {
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
                y0 = Math.min(y0, y);
                y1 = Math.max(y1, y);
            }
        }
    }
    return x1 < 0 ? null : { x: x0, y: y0, largeur: x1 - x0 + 1, hauteur: y1 - y0 + 1 };
}

// Cale les frames d'une animation : chaque cellule se pose par son coin bas
// gauche sur un même cadre, ce qui garde les pieds au même niveau quand les
// cellules n'ont pas la même hauteur ; puis toutes se recadrent sur la boîte
// qui contient chacune. Les frames rendues ont donc la même taille, et ce qui
// bouge d'une frame à l'autre bouge comme sur la planche.
export function caler(frames) {
    const largeur = Math.max(...frames.map((f) => f.largeur));
    const hauteur = Math.max(...frames.map((f) => f.hauteur));
    const posees = frames.map((f) => {
        const cadre = creerImage(largeur, hauteur);
        const dy = hauteur - f.hauteur;
        for (let l = 0; l < f.hauteur; l++) {
            cadre.pixels.set(f.pixels.subarray(l * f.largeur * 4, (l + 1) * f.largeur * 4), ((l + dy) * largeur) * 4);
        }
        return cadre;
    });
    const boites = posees.map((f, i) => {
        const b = boite(f);
        if (!b) throw new Error(`la frame ${i + 1} est vide : la grille ne tombe pas sur les sprites`);
        return b;
    });
    const x0 = Math.min(...boites.map((b) => b.x));
    const y0 = Math.min(...boites.map((b) => b.y));
    const x1 = Math.max(...boites.map((b) => b.x + b.largeur));
    const y1 = Math.max(...boites.map((b) => b.y + b.hauteur));
    return posees.map((f) => decouper(f, { x: x0, y: y0, largeur: x1 - x0, hauteur: y1 - y0 }));
}

// Les noms des frames, selon la convention des assets : `<série>_<n>.png`
// pour une animation faite de séries, ses directions ou ses états (ADR-0003),
// les frames se partageant entre elles dans l'ordre ; `<n>.png` sinon.
export function nomsDesFrames(nombre, series) {
    if (!series) return Array.from({ length: nombre }, (_, i) => `${i + 1}.png`);
    if (nombre % series.length !== 0) {
        throw new Error(`${nombre} frames ne se partagent pas entre ${series.length} séries`);
    }
    const parSerie = nombre / series.length;
    return Array.from({ length: nombre }, (_, i) => `${series[Math.floor(i / parSerie)]}_${(i % parSerie) + 1}.png`);
}

// Les noms des frames d'une animation, selon ses directions ou ses états.
function nomsDeLAnimation(animation, nombre) {
    if (animation.directions && animation.etats) {
        throw new Error(`l'animation ${animation.nom} a des directions ou des états, pas les deux`);
    }
    return nomsDesFrames(nombre, animation.directions ?? animation.etats);
}

// Les cellules d'une animation, détourées, chacune avec l'appui de sa grille.
function decouperAnimation(planche, animation) {
    const fond = animation.fond ?? couleurDeFond(planche);
    return animation.grilles.flatMap((grille) =>
        cellules(grille).map((cellule) => ({ image: detourer(decouper(planche, cellule), fond), appui: grille.appui })),
    );
}

// Les frames d'une animation de la recette, prêtes à écrire : { nom, image }.
export function extraireAnimation(planche, animation) {
    const frames = decouperAnimation(planche, animation).map((f) => f.image);
    const noms = nomsDeLAnimation(animation, frames.length);
    return caler(frames).map((image, i) => ({ nom: noms[i], image }));
}

// Cale ensemble les frames de plusieurs animations par leur point d'appui
// (ADR-0004) : chaque frame, { image, appui: [x, y] }, se pose de sorte que
// son appui tombe sur un même point d'un cadre commun, qui contient toutes
// les frames et dont le milieu, en largeur, passe par l'appui ; un
// retournement en miroir le garde donc en place. Rend les groupes de frames
// calées, dans le même ordre, et l'appui dans le cadre.
export function calerParAppui(groupes) {
    let gauche = 0;
    let droite = 0;
    let haut = 0;
    let bas = 0;
    for (const { image, appui } of groupes.flat()) {
        const b = boite(image);
        if (!b) throw new Error('une frame est vide : la grille ne tombe pas sur les sprites');
        const [x, y] = appui;
        gauche = Math.max(gauche, x - b.x);
        droite = Math.max(droite, b.x + b.largeur - x);
        haut = Math.max(haut, y - b.y);
        bas = Math.max(bas, b.y + b.hauteur - y);
    }
    const demi = Math.max(gauche, droite);
    const largeur = 2 * demi;
    const hauteur = haut + bas;
    const frames = groupes.map((groupe) =>
        groupe.map(({ image, appui: [x, y] }) => {
            const cadre = creerImage(largeur, hauteur);
            const dx = demi - x;
            const dy = haut - y;
            for (let l = 0; l < image.hauteur; l++) {
                for (let c = 0; c < image.largeur; c++) {
                    const o = (l * image.largeur + c) * 4;
                    if (image.pixels[o + 3] === 0) continue;
                    cadre.pixels.set(image.pixels.subarray(o, o + 4), ((l + dy) * largeur + c + dx) * 4);
                }
            }
            return cadre;
        }),
    );
    return { frames, appui: [demi, haut] };
}

// Les animations d'une recette, prêtes à écrire, dans son ordre :
// { animation, frames: [{ nom, image }] }. `lire(fichier)` rend une planche ;
// une animation prend la sienne (`planche`), sinon celle de la recette. Les
// animations d'un même `cadre` se calent ensemble par leur appui (ADR-0004) ;
// les autres, chacune de son côté.
export function extraireRecette(recette, lire) {
    const planche = (animation) => lire(animation.planche ?? recette.planche);
    const sorties = recette.animations.map((animation) => {
        const avecAppui = animation.grilles.filter((g) => g.appui).length;
        if (animation.cadre && avecAppui < animation.grilles.length) {
            throw new Error(`l'animation ${animation.nom} est dans le cadre ${animation.cadre} : chaque grille doit donner son appui`);
        }
        if (!animation.cadre && avecAppui > 0) {
            throw new Error(`l'animation ${animation.nom} donne un appui sans cadre`);
        }
        return animation.cadre ? null : { animation, frames: extraireAnimation(planche(animation), animation) };
    });
    const cadres = [...new Set(recette.animations.filter((a) => a.cadre).map((a) => a.cadre))];
    for (const cadre of cadres) {
        const indices = recette.animations.flatMap((a, i) => (a.cadre === cadre ? [i] : []));
        const { frames } = calerParAppui(indices.map((i) => decouperAnimation(planche(recette.animations[i]), recette.animations[i])));
        indices.forEach((i, k) => {
            const animation = recette.animations[i];
            const noms = nomsDeLAnimation(animation, frames[k].length);
            sorties[i] = { animation, frames: frames[k].map((image, n) => ({ nom: noms[n], image })) };
        });
    }
    return sorties;
}

const enHex = (p, o) => [p[o], p[o + 1], p[o + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
const deHex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));

// Une animation dérivée d'une autre de la recette (T-0039), qui n'existe pas
// sur la planche : la chenille rouge dans les huit directions, que la planche
// ne dessine que de profil. Elle part des frames de l'animation `depuis`,
// garde leurs noms, et les transforme, série par série (une direction, un
// état) :
// - `remplacer` : la série est prise telle quelle dans une autre animation,
//   `{ serie: { depuis, serie } }`, frame à frame, au même numéro ;
// - sinon `palette`, le nom d'une palette de la recette (`'rrggbb'` →
//   `'rrggbb'`), change chaque pixel de couleur listée, sauf sur les lignes
//   au-dessus de `garderAuDessus` (la fleur de la tête) ;
// - puis `motifs`, `{ serie: { decalages, couleurs, poses } }` : chaque pose
//   `{ x, y, lignes }` se dessine par-dessus, `decalages[n - 1]` pixels plus
//   bas sur la frame n (la tête rebondit) ; un caractère prend sa couleur
//   dans `couleurs`, `.` garde le pixel, et un pixel transparent le reste.
// `extraites` : les frames déjà produites, par nom d'animation.
export function deriverAnimation(derivee, extraites, palettes = {}) {
    const source = extraites.get(derivee.depuis);
    if (!source) throw new Error(`l'animation dérivée ${derivee.nom} part de ${derivee.depuis}, absente de la recette`);
    const palette = derivee.palette === undefined ? null : palettes[derivee.palette];
    if (palette === undefined) throw new Error(`la palette ${derivee.palette} n'est pas dans la recette`);
    return source.map(({ nom, image }) => {
        const forme = nom.match(/^(?:(.+)_)?(\d+)\.png$/);
        if (!forme) throw new Error(`${derivee.nom} : la frame ${nom} n'a pas un nom d'asset`);
        const [serie, rang] = [forme[1] ?? '', forme[2]];
        const autre = derivee.remplacer?.[serie];
        if (autre) {
            const frame = extraites.get(autre.depuis)?.find((f) => f.nom === `${autre.serie}_${rang}.png`);
            if (!frame) throw new Error(`${derivee.nom} : pas de frame ${autre.serie}_${rang} dans ${autre.depuis}`);
            return { nom, image: { ...frame.image, pixels: Uint8Array.from(frame.image.pixels) } };
        }
        const sortie = { ...image, pixels: Uint8Array.from(image.pixels) };
        const p = sortie.pixels;
        if (palette) {
            for (let o = (derivee.garderAuDessus ?? 0) * image.largeur * 4; o < p.length; o += 4) {
                const vers = p[o + 3] === 0 ? undefined : palette[enHex(p, o)];
                if (vers) p.set(deHex(vers), o);
            }
        }
        const motif = derivee.motifs?.[serie];
        for (const { x, y, lignes } of motif?.poses ?? []) {
            const dy = motif.decalages[Number(rang) - 1];
            if (dy === undefined) throw new Error(`${derivee.nom} : pas de décalage pour la frame ${serie}_${rang}`);
            lignes.forEach((ligne, l) => {
                [...ligne].forEach((car, c) => {
                    if (car === '.') return;
                    const [px, py] = [x + c, y + l + dy];
                    if (px >= image.largeur || py >= image.hauteur || px < 0 || py < 0) {
                        throw new Error(`${derivee.nom} : le motif de ${serie} sort du cadre en (${px}, ${py})`);
                    }
                    const couleur = motif.couleurs[car];
                    if (!couleur) throw new Error(`${derivee.nom} : le motif de ${serie} emploie « ${car} », sans couleur`);
                    const o = (py * image.largeur + px) * 4;
                    if (p[o + 3] !== 0) p.set(deHex(couleur), o);
                });
            });
        }
        return { nom, image: sortie };
    });
}

// Les animations dérivées de la recette (`derivees`), dans son ordre, à
// partir de celles qu'elle extrait : { animation, frames }. Une dérivée peut
// partir d'une dérivée qui la précède.
export function deriverRecette(recette, extraites) {
    const parNom = new Map(extraites.map(({ animation, frames }) => [animation.nom, frames]));
    return (recette.derivees ?? []).map((derivee) => {
        const frames = deriverAnimation(derivee, parNom, recette.palettes);
        parNom.set(derivee.nom, frames);
        return { animation: derivee, frames };
    });
}

// Les animations créées par le module que nomme la recette (`creation`,
// ADR-0008), à partir de celles qu'elle extrait et dérive : { animation,
// frames }. Deux entrées de même nom mettent leurs frames ensemble ; chaque
// animation créée est complète et remplace, à l'écriture, celle de même nom.
export function creerRecette(recette, animations) {
    if (!recette.creation) return [];
    const module = CREATIONS[recette.creation];
    if (!module) throw new Error(`la création ${recette.creation} n'est pas dans outils/creations`);
    const parNom = new Map();
    for (const { animation, frames } of animations) parNom.set(animation.nom, [...(parNom.get(animation.nom) ?? []), ...frames]);
    return module.creer(parNom).map(({ nom, frames }) => ({ animation: { nom }, frames }));
}

// Les animations d'une recette, prêtes à écrire : extraites, dérivées, puis
// créées, une créée remplaçant les extraites ou dérivées de même nom.
export function animationsDeLaRecette(recette, lire) {
    const extraites = extraireRecette(recette, lire);
    const avant = [...extraites, ...deriverRecette(recette, extraites)];
    const creees = creerRecette(recette, avant);
    const remplacees = new Set(creees.map(({ animation }) => animation.nom));
    return [...avant.filter(({ animation }) => !remplacees.has(animation.nom)), ...creees];
}

// Lit la recette et ses planches, puis écrit chaque animation, extraite,
// dérivée ou créée, sous `<sortie>/<nom>/`. Un dossier d'animation qui existe
// déjà est refusé, sauf avec `remplacer`, pour ne jamais écraser un asset par
// mégarde. Rend les chemins écrits. Une recette qui nomme un `personnage`
// donne un seul dossier, sa feuille `images.png` et ses `animations.json`
// (ADR-0009, outils/feuille.js).
export function extrairePlanche(cheminRecette, sortie, { remplacer = false } = {}) {
    const recette = JSON.parse(readFileSync(cheminRecette, 'utf8'));
    const lues = new Map();
    const lire = (fichier) => {
        if (!lues.has(fichier)) lues.set(fichier, lirePng(readFileSync(resolve(dirname(cheminRecette), fichier))));
        return lues.get(fichier);
    };
    if (recette.personnage) {
        const dossier = join(sortie, recette.personnage);
        if (existsSync(dossier) && !remplacer) throw new Error(`existe déjà, rien n'est écrit : ${dossier} (--remplacer pour écraser)`);
        const { feuille, table } = feuilleDeLaRecette(recette, lire);
        mkdirSync(dossier, { recursive: true });
        const [image, texte] = [join(dossier, 'images.png'), join(dossier, 'animations.json')];
        writeFileSync(image, ecrirePng(feuille));
        writeFileSync(texte, table);
        return [image, texte];
    }
    const toutes = [...recette.animations, ...(recette.derivees ?? [])];
    const deja = [...new Set(toutes.map((animation) => join(sortie, animation.nom)))].filter((d) => existsSync(d));
    if (deja.length > 0 && !remplacer) {
        throw new Error(`existe déjà, rien n'est écrit : ${deja.join(', ')} (--remplacer pour écraser)`);
    }
    const ecrits = [];
    for (const { animation, frames } of animationsDeLaRecette(recette, lire)) {
        const dossier = join(sortie, animation.nom);
        mkdirSync(dossier, { recursive: true });
        for (const { nom, image } of frames) {
            const chemin = join(dossier, nom);
            writeFileSync(chemin, ecrirePng(image));
            ecrits.push(chemin);
        }
    }
    return ecrits;
}
