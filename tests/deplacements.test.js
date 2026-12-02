import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
// `settings.js` est le seul module qui se charge avant `game.js` (ADR-0001).
import { getSettings } from '../settings.js';
import { avancer, chargerPartieVide, lancerPartie } from './partie.js';

// Une même partie, sans apparition, sert à tous les tests. Les touches
// passent par les écouteurs que la partie pose sur la fenêtre, le joystick
// par les évènements de la souris et des doigts, posés sur le canvas ;
// chaque test appelle lui-même les fonctions qu'il observe, entre deux
// images.

const { entities } = getSettings();

let jeu;
let joueur;
let player;
let input;
let joystick;
let monde;
let elements;
let projecteur;
let canvas;

beforeAll(async () => {
    jeu = await chargerPartieVide();
    joueur = await import('../player.js');
    input = await import('../input.js');
    joystick = await import('../joystick.js');
    monde = await import('../world.js');
    elements = await import('../elements.js');
    projecteur = await import('../projecteur.js');
    canvas = await import('../canvas.js');
    player = joueur.player;
    lancerPartie(jeu);
});

afterAll(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

const TOUCHES = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'd', 'q', 'z', 's'];

// Une touche, telle que l'envoie un clavier AZERTY : son caractère (`key`) et
// sa place (`code`), celle d'un clavier QWERTY, où « z » est à la place du W.
const AZERTY = { z: 'KeyW', q: 'KeyA', s: 'KeyS', d: 'KeyD' };
const toucheAzerty = (type, key) => new KeyboardEvent(type, { key, code: AZERTY[key] ?? key });

const appuyer = (...touches) => {
    for (const key of touches) window.dispatchEvent(toucheAzerty('keydown', key));
};
const relacher = (...touches) => {
    for (const key of touches) window.dispatchEvent(toucheAzerty('keyup', key));
};

// Le joystick se pose où la souris s'enfonce, et pointe où elle va. Ses
// évènements, comme ceux d'un navigateur, remontent jusqu'à la fenêtre et
// disent les boutons enfoncés (`buttons`) : le gauche, sauf au relâchement.
const souris = (type, x, y, { cible = canvas.canvas, buttons = type === 'mouseup' ? 0 : 1 } = {}) =>
    cible.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, buttons, bubbles: true }));
const CENTRE = [200, 200];
function pousserJoystick([dx, dy]) {
    souris('mousedown', ...CENTRE);
    souris('mousemove', CENTRE[0] + dx, CENTRE[1] + dy);
}
const leverJoystick = () => souris('mouseup', ...CENTRE);

// Un évènement tactile, tel que l'envoie un écran : `touches`, les doigts
// posés, `changedTouches`, ceux qu'il concerne. jsdom n'a pas `Touch` : un
// doigt est un objet qui en porte les champs que lit le jeu.
const doigt = (identifier, clientX, clientY) => ({ identifier, clientX, clientY });
function toucher(type, concernes, poses) {
    const evenement = new TouchEvent(type, { bubbles: true, cancelable: true });
    Object.defineProperty(evenement, 'changedTouches', { value: concernes });
    Object.defineProperty(evenement, 'touches', { value: poses });
    canvas.canvas.dispatchEvent(evenement);
}
const leverDoigts = () => toucher('touchcancel', [doigt(0, 0, 0), doigt(1, 0, 0)], []);

beforeEach(() => {
    if (joueur.getGhostStatus()) joueur.deactivateGhost();
    Object.assign(player, { InvincibleUntil: 0, speedUntil: 0, eating: false });
});

afterEach(() => {
    relacher(...TOUCHES);
    leverJoystick();
    leverDoigts();
});

const maintenant = () => jeu.elapsedTime * 1000;

// Le déplacement du monde par un appel à `updateMovement`.
function deplacement() {
    const [x, y] = [monde.world.x, monde.world.y];
    input.updateMovement();
    return [monde.world.x - x, monde.world.y - y];
}

// La distance que parcourt la tortue en une image, multipliée par `facteur`.
function pas(facteur = 1) {
    const pasDeTemps = jeu.getDeltaTime();
    expect(pasDeTemps).toBeGreaterThan(0);
    return player.speed * facteur * pasDeTemps;
}

