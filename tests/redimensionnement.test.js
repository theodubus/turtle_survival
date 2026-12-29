import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { tailleAuChargement } from './page.js';
import { avancer, chargerPartieVide, enPartie, lancerPartie } from './partie.js';

// Le redimensionnement de la fenêtre, dans le menu comme en partie (B-0005,
// T-0026) : le canvas suit la taille de la fenêtre ; chaque bouton se
// redessine à la place que lui donne la nouvelle taille, et répond au clic là
// où il est dessiné ; les entités naissent à des distances qui suivent cette
// taille.
//
// La page s'ouvre dans une petite fenêtre, puis la fenêtre change de taille
// comme dans un navigateur : ses dimensions changent, puis l'événement
// `resize` part. Les tests se suivent sur une même partie, dans l'ordre : le
// menu, la partie et sa pause, les apparitions, l'écran de fin. Chacun passe
// aussi lancé seul : ceux qui ont besoin d'une partie la lancent.

// Une fenêtre de téléphone en paysage.
const FENETRE_AU_CHARGEMENT = [568, 320];

let jeu;
let canvas;
let menu;
let pause;
let joueur;
let elements;
let monde;
// Les boutons Menu et Reload rechargent la page : jsdom ne le sait pas, et ne
// laisse pas espionner `location.reload`. Le jeu reçoit une fausse `location`.
const recharger = vi.fn();

beforeAll(async () => {
    // La page s'ouvre dans cette fenêtre : le canvas qu'`index.html` a créé
    // prend la taille qu'il lui donne.
    [window.innerWidth, window.innerHeight] = FENETRE_AU_CHARGEMENT;
    Object.assign(document.getElementById('gameCanvas'), tailleAuChargement(...FENETRE_AU_CHARGEMENT));
    jeu = await chargerPartieVide();
    canvas = await import('../canvas.js');
    menu = await import('../menu.js');
    pause = await import('../pause.js');
    joueur = await import('../player.js');
    elements = await import('../elements.js');
    monde = await import('../world.js');
    vi.stubGlobal('location', { reload: recharger });
});

afterAll(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
});

// La fenêtre prend cette taille, et le dit, comme un navigateur.
function redimensionner(largeur, hauteur) {
    window.innerWidth = largeur;
    window.innerHeight = hauteur;
    window.dispatchEvent(new Event('resize'));
}

const tailleDuCanvas = () => ({ width: canvas.canvas.width, height: canvas.canvas.height });

// Un clic en ce point du canvas. Sous jsdom, le coin du canvas est celui de
// la page (`getBoundingClientRect` rend zéro).
const cliquer = ({ x, y }) => canvas.canvas.dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true }));

const centre = (boite) => ({ x: boite.x + boite.width / 2, y: boite.y + boite.height / 2 });

