import { afterEach, describe, expect, test, vi } from 'vitest';
// Le jeu se charge par son entrée (D-0005) : `game.js` avant tout autre module.
import { elapsedTime } from '../game.js';
import { getSettings } from '../settings.js';
import {
    findTangencyPoints,
    generateNormalRandom,
    getExponentialRandom,
    getNormalRandom,
    getRandomPointInCircle,
    getScale,
    isInsideRect,
    isPhone,
    now,
    randomBool,
} from '../utils.js';

// Les tirages se fixent en remplaçant `Math.random` (ADR-0001) ; chaque test
// rend ensuite le vrai hasard et le vrai navigateur.
function tirages(...valeurs) {
    const espion = vi.spyOn(Math, 'random');
    for (const valeur of valeurs) espion.mockReturnValueOnce(valeur);
    return espion;
}

// Un appareil simulé : son agent utilisateur et, au choix, le toucher. jsdom
// a le toucher (`ontouchstart`, sur un prototype de `window`) mais pas
// `navigator.maxTouchPoints` : l'appareil sans toucher retire le premier,
// rendu après chaque test.
const aRendre = [];
function simulerAppareil({ agent, toucher }) {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(agent);
    if (toucher) return;
    let porteur = window;
    while (porteur && !Object.hasOwn(porteur, 'ontouchstart')) porteur = Object.getPrototypeOf(porteur);
    if (!porteur) return;
    const descripteur = Object.getOwnPropertyDescriptor(porteur, 'ontouchstart');
    delete porteur.ontouchstart;
    aRendre.push(() => Object.defineProperty(porteur, 'ontouchstart', descripteur));
}

const AGENT_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148';
const AGENT_ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36';
const AGENT_ORDINATEUR = 'Mozilla/5.0 (X11; Linux x86_64) Firefox/133.0';

afterEach(() => {
    vi.restoreAllMocks();
    while (aRendre.length > 0) aRendre.pop()();
});

describe('now', () => {
    test('donne le temps de jeu en millisecondes, nul tant que la partie ne tourne pas', () => {
        expect(now()).toBe(elapsedTime * 1000);
        expect(now()).toBe(0);
    });
});

// Box-Muller : z = √(−2 ln u1) · cos(2π u2), puis z · écart type + moyenne.
// u1 = e^(−1/2) donne √(−2 ln u1) = 1 : z vaut alors cos(2π u2).
// Un tirage u1 nul, dont le logarithme est infini, se refait (B-0011).
describe.each([
    ['generateNormalRandom', generateNormalRandom],
    ['getNormalRandom', getNormalRandom],
])('%s', (_nom, tirer) => {
    const U1_UNITE = Math.exp(-0.5);

    test('rend la moyenne plus un écart type quand z vaut 1', () => {
        tirages(U1_UNITE, 0);
        expect(tirer(2000, 500)).toBeCloseTo(2500, 9);
    });

    test('rend la moyenne moins un écart type quand z vaut −1', () => {
        tirages(U1_UNITE, 0.5);
        expect(tirer(2000, 500)).toBeCloseTo(1500, 9);
    });

    test('rend la moyenne quand z vaut 0', () => {
        tirages(U1_UNITE, 0.25);
        expect(tirer(8, 3)).toBeCloseTo(8, 9);
    });

    test('suit la loi normale : z = 2 pour u1 = e^(−2), u2 = 0', () => {
        tirages(Math.exp(-2), 0);
        expect(tirer(10, 1.5)).toBeCloseTo(13, 9);
    });

    test('ne s\'écarte pas de la moyenne quand l\'écart type est nul', () => {
        tirages(0.3, 0.7);
        expect(tirer(42, 0)).toBe(42);
    });

    test('refait un tirage u1 nul : la valeur reste finie, tirée du tirage suivant (B-0011)', () => {
        tirages(0, U1_UNITE, 0);
        expect(tirer(2000, 500)).toBeCloseTo(2500, 9);
        tirages(0, 0, Math.exp(-2), 0);
        expect(tirer(10, 1.5)).toBeCloseTo(13, 9);
    });
});

describe('getExponentialRandom', () => {
    test('rend 0 pour un tirage nul', () => {
        tirages(0);
        expect(getExponentialRandom(2)).toBeCloseTo(0, 12);
    });

    test('rend la moyenne 1/λ pour le tirage 1 − e^(−1)', () => {
        tirages(1 - Math.exp(-1));
        expect(getExponentialRandom(4)).toBeCloseTo(0.25, 12);
    });

    test('croît avec le tirage et décroît avec λ', () => {
        tirages(0.2, 0.8, 0.8);
        const petit = getExponentialRandom(1);
        const grand = getExponentialRandom(1);
        const grandLambda = getExponentialRandom(3);
        expect(petit).toBeLessThan(grand);
        expect(grandLambda).toBeCloseTo(grand / 3, 12);
    });
});