function verifierDeplacement([dx, dy], [ex, ey]) {
    expect(dx).toBeCloseTo(ex, 9);
    expect(dy).toBeCloseTo(ey, 9);
}

describe('le clavier : updateMovement, keyDownHandler et keyUpHandler', () => {
    // Le monde glisse à l'opposé de la tortue, qui reste au centre.
    test.each([
        ['ArrowRight', 'la droite', [-1, 0]],
        ['d', 'la droite', [-1, 0]],
        ['ArrowLeft', 'la gauche', [1, 0]],
        ['q', 'la gauche', [1, 0]],
        ['ArrowUp', 'le haut', [0, 1]],
        ['z', 'le haut', [0, 1]],
        ['ArrowDown', 'le bas', [0, -1]],
        ['s', 'le bas', [0, -1]],
    ])('« %s » fait aller la tortue vers %s, à sa vitesse', (touche, _sens, [ux, uy]) => {
        appuyer(touche);
        const v = pas();
        verifierDeplacement(deplacement(), [ux * v, uy * v]);
    });

    test.each([
        [['ArrowUp', 'ArrowRight'], [-1, 1]],
        [['ArrowUp', 'ArrowLeft'], [1, 1]],
        [['ArrowDown', 'ArrowRight'], [-1, -1]],
        [['ArrowDown', 'ArrowLeft'], [1, -1]],
        [['z', 'd'], [-1, 1]],
        [['z', 'q'], [1, 1]],
        [['s', 'd'], [-1, -1]],
        [['s', 'q'], [1, -1]],
    ])('%j : la diagonale va à la même vitesse', (touches, [ux, uy]) => {
        appuyer(...touches);
        const v = pas() / Math.SQRT2;
        verifierDeplacement(deplacement(), [ux * v, uy * v]);
    });

    test('deux touches opposées se compensent ; une touche relâchée ne déplace plus', () => {
        appuyer('ArrowRight', 'ArrowLeft');
        verifierDeplacement(deplacement(), [0, 0]);
        relacher('ArrowLeft');
        verifierDeplacement(deplacement(), [-pas(), 0]);
        relacher('ArrowRight');
        verifierDeplacement(deplacement(), [0, 0]);
    });

    test("pendant l'invincibilité, la vitesse est multipliée par celle de l'étoile", () => {
        player.InvincibleUntil = maintenant() + 10000;
        appuyer('ArrowLeft');
        verifierDeplacement(deplacement(), [pas(entities.star.speedMultiplier), 0]);
    });

    test("en mode fantôme, par celle du fantôme ; accélérée par une étoile, par celle de l'étoile en mode fantôme", () => {
        joueur.activateGhost();
        try {
            appuyer('ArrowUp');
            verifierDeplacement(deplacement(), [0, pas(entities.ghost.speedMultiplier)]);
            player.speedUntil = maintenant() + 10000;
            verifierDeplacement(deplacement(), [0, pas(entities.star.speedMultiplierGhost)]);
        } finally {
            joueur.deactivateGhost();
        }
    });

    test.runIf(entities.star.speedMultiplierGhost !== entities.ghost.speedMultiplier)(
        "le bonus d'une étoile prise en mode fantôme s'éteint à sa sortie : rentrée avant son terme, la tortue va à la vitesse du fantôme (B-0011)",
        () => {
            joueur.activateGhost();
            try {
                appuyer('ArrowUp');
                // Une étoile prise en mode fantôme accélère la tortue pour
                // la durée des réglages (elements.js).
                const terme = maintenant() + entities.star.speedDuration * 1000;
                player.speedUntil = terme;
                verifierDeplacement(deplacement(), [0, pas(entities.star.speedMultiplierGhost)]);

                joueur.deactivateGhost();
                avancer(1000);
                joueur.activateGhost();
                expect(maintenant()).toBeLessThan(terme);
                verifierDeplacement(deplacement(), [0, pas(entities.ghost.speedMultiplier)]);
            } finally {
                joueur.deactivateGhost();
            }
        },
    );
});

