import { defineConfig } from 'vitest/config';

// Ce que tous les tests ont en commun : jsdom, et le fichier de préparation,
// qui pose avant chaque fichier de test ce que jsdom n'a pas (les deux
// bouchons) et le canvas qu'`index.html` crée avant de charger le jeu.
export const commun = {
    environment: 'jsdom',
    setupFiles: ['./tests/preparation.js'],
};

// Les tests qui lisent des planches, des feuilles ou des GIF : presque tout
// le temps de la suite. Ils font le projet `images` de `vitest.config.js`.
export const images = [
    'tests/bowser.test.js',
    'tests/dark-bowser.test.js',
    'tests/defauts.test.js',
    'tests/eau.test.js',
    'tests/eau-lacs.test.js',
    'tests/eau-rivieres.test.js',
    'tests/eau-tirage.test.js',
    'tests/eau-traversees.test.js',
    'tests/flammes.test.js',
    'tests/galerie.test.js',
    'tests/jets.test.js',
    'tests/mario-crachat.test.js',
    'tests/mario.test.js',
    'tests/planches.test.js',
    'tests/scenes.test.js',
];

// Le projet `jeu` : tous les autres tests, un fichier nouveau compris. Stryker
// lance celui-ci seul, par ce fichier (`stryker.config.json`).
export default defineConfig({
    test: {
        ...commun,
        name: 'jeu',
        include: ['tests/**/*.test.js'],
        exclude: images,
    },
});
