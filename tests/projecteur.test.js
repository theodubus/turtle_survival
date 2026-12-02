import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
// `settings.js` est le seul module qui se charge avant `game.js` (ADR-0001).
import { getSettings } from '../settings.js';
import { avancer, chargerPartieVide, lancerPartie } from './partie.js';

// Une même partie, sans apparition, sert à tous les tests. Hors du mode
// fantôme, la boucle de partie dessine les projecteurs sans les déplacer :
// chaque test les pose, puis appelle lui-même les fonctions qu'il observe.

const { projector } = getSettings();

let jeu;
let joueur;
let player;
let projecteur;
let monde;
let utils;
let canvas;

beforeAll(async () => {
    jeu = await chargerPartieVide();
    joueur = await import('../player.js');
    projecteur = await import('../projecteur.js');
    monde = await import('../world.js');
    utils = await import('../utils.js');
    canvas = await import('../canvas.js');
    player = joueur.player;
    lancerPartie(jeu);
});

afterAll(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

beforeEach(() => {
    if (joueur.getGhostStatus()) joueur.deactivateGhost();
    projecteur.emptyProjecteurs();
    player.ghostHp = player.maxGhostHp;
});

// Le hasard fixé par un test est rendu à sa fin (ADR-0001, point 2).
afterEach(() => {
    if (vi.isMockFunction(Math.random)) Math.random.mockRestore();
});

// `Math.random` rend ces valeurs, dans l'ordre, puis 0,5.
function tirages(...valeurs) {
    const espion = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    for (const valeur of valeurs) espion.mockReturnValueOnce(valeur);
}

// La tortue, dans le repère des projecteurs : un projecteur est à l'écran en
// `x + world.x`.
const tortue = () => [player.x - monde.world.x, player.y - monde.world.y];
const distance = ([x, y], [a, b]) => Math.hypot(x - a, y - b);
const plusGrandCote = () => Math.max(canvas.getWidth(), canvas.getHeight());

// Ajoute un projecteur, et le rend.
function ajouter() {
    projecteur.addProjecteur();
    return projecteur.getProjecteurs().at(-1);
}

// Place le centre de l'ellipse à `decalage` de la tortue.
function placer(p, decalage = [0, 0]) {
    const [x, y] = tortue();
    p.x = x + decalage[0];
    p.y = y + decalage[1];
}

// Ajoute des projecteurs jusqu'à en compter `n` : le plafond monte d'appel
// en appel.
function jusqua(n) {
    for (let i = 0; i < 30 && projecteur.getProjecteurs().length < n; i++) projecteur.addProjecteur();
    expect(projecteur.getProjecteurs().length).toBe(n);
    return projecteur.getProjecteurs();
}

// Un projecteur près de la tortue, mis à jour, prend la vitesse de base du
// moment : elle mesure la difficulté.
function vitesseDeBase(p) {
    placer(p, [100, 0]);
    [p.target_X, p.target_Y] = tortue();
    projecteur.updateProjecteurs();
    return p.speed;
}

describe('addProjecteur', () => {
    test("pose l'ellipse à une demi-plus-grande-dimension du canvas de la tortue, plus son demi-grand axe", () => {
        for (const angle of [0, 0.3, 0.6, 0.9]) {
            projecteur.emptyProjecteurs();
            // Deux tirages normaux centrés (u1 = 1) : le demi-grand axe, puis
            // la hauteur de l'origine du faisceau, valent leur moyenne.
            tirages(1, 0, angle, 0.5, 1, 0);
            const p = ajouter();
            Math.random.mockRestore();

            const facteur = utils.isPhone() ? projector.sizeReductionFactor : 1;
            expect(p.r_x).toBe(projector.ellipsisMeanRx * facteur);
            expect(p.r_y).toBe(p.r_x / 3);
            expect(distance([p.x, p.y], tortue())).toBeCloseTo(plusGrandCote() / 2 + p.r_x, 9);
            expect(p.y_ori).toBe(projector.meanYori);
            expect(p.target_X).toBeUndefined();
            expect(p.target_Y).toBeUndefined();
        }
    });

    test("s'arrête au plafond de trois projecteurs, qu'il atteint ; au-delà, seule la difficulté monte", () => {
        const comptes = [];
        for (let i = 0; i < 30; i++) {
            projecteur.addProjecteur();
            comptes.push(projecteur.getProjecteurs().length);
        }
        expect(Math.max(...comptes)).toBe(3);
        // Le compte ne fait que monter, d'un projecteur au plus à chaque appel.
        comptes.forEach((compte, i) => {
            const avant = i === 0 ? 0 : comptes[i - 1];
            expect(compte - avant).toBeGreaterThanOrEqual(0);
            expect(compte - avant).toBeLessThanOrEqual(1);
        });

        const premier = projecteur.getProjecteurs()[0];
        const avant = vitesseDeBase(premier);
        for (let i = 0; i < 5; i++) projecteur.addProjecteur();
        expect(projecteur.getProjecteurs().length).toBe(3);
        expect(vitesseDeBase(premier)).toBeGreaterThan(avant);
    });

});

describe('emptyProjecteurs', () => {
    test('retire les projecteurs, et remet la difficulté et le plafond à leur départ', () => {
        const depart = vitesseDeBase(ajouter());
        for (let i = 0; i < 30; i++) projecteur.addProjecteur();
        expect(vitesseDeBase(projecteur.getProjecteurs()[0])).toBeGreaterThan(depart);

        projecteur.emptyProjecteurs();
        expect(projecteur.getProjecteurs()).toEqual([]);
        const p = ajouter();
        expect(vitesseDeBase(p)).toBe(depart);
        // Le plafond est revenu à un projecteur.
        projecteur.addProjecteur();
        expect(projecteur.getProjecteurs()).toEqual([p]);
    });
});

describe('projectorDamage', () => {
    test("la tortue au centre de l'ellipse perd un point de fantôme, au plus tous les 250 ms", () => {
        placer(ajouter());
        const depart = player.ghostHp;
        projecteur.projectorDamage();
        expect(player.ghostHp).toBe(depart - 1);
        projecteur.projectorDamage();
        // Les images sont de 16 ms : le point suivant tombe à 250 ms, à une
        // image près.
        avancer(220);
        projecteur.projectorDamage();
        expect(player.ghostHp).toBe(depart - 1);
        avancer(60);
        projecteur.projectorDamage();
        expect(player.ghostHp).toBe(depart - 2);
    });

    test('chaque projecteur sur la tortue compte à part', () => {
        for (const p of jusqua(2)) placer(p);
        const depart = player.ghostHp;
        projecteur.projectorDamage();
        expect(player.ghostHp).toBe(depart - 2);
    });

    test("hors de l'ellipse, la tortue ne perd rien", () => {
        const p = ajouter();
        placer(p, [3 * p.r_x, 0]);
        const depart = player.ghostHp;
        projecteur.projectorDamage();
        placer(p, [0, 3 * p.r_x]);
        projecteur.projectorDamage();
        expect(player.ghostHp).toBe(depart);
    });

    // Le bord s'éprouve en des points du même côté de l'ellipse dessinée et de
    // celle des dégâts, centrée un demi petit axe plus haut (J-2026-12-01-E) :
    // cet écart ne s'affirme pas.
    test("la tortue perd un point juste en deçà du bord de l'ellipse, et rien juste au-delà", () => {
        const p = ajouter();
        const { r_x: a, r_y: b } = p;
        function perte(decalage) {
            placer(p, decalage);
            p.pauseUntil = 0;
            const depart = player.ghostHp;
            projecteur.projectorDamage();
            return depart - player.ghostHp;
        }
        for (const dedans of [[0.9 * a, b / 4], [-0.9 * a, b / 4], [0, 0.9 * b], [0, -0.45 * b]]) {
            expect(perte(dedans)).toBe(1);
        }
        for (const dehors of [[1.05 * a, b / 4], [-1.05 * a, b / 4], [0, 1.6 * b], [0, -1.1 * b]]) {
            expect(perte(dehors)).toBe(0);
        }
    });

    test('à zéro point de fantôme, la tortue sort du mode fantôme', () => {
        joueur.activateGhost();
        placer(ajouter());
        player.ghostHp = 1;
        projecteur.projectorDamage();
        expect(player.ghostHp).toBe(0);
        expect(joueur.getGhostStatus()).toBe(false);
        expect(projecteur.getProjecteurs()).toEqual([]);
    });
});

describe('updateProjecteurs', () => {
    test("sans cible, en tire une au-delà de la tortue, puis s'y dirige", () => {
        const p = ajouter();
        placer(p, [300, 120]);
        const depart = [p.x, p.y];
        // Un tirage à 0,5 annule l'erreur d'angle : la cible est sur la droite
        // qui va du projecteur à la tortue.
        tirages();
        projecteur.updateProjecteurs();
        Math.random.mockRestore();

        const [tx, ty] = tortue();
        const versTortue = [tx - depart[0], ty - depart[1]];
        const auDela = [p.target_X - tx, p.target_Y - ty];
        expect(versTortue[0] * auDela[1] - versTortue[1] * auDela[0]).toBeCloseTo(0, 6);
        expect(versTortue[0] * auDela[0] + versTortue[1] * auDela[1]).toBeGreaterThan(0);

        const pas = [p.x - depart[0], p.y - depart[1]];
        const versCible = [p.target_X - depart[0], p.target_Y - depart[1]];
        expect(Math.hypot(...pas)).toBeGreaterThan(0);
        expect(pas[0] * versCible[1] - pas[1] * versCible[0]).toBeCloseTo(0, 6);
        expect(pas[0] * versCible[0] + pas[1] * versCible[1]).toBeGreaterThan(0);
    });

    test("sa cible atteinte, s'arrête, l'oublie, puis en tire une autre", () => {
        const p = ajouter();
        placer(p, [300, 0]);
        const cible = [p.x + 1, p.y];
        [p.target_X, p.target_Y] = cible;
        const depart = [p.x, p.y];
        projecteur.updateProjecteurs();
        expect([p.x, p.y]).toEqual(depart);
        expect(p.target_X).toBeUndefined();
        expect(p.target_Y).toBeUndefined();
        expect([p.old_Target_X, p.old_Target_Y]).toEqual(cible);

        projecteur.updateProjecteurs();
        expect(p.target_X).toBeTypeOf('number');
        expect(p.target_Y).toBeTypeOf('number');
        expect([p.target_X, p.target_Y]).not.toEqual(cible);
    });

    test('loin de la tortue, accélère, et ses pas grandissent avec sa vitesse', () => {
        expect(jeu.getDeltaTime()).toBeGreaterThan(0);
        const p = ajouter();
        // Fait deux mises à jour depuis `decalage`, cible sur la tortue : la
        // première fixe la vitesse selon la distance, la seconde marche avec.
        function marcher(decalage) {
            placer(p, decalage);
            [p.target_X, p.target_Y] = tortue();
            projecteur.updateProjecteurs();
            const depart = [p.x, p.y];
            projecteur.updateProjecteurs();
            return { vitesse: p.speed, pas: distance([p.x, p.y], depart) };
        }
        const loin = marcher([plusGrandCote(), 0]);
        const pres = marcher([100, 0]);
        expect(loin.vitesse).toBeGreaterThan(pres.vitesse);
        expect(loin.pas / pres.pas).toBeCloseTo(loin.vitesse / pres.vitesse, 9);
    });
});

describe('updateProjecteurs : la source du faisceau', () => {
    // Fait tourner la partie `duree` ms à `hz` images par seconde, comme un
    // écran de cette fréquence, et appelle `chaqueImage` après chacune. Les
    // faux minuteurs donnent une image toutes les 16 ms : le temps de
    // l'appel, le test les remplace par des images à la milliseconde la plus
    // proche de k / hz s ; la partie mesure la durée de chacune.
    function tourner(hz, duree, chaqueImage) {
        const imageSuivante = globalThis.requestAnimationFrame;
        let actif = true;
        let debut;
        let k = 0;
        globalThis.requestAnimationFrame = (rappel) => {
            debut ??= Date.now();
            k += 1;
            return setTimeout(() => {
                rappel(Date.now());
                if (actif) chaqueImage();
            }, debut + Math.round((k * 1000) / hz) - Date.now());
        };
        try {
            avancer(duree);
        } finally {
            actif = false;
            globalThis.requestAnimationFrame = imageSuivante;
        }
    }

    // Pose un projecteur, la source de son faisceau à `ecart` px à sa gauche
    // à l'écran, et sa cible loin de lui.
    function poserASource(ecart) {
        const p = ajouter();
        placer(p, [0, 0]);
        p.x_ori = p.x + monde.world.x - ecart;
        [p.target_X, p.target_Y] = [p.x + 1000, p.y];
        return p;
    }

    // Une mise à jour, le projecteur tenu immobile : sa vitesse remise à zéro.
    function mettreAJourImmobile(p) {
        p.speed = 0;
        projecteur.updateProjecteurs();
    }

    // La vitesse que l'humain a choisie, en px par seconde de jeu (D-0025).
    const VITESSE_SOURCE = 30;

    test.each([60, 120])('avance de 30 px/s à %i images par seconde (D-0025)', (hz) => {
        const p = poserASource(500);
        const releves = [];
        tourner(hz, 2000, () => {
            mettreAJourImmobile(p);
            releves.push([jeu.elapsedTime, p.x_ori]);
        });
        // Les premières images mettent la cadence en route : la mesure part
        // de la dixième.
        expect(releves.length).toBeGreaterThan(hz);
        const [t0, x0] = releves[10];
        const [t1, x1] = releves.at(-1);
        expect(x1).toBeLessThan(p.x + monde.world.x);
        expect((x1 - x0) / (t1 - t0)).toBeCloseTo(VITESSE_SOURCE, 1);
    });

    test("s'arrête près de la position du projecteur à l'écran, sans osciller, la tortue ayant bougé", () => {
        // La tortue a bougé : le monde a glissé sous elle.
        const depart = { ...monde.world };
        monde.world.x += 400;
        monde.world.y -= 150;
        try {
            const p = poserASource(20);
            const ecran = p.x + monde.world.x;
            const positions = [];
            tourner(60, 2000, () => {
                mettreAJourImmobile(p);
                positions.push(p.x_ori);
            });
            // Elle avance vers le projecteur sans le dépasser, puis s'arrête à
            // un pixel au plus, et ne bouge plus.
            positions.forEach((x, i) => {
                expect(x).toBeLessThanOrEqual(ecran);
                if (i > 0) expect(x).toBeGreaterThanOrEqual(positions[i - 1]);
            });
            expect(ecran - positions.at(-1)).toBeLessThanOrEqual(1);
            expect(new Set(positions.slice(positions.length / 2)).size).toBe(1);
        } finally {
            Object.assign(monde.world, depart);
        }
    });
});

describe('updateTargets', () => {
    test('loin de la tortue, la cible recule du déplacement du monde ; près, elle reste ; sans cible, rien', () => {
        const [loin, pres, sansCible] = jusqua(3);
        placer(loin, [plusGrandCote(), 0]);
        placer(pres, [100, 0]);
        placer(sansCible, [plusGrandCote(), 0]);
        [loin.target_X, loin.target_Y] = [10, 20];
        [pres.target_X, pres.target_Y] = [30, 40];

        projecteur.updateTargets(7, -3);
        expect([loin.target_X, loin.target_Y]).toEqual([3, 23]);
        expect([pres.target_X, pres.target_Y]).toEqual([30, 40]);
        expect(sansCible.target_X).toBeUndefined();
        expect(sansCible.target_Y).toBeUndefined();
    });
});

describe('le premier projecteur du mode fantôme (game.js)', () => {
    // La partie tourne en mode fantôme jusqu'au premier projecteur, et rend
    // le temps qu'il a mis à venir, en millisecondes.
    function attenteDuPremier() {
        const debut = jeu.elapsedTime * 1000;
        for (let i = 0; i < 1000 && projecteur.getProjecteurs().length === 0; i++) avancer(16);
        expect(projecteur.getProjecteurs().length).toBe(1);
        return jeu.elapsedTime * 1000 - debut;
    }

    test("attend le même délai à chaque entrée en mode fantôme, même longtemps après la précédente (B-0004)", () => {
        // Hasard fixé : chaque délai tiré a la même valeur.
        tirages();
        try {
            joueur.activateGhost();
            const premiere = attenteDuPremier();
            joueur.deactivateGhost();
            // Plus longtemps hors du mode fantôme que l'attente d'un projecteur
            // au suivant.
            avancer(20000);
            joueur.activateGhost();
            const seconde = attenteDuPremier();
            joueur.deactivateGhost();

            // Le premier projecteur n'apparaît pas à l'entrée, mais des images
            // plus tard ; à l'image près, après le même délai.
            expect(premiere).toBeGreaterThan(100);
            expect(Math.abs(seconde - premiere)).toBeLessThanOrEqual(32);
        } finally {
            if (joueur.getGhostStatus()) joueur.deactivateGhost();
        }
    });
});