describe('le clavier : updateDirection', () => {
    test.each([
        [['ArrowRight'], 'd'],
        [['ArrowLeft'], 'g'],
        [['ArrowUp'], 'h'],
        [['ArrowDown'], 'b'],
        [['ArrowUp', 'ArrowRight'], 'hd'],
        [['ArrowUp', 'ArrowLeft'], 'hg'],
        [['ArrowDown', 'ArrowRight'], 'bd'],
        [['ArrowDown', 'ArrowLeft'], 'bg'],
        [['z', 'd'], 'hd'],
        [['s', 'q'], 'bg'],
    ])('%j tourne la tortue vers « %s »', (touches, direction) => {
        player.direction = 'x';
        appuyer(...touches);
        input.updateDirection();
        expect(player.direction).toBe(direction);
    });

    test('sans touche, la tortue garde sa direction', () => {
        player.direction = 'hg';
        input.updateDirection();
        expect(player.direction).toBe('hg');
    });
});

describe('le clavier : les touches par leur place, et releaseAllKeys quand la fenêtre perd la main (B-0002)', () => {
    // Une touche se reconnaît par sa place (`code`), pas par son caractère
    // (`key`), que Maj et Verr. Maj changent (D-0024).
    const touche = (type, key, code, options = {}) =>
        window.dispatchEvent(new KeyboardEvent(type, { key, code, ...options }));

    test.each([
        ['Maj', { shiftKey: true }],
        ['Verr. Maj', { modifierCapsLock: true }],
    ])('relâchée sous %s, une lettre de déplacement arrête la tortue', (_cas, options) => {
        touche('keydown', 'd', 'KeyD');
        verifierDeplacement(deplacement(), [-pas(), 0]);
        touche('keyup', 'D', 'KeyD', options);
        verifierDeplacement(deplacement(), [0, 0]);
        player.currentImage = 2;
        input.updateStatic();
        expect(player.currentImage).toBe(0);
    });

    // Aux places de ZQSD d'un clavier AZERTY : Z, Q, S, D sous Verr. Maj, et
    // W, A, S, D sur un clavier QWERTY.
    test.each([
        ['Z', 'KeyW', [0, 1], 'h'],
        ['w', 'KeyW', [0, 1], 'h'],
        ['Q', 'KeyA', [1, 0], 'g'],
        ['a', 'KeyA', [1, 0], 'g'],
        ['S', 'KeyS', [0, -1], 'b'],
        ['D', 'KeyD', [-1, 0], 'd'],
    ])('« %s », à la place %s, déplace et tourne la tortue comme ZQSD', (key, code, [ux, uy], direction) => {
        touche('keydown', key, code, { modifierCapsLock: key !== key.toLowerCase() });
        const v = pas();
        verifierDeplacement(deplacement(), [ux * v, uy * v]);
        player.direction = 'x';
        input.updateDirection();
        expect(player.direction).toBe(direction);
        touche('keyup', key, code);
    });

    test("le caractère « z » ailleurs qu'à sa place AZERTY, comme sur un clavier QWERTY, ne déplace pas la tortue", () => {
        touche('keydown', 'z', 'KeyZ');
        verifierDeplacement(deplacement(), [0, 0]);
        touche('keyup', 'z', 'KeyZ');
    });

    // Verr. Num éteint, le pavé numérique envoie des flèches, à ses propres
    // places ; allumé, des chiffres, qui ne déplacent pas la tortue.
    test.each([
        ['Numpad6', 'ArrowRight', '6', [-1, 0]],
        ['Numpad4', 'ArrowLeft', '4', [1, 0]],
        ['Numpad8', 'ArrowUp', '8', [0, 1]],
        ['Numpad2', 'ArrowDown', '2', [0, -1]],
    ])('la touche %s du pavé numérique, qui envoie « %s », déplace la tortue, et se relâche par sa place', (code, fleche, chiffre, [ux, uy]) => {
        touche('keydown', fleche, code);
        const v = pas();
        verifierDeplacement(deplacement(), [ux * v, uy * v]);
        touche('keyup', chiffre, code);
        verifierDeplacement(deplacement(), [0, 0]);
        touche('keydown', chiffre, code);
        verifierDeplacement(deplacement(), [0, 0]);
        touche('keyup', chiffre, code);
    });

    test('la fenêtre qui perd la main relâche toutes les touches', () => {
        appuyer('ArrowUp', 'q');
        const v = pas() / Math.SQRT2;
        verifierDeplacement(deplacement(), [v, v]);
        window.dispatchEvent(new FocusEvent('blur'));
        verifierDeplacement(deplacement(), [0, 0]);
        player.currentImage = 2;
        input.updateStatic();
        expect(player.currentImage).toBe(0);
    });
});

