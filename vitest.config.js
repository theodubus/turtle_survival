import { defineConfig } from 'vitest/config';

// Les tests tournent sous jsdom. Le fichier de préparation pose, avant chaque
// fichier de test, ce que jsdom n'a pas (les deux bouchons) et le canvas
// qu'`index.html` crée avant de charger le jeu.
export default defineConfig({
    test: {
        environment: 'jsdom',
        setupFiles: ['./tests/preparation.js'],
        include: ['tests/**/*.test.js'],
    },
});
