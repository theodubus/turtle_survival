import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { avancer, chargerPartieVide, lancerPartie } from './partie.js';

// Une partie, du menu à l'écran de fin, sous l'œil de la console : le jeu
// n'y écrit rien (B-0012, correction n° 1). Avant, la transition y écrivait
// chacune de ses images, et l'écran de fin une soixantaine de lignes par
// seconde, sans fin.
let jeu;
let journal;

beforeAll(async () => {
    journal = vi.spyOn(console, 'log');
    jeu = await chargerPartieVide();
});

afterAll(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

test("la transition, puis deathTransition, de la mort à l'écran de fin, n'écrivent rien en console", () => {
    lancerPartie(jeu);
    expect(jeu.getStage()).toBe('game');
    jeu.changeStage('death');
    for (let i = 0; i < 100 && jeu.getStage() !== 'end'; i++) avancer(100);
    expect(jeu.getStage()).toBe('end');
    avancer(1000);
    expect(journal).not.toHaveBeenCalled();
});