describe('updateStatic', () => {
    test("à l'arrêt, la tortue prend son image immobile ; en marche, elle repart de la première", () => {
        player.currentImage = 3;
        input.updateStatic();
        expect(player.currentImage).toBe(0);
        appuyer('q');
        input.updateStatic();
        expect(player.currentImage).toBe(1);
        relacher('q');
        pousserJoystick([0, -40]);
        player.currentImage = 0;
        input.updateStatic();
        expect(player.currentImage).toBe(1);
    });

    test("pendant un repas ou en mode fantôme, l'image ne change pas", () => {
        player.eating = true;
        player.currentImage = 3;
        input.updateStatic();
        expect(player.currentImage).toBe(3);
        player.eating = false;

        joueur.activateGhost();
        try {
            player.currentImage = 2;
            input.updateStatic();
            expect(player.currentImage).toBe(2);
        } finally {
            joueur.deactivateGhost();
        }
    });
});

describe('le joystick : getAngle et getDirection', () => {
    test('sans clic, le joystick ne donne ni angle ni direction', () => {
        expect(joystick.getAngle()).toBeUndefined();
        expect(joystick.getDirection()).toBeUndefined();
    });

    // L'axe vertical de l'écran descend : l'angle du joystick monte.
    test.each([
        [[100, 0], 'd'],
        [[-100, 0], 'g'],
        [[0, -100], 'h'],
        [[0, 100], 'b'],
        [[100, -100], 'hd'],
        [[-100, -100], 'hg'],
        [[100, 100], 'bd'],
        [[-100, 100], 'bg'],
    ])('poussé de %j, il pointe vers « %s », et la tortue s\'y tourne', (decalage, direction) => {
        pousserJoystick(decalage);
        expect(joystick.getAngle()).toBeCloseTo(-Math.atan2(decalage[1], decalage[0]), 12);
        expect(joystick.getDirection()).toBe(direction);
        appuyer('ArrowDown');
        input.updateDirection();
        expect(player.direction).toBe(direction);
    });

    test('relâché, il ne donne plus ni angle ni direction', () => {
        pousserJoystick([30, -60]);
        expect(joystick.getAngle()).toBeTypeOf('number');
        leverJoystick();
        expect(joystick.getAngle()).toBeUndefined();
        expect(joystick.getDirection()).toBeUndefined();
    });
});

describe('le joystick : updateMovement', () => {
    // Pile à droite, l'angle est nul : il vaut la flèche droite, au-dedans
    // comme au-delà du rayon du joystick (B-0001).
    test.each([
        [[100, 0], ['ArrowRight']],
        [[30, 0], ['ArrowRight']],
        [[-100, 0], ['ArrowLeft']],
        [[0, -100], ['ArrowUp']],
        [[0, 100], ['ArrowDown']],
        [[100, -100], ['ArrowUp', 'ArrowRight']],
        [[-100, -100], ['ArrowUp', 'ArrowLeft']],
        [[100, 100], ['ArrowDown', 'ArrowRight']],
        [[-100, 100], ['ArrowDown', 'ArrowLeft']],
    ])('poussé de %j, il déplace le monde comme %j', (decalage, touches) => {
        appuyer(...touches);
        const parTouches = deplacement();
        relacher(...touches);
        pousserJoystick(decalage);
        verifierDeplacement(deplacement(), parTouches);
    });

    test('dans toute direction, la tortue va à sa vitesse vers où il pointe, quelles que soient les touches', () => {
        for (const decalage of [[37, -12], [-5, 80], [64, 64], [-90, -20]]) {
            pousserJoystick(decalage);
            appuyer('ArrowRight');
            const v = pas() / Math.hypot(...decalage);
            verifierDeplacement(deplacement(), [-decalage[0] * v, -decalage[1] * v]);
            relacher('ArrowRight');
            leverJoystick();
        }
    });

    // `Math.atan2(0, 0)` vaut 0, comme pile à droite : au centre, le joystick
    // ne pointe nulle part, et la tortue reste immobile (B-0001, D-0018).
    test('ramené pile au centre, il ne donne aucun angle et ne déplace pas le monde', () => {
        pousserJoystick([40, 10]);
        expect(joystick.getAngle()).toBeTypeOf('number');
        souris('mousemove', ...CENTRE);
        expect(joystick.getAngle()).toBeUndefined();
        verifierDeplacement(deplacement(), [0, 0]);
    });
});

