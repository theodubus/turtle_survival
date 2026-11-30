import { expect, test, vi } from 'vitest';

// Le jeu se charge par son entrée, comme dans `index.html` : les modules
// s'importent en boucle, et seul `game.js` se charge en premier. Le test
// échoue si un module lève une erreur à son chargement (l'import échoue) ou
// pendant la boucle du menu (l'erreur remonte à la fenêtre, ou s'écrit en
// console).
test('le jeu se charge par game.js et la boucle du menu tourne sans erreur', async () => {
    const erreurs = [];
    const surErreur = (evenement) => erreurs.push(evenement.error ?? evenement.message);
    window.addEventListener('error', surErreur);
    const consoleError = vi.spyOn(console, 'error');

    try {
        const { getStage } = await import('../game.js');
        const contexte = document.getElementById('gameCanvas').getContext('2d');

        // Chaque image du menu commence par effacer le canvas. Une erreur
        // arrête la boucle : l'attente échoue alors sur l'erreur, qu'elle cite.
        await vi.waitFor(() => {
            expect(erreurs).toEqual([]);
            expect(contexte.compte.clearRect).toBeGreaterThanOrEqual(10);
        }, { timeout: 3000, interval: 20 });

        expect(erreurs).toEqual([]);
        expect(consoleError).not.toHaveBeenCalled();
        expect(getStage()).toBe('menu');
    } finally {
        window.removeEventListener('error', surErreur);
        consoleError.mockRestore();
    }
});
