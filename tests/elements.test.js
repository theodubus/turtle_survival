import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
// `settings.js` est le seul module qui se charge avant `game.js` (ADR-0001).
import { getSettings } from '../settings.js';
// `flammes.js` n'importe rien : son hasard à graine ne charge pas le jeu.
import { hasard } from '../flammes.js';
import { avancer, chargerPartie, lancerPartie } from './partie.js';

// Une même partie sert à tous les tests, qui se suivent dans l'ordre ; chacun
// passe aussi lancé seul, en attendant ce qu'il lui faut (`remplir`). Les
// plafonds de nourriture, d'étoiles et de fantômes sont ceux des réglages : la
// boucle de partie fait apparaître ces entités à leur heure. Les vagues
// d'ennemis sont vides, sauf le temps qu'un test en lance une.
//
// Les premiers tests observent ces apparitions. Ils passent avant ceux qui
// posent des entités à la main : une entité posée sans `spawnFood`,
// `spawnStar` ou `spawnGhost`, puis touchée ou perdue, décompte une place
// qu'elle n'avait pas prise, et fausse le plafond pour la suite.
//
// Bug connu, qui ne s'affirme dans aucun sens (ADR-0001, point 4) : les
// zones de contact du mode fantôme (B-0009), dont seul le contact franc, une
// entité posée sur la tortue, s'affirme.

const reglages = getSettings();
const { food, star, ghost, enemy, greenEnemy } = reglages.entities;
// Lu avant le chargement, qui vide les vagues.
const PAR_VAGUE = reglages.entities.maxEnemiesPerWave;

let jeu;
let joueur;
let player;
let elements;
let monde;
let utils;
let canvas;
let pause;

// Le hasard de la partie suit une graine, reprise au chargement et au début de
// chaque test : tiré pour de bon, un mutant survivait ou non selon les heures
// d'apparition, et le compte des survivants changeait d'un tir de Stryker à
// l'autre (T-0134).
const vraiHasard = Math.random;
function semer() {
    let n = 0;
    Math.random = () => hasard(1, n++);
}

beforeAll(async () => {
    semer();
    jeu = await chargerPartie(({ entities }) => {
        entities.maxEnemiesPerWave = 0;
    });
    joueur = await import('../player.js');
    elements = await import('../elements.js');
    monde = await import('../world.js');
    utils = await import('../utils.js');
    canvas = await import('../canvas.js');
    pause = await import('../pause.js');
    player = joueur.player;
    lancerPartie(jeu);
});

beforeEach(semer);