describe('le joystick à la souris, hors du canvas (B-0003)', () => {
    // Un glisser commencé dans le canvas se suit sur toute la page, et finit
    // au relâchement, où qu'il ait lieu (D-0023).
    const page = { cible: document.body };
    const aDroiteDuCanvas = () => [canvas.getWidth() + 200, CENTRE[1]];

    test('relâchée hors du canvas, la souris arrête la tortue', () => {
        pousserJoystick([40, 0]);
        souris('mousemove', ...aDroiteDuCanvas(), page);
        souris('mouseup', ...aDroiteDuCanvas(), page);
        expect(joystick.getAngle()).toBeUndefined();
        verifierDeplacement(deplacement(), [0, 0]);
    });

    test('pendant un glisser sorti du canvas, la tortue suit la direction de la souris', () => {
        pousserJoystick([40, 0]);
        souris('mousemove', CENTRE[0], -200, page);
        expect(joystick.getDirection()).toBe('h');
        verifierDeplacement(deplacement(), [0, pas()]);
        souris('mousemove', CENTRE[0] + 500, canvas.getHeight() + 300, page);
        expect(joystick.getDirection()).toBe('bd');
    });

    test('relâchée dehors, la souris qui repasse sur le canvas sans bouton ne dirige pas la tortue', () => {
        pousserJoystick([40, 0]);
        souris('mousemove', ...aDroiteDuCanvas(), page);
        souris('mouseup', ...aDroiteDuCanvas(), page);
        souris('mousemove', CENTRE[0], CENTRE[1] + 40, { buttons: 0 });
        expect(joystick.getAngle()).toBeUndefined();
        verifierDeplacement(deplacement(), [0, 0]);
    });

    test("sans bouton, la souris ne dirige pas la tortue, même quand son relâchement s'est perdu", () => {
        pousserJoystick([40, 0]);
        souris('mousemove', ...aDroiteDuCanvas(), page);
        souris('mousemove', CENTRE[0], CENTRE[1] + 40, { buttons: 0 });
        expect(joystick.getAngle()).toBeUndefined();
        verifierDeplacement(deplacement(), [0, 0]);
    });
});

