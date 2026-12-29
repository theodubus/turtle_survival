// Une partie pilotée par les faux minuteurs de vitest (ADR-0001) : l'horloge,
// les `setTimeout` et les images (`requestAnimationFrame`) n'avancent qu'à
// la demande du test. Ce fichier n'est pas un test : les tests l'importent.
import { vi } from 'vitest';
import { getSettings } from '../settings.js';

// Charge le jeu par `game.js` (D-0005), sous faux minuteurs. `regler` reçoit
// les réglages avant l'import : un réglage lu au chargement d'un module (les
// plafonds d'entités, par exemple) se change là, dans `settings.js`, seul
// module chargé avant `game.js`.
export async function chargerPartie(regler = () => {}) {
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
    regler(getSettings());
    return import('../game.js');
}

// Charge le jeu sans apparition : ni vague d'ennemis, ni nourriture, ni
// étoile, ni fantôme. Seule exception, l'étoile que l'entrée en mode fantôme
// pose près de la tortue, sans plafond.
export function chargerPartieVide() {
    return chargerPartie(({ entities }) => {
        entities.maxEnemiesPerWave = 0;
        entities.food.max = 0;
        entities.star.max = 0;
        entities.ghost.max = 0;
    });
}

// Passe du menu à la partie, comme le bouton du menu : la transition, puis
// la partie, dont la boucle tourne ensuite à chaque image.
export function lancerPartie(jeu) {
    jeu.changeStage('transition');
    vi.advanceTimersByTime(200);
    jeu.changeStage('game');
    vi.advanceTimersByTime(500);
}

// Lance la partie si elle ne l'est pas déjà : un test qui en a besoin passe
// ainsi lancé seul, sans ceux d'avant (T-0129).
export function enPartie(jeu) {
    if (jeu.getStage() !== 'game') lancerPartie(jeu);
}

// Fait avancer l'horloge et les images de `ms` millisecondes.
export function avancer(ms) {
    vi.advanceTimersByTime(ms);
}