describe('randomBool', () => {
    test('rend vrai si le tirage est strictement sous p', () => {
        tirages(0.3, 0.3, 0.3);
        expect(randomBool(0.5)).toBe(true);
        expect(randomBool(0.3)).toBe(false);
        expect(randomBool(0.1)).toBe(false);
    });

    test('rend toujours faux pour p = 0, toujours vrai pour p = 1', () => {
        tirages(0, 0.999999);
        expect(randomBool(0)).toBe(false);
        expect(randomBool(1)).toBe(true);
    });
});

describe('getRandomPointInCircle', () => {
    // Le premier tirage donne l'angle, le second la distance au centre.
    test('le tirage de distance nul rend le centre', () => {
        tirages(0.3, 0);
        const [x, y] = getRandomPointInCircle(100, -40, 75);
        expect(x).toBeCloseTo(100, 9);
        expect(y).toBeCloseTo(-40, 9);
    });

    test('le tirage de distance maximal rend un point du cercle, dans la direction du premier tirage', () => {
        tirages(0, 1);
        expect(getRandomPointInCircle(100, -40, 75)).toEqual([175, -40]);
        tirages(0.25, 1);
        const [x, y] = getRandomPointInCircle(100, -40, 75);
        expect(x).toBeCloseTo(100, 9);
        expect(y).toBeCloseTo(35, 9);
    });

    test('la distance croît avec le second tirage et reste dans le cercle', () => {
        let precedente = -1;
        for (const tirage of [0.01, 0.1, 0.3, 0.5, 0.7, 0.9, 0.99]) {
            tirages(0.125, tirage);
            const [x, y] = getRandomPointInCircle(0, 0, 50);
            const distance = Math.hypot(x, y);
            expect(distance).toBeGreaterThan(precedente);
            expect(distance).toBeLessThanOrEqual(50);
            expect(Math.atan2(y, x)).toBeCloseTo(Math.PI / 4, 9);
            precedente = distance;
        }
    });

    test('place les points vers le bord plus qu\'un tirage uniforme sur le disque (B-0012, point 7)', () => {
        // Sur un disque uniforme, la distance médiane vaut r/√2.
        tirages(0, 0.5);
        const [x] = getRandomPointInCircle(0, 0, 1);
        expect(x).toBeGreaterThan(1 / Math.SQRT2);
    });
});

describe('isPhone', () => {
    test("rend faux dans le navigateur des tests, dont l'agent n'est pas mobile", () => {
        expect(isPhone()).toBe(false);
    });

    test.each([
        ['un iPhone tactile', AGENT_IPHONE, true, true],
        ['un Android tactile', AGENT_ANDROID, true, true],
        ['un agent mobile sans toucher', AGENT_IPHONE, false, false],
        ['un ordinateur tactile', AGENT_ORDINATEUR, true, false],
        ['un ordinateur sans toucher', AGENT_ORDINATEUR, false, false],
    ])('%s : %s', (_cas, agent, toucher, attendu) => {
        simulerAppareil({ agent, toucher });
        expect(isPhone()).toBe(attendu);
    });
});

describe('getScale', () => {
    test("rend l'échelle d'ordinateur des réglages sur un ordinateur", () => {
        simulerAppareil({ agent: AGENT_ORDINATEUR, toucher: false });
        expect(getScale()).toBe(getSettings().desktopScale);
    });

    test("rend l'échelle de téléphone des réglages sur un téléphone", () => {
        simulerAppareil({ agent: AGENT_IPHONE, toucher: true });
        expect(getScale()).toBe(getSettings().phoneScale);
    });
});

describe('findTangencyPoints', () => {
    // Le faisceau d'un projecteur part de son origine et touche son ellipse
    // aux deux bouts de son axe horizontal, où que soit l'origine.
    test.each([
        ['origine au-dessus', 300, -200],
        ['origine à gauche', -500, 120],
        ['origine au centre', 150, 100],
    ])("rend les deux bouts de l'axe horizontal de l'ellipse (%s)", (_cas, xOri, yOri) => {
        const points = findTangencyPoints(xOri, yOri, 150, 100, 60, 20);
        expect(points).toHaveLength(2);
        const [gauche, droite] = points;
        expect(gauche.theta).toBe(Math.PI);
        expect(gauche.X_t).toBeCloseTo(90, 9);
        expect(gauche.Y_t).toBeCloseTo(100, 9);
        expect(droite.theta).toBe(0);
        expect(droite.X_t).toBeCloseTo(210, 9);
        expect(droite.Y_t).toBeCloseTo(100, 9);
    });
});

describe('isInsideRect', () => {
    const rect = { x: 10, y: 20, width: 100, height: 50 };

    test('rend vrai à l\'intérieur et sur les bords', () => {
        expect(isInsideRect(60, 45, rect)).toBe(true);
        expect(isInsideRect(10, 20, rect)).toBe(true);
        expect(isInsideRect(110, 70, rect)).toBe(true);
        expect(isInsideRect(10, 70, rect)).toBe(true);
    });

    test.each([
        ['à gauche', 9.9, 45],
        ['à droite', 110.1, 45],
        ['au-dessus', 60, 19.9],
        ['au-dessous', 60, 70.1],
    ])('rend faux %s', (_cote, x, y) => {
        expect(isInsideRect(x, y, rect)).toBe(false);
    });
});
