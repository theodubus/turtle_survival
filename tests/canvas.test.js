import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { chargerPartieVide } from './partie.js';

// Le redimensionnement du canvas et l'image du décor. Le jeu se charge par
// `game.js`, sous faux minuteurs : la partie ne se lance pas, ces deux
// fonctions s'appellent directement.
//
// Bug connu, qui ne s'affirme dans aucun sens (ADR-0001, point 4) : les
// boutons et les distances d'apparition ne suivent pas le redimensionnement,
// qui n'est écouté qu'une fois la partie lancée (B-0005).

let canvas;
let joueur;
let monde;

beforeAll(async () => {
    await chargerPartieVide();
    canvas = await import('../canvas.js');
    joueur = await import('../player.js');
    monde = await import('../world.js');
});

afterAll(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

// La taille que la page donne au canvas, à son chargement, dans une fenêtre
// de cette taille : le script en ligne d'`index.html`, exécuté tel quel sur
// une page et une fenêtre fictives. Aucune borne n'est recopiée ici.
const page = new DOMParser().parseFromString(
    readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8'),
    'text/html',
);
const scriptsEnLigne = [...page.querySelectorAll('script:not([src])')].map((script) => script.textContent);

function tailleAuChargement(innerWidth, innerHeight) {
    const crees = [];
    const documentFictif = {
        createElement: () => {
            const element = {};
            crees.push(element);
            return element;
        },
        body: { appendChild() {} },
    };
    for (const script of scriptsEnLigne) {
        new Function('document', 'window', script)(documentFictif, { innerWidth, innerHeight });
    }
    expect(crees).toHaveLength(1);
    return { width: crees[0].width, height: crees[0].height };
}

describe('resizeCanvas', () => {
    const fenetreInitiale = { innerWidth: window.innerWidth, innerHeight: window.innerHeight };

    const redimensionnerFenetre = (innerWidth, innerHeight) => {
        window.innerWidth = innerWidth;
        window.innerHeight = innerHeight;
    };

    afterEach(() => {
        redimensionnerFenetre(fenetreInitiale.innerWidth, fenetreInitiale.innerHeight);
        canvas.resizeCanvas();
    });

    // Des téléphones, en portrait et en paysage, une fenêtre sous les bornes,
    // une au-dessus, et des tailles impaires, dont l'arrondi tombe près des
    // bornes.
    test.each([
        [320, 568],
        [568, 320],
        [800, 500],
        [1024, 768],
        [1920, 1080],
        [1053, 612],
        [1051, 611],
        [333, 777],
    ])('dans une fenêtre de %i × %i, le canvas prend la taille du chargement, la tortue en son centre', (largeur, hauteur) => {
        redimensionnerFenetre(largeur, hauteur);
        // La tortue est ailleurs qu'au centre avant l'appel.
        joueur.player.x = -1;
        joueur.player.y = -1;

        canvas.resizeCanvas();

        const attendue = tailleAuChargement(largeur, hauteur);
        expect({ width: canvas.canvas.width, height: canvas.canvas.height }).toEqual(attendue);
        expect(canvas.getWidth()).toBe(attendue.width);
        expect(canvas.getHeight()).toBe(attendue.height);
        expect(joueur.player.x).toBe(attendue.width / 2);
        expect(joueur.player.y).toBe(attendue.height / 2);
    });

    test('rendre à la fenêtre sa taille rend au canvas la sienne', () => {
        const avant = { width: canvas.canvas.width, height: canvas.canvas.height };
        redimensionnerFenetre(400, 300);
        canvas.resizeCanvas();
        expect({ width: canvas.canvas.width, height: canvas.canvas.height }).not.toEqual(avant);

        redimensionnerFenetre(fenetreInitiale.innerWidth, fenetreInitiale.innerHeight);
        canvas.resizeCanvas();

        expect({ width: canvas.canvas.width, height: canvas.canvas.height }).toEqual(avant);
        expect(avant).toEqual(tailleAuChargement(fenetreInitiale.innerWidth, fenetreInitiale.innerHeight));
    });
});

describe('changeBackgroundImage', () => {
    const adresse = (chemin) => new URL(chemin, document.baseURI).href;

    afterEach(() => {
        monde.changeBackgroundImage('assets/ground.jpeg');
    });

    test("change la source de l'image que le décor dessine, sans la remplacer", () => {
        const image = monde.backgroundImage;
        expect(image.src).toBe(adresse('assets/ground.jpeg'));

        monde.changeBackgroundImage('assets/stone.jpeg');

        // `drawWorld` dessine `backgroundImage` : c'est la même image, de
        // source nouvelle.
        expect(monde.backgroundImage).toBe(image);
        expect(monde.backgroundImage.src).toBe(adresse('assets/stone.jpeg'));

        monde.changeBackgroundImage('assets/ground.jpeg');
        expect(monde.backgroundImage.src).toBe(adresse('assets/ground.jpeg'));
    });
});