describe('le joystick tactile : renderJoystick, getAngle et getDirection (B-0006)', () => {
    // Le canvas, centré dans la page, n'en touche pas le coin : son bord est
    // à (150, 50) de celui de l'écran.
    const BORD = [150, 50];
    const surEcran = ([x, y]) => [x + BORD[0], y + BORD[1]];
    beforeEach(() => {
        vi.spyOn(canvas.canvas, 'getBoundingClientRect').mockReturnValue({
            x: BORD[0], y: BORD[1], left: BORD[0], top: BORD[1],
            right: BORD[0] + canvas.getWidth(), bottom: BORD[1] + canvas.getHeight(),
            width: canvas.getWidth(), height: canvas.getHeight(),
        });
    });
    afterEach(() => {
        canvas.canvas.getBoundingClientRect.mockRestore();
    });

    // Les centres des deux cercles que dessine `renderJoystick` : le fixe,
    // puis celui qui bouge.
    function centresDessines() {
        const centres = [];
        canvas.ctx.arc = (x, y) => centres.push([x, y]);
        try {
            joystick.renderJoystick();
        } finally {
            delete canvas.ctx.arc;
        }
        return centres;
    }

    test('un doigt posé dessine le joystick centré sous lui, et le doigt qui glisse y entraîne le cercle mobile', () => {
        const pose = surEcran(CENTRE);
        toucher('touchstart', [doigt(0, ...pose)], [doigt(0, ...pose)]);
        expect(centresDessines()).toEqual([CENTRE, CENTRE]);
        const glisse = surEcran([CENTRE[0] + 20, CENTRE[1] - 10]);
        toucher('touchmove', [doigt(0, ...glisse)], [doigt(0, ...glisse)]);
        expect(centresDessines()).toEqual([CENTRE, [CENTRE[0] + 20, CENTRE[1] - 10]]);
    });

    test.each([
        [[40, -40], 'hd'],
        [[-60, 0], 'g'],
        [[0, 70], 'b'],
    ])('un doigt qui glisse de %j dirige la tortue vers « %s », à sa vitesse', ([dx, dy], direction) => {
        const pose = surEcran(CENTRE);
        const glisse = surEcran([CENTRE[0] + dx, CENTRE[1] + dy]);
        toucher('touchstart', [doigt(0, ...pose)], [doigt(0, ...pose)]);
        toucher('touchmove', [doigt(0, ...glisse)], [doigt(0, ...glisse)]);
        expect(joystick.getDirection()).toBe(direction);
        expect(joystick.getAngle()).toBeCloseTo(-Math.atan2(dy, dx), 12);
        const v = pas() / Math.hypot(dx, dy);
        verifierDeplacement(deplacement(), [-dx * v, -dy * v]);
    });
});

describe('le joystick : le coin (0, 0) du canvas et le second doigt (B-0011)', () => {
    // Le coin du canvas est une position comme une autre : le joystick s'y
    // pose, la souris comme le doigt.
    test.each([
        ['un clic', () => souris('mousedown', 0, 0), (x, y) => souris('mousemove', x, y)],
        [
            'un doigt',
            () => toucher('touchstart', [doigt(0, 0, 0)], [doigt(0, 0, 0)]),
            (x, y) => toucher('touchmove', [doigt(0, x, y)], [doigt(0, x, y)]),
        ],
    ])('%s posé au pixel (0, 0) du canvas pilote la tortue', (_cas, poser, glisser) => {
        poser();
        glisser(40, 0);
        expect(joystick.getDirection()).toBe('d');
        verifierDeplacement(deplacement(), [-pas(), 0]);
        glisser(0, 40);
        expect(joystick.getDirection()).toBe('b');
    });

    test('lever un second doigt laisse le premier diriger la tortue, que le second ne dirige pas', () => {
        const premier = (x, y) => doigt(0, x, y);
        const second = (x, y) => doigt(1, x, y);
        toucher('touchstart', [premier(...CENTRE)], [premier(...CENTRE)]);
        toucher('touchmove', [premier(CENTRE[0] + 40, CENTRE[1])], [premier(CENTRE[0] + 40, CENTRE[1])]);
        toucher('touchstart', [second(600, 400)], [premier(CENTRE[0] + 40, CENTRE[1]), second(600, 400)]);
        toucher('touchmove', [second(600, 100)], [premier(CENTRE[0] + 40, CENTRE[1]), second(600, 100)]);
        expect(joystick.getDirection()).toBe('d');

        toucher('touchend', [second(600, 100)], [premier(CENTRE[0] + 40, CENTRE[1])]);
        expect(joystick.getDirection()).toBe('d');
        verifierDeplacement(deplacement(), [-pas(), 0]);

        toucher('touchmove', [premier(CENTRE[0], CENTRE[1] - 40)], [premier(CENTRE[0], CENTRE[1] - 40)]);
        expect(joystick.getDirection()).toBe('h');
        toucher('touchend', [premier(CENTRE[0], CENTRE[1] - 40)], []);
        expect(joystick.getAngle()).toBeUndefined();
    });
});

