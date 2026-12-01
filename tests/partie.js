// Une partie pilotée par les faux minuteurs de vitest (ADR-0001) : l'horloge,
// les `setTimeout` et les images (`requestAnimationFrame`) n'avancent qu'à
// la demande du test. Ce fichier n'est pas un test : les tests l'importent.
import { vi } from 'vitest';
import { getSettings } from '../settings.js';

// Charge le jeu par `game.js` (D-0005), sous faux minuteurs, sans apparition :
// ni vague d'ennemis, ni nourriture, ni étoile, ni fantôme. Seule exception,
// l'étoile que l'entrée en mode fantôme pose près de la tortue, sans plafond.
// Ces plafonds sont lus au chargement des modules : ils se changent dans
// `settings.js` avant l'import de `game.js`, seul module chargé avant lui.
export async function chargerPartieVide() {
    vi.useFakeTimers({
        toFake: [
            'Date',
            'setTimeout',
            'clearTimeout',
            'setInterval',
            'clearInterval',
            'requestAnimationFrame',
            'cancelAnimationFrame',
        ],
    });
    const { entities } = getSettings();
    entities.maxEnemiesPerWave = 0;
    entities.food.max = 0;
    entities.star.max = 0;
    entities.ghost.max = 0;
    // La transition écrit chaque image en console : le test la fait taire.
    vi.spyOn(console, 'log').mockImplementation(() => {});
    return import('../game.js');
}

// Passe du menu à la partie, comme le bouton du menu : la transition, puis
// la partie, dont la boucle tourne ensuite à chaque image.
export function lancerPartie(jeu) {
    jeu.changeStage('transition');
    vi.advanceTimersByTime(200);
    jeu.changeStage('game');
    vi.advanceTimersByTime(500);
}

// Fait avancer l'horloge et les images de `ms` millisecondes.
export function avancer(ms) {
    vi.advanceTimersByTime(ms);
}