afterAll(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Math.random = vraiHasard;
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

// L'attente la plus longue d'une apparition, en millisecondes : la moyenne la
// plus haute des réglages, plus six écarts types.
const attente = (moyenne, ecart) => (moyenne + 6 * ecart) * 1000;

// Fait tourner la partie, seconde après seconde, jusqu'à ce que `condition`
// soit vraie, sans dépasser `limite` millisecondes.
function tournerJusqua(condition, limite) {
    for (let temps = 0; temps < limite && !condition(); temps += 1000) avancer(1000);
}

// Fait tourner la partie jusqu'à ce que `plafond` entités de ce type soient là,
// chacune née à son heure ; sans attendre si elles y sont déjà.
function remplir(type, plafond, limite) {
    tournerJusqua(() => compter(type) === plafond, (plafond + 1) * limite);
}

// Une entité arrêtée (`stop`) disparaît à la mise à jour suivante : elle ne
// compte plus.
const filtrer = (type) => elements.getEntities().filter((entite) => entite.type === type && !entite.stop);
const compter = (type) => filtrer(type).length;
const presente = (entite) => elements.getEntities().includes(entite);
const maintenant = () => utils.now();

// La tortue, dans le repère des entités.
const tortue = () => [player.x + monde.world.x, player.y + monde.world.y];
const distance = ([x, y], [a, b]) => Math.hypot(x - a, y - b);

// Pose une entité à `decalage` de la tortue, et la rend.
function poser(type, decalage = [0, 0]) {
    const [x, y] = tortue();
    elements.spawnEnemy(type, [x + decalage[0], y + decalage[1]]);
    return elements.getEntities().at(-1);
}

// Place une entité juste au-delà de sa distance maximale.
function eloigner(entite) {
    const [x, y] = tortue();
    entite.x = x + entite.maxDistance + 1;
    entite.y = y;
}

// Les longueurs d'elements.js : une fraction du plus grand côté du canvas,
// arrondie, divisée par le diviseur des réglages.
function longueur(fraction) {
    const cote = Math.max(canvas.getWidth(), canvas.getHeight());
    const diviseur = utils.isPhone() ? reglages.phoneDividerRadius : reglages.destopDividerRadius;
    return Math.round(cote * fraction) / diviseur;
}

// Les anneaux d'apparition d'elements.js, autour de la tortue.
const ANNEAU_ENNEMI = [0.8, 1];
const ANNEAU_OBJET = [0.9, 2];
const ANNEAU_ETOILE_FANTOME = [0.8, 1.2];

// Le point d'apparition de l'entité (sa base) est dans l'anneau.
function verifierAnneau(entite, [min, max]) {
    const rayon = distance([entite.baseX, entite.baseY], tortue());
    expect(rayon).toBeGreaterThanOrEqual(longueur(min) - 1e-6);
    expect(rayon).toBeLessThanOrEqual(longueur(max) + 1e-6);
}

describe("à l'ouverture, en mode fantôme", () => {
    test("une étoile se pose aussitôt sous la tortue, et aucun fantôme n'apparaît tant que le mode dure", () => {
        joueur.activateGhost();
        try {
            // Les projecteurs ne doivent pas faire sortir la tortue du mode.
            player.ghostHp = Infinity;
            elements.spawnStar();
            const etoile = elements.getEntities().at(-1);
            const [x, y] = tortue();
            expect(etoile.type).toBe('star');
            expect([etoile.x, etoile.y]).toEqual([x, y + star.ghostInitStarDistance]);

            avancer(attente(ghost.meanSpawnRate + ghost.firstSpawnAddition, ghost.stdSpawnRate));
            expect(joueur.getGhostStatus()).toBe(true);
            expect(compter('ghost')).toBe(0);
        } finally {
            joueur.deactivateGhost();
        }
    });
});

describe('le fantôme', () => {
    const limite = attente(ghost.meanSpawnRate + ghost.firstSpawnAddition, ghost.stdSpawnRate);

    // Le test précédent est sorti du mode fantôme, ce qui appelle resetGhost
    // pour la première fois : le délai du premier fantôme ne compte plus.
    test("resetGhost oublie l'heure du prochain fantôme et le délai du premier : le suivant vient à la moyenne des réglages", () => {
        expect(compter('ghost')).toBe(0);
        elements.resetGhost();
        // Un tirage normal centré (u1 = 1) : l'attente vaut sa moyenne.
        tirages(1, 0);
        elements.spawnGhost();
        Math.random.mockRestore();
        const moyenne = (ghost.meanSpawnRate - ghost.meanSpawnRateReduction * jeu.gameDifficulty()) * 1000;
        avancer(moyenne - 100);
        expect(compter('ghost')).toBe(0);
        avancer(200);
        expect(compter('ghost')).toBe(1);
    });

    test("hors du mode fantôme, apparaît à son heure, dans son anneau, jusqu'au plafond des réglages", () => {
        tournerJusqua(() => compter('ghost') === ghost.max, (ghost.max + 1) * limite);
        expect(compter('ghost')).toBe(ghost.max);
        for (const fantome of filtrer('ghost')) verifierAnneau(fantome, ANNEAU_OBJET);
        avancer(limite);
        expect(compter('ghost')).toBe(ghost.max);
    });

    test('trop loin, disparaît, et sa place se libère pour un autre', () => {
        remplir('ghost', ghost.max, limite);
        const loin = filtrer('ghost')[0];
        eloigner(loin);
        elements.updateEnemies();
        expect(presente(loin)).toBe(false);
        expect(compter('ghost')).toBe(ghost.max - 1);
        tournerJusqua(() => compter('ghost') === ghost.max, limite);
        expect(compter('ghost')).toBe(ghost.max);
    });
});

describe('la nourriture', () => {
    const limite = attente(food.meanSpawnRate, food.stdSpawnRate);

    test("apparaît à son heure, dans son anneau, jusqu'au plafond des réglages", () => {
        tournerJusqua(() => compter('food') === food.max, (food.max + 1) * limite);
        expect(compter('food')).toBe(food.max);
        for (const nourriture of filtrer('food')) verifierAnneau(nourriture, ANNEAU_OBJET);
        avancer(limite);
        expect(compter('food')).toBe(food.max);
    });

    test('trop loin, disparaît, et sa place se libère pour une autre', () => {
        remplir('food', food.max, limite);
        const loin = filtrer('food')[0];
        eloigner(loin);
        elements.updateEnemies();
        expect(presente(loin)).toBe(false);
        expect(compter('food')).toBe(food.max - 1);
        tournerJusqua(() => compter('food') === food.max, limite);
        expect(compter('food')).toBe(food.max);
    });
});

describe('les étoiles', () => {
    // Pendant l'invincibilité, l'heure de la prochaine étoile recule jusqu'à
    // `minimumWaitTime` au moins : l'attente la plus longue le compte.
    const limite = attente(star.meanSpawnRate + star.minimumWaitTime / 1000, star.stdSpawnRate);

    test("resetStar retire les étoiles ; la suivante apparaît à son heure, dans son anneau, jusqu'au plafond", () => {
        remplir('star', star.max, limite);
        const avant = filtrer('star');
        expect(avant.length).toBeGreaterThan(0);
        elements.resetStar();
        expect(avant.every((etoile) => etoile.stop)).toBe(true);
        elements.updateEnemies();
        expect(compter('star')).toBe(0);

        tournerJusqua(() => compter('star') === star.max, (star.max + 1) * limite);
        expect(compter('star')).toBe(star.max);
        for (const etoile of filtrer('star')) verifierAnneau(etoile, ANNEAU_OBJET);
        avancer(limite);
        expect(compter('star')).toBe(star.max);
    });

    test("trop loin, disparaît ; pendant l'invincibilité, aucune ne la remplace, puis la suivante vient", () => {
        remplir('star', star.max, limite);
        const loin = filtrer('star')[0];
        eloigner(loin);
        elements.updateEnemies();
        expect(presente(loin)).toBe(false);
        expect(compter('star')).toBe(star.max - 1);

        player.InvincibleUntil = maintenant() + 3 * limite;
        try {
            avancer(2 * limite);
            expect(compter('star')).toBe(star.max - 1);
        } finally {
            player.InvincibleUntil = 0;
        }
        tournerJusqua(() => compter('star') === star.max, limite);
        expect(compter('star')).toBe(star.max);
    });

    test("resetStar oublie l'heure de la prochaine étoile : la suivante vient à la moyenne des réglages, pas avant", () => {
        elements.resetStar();
        elements.updateEnemies();
        // Un tirage normal centré (u1 = 1) : l'attente vaut sa moyenne.
        tirages(1, 0);
        elements.spawnStar();
        Math.random.mockRestore();
        const moyenne = (star.meanSpawnRate - star.meanSpawnRateReduction * jeu.gameDifficulty()) * 1000;
        avancer(moyenne - 100);
        expect(compter('star')).toBe(0);
        avancer(200);
        expect(compter('star')).toBe(1);
    });

    test("une étoile posée à l'entrée du mode fantôme prend une place du plafond", () => {
        joueur.activateGhost();
        try {
            // Les projecteurs ne doivent pas faire sortir la tortue du mode.
            player.ghostHp = Infinity;
            const attenteFantome = attente(star.meanGhostSpawnRate, star.stdSpawnRate);
            tournerJusqua(() => compter('star') === star.max, (star.max + 1) * attenteFantome);
            expect(compter('star')).toBe(star.max);
            avancer(3 * attenteFantome);
            expect(joueur.getGhostStatus()).toBe(true);
            expect(compter('star')).toBe(star.max);
        } finally {
            joueur.deactivateGhost();
        }
    });
});

describe('au contact, une entité née à son heure libère sa place', () => {
    const limites = {
        food: attente(food.meanSpawnRate, food.stdSpawnRate),
        star: attente(Math.max(star.meanSpawnRate, star.meanGhostSpawnRate) + star.minimumWaitTime / 1000, star.stdSpawnRate),
        ghost: attente(ghost.meanSpawnRate + ghost.firstSpawnAddition, ghost.stdSpawnRate),
    };
    const plafonds = { food: food.max, star: star.max, ghost: ghost.max };
    const modes = {
        normal: () => {},
        invincible: () => {
            player.InvincibleUntil = maintenant() + 1;
        },
        fantome: () => {
            joueur.activateGhost();
            // Les projecteurs ne doivent pas faire sortir la tortue du mode.
            player.ghostHp = Infinity;
        },
    };

    afterEach(() => {
        if (joueur.getGhostStatus()) joueur.deactivateGhost();
        Object.assign(player, { InvincibleUntil: 0, speedUntil: 0 });
    });

    test.each([
        ['food', 'normal'],
        ['food', 'invincible'],
        ['food', 'fantome'],
        ['star', 'normal'],
        ['star', 'invincible'],
        ['star', 'fantome'],
        ['ghost', 'normal'],
        ['ghost', 'invincible'],
        ['ghost', 'fantome'],
    ])('%s, en mode %s', (type, mode) => {
        const [plafond, limite] = [plafonds[type], limites[type]];
        tournerJusqua(() => compter(type) === plafond, (plafond + 1) * limite);
        modes[mode]();
        // L'entrée en mode fantôme retire les étoiles : la boucle en repose.
        tournerJusqua(() => compter(type) === plafond, (plafond + 1) * limite);
        expect(compter(type)).toBe(plafond);

        const entite = filtrer(type)[0];
        [entite.x, entite.y] = tortue();
        elements.updateEnemies();
        expect(presente(entite)).toBe(false);
        expect(compter(type)).toBe(plafond - 1);

        // Le contact a pu changer de mode : la place se mesure hors des modes.
        if (joueur.getGhostStatus()) joueur.deactivateGhost();
        player.InvincibleUntil = 0;
        tournerJusqua(() => compter(type) === plafond, limite);
        expect(compter(type)).toBe(plafond);
    });
});

describe('spawnEnemy', () => {
    // Chaque entité se pose ici à la main : arrêtée aussitôt, elle ne compte
    // dans aucun plafond.
    function verifierReglages(entite, type, r) {
        expect(entite.type).toBe(type);
        expect(entite.damage).toBe(r.damage);
        expect(entite.radius).toBe(r.radius * utils.getScale());
        expect(entite.heightMultiplier).toBe(r.heightMultiplier);
        expect(entite.animationSpeed).toBe(r.animationSpeed);
        expect(entite.maxDistance).toBe(longueur(r.maxDistance));
    }

    test.each([
        ['food', food, () => player.speed * food.playerSpeedRatio],
        ['star', star, () => star.speed],
        ['ghost', ghost, () => player.speed * ghost.playerSpeedRatio],
    ])('%s : apparaît dans son anneau, avec la vitesse, les dégâts et la taille des réglages', (type, r, vitesse) => {
        // Le premier tirage donne l'angle, le second la distance.
        for (const tirage of [0, 0.5, 0.999999]) {
            tirages(tirage, tirage);
            elements.spawnEnemy(type);
            Math.random.mockRestore();
            const entite = elements.getEntities().at(-1);
            entite.stop = true;
            verifierAnneau(entite, ANNEAU_OBJET);
            verifierReglages(entite, type, r);
            expect(entite.speed).toBe(vitesse());
        }
    });

    test("en mode fantôme, l'étoile apparaît dans un anneau plus proche", () => {
        joueur.activateGhost();
        try {
            for (const tirage of [0, 0.5, 0.999999]) {
                tirages(tirage, tirage);
                elements.spawnEnemy('star');
                Math.random.mockRestore();
                const etoile = elements.getEntities().at(-1);
                etoile.stop = true;
                verifierAnneau(etoile, ANNEAU_ETOILE_FANTOME);
            }
        } finally {
            joueur.deactivateGhost();
        }
    });

    test("l'ennemi apparaît dans son anneau, à une vitesse tirée autour de celle des réglages, bornée", () => {
        const { minPlayerSpeedRatio, maxPlayerSpeedRatio, meanPlayerSpeedRatio, stdPlayerSpeedRatio } = enemy;
        // Le tirage normal de Box-Muller, z = √(−2 ln u1) · cos(2π u2), centré
        // (u1 = 1), très haut, puis très bas : les deux derniers sont bornés.
        for (const [u1, u2] of [[1, 0], [Number.MIN_VALUE, 0], [Number.MIN_VALUE, 0.5]]) {
            tirages(0.3, 0.3, u1, u2);
            elements.spawnEnemy('enemy');
            Math.random.mockRestore();
            const ennemi = elements.getEntities().at(-1);
            ennemi.stop = true;
            const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
            const ratio = Math.min(maxPlayerSpeedRatio, Math.max(minPlayerSpeedRatio, meanPlayerSpeedRatio + z * stdPlayerSpeedRatio));
            expect(ennemi.speed).toBeCloseTo(ratio * player.speed, 9);
            verifierAnneau(ennemi, ANNEAU_ENNEMI);
            verifierReglages(ennemi, 'enemy', enemy);
        }
    });
});

describe('updateEnemies : les collisions', () => {
    beforeEach(() => {
        if (joueur.getGhostStatus()) joueur.deactivateGhost();
        Object.assign(player, {
            hp: player.maxHp,
            pendingHp: 0,
            eating: false,
            InvincibleUntil: 0,
            speedUntil: 0,
            enemyKillCount: 0,
        });
    });

    describe('en mode normal', () => {
        test('la nourriture touchée disparaît, et la tortue la mange', () => {
            const nourriture = poser('food');
            elements.updateEnemies();
            expect(presente(nourriture)).toBe(false);
            expect(player.eating).toBe(true);
            expect(player.pendingHp).toBe(food.damage);
        });

        test("l'étoile touchée disparaît, et rend la tortue invincible pour la durée des réglages", () => {
            const etoile = poser('star');
            elements.updateEnemies();
            expect(presente(etoile)).toBe(false);
            expect(player.InvincibleUntil).toBe(maintenant() + star.invincibleDuration * 1000);
        });

        test('le fantôme touché disparaît, et fait entrer la tortue en mode fantôme', () => {
            const fantome = poser('ghost');
            try {
                elements.updateEnemies();
                expect(presente(fantome)).toBe(false);
                expect(joueur.getGhostStatus()).toBe(true);
            } finally {
                joueur.deactivateGhost();
            }
        });

        test("l'ennemi touché reste, et blesse la tortue de ses dégâts, une fois par seconde au plus", () => {
            const depart = 3 * enemy.damage + 1;
            player.hp = depart;
            const ennemi = poser('enemy');
            try {
                elements.updateEnemies();
                expect(player.hp).toBe(depart - enemy.damage);
                elements.updateEnemies();
                // La boucle de partie le met à jour à chaque image, de 16 ms :
                // le second coup vient à la seconde, à une image près.
                avancer(950);
                expect(player.hp).toBe(depart - enemy.damage);
                avancer(100);
                expect(player.hp).toBe(depart - 2 * enemy.damage);
                expect(presente(ennemi)).toBe(true);
            } finally {
                ennemi.stop = true;
            }
        });

        test("l'ennemi qui ôte les derniers points de vie fait passer la partie à l'étape de la mort", () => {
            player.hp = enemy.damage;
            const ennemi = poser('enemy');
            try {
                elements.updateEnemies();
                expect(player.hp).toBeLessThanOrEqual(0);
                expect(jeu.getStage()).toBe('death');
                expect(presente(ennemi)).toBe(false);
            } finally {
                // La partie reprend avant l'image suivante, pour les tests qui suivent.
                jeu.changeStage('game');
            }
        });
    });

    describe("pendant l'invincibilité", () => {
        beforeEach(() => {
            player.InvincibleUntil = maintenant() + 1;
        });

        test('la nourriture touchée disparaît, et ses points de vie sont rendus aussitôt', () => {
            player.hp = 1;
            const nourriture = poser('food');
            elements.updateEnemies();
            expect(presente(nourriture)).toBe(false);
            expect(player.hp).toBe(Math.min(player.maxHp, 1 + food.damage));
            expect(player.eating).toBe(false);
        });

        test("l'étoile touchée disparaît, et relance l'invincibilité pour la durée des réglages", () => {
            const etoile = poser('star');
            elements.updateEnemies();
            expect(presente(etoile)).toBe(false);
            expect(player.InvincibleUntil).toBe(maintenant() + star.invincibleDuration * 1000);
        });

        test("l'ennemi touché disparaît sans blesser, et compte ses points de victoire", () => {
            const ennemi = poser('enemy');
            elements.updateEnemies();
            expect(presente(ennemi)).toBe(false);
            expect(player.hp).toBe(player.maxHp);
            expect(player.enemyKillCount).toBe(enemy.killPoints);
        });

        test('le fantôme touché disparaît, et fait entrer la tortue en mode fantôme', () => {
            const fantome = poser('ghost');
            try {
                elements.updateEnemies();
                expect(presente(fantome)).toBe(false);
                expect(joueur.getGhostStatus()).toBe(true);
            } finally {
                joueur.deactivateGhost();
            }
        });
    });

    // Les zones de contact du mode fantôme sont un défaut connu (B-0009) :
    // chaque entité est posée sur la tortue, au contact franc.
    describe('en mode fantôme, au contact franc', () => {
        beforeEach(() => joueur.activateGhost());
        afterEach(() => joueur.deactivateGhost());

        test('la nourriture touchée disparaît, et ses points de vie sont rendus aussitôt', () => {
            player.hp = 1;
            const nourriture = poser('food');
            elements.updateEnemies();
            expect(presente(nourriture)).toBe(false);
            expect(player.hp).toBe(Math.min(player.maxHp, 1 + food.damage));
            expect(player.eating).toBe(false);
        });

        test("l'étoile touchée disparaît, et accélère la tortue pour la durée des réglages", () => {
            const etoile = poser('star');
            elements.updateEnemies();
            expect(presente(etoile)).toBe(false);
            expect(player.speedUntil).toBe(maintenant() + star.speedDuration * 1000);
            expect(player.InvincibleUntil).toBe(0);
        });

        test("l'ennemi touché disparaît sans blesser, et compte les points de victoire d'un ennemi vert", () => {
            const ennemi = poser('enemy');
            elements.updateEnemies();
            expect(presente(ennemi)).toBe(false);
            expect(player.hp).toBe(player.maxHp);
            expect(player.enemyKillCount).toBe(greenEnemy.killPoints);
        });

        test('le fantôme touché disparaît, et la tortue reste en mode fantôme', () => {
            const fantome = poser('ghost');
            elements.updateEnemies();
            expect(presente(fantome)).toBe(false);
            expect(joueur.getGhostStatus()).toBe(true);
        });
    });
});

describe('updateEnemies : les déplacements', () => {
    test("un ennemi avance vers la tortue, à sa vitesse que la difficulté module", () => {
        const pasDeTemps = jeu.getDeltaTime();
        expect(pasDeTemps).toBeGreaterThan(0);
        const ennemi = poser('enemy', [200, 0]);
        try {
            const [x, y] = [ennemi.x, ennemi.y];
            elements.updateEnemies();
            // La vitesse de l'ennemi vaut (difficulté + 2) / 3 de la sienne (settings.js).
            const pas = ennemi.speed * (jeu.gameDifficulty() + 2) / 3 * pasDeTemps;
            expect(ennemi.x).toBeCloseTo(x - pas, 9);
            expect(ennemi.y).toBe(y);
        } finally {
            ennemi.stop = true;
        }
    });

    test.each([
        [[200, 0], 'g'],
        [[-200, 0], 'd'],
        [[0, 200], 'h'],
        [[0, -200], 'b'],
        [[200, 200], 'hg'],
        [[-200, 200], 'hd'],
        [[200, -200], 'bg'],
        [[-200, -200], 'bd'],
    ])("posé à %j de la tortue, l'ennemi s'en approche, tourné vers « %s »", (decalage, direction) => {
        const ennemi = poser('enemy', decalage);
        try {
            const avant = distance([ennemi.x, ennemi.y], tortue());
            elements.updateEnemies();
            expect(distance([ennemi.x, ennemi.y], tortue())).toBeLessThan(avant);
            expect(ennemi.direction).toBe(direction);
        } finally {
            ennemi.stop = true;
        }
    });

    test("en mode fantôme, l'ennemi fuit la tortue, tourné vers sa fuite", () => {
        joueur.activateGhost();
        const ennemi = poser('enemy', [200, 0]);
        try {
            const [x, y] = [ennemi.x, ennemi.y];
            elements.updateEnemies();
            expect(ennemi.x).toBeGreaterThan(x);
            expect(ennemi.y).toBe(y);
            expect(ennemi.direction).toBe('d');
        } finally {
            ennemi.stop = true;
            joueur.deactivateGhost();
        }
    });

    test.each([
        ['food', food],
        ['ghost', ghost],
    ])('%s : marche vers un point tiré autour de sa base, dans son rayon de promenade', (type, r) => {
        const pasDeTemps = jeu.getDeltaTime();
        const entite = poser(type, [300, 0]);
        try {
            tirages();
            elements.updateEnemies();
            Math.random.mockRestore();
            const [cx, cy] = [entite.targetX - entite.baseX, entite.targetY - entite.baseY];
            const [mx, my] = [entite.x - entite.baseX, entite.y - entite.baseY];
            expect(Math.hypot(cx, cy)).toBeLessThanOrEqual(r.walkRadius);
            expect(Math.hypot(mx, my)).toBeCloseTo(entite.speed * pasDeTemps, 9);
            // Le pas va droit vers la cible.
            expect(mx * cy - my * cx).toBeCloseTo(0, 6);
            expect(mx * cx + my * cy).toBeGreaterThan(0);
        } finally {
            entite.stop = true;
        }
    });

    test('un ennemi au-delà de sa distance maximale disparaît ; en deçà, il reste', () => {
        const loin = poser('enemy');
        const proche = poser('enemy', [300, 0]);
        eloigner(loin);
        try {
            elements.updateEnemies();
            expect(presente(loin)).toBe(false);
            expect(presente(proche)).toBe(true);
        } finally {
            proche.stop = true;
        }
    });
});

describe('filterEnemies', () => {
    test("arrête les ennemis hors de l'écran, et eux seuls", () => {
        // Une entité est à l'écran en `x - world.x`.
        const [x, y] = [monde.world.x, monde.world.y];
        elements.spawnEnemy('enemy', [x - 500, y - 500]);
        const dehors = elements.getEntities().at(-1);
        elements.spawnEnemy('food', [x - 500, y - 500]);
        const nourriture = elements.getEntities().at(-1);
        const dedans = poser('enemy', [50, 0]);
        try {
            elements.filterEnemies();
            expect(dehors.stop).toBe(true);
            expect(dedans.stop).toBe(false);
            expect(nourriture.stop).toBe(false);
        } finally {
            for (const entite of [dehors, nourriture, dedans]) entite.stop = true;
        }
    });
});

describe('les vagues', () => {
    // Le plafond des vagues ne vaut que le temps de l'appel : la boucle de
    // partie, qui en lance aussi, les garde vides.
    function lancer(fonction) {
        reglages.entities.maxEnemiesPerWave = PAR_VAGUE;
        try {
            fonction();
        } finally {
            reglages.entities.maxEnemiesPerWave = 0;
        }
    }

    test('waveEnemy fait apparaître ceil(maxEnemiesPerWave × difficulté) ennemis, un toutes les 100 ms, dans leur anneau', () => {
        const n = Math.ceil(PAR_VAGUE * jeu.gameDifficulty());
        expect(n).toBeGreaterThan(0);
        const aNaitre = elements.getPendingWaveEnemies();
        const avant = new Set(elements.getEntities());
        const nouveaux = () => elements.getEntities().filter((e) => !avant.has(e) && e.type === 'enemy');
        lancer(elements.waveEnemy);
        expect(elements.getPendingWaveEnemies() - aNaitre).toBe(n);
        try {
            avancer(50);
            expect(nouveaux().length).toBe(1);
            avancer(n * 100);
            expect(nouveaux().length).toBe(n);
            for (const ennemi of nouveaux()) verifierAnneau(ennemi, ANNEAU_ENNEMI);
        } finally {
            for (const ennemi of nouveaux()) ennemi.stop = true;
        }
    });

    test('en mode fantôme, la vague est multipliée, et stopWaves la défait', () => {
        joueur.activateGhost();
        try {
            const n = Math.ceil(PAR_VAGUE * jeu.gameDifficulty()) * reglages.entities.ghostMultiplier;
            const aNaitre = elements.getPendingWaveEnemies();
            const avant = new Set(elements.getEntities());
            lancer(elements.waveEnemy);
            expect(elements.getPendingWaveEnemies() - aNaitre).toBe(n);
            elements.stopWaves();
            expect(elements.getPendingWaveEnemies()).toBe(0);
            avancer(500);
            expect(elements.getEntities().filter((e) => !avant.has(e) && e.type === 'enemy')).toEqual([]);
        } finally {
            joueur.deactivateGhost();
        }
    });

    // Les ennemis nés depuis l'appel, et la fin d'un test qui lance une vague :
    // la vague arrêtée, ses ennemis retirés.
    function suivreVague() {
        const avant = new Set(elements.getEntities());
        const nouveaux = () => elements.getEntities().filter((e) => !avant.has(e) && e.type === 'enemy');
        const finir = () => {
            elements.stopWaves();
            for (const ennemi of nouveaux()) ennemi.stop = true;
        };
        return { nouveaux, finir };
    }

    test('une vague garde son rythme : un ennemi de plus toutes les 100 ms du temps du jeu', () => {
        const n = Math.ceil(PAR_VAGUE * jeu.gameDifficulty());
        expect(n).toBeGreaterThan(5);
        const { nouveaux, finir } = suivreVague();
        lancer(elements.waveEnemy);
        try {
            avancer(50);
            for (let k = 1; k <= 5; k++) {
                expect(nouveaux().length).toBe(k);
                avancer(100);
            }
        } finally {
            finir();
        }
    });

    test("aucun ennemi d'une vague ne naît pendant la pause, et la vague reprend où elle en était (B-0010)", () => {
        const n = Math.ceil(PAR_VAGUE * jeu.gameDifficulty());
        expect(n).toBeGreaterThan(5);
        const { nouveaux, finir } = suivreVague();
        lancer(elements.waveEnemy);
        try {
            avancer(250);
            expect(nouveaux().length).toBe(3);
            pause.pauseGame();
            avancer(5000);
            expect(nouveaux().length).toBe(3);
            expect(elements.getPendingWaveEnemies()).toBe(n - 3);
            pause.unpauseGame();
            avancer(100);
            expect(nouveaux().length).toBe(4);
            avancer(n * 100);
            expect(nouveaux().length).toBe(n);
            expect(elements.getPendingWaveEnemies()).toBe(0);
        } finally {
            if (pause.checkPause()) pause.unpauseGame();
            finir();
        }
    });

    test('la sortie du mode fantôme arrête la vague en cours', () => {
        joueur.activateGhost();
        const { nouveaux, finir } = suivreVague();
        try {
            lancer(elements.waveEnemy);
            avancer(250);
            expect(nouveaux().length).toBeGreaterThan(0);
            expect(elements.getPendingWaveEnemies()).toBeGreaterThan(0);
            joueur.deactivateGhost();
            expect(elements.getPendingWaveEnemies()).toBe(0);
            const apres = suivreVague();
            avancer(1000);
            expect(apres.nouveaux()).toEqual([]);
        } finally {
            if (joueur.getGhostStatus()) joueur.deactivateGhost();
            finir();
        }
    });

    test("getWaveEnemy lance une vague une fois l'intervalle des réglages passé depuis la dernière, que resetLastWave remet à zéro", () => {
        expect(elements.enemySpawnInterval).toBe(reglages.entities.enemySpawnInterval);
        tournerJusqua(() => maintenant() > elements.enemySpawnInterval, 2 * elements.enemySpawnInterval);
        expect(maintenant()).toBeGreaterThan(elements.enemySpawnInterval);
        const n = Math.ceil(PAR_VAGUE * jeu.gameDifficulty());
        const aNaitre = elements.getPendingWaveEnemies();
        elements.resetLastWave();
        lancer(elements.getWaveEnemy);
        expect(elements.getPendingWaveEnemies() - aNaitre).toBe(n);
        lancer(elements.getWaveEnemy);
        expect(elements.getPendingWaveEnemies() - aNaitre).toBe(n);
        elements.stopWaves();
        expect(elements.getPendingWaveEnemies()).toBe(0);
    });
});

describe('drawEnemy : la taille et le rythme des entités en mode fantôme', () => {
    afterEach(() => {
        if (joueur.getGhostStatus()) joueur.deactivateGhost();
    });

    // La largeur et la hauteur de l'image que `drawEnemy` dessine.
    function dessiner(entite) {
        const tailles = [];
        canvas.ctx.drawImage = (image, x, y, largeur, hauteur) => tailles.push([largeur, hauteur]);
        try {
            elements.drawEnemy(entite);
        } finally {
            delete canvas.ctx.drawImage;
        }
        expect(tailles.length).toBe(1);
        return tailles[0];
    }

    // Pose, loin du contact, une entité de chaque type demandé ; `essai` les
    // reçoit, puis elles s'arrêtent, sans compter dans les plafonds.
    function avecEntites(types, essai) {
        const entites = types.map((type, i) => poser(type, [80 + 60 * i, 60]));
        try {
            essai(...entites);
        } finally {
            for (const entite of entites) entite.stop = true;
        }
    }

    test("la nourriture garde ses proportions, réduite comme les autres ; l'ennemi vert s'allonge (B-0008)", () => {
        avecEntites(['food', 'enemy'], (nourriture, ennemi) => {
            const [largeur, hauteur] = dessiner(nourriture);
            expect(hauteur / largeur).toBeCloseTo(food.heightMultiplier, 9);
            const [largeurEnnemi] = dessiner(ennemi);

            joueur.activateGhost();
            const [largeurFantome, hauteurFantome] = dessiner(nourriture);
            expect(largeurFantome).toBeCloseTo(largeur / ghost.reduceScale, 9);
            expect(hauteurFantome / largeurFantome).toBeCloseTo(food.heightMultiplier, 9);

            const [largeurVert, hauteurVert] = dessiner(ennemi);
            expect(largeurVert).toBeCloseTo(largeurEnnemi / ghost.reduceScale, 9);
            expect(hauteurVert / largeurVert).toBeCloseTo(enemy.heightMultiplier + greenEnemy.heightAddition, 9);
        });
    });

    // Une image change quand plus que son rythme s'est écoulé depuis la
    // précédente : entre le rythme des ennemis verts et le sien, une entité
    // garde son image.
    test.runIf(greenEnemy.animationSpeed < Math.min(food.animationSpeed, ghost.animationSpeed))(
        "la nourriture et le fantôme s'animent à leur rythme, l'ennemi vert au sien (B-0008)",
        () => {
            avecEntites(['food', 'ghost', 'enemy'], (nourriture, fantome, ennemi) => {
                joueur.activateGhost();
                for (const [entite, rythme] of [[nourriture, food.animationSpeed], [fantome, ghost.animationSpeed]]) {
                    const image = entite.currentImage;
                    entite.lastChange = maintenant() - (greenEnemy.animationSpeed + rythme) / 2;
                    dessiner(entite);
                    expect(entite.currentImage).toBe(image);
                    entite.lastChange = maintenant() - rythme - 1;
                    dessiner(entite);
                    expect(entite.currentImage).not.toBe(image);
                }

                const image = ennemi.currentImage;
                ennemi.lastChange = maintenant() - greenEnemy.animationSpeed - 1;
                dessiner(ennemi);
                expect(ennemi.currentImage).not.toBe(image);
            });
        },
    );
});

describe('drawArrows', () => {
    // La flèche d'une nourriture posée à `decalage` de la tortue, seule
    // entité le temps de l'appel, sans passer par `spawnEnemy` : aucun
    // plafond n'est touché. Rend le point où la flèche commence (`moveTo`).
    function flechePour(decalage) {
        const [x, y] = tortue();
        const entites = elements.getEntities();
        const autres = entites.splice(0);
        const debut = vi.fn();
        canvas.ctx.moveTo = debut;
        try {
            entites.push({ type: 'food', x: x + decalage[0], y: y + decalage[1] });
            elements.drawArrows();
        } finally {
            delete canvas.ctx.moveTo;
            entites.splice(0, entites.length, ...autres);
        }
        expect(debut).toHaveBeenCalledTimes(1);
        return debut.mock.calls[0];
    }

    test("une entité pile à la verticale de la tortue garde sa flèche, au bord du haut ou du bas (B-0011)", () => {
        const hauteur = canvas.getHeight();
        expect(flechePour([0, -hauteur])).toEqual([player.x, 0]);
        expect(flechePour([0, hauteur])).toEqual([player.x, hauteur]);
        // Décalée d'un pixel, sa flèche est au même bord, à moins d'un pixel.
        const [x, y] = flechePour([1, -hauteur]);
        expect(Math.abs(x - player.x)).toBeLessThan(1);
        expect(y).toBe(0);
    });
});