describe('updateWorldPosition, avec updateEnemiesPosition et updateTargets', () => {
    // Une entité est à l'écran en `x - world.x`, un projecteur en `x + world.x`.
    const ecranEntite = (x, y) => [x - monde.world.x, y - monde.world.y];
    const ecranProjecteur = (x, y) => [x + monde.world.x, y + monde.world.y];

    test("déplace le monde, et à l'écran chaque entité, sa base et sa cible, d'autant", () => {
        const [x, y] = [player.x + monde.world.x, player.y + monde.world.y];
        elements.spawnEnemy('food', [x + 120, y - 80]);
        const nourriture = elements.getEntities().at(-1);
        elements.spawnEnemy('enemy', [x - 150, y + 60]);
        const ennemi = elements.getEntities().at(-1);
        [nourriture.targetX, nourriture.targetY] = [x + 140, y - 70];
        try {
            const monde0 = [monde.world.x, monde.world.y];
            const avant = (e) => [ecranEntite(e.x, e.y), ecranEntite(e.baseX, e.baseY)];
            const [n0, e0] = [avant(nourriture), avant(ennemi)];
            const cible0 = ecranEntite(nourriture.targetX, nourriture.targetY);

            monde.updateWorldPosition(7, -3);
            expect([monde.world.x - monde0[0], monde.world.y - monde0[1]]).toEqual([7, -3]);
            for (const [entite, [position, base]] of [[nourriture, n0], [ennemi, e0]]) {
                verifierDeplacement(ecranEntite(entite.x, entite.y), [position[0] + 7, position[1] - 3]);
                verifierDeplacement(ecranEntite(entite.baseX, entite.baseY), [base[0] + 7, base[1] - 3]);
            }
            verifierDeplacement(ecranEntite(nourriture.targetX, nourriture.targetY), [cible0[0] + 7, cible0[1] - 3]);
            expect(ennemi.targetX).toBeUndefined();
            expect(ennemi.targetY).toBeUndefined();
        } finally {
            nourriture.stop = true;
            ennemi.stop = true;
        }
    });

    test("à l'écran, chaque projecteur glisse avec le monde ; la cible d'un projecteur loin de la tortue reste près d'elle", () => {
        for (let i = 0; i < 30 && projecteur.getProjecteurs().length < 2; i++) projecteur.addProjecteur();
        const [loin, pres] = projecteur.getProjecteurs();
        try {
            const [x, y] = [player.x - monde.world.x, player.y - monde.world.y];
            const cote = Math.max(canvas.getWidth(), canvas.getHeight());
            [loin.x, loin.y] = [x + cote, y];
            [pres.x, pres.y] = [x + 100, y];
            [loin.target_X, loin.target_Y] = [x + 30, y];
            [pres.target_X, pres.target_Y] = [x + 40, y];
            const avant = [loin, pres].map((p) => [ecranProjecteur(p.x, p.y), ecranProjecteur(p.target_X, p.target_Y)]);

            monde.updateWorldPosition(-5, 9);
            const apres = [loin, pres].map((p) => [ecranProjecteur(p.x, p.y), ecranProjecteur(p.target_X, p.target_Y)]);
            for (const i of [0, 1]) verifierDeplacement(apres[i][0], [avant[i][0][0] - 5, avant[i][0][1] + 9]);
            verifierDeplacement(apres[0][1], avant[0][1]);
            verifierDeplacement(apres[1][1], [avant[1][1][0] - 5, avant[1][1][1] + 9]);
        } finally {
            projecteur.emptyProjecteurs();
        }
    });

    test("updateMovement déplace les entités à l'écran à l'opposé de la tortue", () => {
        const [x, y] = [player.x + monde.world.x, player.y + monde.world.y];
        elements.spawnEnemy('enemy', [x + 200, y]);
        const ennemi = elements.getEntities().at(-1);
        try {
            const avant = ecranEntite(ennemi.x, ennemi.y);
            appuyer('ArrowRight');
            input.updateMovement();
            verifierDeplacement(ecranEntite(ennemi.x, ennemi.y), [avant[0] - pas(), avant[1]]);
        } finally {
            ennemi.stop = true;
        }
    });
});