// La boîte qui englobe ces points.
function englober(points) {
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

// Ce que trace `dessiner` : chaque chemin, par la boîte qui l'englobe ; chaque
// rectangle plein ; chaque texte, par son point d'ancrage.
const METHODES_RELEVEES = ['beginPath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'fillRect', 'fillText'];
function releverDessin(dessiner) {
    const ctx = canvas.ctx;
    const chemins = [[]];
    const rectangles = [];
    const textes = new Map();
    const noter = (...coordonnees) => {
        for (let i = 0; i < coordonnees.length; i += 2) chemins.at(-1).push([coordonnees[i], coordonnees[i + 1]]);
    };
    ctx.beginPath = () => chemins.push([]);
    ctx.moveTo = noter;
    ctx.lineTo = noter;
    ctx.quadraticCurveTo = noter;
    ctx.fillRect = (x, y, width, height) => rectangles.push({ x, y, width, height });
    ctx.fillText = (texte, x, y) => textes.set(texte, { x, y });
    try {
        dessiner();
    } finally {
        for (const methode of METHODES_RELEVEES) delete ctx[methode];
    }
    return { chemins: chemins.filter((points) => points.length > 0).map(englober), rectangles, textes };
}

// Le bouton qui porte ce libellé : le chemin dessiné dont le libellé occupe le
// centre.
const boutonLibelle = (libelle) => ({ chemins, textes }) => {
    const ancrage = textes.get(libelle);
    expect(ancrage, `le libellé « ${libelle} » est dessiné`).toBeDefined();
    const boutons = chemins.filter((boite) => {
        const milieu = centre(boite);
        return Math.abs(milieu.x - ancrage.x) < 1e-6 && Math.abs(milieu.y - ancrage.y) < 1e-6;
    });
    expect(boutons, `un seul bouton est centré sur « ${libelle} »`).toHaveLength(1);
    return boutons[0];
};

// Le bouton pause, hors de la pause : ses deux barres, seuls rectangles pleins
// que `drawPause` dessine alors.
const boutonPause = ({ rectangles }) => {
    expect(rectangles).toHaveLength(2);
    return englober(rectangles.flatMap(({ x, y, width, height }) => [[x, y], [x + width, y + height]]));
};

// Le bouton, dessiné par `dessiner` et repéré par `trouver`, suit la taille
// de la fenêtre : il bouge quand elle passe de `a` à `b`, et revient à la
// même place quand elle reprend la même taille. Rend le bouton, la fenêtre à
// la taille `b`.
function verifierQueLeBoutonSuit(dessiner, trouver, a, b) {
    const places = [a, b, a, b].map(([largeur, hauteur]) => {
        redimensionner(largeur, hauteur);
        expect(tailleDuCanvas()).toEqual(tailleAuChargement(largeur, hauteur));
        return trouver(releverDessin(dessiner));
    });
    expect(places[1], 'le bouton bouge avec la taille').not.toEqual(places[0]);
    expect(places[2]).toEqual(places[0]);
    expect(places[3]).toEqual(places[1]);
    return places[3];
}

describe('au menu', () => {
    test.each([
        [1920, 1080],
        [333, 777],
        [1024, 768],
    ])('dans une fenêtre qui passe à %i × %i, le canvas en prend la taille, la tortue en son centre', (largeur, hauteur) => {
        expect(jeu.getStage()).toBe('menu');
        redimensionner(largeur, hauteur);
        const attendue = tailleAuChargement(largeur, hauteur);
        expect(tailleDuCanvas()).toEqual(attendue);
        expect([joueur.player.x, joueur.player.y]).toEqual([attendue.width / 2, attendue.height / 2]);
    });

    test('Leaderboard suit la taille de la fenêtre, et répond au clic là où il est dessiné', () => {
        const bouton = verifierQueLeBoutonSuit(menu.drawMenu, boutonLibelle('Leaderboard'), [800, 500], [1920, 1080]);
        const journal = vi.spyOn(console, 'log').mockImplementation(() => {});
        try {
            cliquer(centre(bouton));
            expect(journal).toHaveBeenCalledWith('leaderboard');
        } finally {
            journal.mockRestore();
        }
        expect(jeu.getStage()).toBe('menu');
    });

    test('Play suit la taille de la fenêtre, et répond au clic là où il est dessiné', () => {
        const bouton = verifierQueLeBoutonSuit(menu.drawMenu, boutonLibelle('Play'), [1920, 1080], [800, 500]);
        cliquer(centre(bouton));
        expect(jeu.getStage()).toBe('transition');
    });
});

describe('en partie', () => {
    beforeAll(() => {
        lancerPartie(jeu);
    });

    test('le bouton pause suit la taille de la fenêtre, et répond au clic là où il est dessiné', () => {
        expect(jeu.getStage()).toBe('game');
        expect(pause.checkPause()).toBe(false);
        const bouton = verifierQueLeBoutonSuit(pause.drawPause, boutonPause, [800, 500], [1920, 1080]);
        cliquer(centre(bouton));
        expect(pause.checkPause()).toBe(true);
        pause.unpauseGame();
    });

    test('Resume suit la taille de la fenêtre, et répond au clic là où il est dessiné', () => {
        pause.pauseGame();
        const bouton = verifierQueLeBoutonSuit(pause.drawPause, boutonLibelle('Resume'), [333, 777], [800, 500]);
        cliquer(centre(bouton));
        expect(pause.checkPause()).toBe(false);
    });

    test('Menu suit la taille de la fenêtre, et répond au clic là où il est dessiné', () => {
        pause.pauseGame();
        const bouton = verifierQueLeBoutonSuit(pause.drawPause, boutonLibelle('Menu'), [1920, 1080], [333, 777]);
        const avant = recharger.mock.calls.length;
        cliquer(centre(bouton));
        expect(recharger).toHaveBeenCalledTimes(avant + 1);
        pause.unpauseGame();
    });
});

describe('les apparitions', () => {
    beforeAll(() => enPartie(jeu));

    // Le hasard fixé par un test est rendu à sa fin (ADR-0001, point 2).
    afterEach(() => {
        if (vi.isMockFunction(Math.random)) Math.random.mockRestore();
    });

    // Fait naître une entité de ce type, `Math.random` rendant d'abord l'angle
    // puis la distance (des fractions de leur intervalle), puis 0,5 ; la rend
    // et la retire, pour qu'elle ne compte nulle part.
    function naitre(type, angle, distance) {
        vi.spyOn(Math, 'random').mockReturnValue(0.5).mockReturnValueOnce(angle).mockReturnValueOnce(distance);
        try {
            elements.spawnEnemy(type);
        } finally {
            Math.random.mockRestore();
        }
        return elements.getEntities().pop();
    }

    // La distance de l'entité, à sa naissance, à la tortue.
    const distanceALaTortue = (entite) =>
        Math.hypot(entite.baseX - (joueur.player.x + monde.world.x), entite.baseY - (joueur.player.y + monde.world.y));

    test("après un redimensionnement, les ennemis naissent hors de l'écran", () => {
        expect(jeu.getStage()).toBe('game');
        // La fenêtre grandit : le canvas prend sa taille la plus grande.
        redimensionner(1920, 1080);
        const largeur = canvas.getWidth();
        const hauteur = canvas.getHeight();
        for (let i = 0; i < 16; i++) {
            for (const distance of [0, 0.5, 0.999999]) {
                const ennemi = naitre('enemy', i / 16, distance);
                // À l'écran, une entité est en `x - world.x`.
                const x = ennemi.x - monde.world.x;
                const y = ennemi.y - monde.world.y;
                const aLEcran = x >= 0 && x <= largeur && y >= 0 && y <= hauteur;
                expect(aLEcran, `ennemi né en (${x.toFixed(1)}, ${y.toFixed(1)}), dans un canvas de ${largeur} × ${hauteur}`).toBe(false);
            }
        }
    });

    // Les anneaux d'apparition : celui de l'ennemi, celui des objets
    // (nourriture, étoile, fantôme), celui de l'étoile en mode fantôme.
    test.each([
        { nom: "l'ennemi", type: 'enemy', fantome: false },
        { nom: 'la nourriture', type: 'food', fantome: false },
        { nom: "l'étoile", type: 'star', fantome: false },
        { nom: 'le fantôme', type: 'ghost', fantome: false },
        { nom: "l'étoile du mode fantôme", type: 'star', fantome: true },
    ])("$nom : sa distance d'apparition suit le plus grand côté du canvas", ({ type, fantome }) => {
        if (fantome) joueur.activateGhost();
        try {
            for (const distance of [0, 0.999999]) {
                const mesures = [[1920, 1080], [568, 320]].map(([largeur, hauteur]) => {
                    redimensionner(largeur, hauteur);
                    return {
                        cote: Math.max(canvas.getWidth(), canvas.getHeight()),
                        distance: distanceALaTortue(naitre(type, 0, distance)),
                    };
                });
                // Le rapport des distances est celui des côtés, à l'arrondi
                // près d'un pixel.
                expect(mesures[0].distance / mesures[1].distance).toBeCloseTo(mesures[0].cote / mesures[1].cote, 2);
            }
        } finally {
            if (fantome) joueur.deactivateGhost();
        }
    });
});

describe("à l'écran de fin", () => {
    beforeAll(() => enPartie(jeu));

    test('Reload suit la taille de la fenêtre, et répond au clic là où il est dessiné', () => {
        jeu.changeStage('death');
        for (let i = 0; i < 100 && jeu.getStage() !== 'end'; i++) avancer(100);
        expect(jeu.getStage()).toBe('end');
        const bouton = verifierQueLeBoutonSuit(joueur.drawEndInfo, boutonLibelle('Reload'), [800, 500], [1920, 1080]);
        const avant = recharger.mock.calls.length;
        cliquer(centre(bouton));
        expect(recharger).toHaveBeenCalledTimes(avant + 1);
    });
});
