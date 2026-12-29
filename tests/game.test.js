import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
// `settings.js` est le seul module qui se charge avant `game.js` (ADR-0001).
import { getSettings } from '../settings.js';
import { avancer, chargerPartieVide, enPartie, lancerPartie } from './partie.js';

// Les tests de ce fichier se suivent sur une même partie, dans l'ordre :
// le menu, le lancement, puis le temps de jeu, la difficulté et la pause.
// Chacun passe aussi lancé seul : ceux qui ont besoin d'une partie la lancent.
let jeu;
let pause;
let joueur;

const { initialDifficulty, difficultyIncreaseRate } = getSettings();
const logit = (p) => Math.log(p / (1 - p));
// La logistique de la difficulté passe 0,5 à cet instant, en secondes.
const MILIEU = -logit(initialDifficulty) / difficultyIncreaseRate;

beforeAll(async () => {
    jeu = await chargerPartieVide();
    pause = await import('../pause.js');
    joueur = await import('../player.js');
});

afterAll(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('au menu', () => {
    test("l'étape est le menu, le temps de jeu est nul", () => {
        expect(jeu.getStage()).toBe('menu');
        expect(jeu.timerTime).toBe(0);
        expect(jeu.elapsedTime).toBe(0);
    });

    test('la difficulté vaut la difficulté initiale des réglages', () => {
        expect(jeu.gameDifficulty()).toBeCloseTo(initialDifficulty, 12);
    });
});

describe('le lancement', () => {
    test("passe du menu à la transition, puis à la partie, dont l'horloge démarre", () => {
        jeu.changeStage('transition');
        avancer(200);
        expect(jeu.getStage()).toBe('transition');
        expect(jeu.startTime).toBeUndefined();

        const avant = Date.now();
        lancerPartie(jeu);
        expect(jeu.getStage()).toBe('game');
        expect(jeu.startTime).toBeGreaterThanOrEqual(avant);
        expect(jeu.timerTime).toBeGreaterThan(0);
        expect(pause.checkPause()).toBe(false);
    });
});

describe('le temps de jeu', () => {
    beforeAll(() => enPartie(jeu));

    test("avance avec l'horloge, image après image", () => {
        const debut = jeu.timerTime;
        avancer(1000);
        expect(jeu.timerTime - debut).toBeGreaterThan(0.95);
        expect(jeu.timerTime - debut).toBeLessThan(1.05);
        // Sans mode fantôme, le chrono est le temps écoulé.
        expect(jeu.timerTime).toBe(jeu.elapsedTime - jeu.delta);
    });

    test("getDeltaTime rend la durée d'une image, en secondes", () => {
        avancer(100);
        expect(jeu.getDeltaTime()).toBeGreaterThan(0);
        expect(jeu.getDeltaTime()).toBeLessThan(0.05);
    });

    test('addDeltaTimeDifficulty recule le départ, et le temps de jeu avec lui', () => {
        const depart = jeu.startTime;
        const debut = jeu.timerTime;
        jeu.addDeltaTimeDifficulty(1500);
        expect(jeu.startTime).toBe(depart + 1500);
        avancer(50);
        expect(jeu.timerTime - debut).toBeGreaterThan(-1.5);
        expect(jeu.timerTime - debut).toBeLessThan(-1.4);
    });

    test('addGhostTime retire du chrono le temps donné', () => {
        const delta = jeu.delta;
        jeu.addGhostTime(2);
        expect(jeu.delta).toBe(delta + 2);
        avancer(50);
        expect(jeu.timerTime).toBe(jeu.elapsedTime - jeu.delta);
    });

    test("le chrono s'arrête en mode fantôme, et reprend où il était à sa sortie", () => {
        // Hasard fixé : le premier projecteur, tiré vers 1,4 s, n'apparaît
        // pas pendant la seconde passée en mode fantôme.
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        try {
            const debut = jeu.timerTime;
            joueur.activateGhost();
            avancer(1000);
            expect(joueur.getGhostStatus()).toBe(true);
            expect(jeu.timerTime).toBe(debut);

            joueur.deactivateGhost();
            avancer(100);
            expect(jeu.timerTime - debut).toBeGreaterThan(0.05);
            expect(jeu.timerTime - debut).toBeLessThan(0.15);
        } finally {
            Math.random.mockRestore();
        }
    });
});

describe('la difficulté', () => {
    beforeAll(() => enPartie(jeu));

    test('suit la logistique des réglages : logit(d) = logit(d0) + taux × t', () => {
        for (let i = 0; i < 4; i++) {
            avancer(2500);
            const d = jeu.gameDifficulty();
            expect(logit(d)).toBeCloseTo(logit(initialDifficulty) + difficultyIncreaseRate * jeu.timerTime, 9);
        }
    });

    test.runIf(initialDifficulty < 0.5)('croît, passe 0,5 au milieu de la logistique et reste sous 1', () => {
        // Le temps déjà passé dépend des tests d'avant : le ramener au quart
        // du milieu, en reculant le départ, quels que soient les réglages.
        const recul = jeu.timerTime - MILIEU / 4;
        if (recul > 0) jeu.addDeltaTimeDifficulty(recul * 1000);
        else avancer(-recul * 1000);
        avancer(20);
        expect(jeu.timerTime).toBeLessThan(MILIEU / 2);

        // Par huitièmes du milieu, jusqu'aux sept huitièmes : sous 0,5, et croissante.
        const pas = Math.max(50, (MILIEU * 1000) / 8);
        let precedente = jeu.gameDifficulty();
        while (jeu.timerTime + pas / 1000 < (MILIEU * 7) / 8) {
            avancer(pas);
            const d = jeu.gameDifficulty();
            expect(d).toBeGreaterThan(precedente);
            precedente = d;
        }
        expect(jeu.timerTime).toBeLessThan(MILIEU);
        expect(jeu.gameDifficulty()).toBeLessThan(0.5);

        avancer((MILIEU - jeu.timerTime) * 1000 + pas);
        expect(jeu.timerTime).toBeGreaterThan(MILIEU);
        expect(jeu.gameDifficulty()).toBeGreaterThan(0.5);
        expect(jeu.gameDifficulty()).toBeLessThan(1);
    });
});

// La partie de ces tests n'a pas de vague : qu'aucun ennemi d'une vague ne
// naisse pendant la pause s'affirme avec les vagues (`elements.test.js`).
describe('la pause', () => {
    beforeAll(() => enPartie(jeu));

    test('pauseGame arrête le temps de jeu ; unpauseGame le reprend sans compter la pause', () => {
        const debut = jeu.timerTime;
        pause.pauseGame();
        expect(pause.checkPause()).toBe(true);
        avancer(5000);
        expect(jeu.timerTime).toBe(debut);
        expect(jeu.getStage()).toBe('game');

        pause.unpauseGame();
        expect(pause.checkPause()).toBe(false);
        avancer(100);
        expect(jeu.timerTime - debut).toBeGreaterThan(0.05);
        expect(jeu.timerTime - debut).toBeLessThan(0.15);
    });

    test("une absence de plus de deux secondes entre deux images met le jeu en pause, sans compter l'absence (checkQuit)", () => {
        avancer(100);
        const debut = jeu.timerTime;
        // L'onglet caché : l'horloge avance, mais aucune image ne tourne.
        vi.setSystemTime(Date.now() + 5000);
        avancer(20);
        expect(pause.checkPause()).toBe(true);
        expect(jeu.timerTime - debut).toBeLessThan(0.05);

        pause.unpauseGame();
        avancer(100);
        expect(pause.checkPause()).toBe(false);
        expect(jeu.timerTime - debut).toBeGreaterThan(0.05);
        expect(jeu.timerTime - debut).toBeLessThan(0.2);
    });

    test("une absence plus courte ne met pas en pause, et compte dans le temps de jeu (checkQuit)", () => {
        avancer(100);
        const debut = jeu.timerTime;
        vi.setSystemTime(Date.now() + 1000);
        avancer(20);
        expect(pause.checkPause()).toBe(false);
        expect(jeu.timerTime - debut).toBeGreaterThan(0.95);
        expect(jeu.timerTime - debut).toBeLessThan(1.1);
    });

    test('checkQuit appelé seul, après une longue absence, met en pause et recule le départ', () => {
        pause.checkQuit();
        const depart = jeu.startTime;
        vi.setSystemTime(Date.now() + 3000);
        pause.checkQuit();
        expect(pause.checkPause()).toBe(true);
        expect(jeu.startTime).toBe(depart + 3000);
        pause.unpauseGame();
    });
});
