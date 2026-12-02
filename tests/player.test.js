import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
// `settings.js` est le seul module qui se charge avant `game.js` (ADR-0001).
import { getSettings } from '../settings.js';
import { avancer, chargerPartieVide, lancerPartie } from './partie.js';

// Une même partie, sans apparition, sert à tous les tests ; chaque test
// remet d'abord la tortue dans son état de départ.
let jeu;
let joueur;
let player;
let elements;
let projecteur;
let monde;
let canvas;

const reglages = getSettings();

beforeAll(async () => {
    jeu = await chargerPartieVide();
    joueur = await import('../player.js');
    elements = await import('../elements.js');
    projecteur = await import('../projecteur.js');
    monde = await import('../world.js');
    canvas = await import('../canvas.js');
    player = joueur.player;
    lancerPartie(jeu);
});

afterAll(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

// Le repas avance d'une image à chaque `animationSpeed` (un réglage) : le test
// fait tourner la partie jusqu'à sa fin, plutôt que d'en supposer la durée.
function finirRepas() {
    for (let i = 0; i < 1000 && player.eating; i++) avancer(50);
    expect(player.eating).toBe(false);
}

// Le score attendu, par la formule entière et les facteurs des réglages.
function scoreAttendu(secondes, tues) {
    const { timeFactor, killCountFactor } = reglages.score;
    return Math.round(Math.floor(secondes) * timeFactor + tues * killCountFactor);
}

beforeEach(() => {
    if (joueur.getGhostStatus()) joueur.deactivateGhost();
    Object.assign(player, {
        hp: player.maxHp,
        pendingHp: 0,
        eating: false,
        currentImage: 0,
        InvincibleUntil: 0,
        speedUntil: 0,
        enemyKillCount: 0,
        animationSpeed: player.baseAnimationSpeed,
    });
});

describe('eat', () => {
    test('sans animation, rend les points de vie aussitôt, sans dépasser le maximum', () => {
        player.hp = player.maxHp - 5;
        joueur.eat(3, false);
        expect(player.hp).toBe(player.maxHp - 2);
        joueur.eat(10, false);
        expect(player.hp).toBe(player.maxHp);
        expect(player.eating).toBe(false);
    });

    test('avec animation, met les points en attente, puis les rend à la fin du repas', () => {
        player.hp = player.maxHp - 5;
        joueur.eat(3);
        expect(player.eating).toBe(true);
        expect(player.pendingHp).toBe(3);
        expect(player.currentImage).toBe(1);
        expect(player.hp).toBe(player.maxHp - 5);

        finirRepas();
        expect(player.hp).toBe(player.maxHp - 2);
    });

    test('à la fin du repas, les points rendus ne dépassent pas le maximum', () => {
        player.hp = player.maxHp - 1;
        joueur.eat(4);
        finirRepas();
        expect(player.hp).toBe(player.maxHp);
    });

    test('un second repas pendant le premier rend aussitôt les points du premier', () => {
        player.hp = player.maxHp - 10;
        joueur.eat(3);
        joueur.eat(4);
        expect(player.hp).toBe(player.maxHp - 7);
        expect(player.pendingHp).toBe(4);
        expect(player.eating).toBe(true);
        finirRepas();
        expect(player.hp).toBe(player.maxHp - 3);
    });

    test("drawPlayer, à la fin du repas, ne laisse plus aucun point en attente (B-0012, correction n° 4)", () => {
        player.hp = player.maxHp - 5;
        joueur.eat(3);
        finirRepas();
        expect(player.pendingHp).toBe(0);
    });

    test("pendant l'invincibilité, rend les points aussitôt, sans animation", () => {
        player.InvincibleUntil = jeu.elapsedTime * 1000 + 10000;
        player.hp = player.maxHp - 5;
        joueur.eat(3);
        expect(player.hp).toBe(player.maxHp - 2);
        expect(player.eating).toBe(false);
    });
});

describe('invinciblePlayer et updatePlayer', () => {
    test("l'invincibilité dure le temps donné, en secondes, et change la vitesse d'animation", () => {
        const duree = reglages.entities.star.invincibleDuration;
        player.currentImage = 3;
        joueur.invinciblePlayer(duree);
        expect(player.InvincibleUntil).toBe(jeu.elapsedTime * 1000 + duree * 1000);
        expect(player.currentImage).toBe(0);
        expect(player.animationSpeed).toBe(player.bouleAnimationSpeed);
    });

    test("updatePlayer garde l'animation d'invincibilité jusqu'à son terme, puis rend l'animation de base", () => {
        joueur.invinciblePlayer(0.5);
        avancer(400);
        expect(player.animationSpeed).toBe(player.bouleAnimationSpeed);
        avancer(200);
        expect(player.InvincibleUntil).toBeLessThan(jeu.elapsedTime * 1000);
        expect(player.animationSpeed).toBe(player.baseAnimationSpeed);
    });

    test("updatePlayer ne touche pas à l'animation du mode fantôme", () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        try {
            joueur.activateGhost();
            joueur.updatePlayer();
            avancer(100);
            expect(player.animationSpeed).toBe(player.ghostAnimationSpeed);
        } finally {
            joueur.deactivateGhost();
            Math.random.mockRestore();
        }
    });
});

