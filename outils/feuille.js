// Les images d'un personnage sur une seule feuille, et ses animations par
// leur nom (ADR-0009), pour une planche aux images trop nombreuses et trop
// partagées pour un fichier par frame (ADR-0002). Une image ne se range
// qu'une fois, son miroir compris (C-0024) ; une animation la désigne par son
// numéro, et garde son nom même quand une autre joue les mêmes images.
// La recette, qui a un champ `personnage` :
// - `planches` : les fichiers où sont les images, à côté d'elle ;
// - `images` : le rectangle de chacune, [x, y, largeur, hauteur], suivi du
//   rang de sa planche si ce n'est pas la première ;
// - `animations` : par nom, `series`, ses directions ou ses versions. Une
//   série est `{ boucle, poses }`, chaque pose [image, x, y, ms], suivie de 1
//   si l'image se retourne : x et y, le coin de l'image compté depuis le point
//   posé au sol, au milieu du personnage ; ou `{ miroir }`, le nom de la série
//   dont elle est le retournement.
import { boite, couleurDeFond, creerImage, decouper, detourer } from './planches.js';

export const LARGEUR = 2048; // px : la feuille, au plus ; 4096 est la limite des canvas de vieux téléphones
const ECART = 1; // px entre deux images, pour qu'un dessin agrandi ne prenne rien à sa voisine

const cleDe = ({ largeur, hauteur, pixels }) => `${largeur}×${hauteur} ${Buffer.from(pixels).toString('latin1')}`;

// L'image retournée, sa gauche à droite.
export function retourner(image) {
    const sortie = creerImage(image.largeur, image.hauteur);
    for (let o = 0; o < image.pixels.length; o += 4) {
        const x = (o / 4) % image.largeur;
        sortie.pixels.set(image.pixels.subarray(o, o + 4), o + (image.largeur - 1 - 2 * x) * 4);
    }
    return sortie;
}

// Les images de la recette, découpées et détourées, dans son ordre. Une image
// que son rectangle ne serre pas, ou qui redit une autre, est refusée.
export function imagesDeLaRecette(recette, lire) {
    const planches = recette.planches.map((fichier) => {
        const image = lire(fichier);
        return { image, fond: couleurDeFond(image) };
    });
    const vues = new Map();
    return recette.images.map(([x, y, largeur, hauteur, rang = 0], i) => {
        const { image, fond } = planches[rang];
        const decoupee = detourer(decouper(image, { x, y, largeur, hauteur }), fond);
        const b = boite(decoupee);
        if (!b || b.largeur !== largeur || b.hauteur !== hauteur) throw new Error(`l'image ${i} n'est pas serrée dans son rectangle`);
        const deja = vues.get(cleDe(decoupee)) ?? vues.get(cleDe(retourner(decoupee)));
        if (deja !== undefined) throw new Error(`l'image ${i} redit l'image ${deja}`);
        vues.set(cleDe(decoupee), i);
        return decoupee;
    });
}

// Range les images en lignes, dans leur ordre, et rend la feuille et le
// rectangle de chacune.
export function ranger(images) {
    const places = [];
    let [x, y, haut] = [0, 0, 0];
    for (const { largeur, hauteur } of images) {
        if (x + largeur > LARGEUR) [x, y, haut] = [0, y + haut + ECART, 0];
        places.push([x, y, largeur, hauteur]);
        x += largeur + ECART;
        haut = Math.max(haut, hauteur);
    }
    const feuille = creerImage(Math.max(...places.map(([px, , l]) => px + l)), y + haut);
    images.forEach((image, i) => {
        const [px, py] = places[i];
        for (let l = 0; l < image.hauteur; l++) {
            feuille.pixels.set(
                image.pixels.subarray(l * image.largeur * 4, (l + 1) * image.largeur * 4),
                ((py + l) * feuille.largeur + px) * 4,
            );
        }
    });
    return { feuille, places };
}

// Refuse une série qui désigne une image ou une série absentes, ou dont une
// pose ne dure pas ; et une image qu'aucune animation ne joue.
function verifier(recette) {
    const jouees = new Set();
    for (const [nom, { series }] of Object.entries(recette.animations)) {
        for (const [serie, { miroir, poses }] of Object.entries(series)) {
            if (miroir !== undefined) {
                if (!series[miroir]?.poses) throw new Error(`${nom}, ${serie} : le miroir de ${miroir}, qui n'a pas de poses`);
                continue;
            }
            if (!poses?.length) throw new Error(`${nom}, ${serie} : aucune pose`);
            for (const [image, , , ms] of poses) {
                if (!recette.images[image]) throw new Error(`${nom}, ${serie} : l'image ${image} n'est pas dans la recette`);
                if (!(ms > 0)) throw new Error(`${nom}, ${serie} : une pose dure ${ms} ms`);
                jouees.add(image);
            }
        }
    }
    const seule = recette.images.findIndex((_, i) => !jouees.has(i));
    if (seule >= 0) throw new Error(`aucune animation ne joue l'image ${seule}`);
}

// Les animations en JSON, une série par ligne : un changement se lit.
function ecrireTable(images, animations) {
    const lignes = [];
    for (let i = 0; i < images.length; i += 12) lignes.push(`        ${images.slice(i, i + 12).map((r) => JSON.stringify(r)).join(',')}`);
    const blocs = Object.entries(animations).map(([nom, { apercu, titre, series }]) => {
        const corps = Object.entries(series).map(([serie, s]) => `            ${JSON.stringify(serie)}: ${JSON.stringify(s)}`);
        return `        ${JSON.stringify(nom)}: {"apercu": ${JSON.stringify(apercu)}, "titre": ${JSON.stringify(titre)}, "series": {\n${corps.join(',\n')}\n        }}`;
    });
    return `{\n    "images": [\n${lignes.join(',\n')}\n    ],\n    "animations": {\n${blocs.join(',\n')}\n    }\n}\n`;
}

// Ce que l'outil écrit pour un personnage : la feuille, et la table de ses
// animations, un texte JSON.
export function feuilleDeLaRecette(recette, lire) {
    verifier(recette);
    const { feuille, places } = ranger(imagesDeLaRecette(recette, lire));
    return { feuille, table: ecrireTable(places, recette.animations) };
}