describe('getScore', () => {
    test('compte les secondes entières de jeu et les ennemis tués, par les facteurs des réglages', () => {
        avancer(2300);
        player.enemyKillCount = 7;
        expect(joueur.getScore()).toBe(scoreAttendu(jeu.timerTime, 7));
    });

    test("chaque ennemi tué ajoute son facteur, et le score ne bouge pas dans la seconde", () => {
        // Se placer au début d'une seconde de jeu.
        avancer((Math.ceil(jeu.timerTime) - jeu.timerTime) * 1000 + 50);
        const seconde = Math.floor(jeu.timerTime);
        expect(joueur.getScore()).toBe(scoreAttendu(seconde, 0));
        player.enemyKillCount = 1;
        expect(joueur.getScore()).toBe(scoreAttendu(seconde, 1));
        player.enemyKillCount = 0;
        avancer(500);
        expect(Math.floor(jeu.timerTime)).toBe(seconde);
        expect(joueur.getScore()).toBe(scoreAttendu(seconde, 0));
        avancer(600);
        expect(Math.floor(jeu.timerTime)).toBe(seconde + 1);
        expect(joueur.getScore()).toBe(scoreAttendu(seconde + 1, 0));
    });
});

describe('activateGhost et deactivateGhost', () => {
    test("entrer en mode fantôme remplit sa barre, lève l'invincibilité et arrête les étoiles", () => {
        player.ghostHp = 1;
        player.InvincibleUntil = jeu.elapsedTime * 1000 + 10000;
        player.currentImage = 2;
        elements.spawnEnemy('star', [monde.world.x + 50, monde.world.y + 50]);
        const etoile = elements.getEntities().at(-1);
        expect(etoile.stop).toBe(false);

        joueur.activateGhost();
        expect(joueur.getGhostStatus()).toBe(true);
        expect(player.isGhost).toBe(true);
        expect(player.ghostHp).toBe(player.maxGhostHp);
        expect(player.InvincibleUntil).toBe(0);
        expect(player.currentImage).toBe(0);
        expect(player.animationSpeed).toBe(player.ghostAnimationSpeed);
        expect(etoile.stop).toBe(true);
        expect(monde.backgroundImage.src).toMatch(/assets\/stone\.jpeg$/);
        joueur.deactivateGhost();
    });

    test('en sortir vide les projecteurs, écarte les ennemis hors de l\'écran et retire du chrono le temps passé', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        try {
            joueur.activateGhost();
            const delta = jeu.delta;
            const debut = jeu.elapsedTime;
            avancer(300);
            projecteur.addProjecteur();
            expect(projecteur.getProjecteurs().length).toBeGreaterThan(0);

            const { x, y } = monde.world;
            elements.spawnEnemy('enemy', [x - 500, y - 500]);
            const dehors = elements.getEntities().at(-1);
            elements.spawnEnemy('enemy', [x + player.x + 50, y + player.y]);
            const dedans = elements.getEntities().at(-1);

            joueur.deactivateGhost();
            expect(joueur.getGhostStatus()).toBe(false);
            expect(player.animationSpeed).toBe(player.baseAnimationSpeed);
            expect(projecteur.getProjecteurs()).toEqual([]);
            expect(dehors.stop).toBe(true);
            expect(dedans.stop).toBe(false);
            expect(monde.backgroundImage.src).toMatch(/assets\/ground\.jpeg$/);
            expect(jeu.delta - delta).toBeCloseTo(jeu.elapsedTime - debut, 9);
            expect(jeu.delta - delta).toBeGreaterThan(0.25);
        } finally {
            Math.random.mockRestore();
        }
    });
});

describe("drawInvincibilityBar : la barre d'invincibilité et de vitesse", () => {
    const { star } = reglages.entities;

    // Les largeurs des rectangles que la barre dessine : son fond, puis la
    // part de la durée qui reste.
    function largeurs() {
        const rectangles = vi.fn();
        canvas.ctx.fillRect = rectangles;
        try {
            joueur.drawInvincibilityBar();
        } finally {
            delete canvas.ctx.fillRect;
        }
        return rectangles.mock.calls.map(([, , largeur]) => largeur);
    }

    // Double le réglage `nom` de l'étoile le temps de `faire`, qui le reçoit.
    function doubler(nom, faire) {
        const avant = star[nom];
        star[nom] = 2 * avant;
        try {
            faire(star[nom]);
        } finally {
            star[nom] = avant;
        }
    }

    test("part pleine, puis se vide au rythme de la durée d'invincibilité des réglages (B-0012, correction n° 2)", () => {
        doubler('invincibleDuration', (duree) => {
            joueur.invinciblePlayer(duree);
            const [fond, reste] = largeurs();
            expect(fond).toBeGreaterThan(0);
            expect(reste).toBeCloseTo(fond, 9);
            avancer(duree * 500);
            const [, moitie] = largeurs();
            expect(Math.abs(moitie / fond - 0.5)).toBeLessThan(0.02);
        });
    });

    test('en mode fantôme, part pleine pour la durée de vitesse des réglages (B-0012, correction n° 2)', () => {
        doubler('speedDuration', (duree) => {
            joueur.activateGhost();
            try {
                player.speedUntil = jeu.elapsedTime * 1000 + duree * 1000;
                const [fond, reste] = largeurs();
                expect(fond).toBeGreaterThan(0);
                expect(reste).toBeCloseTo(fond, 9);
            } finally {
                joueur.deactivateGhost();
            }
        });
    });
});
